'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code, Play, Loader2, CheckCircle2, XCircle, Copy, Download, Send, RotateCcw, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import dynamic from 'next/dynamic';
import { interviewsApi, Interview } from '@/lib/api/interviews';

// Dynamically import Monaco Editor to avoid SSR issues
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-muted rounded-md">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  ),
});

interface ExecutionResult {
  stdout: string;
  stderr: string;
  exit_code: number;
  execution_time_ms: number;
  success: boolean;
  error?: string;
}

interface CodeSandboxProps {
  interviewId?: number;
}

export function CodeSandbox({ interviewId }: CodeSandboxProps) {
  const params = useParams();
  const id = interviewId || parseInt(params.id as string);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [fontSize, setFontSize] = useState(14);
  const [hasEditedCode, setHasEditedCode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastCodeRef = useRef<string>('');

  // Fetch interview to get exercise if available
  const { data: interview } = useQuery<Interview>({
    queryKey: ['interview', id],
    queryFn: () => interviewsApi.get(id),
    enabled: !!id,
    refetchInterval: (query) => {
      return query.state.data?.status === 'in_progress' ? 2000 : false;
    },
  });

  useEffect(() => {
    const starterCode = interview?.sandbox?.initial_code;
    if (
      interview?.status === 'in_progress' &&
      starterCode &&
      !hasEditedCode &&
      !code
    ) {
      setCode(starterCode);
      lastCodeRef.current = starterCode.trim();
    }
  }, [interview?.status, interview?.sandbox?.initial_code, hasEditedCode, code]);

  useEffect(() => {
    const sandboxLanguage = interview?.sandbox?.language?.toLowerCase();
    if (sandboxLanguage === 'python' || sandboxLanguage === 'javascript') {
      setLanguage(sandboxLanguage);
    }
  }, [interview?.id, interview?.sandbox?.language]);

  // Poll for code changes when sandbox is active
  useEffect(() => {
    if (interview?.status === 'in_progress' && id) {
      pollingIntervalRef.current = setInterval(async () => {
        const currentCode = code.trim();
        if (currentCode !== lastCodeRef.current) {
          setSaveStatus('saving');
          try {
            const response = await interviewsApi.updateSandboxCode(id, currentCode);
            lastCodeRef.current = currentCode;
            setSaveStatus('saved');
            // If agent provided guidance, show it
            if (response.has_guidance) {
              // Guidance would be in interview.current_message
              // Frontend should refetch interview to get updated message
            }
          } catch (error) {
            console.error('Failed to save interview code', error);
            setSaveStatus('error');
          }
        }
      }, 10000); // Poll every 10 seconds

      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
      };
    }
  }, [interview?.status, id, code]);

  // Execute code in sandbox to show results
  const executeCodeMutation = useMutation({
    mutationFn: async (data: { code: string; language: string }) => {
      const { apiClient } = await import('@/lib/api/client');
      return apiClient.post<ExecutionResult>('/api/v1/sandbox/execute', {
        code: data.code,
        language: data.language,
      });
    },
    onSuccess: (data: ExecutionResult) => {
      // Always show execution result in the right pane
      setResult(data);
      if (data.success && data.exit_code === 0) {
        toast.success('Code executed successfully!');
      } else {
        toast.error(data.error || 'Code execution failed');
      }
    },
    onError: (error: Error | unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to execute code';
      toast.error(message);
      const errorMessage = error instanceof Error ? error.message : 'Execution failed';
      setResult({
        stdout: '',
        stderr: errorMessage,
        exit_code: 1,
        execution_time_ms: 0,
        success: false,
        error: errorMessage,
      });
    },
  });

  // Submit code to interview (for review by agent) - only if interview ID exists
  const submitCodeMutation = useMutation({
    mutationFn: async (data: { code: string; language: string }) => {
      if (id) {
        return interviewsApi.submitCode(id, data.code, data.language);
      }
      return Promise.resolve(null);
    },
    onSuccess: () => {
      if (id) {
        toast.success('Code submitted to interviewer for review!');
      }
    },
    onError: (error: Error | unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to submit code to interviewer';
      toast.error(message);
    },
  });

  const handleRun = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code');
      return;
    }
    
    // Execute code to show results in right pane
    executeCodeMutation.mutate({ code, language });
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code');
      return;
    }
    
    // Only submit to interview (for agent review) - don't execute
    if (id) {
      submitCodeMutation.mutate({ code, language });
    } else {
      toast.error('No interview ID found');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard!');
  };

  const handleDownload = () => {
    const extension = language === 'python' ? 'py' : 'js';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Code downloaded!');
  };

  const handleReset = () => {
    if (!window.confirm('Reset the editor to the starter code? This will discard your current code.')) return;
    const starterCode = interview?.sandbox?.initial_code ?? '';
    setCode(starterCode);
    lastCodeRef.current = starterCode.trim();
    setHasEditedCode(false);
    setResult(null);
    setSaveStatus('saved');
  };

  const languageOptions = [
    { value: 'python', label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
  ];

  const getLanguageForEditor = (lang: string) => {
    return lang === 'python' ? 'python' : 'javascript';
  };

  return (
    <div className="h-full flex flex-col">
      <Card className="flex-1 flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center">
                <Code className="mr-2 h-5 w-5" />
                Code Editor
              </CardTitle>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span
                className={`hidden text-xs sm:inline ${saveStatus === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}
                aria-live="polite"
              >
                {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'error' ? 'Save failed' : 'Saved'}
              </span>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languageOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="hidden items-center rounded-md border sm:flex">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Decrease editor font size"
                  onClick={() => setFontSize((size) => Math.max(12, size - 1))}
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="min-w-7 text-center text-xs text-muted-foreground">{fontSize}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Increase editor font size"
                  onClick={() => setFontSize((size) => Math.min(20, size + 1))}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Button variant="outline" size="icon" aria-label="Copy code" title="Copy code" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" aria-label="Download code" title="Download code" onClick={handleDownload}>
                <Download className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" aria-label="Reset code" title="Reset code" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                onClick={handleRun}
                disabled={executeCodeMutation.isPending || !code.trim()}
                size="sm"
                variant="default"
              >
                {executeCodeMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-1" />
                    Run
                  </>
                )}
              </Button>
              {id && (
                <Button
                  onClick={handleSubmit}
                  disabled={submitCodeMutation.isPending || !code.trim()}
                  size="sm"
                  variant="outline"
                >
                  {submitCodeMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-1" />
                      Submit
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(240px,1fr)_minmax(220px,0.8fr)] gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] lg:grid-rows-1">
            {/* Code Editor - 2/3 width */}
            <div className="border rounded-md overflow-hidden min-h-0">
              <MonacoEditor
                height="100%"
                language={getLanguageForEditor(language)}
                value={code}
                onChange={(value) => {
                  setHasEditedCode(true);
                  setCode(value || '');
                  setSaveStatus('saving');
                }}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* Output - 1/3 width */}
            <div className="flex min-h-[220px] flex-col lg:min-h-0">
              {result ? (
                <Tabs defaultValue="stdout" className="w-full h-full flex flex-col">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="stdout">Output</TabsTrigger>
                    <TabsTrigger value="stderr">Errors</TabsTrigger>
                  </TabsList>
                  <TabsContent value="stdout" className="flex-1 min-h-0 mt-2">
                    <div className="bg-muted rounded-md p-4 h-full overflow-auto">
                      <pre className="text-sm font-mono whitespace-pre-wrap">
                        {result.stdout || '(no output)'}
                      </pre>
                    </div>
                    <div className="mt-2 flex flex-col space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-2">
                        <span>Exit Code: {result.exit_code}</span>
                        {result.exit_code === 0 ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <span>Time: {(result.execution_time_ms / 1000).toFixed(3)}s</span>
                    </div>
                  </TabsContent>
                  <TabsContent value="stderr" className="flex-1 min-h-0 mt-2">
                    <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 h-full overflow-auto">
                      <pre className="text-sm font-mono whitespace-pre-wrap text-destructive">
                        {result.stderr || '(no errors)'}
                      </pre>
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="bg-muted rounded-md p-4 h-full flex items-center justify-center">
                  <p className="text-muted-foreground text-center text-sm">Run your code to see the output here</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

