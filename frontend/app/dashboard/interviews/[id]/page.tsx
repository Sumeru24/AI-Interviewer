'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Play,
  CheckCircle2,
  Loader2,
  Video,
  ArrowLeft,
  Volume2,
  RefreshCw,
  AlertCircle,
  Clock3,
  Code2,
  ListChecks,
  BookOpen,
  Lightbulb,
  Wifi,
  WifiOff,
  Mic,
  MicOff,
  Camera,
  CameraOff,
} from 'lucide-react';
import { interviewsApi, Interview } from '@/lib/api/interviews';
import { voiceApi } from '@/lib/api/voice';
import { useAuthStore } from '@/lib/store/auth-store';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import Link from 'next/link';
import { CodeSandbox } from '@/components/interview/sandbox';
import { ProblemPanel } from '@/components/interview/problem-panel';
import { InterviewPlanPanel } from '@/components/interview/interview-plan-panel';
import { useLiveKitRoom } from '@/hooks/use-livekit-room';
import { useInterviewReport } from '@/hooks/use-interview-report';
import { InterviewIntelligenceReportView } from '@/components/report/interview-report-view';
import {
  ReportFailedState,
  ReportFetchErrorState,
  ReportGeneratingState,
  ReportInsufficientState,
  ReportIntroState,
  ReportLoadingState,
} from '@/components/report/report-states';

// Dynamically import components to avoid SSR issues
const AvatarWithWaves = dynamic(
  () => import('@/components/interview/avatar-with-waves').then((mod) => ({ default: mod.AvatarWithWaves })),
  { ssr: false }
);

const ParticipantVideo = dynamic(
  () => import('@/components/interview/participant-video').then((mod) => ({ default: mod.ParticipantVideo })),
  { ssr: false }
);

const TranscriptionDisplay = dynamic(
  () => import('@/components/interview/transcription-display').then((mod) => ({ default: mod.TranscriptionDisplay })),
  { ssr: false }
);

const RoomControls = dynamic(
  () => import('@/components/interview/room-controls').then((mod) => ({ default: mod.RoomControls })),
  { ssr: false }
);

export default function InterviewDetailPage() {
  const params = useParams();
  const interviewId = parseInt(params.id as string);
  const [isStarting, setIsStarting] = useState(false);
  const [voiceToken, setVoiceToken] = useState<{ token: string; url: string } | null>(null);
  const [showVoiceVideo, setShowVoiceVideo] = useState(false);
  const [agentReady, setAgentReady] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState<'code' | 'problem' | 'plan' | 'hints'>('plan');
  const [isMicMuted, setIsMicMuted] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const queryClient = useQueryClient();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const { user } = useAuthStore();

  // Use the custom LiveKit hook - handles all connection lifecycle
  const {
    room: roomInstance,
    state: roomState,
    isConnected,
    isConnecting,
    reconnect: reconnectRoom,
    error: roomError,
  } = useLiveKitRoom({
    token: voiceToken?.token || null,
    url: voiceToken?.url || null,
    onConnected: async (room) => {
      // Reset agent ready state when connecting to new room
      setAgentReady(false);
      
      // Check if agent has audio tracks playing (agent is speaking)
      const checkAgentSpeaking = () => {
        for (const participant of room.remoteParticipants.values()) {
          // Check if participant has audio tracks
          for (const publication of participant.audioTrackPublications.values()) {
            if (publication.track && publication.track.mediaStreamTrack) {
              // Check if track is actually playing (has active media stream)
              const mediaStreamTrack = publication.track.mediaStreamTrack;
              if (mediaStreamTrack.readyState === 'live' && !mediaStreamTrack.muted) {
                setAgentReady(true);
                console.log('✅ Agent is speaking (audio track active)');
                return true;
              }
            }
          }
        }
        return false;
      };
      
      // Listen for track subscribed events (when agent starts publishing audio)
      const handleTrackSubscribed = (track: any, publication: any, participant: any) => {
        if (track.kind === 'audio' && !participant.isLocal) {
          // Wait a bit for track to be ready
          setTimeout(() => {
            if (checkAgentSpeaking()) {
              room.off('trackSubscribed', handleTrackSubscribed);
            }
          }, 100);
        }
      };
      
      room.on('trackSubscribed', handleTrackSubscribed);
      
      // Check immediately
      if (!checkAgentSpeaking()) {
        // Also check periodically for agent audio (in case event was missed)
        const intervalId = setInterval(() => {
          if (checkAgentSpeaking()) {
            clearInterval(intervalId);
            room.off('trackSubscribed', handleTrackSubscribed);
          }
        }, 500);
        
        // Cleanup interval after 30 seconds
        setTimeout(() => {
          clearInterval(intervalId);
          room.off('trackSubscribed', handleTrackSubscribed);
        }, 30000);
      }
      
      console.log('Room connected, enabling tracks...');
      // Wait for engine to be ready
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check camera permission before enabling
      try {
        const permissionStatus = await navigator.permissions.query({ 
          name: 'camera' as PermissionName 
        });
        console.log('Camera permission status:', permissionStatus.state);
        if (permissionStatus.state === 'denied') {
          console.warn('⚠️ Camera permission denied - video may not work');
          toast.warning('Camera permission denied. Please allow camera access in browser settings.');
        }
      } catch (error) {
        // Permissions API not supported or camera permission not queryable
        console.log('Could not query camera permission:', error);
      }
      
      // Enable tracks with retry
      const enableTrackWithRetry = async (
        enableFn: () => Promise<unknown>,
        trackName: string,
        maxRetries = 3
      ) => {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            await enableFn();
            console.log(`${trackName} enabled successfully`);
            return true;
          } catch (error: unknown) {
            console.warn(`${trackName} enable attempt ${attempt} failed:`, error);
            if (attempt < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 500 * Math.pow(2, attempt - 1)));
            }
          }
        }
        return false;
      };

      // Enable microphone
      enableTrackWithRetry(
        () => room.localParticipant.setMicrophoneEnabled(true),
        'Microphone'
      ).catch(() => {});

      // Wait before enabling camera
      await new Promise(resolve => setTimeout(resolve, 500));

      // Enable camera (async - must await the promise)
      const cameraEnabled = await enableTrackWithRetry(
        () => room.localParticipant.setCameraEnabled(true),
        'Camera'
      );
      
      if (!cameraEnabled) {
        console.error('Failed to enable camera after retries');
        toast.error('Failed to enable camera. Please check browser permissions.');
      }
    },
    onDisconnected: (reason) => {
      console.warn('Room disconnected:', reason);
      toast.warning('Room disconnected. Click reconnect to continue.');
    },
    onError: (error) => {
      console.error('Room connection error:', error);
      toast.error(`Connection failed: ${error.message}`);
    },
  });

  // Fetch interview
  const { data: interview, isLoading } = useQuery<Interview>({
    queryKey: ['interview', interviewId],
    queryFn: () => interviewsApi.get(interviewId),
    enabled: !!interviewId,
    refetchInterval: (query) => {
      return query.state.data?.status === 'in_progress' ? 2000 : false;
    },
  });

  useEffect(() => {
    if (interview?.status === 'in_progress') {
      setWorkspaceTab('code');
    }
  }, [interview?.status]);

  const isCompleted = interview?.status === 'completed';
  const interviewDurationMinutes = interview?.duration_minutes ?? 45;
  const INTERVIEW_DURATION_SECONDS = interviewDurationMinutes * 60;
  const normalizeUtcTimestamp = (timestamp: string) =>
    /(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp) ? timestamp : `${timestamp}Z`;
  const startedAtMs = interview?.started_at
    ? new Date(normalizeUtcTimestamp(interview.started_at)).getTime()
    : null;
  const elapsedSeconds = startedAtMs
    ? Math.max(0, Math.floor((now - startedAtMs) / 1000))
    : 0;
  const remainingSeconds = Math.max(0, INTERVIEW_DURATION_SECONDS - elapsedSeconds);
  const timeExpired = !!startedAtMs && remainingSeconds === 0;
  const canRespond = interview?.status === 'in_progress' && !timeExpired;
  const questionCount = interview?.conversation_history?.filter(
    (message) => message.role === 'assistant' && !!message.metadata?.question_record
  ).length ?? 0;
  const responseCount = interview?.conversation_history?.filter(
    (message) => message.role === 'user' && !!message.content.trim()
  ).length ?? 0;
  const exerciseHints = Array.isArray(interview?.sandbox?.hints_provided)
    ? interview.sandbox.hints_provided.filter(
        (hint): hint is string => typeof hint === 'string' && !!hint.trim()
      )
    : [];

  const formatClock = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${minutes}:${remainder.toString().padStart(2, '0')}`;
  };

  // The completed-interview report is generated on demand and polled while it
  // is being built in the background.
  const {
    data: reportEnvelope,
    isLoading: reportLoading,
    error: reportError,
    refetch: refetchReport,
    generateAsync: generateReportAsync,
    generateError,
    isStartingGeneration,
  } = useInterviewReport(interviewId, isCompleted);

  // Get voice token mutation
  const voiceTokenMutation = useMutation({
    mutationFn: async () => {
      const roomName = `interview-${interviewId}`;
      const response = await voiceApi.getToken({
        room_name: roomName,
        participant_name: user?.full_name || 'User',
        participant_identity: user?.id.toString() || '',
        can_publish: true,
        can_subscribe: true,
      });
      return response;
    },
    onSuccess: (data) => {
      setVoiceToken({ token: data.token, url: data.url });
      setShowVoiceVideo(true);
      toast.success('Voice token obtained. Connecting to room...');
    },
    onError: (error: any) => {
      console.error('Failed to get voice token:', error);
    },
  });

  // Start interview mutation
  const startMutation = useMutation({
    mutationFn: async () => {
      const data = await interviewsApi.start(interviewId);
      try {
        await voiceTokenMutation.mutateAsync();
      } catch (error) {
        console.warn('Voice token failed, continuing with text-only interview');
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['interview', interviewId], data);
      setIsStarting(false);
      toast.success('Interview started!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to start interview');
      setIsStarting(false);
    },
  });

  // Complete mutation
  const completeMutation = useMutation({
    mutationFn: () => interviewsApi.complete(interviewId),
    onSuccess: (data) => {
      queryClient.setQueryData(['interview', interviewId], data);
      toast.success('Interview completed!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to complete interview');
    },
  });

  const handleStart = () => {
    setIsStarting(true);
    startMutation.mutate();
  };

  const handleComplete = () => {
    if (timeExpired) {
      toast.warning(`The ${interviewDurationMinutes}-minute interview window has ended. Your interview is ready to submit.`);
    }
    if (confirm('Are you sure you want to complete this interview?')) {
      completeMutation.mutate();
    }
  };

  const handleGenerateReport = async (force: boolean) => {
    try {
      const result = await generateReportAsync(force);
      if (result.status === 'generating') {
        toast.info('The intelligence report is being generated from your interview evidence.');
      } else if (result.status === 'insufficient_data') {
        toast.info('There was not enough substantive evidence for a scored report.');
      } else if (result.status === 'ready') {
        toast.success('The intelligence report is ready.');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Could not generate the intelligence report');
    }
  };

  const handleRegenerateReport = () => {
    if (
      confirm(
        'Rebuild the report from the stored interview evidence? This replaces the current report.'
      )
    ) {
      void handleGenerateReport(true);
    }
  };

  // Audio test function - triggers interviewer to speak
  const testAudio = async () => {
    console.log('testAudio called', { roomInstance: !!roomInstance, state: roomState, isConnected });
    
    try {
      if (!roomInstance || !isConnected) {
        toast.error('Not connected to room yet. Please wait for connection.');
        return;
      }

      // Request microphone permission first (browser requirement)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop immediately, we just needed permission

      // Send test audio request to interviewer via data channel
      const testMessage = JSON.stringify({ type: 'test_audio' });
      await roomInstance.localParticipant.publishData(
        new TextEncoder().encode(testMessage),
        { reliable: true }
      );

      toast.info('Sent test request to interviewer. Listen for greeting...');
      
      // Check if interviewer audio tracks are available
      let hasAudioTracks = false;
      for (const participant of roomInstance.remoteParticipants.values()) {
        const audioPublications = Array.from(participant.trackPublications.values()).filter(
          pub => pub.kind === 'audio' && pub.isSubscribed
        );
        if (audioPublications.length > 0) {
          hasAudioTracks = true;
          break;
        }
      }

      if (!hasAudioTracks) {
        toast.warning('Waiting for interviewer audio tracks. The interviewer should speak shortly...');
      }
    } catch (error: any) {
      console.error('Audio test failed:', error);
      toast.error(
        error.name === 'NotAllowedError'
          ? 'Please allow microphone access to test audio'
          : `Audio test failed: ${error.message}`
      );
    }
  };

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-65px)] flex flex-col">
        <Skeleton className="h-16 w-full" />
        <div className="flex-1 flex">
          <Skeleton className="w-96 h-full" />
          <Skeleton className="flex-1 h-full" />
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="h-[calc(100vh-65px)] flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Interview not found</p>
            <Button asChild className="mt-4" variant="outline">
              <Link href="/dashboard/interviews">Back to Interviews</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-65px)] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#344338] bg-[#172219] px-3 py-3 text-white sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Button variant="ghost" size="sm" className="shrink-0 text-white hover:bg-white/10 hover:text-white" asChild>
            <Link href="/dashboard/interviews">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold sm:text-lg">{interview.title}</h1>
            <p className="mt-0.5 truncate text-[11px] capitalize text-white/60 sm:text-xs">
              {interview.question_style ?? 'mixed'} interview
              <span className="px-1.5">·</span>
              {interviewDurationMinutes} minutes
              <span className="px-1.5">·</span>
              {questionCount} questions
              <span className="px-1.5">·</span>
              {responseCount} responses
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {canRespond && showVoiceVideo && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90">
              {isConnected ? <Wifi className="h-3.5 w-3.5 text-emerald-300" /> : <WifiOff className="h-3.5 w-3.5 text-amber-300" />}
              {isConnected ? 'Room connected' : isConnecting ? 'Connecting' : 'Room offline'}
            </span>
          )}
          {canRespond && isConnected && (
            <>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90"
                title={isMicMuted ? 'Microphone muted' : 'Microphone on'}
              >
                {isMicMuted ? <MicOff className="h-3.5 w-3.5 text-amber-300" /> : <Mic className="h-3.5 w-3.5 text-emerald-300" />}
                <span className="hidden sm:inline">{isMicMuted ? 'Muted' : 'Mic on'}</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90"
                title={isCameraEnabled ? 'Camera on' : 'Camera off'}
              >
                {isCameraEnabled ? <Camera className="h-3.5 w-3.5 text-emerald-300" /> : <CameraOff className="h-3.5 w-3.5 text-amber-300" />}
                <span className="hidden sm:inline">{isCameraEnabled ? 'Camera on' : 'Camera off'}</span>
              </span>
            </>
          )}
          {canRespond && (
            <div className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold ${timeExpired || remainingSeconds <= 60 ? 'border-red-300/40 bg-red-500/15 text-red-100' : remainingSeconds <= 300 ? 'border-amber-300/40 bg-amber-500/15 text-amber-100' : 'border-white/15 bg-white/10 text-white'}`}>
              <Clock3 className="h-4 w-4" />
              <span>{timeExpired ? 'Time ended' : formatClock(remainingSeconds)}</span>
            </div>
          )}
          {interview.status === 'pending' && (
            <Button
              onClick={handleStart}
              disabled={isStarting || startMutation.isPending}
            >
              {isStarting || startMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Start Interview
                </>
              )}
            </Button>
          )}
          {canRespond && !showVoiceVideo && (
            <Button
              variant="outline"
              onClick={() => voiceTokenMutation.mutate()}
              disabled={voiceTokenMutation.isPending}
            >
              {voiceTokenMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Video className="mr-2 h-4 w-4" />
                  Enable Video
                </>
              )}
            </Button>
          )}
          {canRespond && showVoiceVideo && (
            <>
              {isConnecting && (
                <Button variant="outline" disabled>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </Button>
              )}
              {roomState === 'disconnected' && (
                <Button
                  variant="default"
                  onClick={reconnectRoom}
                  title="Reconnect to room"
                  disabled={isConnecting}
                >
                  {isConnecting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Reconnecting...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Reconnect
                    </>
                  )}
                </Button>
              )}
              {isConnected && roomInstance && (
                <Button
                  variant="outline"
                  onClick={testAudio}
                  title="Test audio playback"
                >
                  <Volume2 className="mr-2 h-4 w-4" />
                  Test Audio
                </Button>
              )}
            </>
          )}
          {canRespond && (
            <Button
              variant="outline"
              onClick={handleComplete}
              disabled={completeMutation.isPending}
            >
              {completeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Completing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Complete
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Disconnect Banner - Always visible at top when disconnected */}
      {showVoiceVideo && roomState === 'disconnected' && (
        <div className="bg-destructive text-white px-4 py-3 flex items-center justify-between border-b border-destructive/20 shadow-lg">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold text-sm">Room Disconnected</p>
              <p className="text-xs text-destructive-foreground/80">
                Your connection to the interview room has been lost. Click reconnect to continue.
              </p>
            </div>
          </div>
          <Button 
            size="sm" 
            variant="secondary"
            className="bg-white text-destructive hover:bg-white/90 font-semibold"
            onClick={reconnectRoom}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Reconnecting...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Reconnect Now
              </>
            )}
          </Button>
        </div>
      )}

      {timeExpired && !isCompleted && (
        <div className="flex items-center justify-between border-b border-red-200 bg-red-50 px-5 py-3 text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm font-semibold">The {interviewDurationMinutes}-minute interview window has ended.</span>
          </div>
          <Button size="sm" variant="destructive" onClick={handleComplete} disabled={completeMutation.isPending}>
            Submit interview
          </Button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 min-h-0 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
        {isCompleted ? (
          <div className="flex-1 overflow-y-auto">
            {reportLoading ? (
              <ReportLoadingState />
            ) : reportError ? (
              <ReportFetchErrorState
                error={reportError as Error}
                onRetry={() => void refetchReport()}
              />
            ) : !reportEnvelope ? (
              <ReportLoadingState />
            ) : reportEnvelope.status === 'ready' && reportEnvelope.report ? (
              <InterviewIntelligenceReportView
                report={reportEnvelope.report}
                transcript={interview.conversation_history}
                onRegenerate={handleRegenerateReport}
                isRegenerating={isStartingGeneration}
              />
            ) : reportEnvelope.status === 'generating' ? (
              <ReportGeneratingState interview={interview} />
            ) : reportEnvelope.status === 'insufficient_data' ? (
              <ReportInsufficientState
                envelope={reportEnvelope}
                interview={interview}
                onRegenerate={() => void handleGenerateReport(true)}
                isRegenerating={isStartingGeneration}
              />
            ) : reportEnvelope.status === 'failed' ? (
              <ReportFailedState
                envelope={reportEnvelope}
                onRetry={() => void handleGenerateReport(false)}
                isRetrying={isStartingGeneration}
              />
            ) : (
              <ReportIntroState
                interview={interview}
                onGenerate={() => void handleGenerateReport(false)}
                isStarting={isStartingGeneration}
                error={generateError?.message ?? null}
              />
            )}
          </div>
        ) : (
          <>
            {/* Left Side - 1/3 width (Video Area + Transcription) */}
            <div className="flex min-h-[360px] w-full shrink-0 flex-col border-b border-border md:min-h-0 md:w-1/3 md:border-b-0 md:border-r">
              {/* Connection Status Banner */}
              {showVoiceVideo && roomState === 'disconnected' && (
                <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <span className="text-sm font-medium text-destructive">Room disconnected. Click reconnect to continue.</span>
                  </div>
                  <Button 
                    size="sm" 
                    variant="default"
                    className="bg-destructive hover:bg-destructive/90 text-white"
                    onClick={reconnectRoom}
                    disabled={isConnecting}
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Reconnecting...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Reconnect
                      </>
                    )}
                  </Button>
                </div>
              )}
              {showVoiceVideo && isConnecting && (
                <div className="bg-blue-500/10 border-b border-blue-500/20 px-4 py-2 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    <span className="text-sm text-blue-600">Connecting to room...</span>
                  </div>
                </div>
              )}
              {/* Show "Interviewer is preparing" when connected but agent not ready yet */}
              {showVoiceVideo && isConnected && roomInstance && !agentReady && (
                <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                    <span className="text-sm text-amber-700">Interviewer is preparing... Please wait a moment.</span>
                  </div>
                </div>
              )}
              
              {canRespond && showVoiceVideo && voiceToken ? (
            <>
              {/* Top Row: Participant Video | Interviewer Avatar side by side */}
              <div className="h-64 p-4 grid grid-cols-2 gap-4">
                {/* Left Column: Participant Video */}
                <ParticipantVideo 
                  room={roomInstance} 
                  userName={user?.full_name || 'You'}
                  isMicMuted={isMicMuted}
                />
                
                {/* Right Column: Interviewer Avatar with Waves */}
                <AvatarWithWaves room={roomInstance} />
              </div>
              
              {/* Room Controls (Mute/Video) - Only show when connected */}
              {isConnected && (
                <div className="px-4 pb-2">
                  <RoomControls
                    room={roomInstance}
                    onMuteChange={setIsMicMuted}
                    onVideoChange={setIsCameraEnabled}
                  />
                </div>
              )}
              
              {/* Conversation, live transcription, and private notes */}
              <div className="flex-1 min-h-0 p-4 pt-0">
                <TranscriptionDisplay
                  room={roomInstance}
                  interviewId={interviewId}
                  conversationHistory={interview.conversation_history}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col p-4 space-y-4">
              {/* Placeholder state */}
              <div className="h-64 grid grid-cols-2 gap-4">
                <Card className="flex items-center justify-center">
                  <CardContent className="text-center">
                    <p className="text-sm font-medium mb-2">Your Video</p>
                    <p className="text-xs text-muted-foreground">
                      {canRespond ? 'Enable video to start' : 'Start interview to begin'}
                    </p>
                  </CardContent>
                </Card>
                    <Card className="flex items-center justify-center bg-primary/5">
                      <CardContent className="text-center">
                        <p className="text-sm font-medium mb-2">Interviewer</p>
                        <p className="text-xs text-muted-foreground">Will appear when connected</p>
                      </CardContent>
                    </Card>
              </div>
              
              {canRespond && !showVoiceVideo && (
                <div className="flex justify-center">
                  <Button
                    onClick={() => voiceTokenMutation.mutate()}
                    disabled={voiceTokenMutation.isPending}
                  >
                    {voiceTokenMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Video className="mr-2 h-4 w-4" />
                        Enable Video
                      </>
                    )}
                  </Button>
                </div>
              )}
              
              <div className="flex-1">
                {canRespond ? (
                  <TranscriptionDisplay
                    room={roomInstance}
                    interviewId={interviewId}
                    conversationHistory={interview.conversation_history}
                  />
                ) : (
                  <Card className="h-full">
                    <CardContent className="flex h-full items-center justify-center">
                      <p className="text-center text-sm text-muted-foreground">
                        Conversation and live transcript will appear here once the interview starts.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
              )}
            </div>

            {/* Right Side - detailed plan before start; keep the editor mounted while switching tabs. */}
            <div className="flex h-[70vh] w-full min-w-0 shrink-0 flex-col p-4 md:h-full md:w-2/3">
              {canRespond ? (
                <div
                  role="tablist"
                  aria-label="Interview workspace"
                  onKeyDown={(event) => {
                    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
                    const currentIndex = tabs.findIndex((tab) => tab === document.activeElement);
                    if (currentIndex < 0) return;
                    event.preventDefault();
                    const nextIndex = event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? tabs.length - 1
                        : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
                    tabs[nextIndex].focus();
                    tabs[nextIndex].click();
                  }}
                  className="mb-3 inline-flex max-w-full w-fit shrink-0 gap-1 overflow-x-auto rounded-lg border border-border bg-muted/40 p-1"
                >
                  <button
                    id="interview-code-tab"
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'code'}
                    tabIndex={workspaceTab === 'code' ? 0 : -1}
                    aria-controls="interview-code-panel"
                    onClick={() => setWorkspaceTab('code')}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      workspaceTab === 'code' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Code2 className="h-4 w-4" />
                    Code
                  </button>
                  <button
                    id="interview-problem-tab"
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'problem'}
                    tabIndex={workspaceTab === 'problem' ? 0 : -1}
                    aria-controls="interview-problem-panel"
                    onClick={() => setWorkspaceTab('problem')}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      workspaceTab === 'problem' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <BookOpen className="h-4 w-4" />
                    Problem
                  </button>
                  <button
                    id="interview-plan-tab"
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'plan'}
                    tabIndex={workspaceTab === 'plan' ? 0 : -1}
                    aria-controls="interview-plan-panel"
                    onClick={() => setWorkspaceTab('plan')}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      workspaceTab === 'plan' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <ListChecks className="h-4 w-4" />
                    Plan
                  </button>
                  {exerciseHints.length > 0 && (
                    <button
                      id="interview-hints-tab"
                      type="button"
                      role="tab"
                      aria-selected={workspaceTab === 'hints'}
                      tabIndex={workspaceTab === 'hints' ? 0 : -1}
                      aria-controls="interview-hints-panel"
                      onClick={() => setWorkspaceTab('hints')}
                      className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        workspaceTab === 'hints' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Lightbulb className="h-4 w-4" />
                      Hints
                    </button>
                  )}
                </div>
              ) : null}
              <div className="min-h-0 flex-1">
                {canRespond ? (
                  <>
                    <div
                      id="interview-code-panel"
                      role="tabpanel"
                      aria-labelledby="interview-code-tab"
                      hidden={workspaceTab !== 'code'}
                      className="h-full min-h-0"
                    >
                      <CodeSandbox interviewId={interviewId} />
                    </div>
                    <div
                      id="interview-problem-panel"
                      role="tabpanel"
                      aria-labelledby="interview-problem-tab"
                      hidden={workspaceTab !== 'problem'}
                      className="h-full min-h-0"
                    >
                      <ProblemPanel sandbox={interview.sandbox} />
                    </div>
                    <div
                      id="interview-plan-panel"
                      role="tabpanel"
                      aria-labelledby="interview-plan-tab"
                      hidden={workspaceTab !== 'plan'}
                      className="h-full min-h-0"
                    >
                      <InterviewPlanPanel
                        interviewTitle={interview.title}
                        questionStyle={interview.question_style}
                        durationMinutes={interviewDurationMinutes}
                        interviewStatus={interview.status}
                        elapsedSeconds={elapsedSeconds}
                        remainingSeconds={remainingSeconds}
                      />
                    </div>
                    {exerciseHints.length > 0 && (
                      <div
                        id="interview-hints-panel"
                        role="tabpanel"
                        aria-labelledby="interview-hints-tab"
                        hidden={workspaceTab !== 'hints'}
                        className="h-full min-h-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="mb-5 flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <Lightbulb className="h-4 w-4" />
                          </span>
                          <div>
                            <h2 className="text-sm font-semibold text-slate-900">Interviewer hints</h2>
                            <p className="mt-0.5 text-xs text-slate-500">Hints already shared by the interviewer</p>
                          </div>
                        </div>
                        <ol className="space-y-3">
                          {exerciseHints.map((hint, index) => (
                            <li key={`${index}-${hint}`} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-emerald-700 shadow-sm">
                                {index + 1}
                              </span>
                              <p className="whitespace-pre-wrap pt-0.5 text-sm leading-6 text-slate-700">{hint}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </>
                ) : (
                  <InterviewPlanPanel
                    interviewTitle={interview.title}
                    questionStyle={interview.question_style}
                    durationMinutes={interviewDurationMinutes}
                    interviewStatus={interview.status}
                    elapsedSeconds={elapsedSeconds}
                    remainingSeconds={remainingSeconds}
                  />
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
