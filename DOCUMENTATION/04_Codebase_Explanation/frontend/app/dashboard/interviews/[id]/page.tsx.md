# File: `frontend/app/dashboard/interviews/[id]/page.tsx`

## 1. File Path

- Repository path: `frontend/app/dashboard/interviews/[id]/page.tsx`
- Source file line count: 1017

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useState } from 'react';` |
| 2 | `import { useParams } from 'next/navigation';` |
| 3 | `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';` |
| 4 | `import { Card, CardContent } from '@/components/ui/card';` |
| 5 | `import { Button } from '@/components/ui/button';` |
| 6 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 7 | `import { interviewsApi, Interview } from '@/lib/api/interviews';` |
| 8 | `import { voiceApi } from '@/lib/api/voice';` |
| 9 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 10 | `import dynamic from 'next/dynamic';` |
| 11 | `import { toast } from 'sonner';` |
| 12 | `import Link from 'next/link';` |
| 13 | `import { CodeSandbox } from '@/components/interview/sandbox';` |
| 14 | `import { ProblemPanel } from '@/components/interview/problem-panel';` |
| 15 | `import { InterviewPlanPanel } from '@/components/interview/interview-plan-panel';` |
| 16 | `import { useLiveKitRoom } from '@/hooks/use-livekit-room';` |
| 17 | `import { useInterviewReport } from '@/hooks/use-interview-report';` |
| 18 | `import { InterviewIntelligenceReportView } from '@/components/report/interview-report-view';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 72 | Function/export | `InterviewDetailPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useState } from 'react';` |
| 4 | `import { useParams } from 'next/navigation';` |
| 5 | `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';` |
| 6 | `import { Card, CardContent } from '@/components/ui/card';` |
| 7 | `import { Button } from '@/components/ui/button';` |
| 8 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 9 | `import {` |
| 10 | `  Play,` |
| 11 | `  CheckCircle2,` |
| 12 | `  Loader2,` |
| 13 | `  Video,` |
| 14 | `  ArrowLeft,` |
| 15 | `  Volume2,` |
| 16 | `  RefreshCw,` |
| 17 | `  AlertCircle,` |
| 18 | `  Clock3,` |
| 19 | `  Code2,` |
| 20 | `  ListChecks,` |
| 21 | `  BookOpen,` |
| 22 | `  Lightbulb,` |
| 23 | `  Wifi,` |
| 24 | `  WifiOff,` |
| 25 | `  Mic,` |
| 26 | `  MicOff,` |
| 27 | `  Camera,` |
| 28 | `  CameraOff,` |
| 29 | `} from 'lucide-react';` |
| 30 | `import { interviewsApi, Interview } from '@/lib/api/interviews';` |
| 31 | `import { voiceApi } from '@/lib/api/voice';` |
| 32 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 33 | `import dynamic from 'next/dynamic';` |
| 34 | `import { toast } from 'sonner';` |
| 35 | `import Link from 'next/link';` |
| 36 | `import { CodeSandbox } from '@/components/interview/sandbox';` |
| 37 | `import { ProblemPanel } from '@/components/interview/problem-panel';` |
| 38 | `import { InterviewPlanPanel } from '@/components/interview/interview-plan-panel';` |
| 39 | `import { useLiveKitRoom } from '@/hooks/use-livekit-room';` |
| 40 | `import { useInterviewReport } from '@/hooks/use-interview-report';` |
| 41 | `import { InterviewIntelligenceReportView } from '@/components/report/interview-report-view';` |
| 42 | `import {` |
| 43 | `  ReportFailedState,` |
| 44 | `  ReportFetchErrorState,` |
| 45 | `  ReportGeneratingState,` |
| 46 | `  ReportInsufficientState,` |
| 47 | `  ReportIntroState,` |
| 48 | `  ReportLoadingState,` |
| 49 | `} from '@/components/report/report-states';` |
| 50 | `` |
| 51 | `// Dynamically import components to avoid SSR issues` |
| 52 | `const AvatarWithWaves = dynamic(` |
| 53 | `  () =&gt; import('@/components/interview/avatar-with-waves').then((mod) =&gt; ({ default: mod.AvatarWithWaves })),` |
| 54 | `  { ssr: false }` |
| 55 | `);` |
| 56 | `` |
| 57 | `const ParticipantVideo = dynamic(` |
| 58 | `  () =&gt; import('@/components/interview/participant-video').then((mod) =&gt; ({ default: mod.ParticipantVideo })),` |
| 59 | `  { ssr: false }` |
| 60 | `);` |
| 61 | `` |
| 62 | `const TranscriptionDisplay = dynamic(` |
| 63 | `  () =&gt; import('@/components/interview/transcription-display').then((mod) =&gt; ({ default: mod.TranscriptionDisplay })),` |
| 64 | `  { ssr: false }` |
| 65 | `);` |
| 66 | `` |
| 67 | `const RoomControls = dynamic(` |
| 68 | `  () =&gt; import('@/components/interview/room-controls').then((mod) =&gt; ({ default: mod.RoomControls })),` |
| 69 | `  { ssr: false }` |
| 70 | `);` |
| 71 | `` |
| 72 | `export default function InterviewDetailPage() {` |
| 73 | `  const params = useParams();` |
| 74 | `  const interviewId = parseInt(params.id as string);` |
| 75 | `  const [isStarting, setIsStarting] = useState(false);` |
| 76 | `  const [voiceToken, setVoiceToken] = useState&lt;{ token: string; url: string } \| null&gt;(null);` |
| 77 | `  const [showVoiceVideo, setShowVoiceVideo] = useState(false);` |
| 78 | `  const [agentReady, setAgentReady] = useState(false);` |
| 79 | `  const [workspaceTab, setWorkspaceTab] = useState&lt;'code' \| 'problem' \| 'plan' \| 'hints'&gt;('plan');` |
| 80 | `  const [isMicMuted, setIsMicMuted] = useState(true);` |
| 81 | `  const [isCameraEnabled, setIsCameraEnabled] = useState(false);` |
| 82 | `  const [now, setNow] = useState(() =&gt; Date.now());` |
| 83 | `  const queryClient = useQueryClient();` |
| 84 | `` |
| 85 | `  useEffect(() =&gt; {` |
| 86 | `    const timer = window.setInterval(() =&gt; setNow(Date.now()), 1000);` |
| 87 | `    return () =&gt; window.clearInterval(timer);` |
| 88 | `  }, []);` |
| 89 | `  const { user } = useAuthStore();` |
| 90 | `` |
| 91 | `  // Use the custom LiveKit hook - handles all connection lifecycle` |
| 92 | `  const {` |
| 93 | `    room: roomInstance,` |
| 94 | `    state: roomState,` |
| 95 | `    isConnected,` |
| 96 | `    isConnecting,` |
| 97 | `    reconnect: reconnectRoom,` |
| 98 | `    error: roomError,` |
| 99 | `  } = useLiveKitRoom({` |
| 100 | `    token: voiceToken?.token \|\| null,` |
| 101 | `    url: voiceToken?.url \|\| null,` |
| 102 | `    onConnected: async (room) =&gt; {` |
| 103 | `      // Reset agent ready state when connecting to new room` |
| 104 | `      setAgentReady(false);` |
| 105 | `      ` |
| 106 | `      // Check if agent has audio tracks playing (agent is speaking)` |
| 107 | `      const checkAgentSpeaking = () =&gt; {` |
| 108 | `        for (const participant of room.remoteParticipants.values()) {` |
| 109 | `          // Check if participant has audio tracks` |
| 110 | `          for (const publication of participant.audioTrackPublications.values()) {` |
| 111 | `            if (publication.track && publication.track.mediaStreamTrack) {` |
| 112 | `              // Check if track is actually playing (has active media stream)` |
| 113 | `              const mediaStreamTrack = publication.track.mediaStreamTrack;` |
| 114 | `              if (mediaStreamTrack.readyState === 'live' && !mediaStreamTrack.muted) {` |
| 115 | `                setAgentReady(true);` |
| 116 | `                console.log('✅ Agent is speaking (audio track active)');` |
| 117 | `                return true;` |
| 118 | `              }` |
| 119 | `            }` |
| 120 | `          }` |
| 121 | `        }` |
| 122 | `        return false;` |
| 123 | `      };` |
| 124 | `      ` |
| 125 | `      // Listen for track subscribed events (when agent starts publishing audio)` |
| 126 | `      const handleTrackSubscribed = (track: any, publication: any, participant: any) =&gt; {` |
| 127 | `        if (track.kind === 'audio' && !participant.isLocal) {` |
| 128 | `          // Wait a bit for track to be ready` |
| 129 | `          setTimeout(() =&gt; {` |
| 130 | `            if (checkAgentSpeaking()) {` |
| 131 | `              room.off('trackSubscribed', handleTrackSubscribed);` |
| 132 | `            }` |
| 133 | `          }, 100);` |
| 134 | `        }` |
| 135 | `      };` |
| 136 | `      ` |
| 137 | `      room.on('trackSubscribed', handleTrackSubscribed);` |
| 138 | `      ` |
| 139 | `      // Check immediately` |
| 140 | `      if (!checkAgentSpeaking()) {` |
| 141 | `        // Also check periodically for agent audio (in case event was missed)` |
| 142 | `        const intervalId = setInterval(() =&gt; {` |
| 143 | `          if (checkAgentSpeaking()) {` |
| 144 | `            clearInterval(intervalId);` |
| 145 | `            room.off('trackSubscribed', handleTrackSubscribed);` |
| 146 | `          }` |
| 147 | `        }, 500);` |
| 148 | `        ` |
| 149 | `        // Cleanup interval after 30 seconds` |
| 150 | `        setTimeout(() =&gt; {` |
| 151 | `          clearInterval(intervalId);` |
| 152 | `          room.off('trackSubscribed', handleTrackSubscribed);` |
| 153 | `        }, 30000);` |
| 154 | `      }` |
| 155 | `      ` |
| 156 | `      console.log('Room connected, enabling tracks...');` |
| 157 | `      // Wait for engine to be ready` |
| 158 | `      await new Promise(resolve =&gt; setTimeout(resolve, 2000));` |
| 159 | `      ` |
| 160 | `      // Check camera permission before enabling` |
| 161 | `      try {` |
| 162 | `        const permissionStatus = await navigator.permissions.query({ ` |
| 163 | `          name: 'camera' as PermissionName ` |
| 164 | `        });` |
| 165 | `        console.log('Camera permission status:', permissionStatus.state);` |
| 166 | `        if (permissionStatus.state === 'denied') {` |
| 167 | `          console.warn('⚠️ Camera permission denied - video may not work');` |
| 168 | `          toast.warning('Camera permission denied. Please allow camera access in browser settings.');` |
| 169 | `        }` |
| 170 | `      } catch (error) {` |
| 171 | `        // Permissions API not supported or camera permission not queryable` |
| 172 | `        console.log('Could not query camera permission:', error);` |
| 173 | `      }` |
| 174 | `      ` |
| 175 | `      // Enable tracks with retry` |
| 176 | `      const enableTrackWithRetry = async (` |
| 177 | `        enableFn: () =&gt; Promise&lt;unknown&gt;,` |
| 178 | `        trackName: string,` |
| 179 | `        maxRetries = 3` |
| 180 | `      ) =&gt; {` |
| 181 | `        for (let attempt = 1; attempt &lt;= maxRetries; attempt++) {` |
| 182 | `          try {` |
| 183 | `            await enableFn();` |
| 184 | `            console.log(`${trackName} enabled successfully`);` |
| 185 | `            return true;` |
| 186 | `          } catch (error: unknown) {` |
| 187 | `            console.warn(`${trackName} enable attempt ${attempt} failed:`, error);` |
| 188 | `            if (attempt &lt; maxRetries) {` |
| 189 | `              await new Promise(resolve =&gt; setTimeout(resolve, 500 * Math.pow(2, attempt - 1)));` |
| 190 | `            }` |
| 191 | `          }` |
| 192 | `        }` |
| 193 | `        return false;` |
| 194 | `      };` |
| 195 | `` |
| 196 | `      // Enable microphone` |
| 197 | `      enableTrackWithRetry(` |
| 198 | `        () =&gt; room.localParticipant.setMicrophoneEnabled(true),` |
| 199 | `        'Microphone'` |
| 200 | `      ).catch(() =&gt; {});` |
| 201 | `` |
| 202 | `      // Wait before enabling camera` |
| 203 | `      await new Promise(resolve =&gt; setTimeout(resolve, 500));` |
| 204 | `` |
| 205 | `      // Enable camera (async - must await the promise)` |
| 206 | `      const cameraEnabled = await enableTrackWithRetry(` |
| 207 | `        () =&gt; room.localParticipant.setCameraEnabled(true),` |
| 208 | `        'Camera'` |
| 209 | `      );` |
| 210 | `      ` |
| 211 | `      if (!cameraEnabled) {` |
| 212 | `        console.error('Failed to enable camera after retries');` |
| 213 | `        toast.error('Failed to enable camera. Please check browser permissions.');` |
| 214 | `      }` |
| 215 | `    },` |
| 216 | `    onDisconnected: (reason) =&gt; {` |
| 217 | `      console.warn('Room disconnected:', reason);` |
| 218 | `      toast.warning('Room disconnected. Click reconnect to continue.');` |
| 219 | `    },` |
| 220 | `    onError: (error) =&gt; {` |
| 221 | `      console.error('Room connection error:', error);` |
| 222 | `      toast.error(`Connection failed: ${error.message}`);` |
| 223 | `    },` |
| 224 | `  });` |
| 225 | `` |
| 226 | `  // Fetch interview` |
| 227 | `  const { data: interview, isLoading } = useQuery&lt;Interview&gt;({` |
| 228 | `    queryKey: ['interview', interviewId],` |
| 229 | `    queryFn: () =&gt; interviewsApi.get(interviewId),` |
| 230 | `    enabled: !!interviewId,` |
| 231 | `    refetchInterval: (query) =&gt; {` |
| 232 | `      return query.state.data?.status === 'in_progress' ? 2000 : false;` |
| 233 | `    },` |
| 234 | `  });` |
| 235 | `` |
| 236 | `  useEffect(() =&gt; {` |
| 237 | `    if (interview?.status === 'in_progress') {` |
| 238 | `      setWorkspaceTab('code');` |
| 239 | `    }` |
| 240 | `  }, [interview?.status]);` |
| 241 | `` |
| 242 | `  const isCompleted = interview?.status === 'completed';` |
| 243 | `  const interviewDurationMinutes = interview?.duration_minutes ?? 45;` |
| 244 | `  const INTERVIEW_DURATION_SECONDS = interviewDurationMinutes * 60;` |
| 245 | `  const normalizeUtcTimestamp = (timestamp: string) =&gt;` |
| 246 | `    /(?:Z\|[+-]\d{2}:\d{2})$/.test(timestamp) ? timestamp : `${timestamp}Z`;` |
| 247 | `  const startedAtMs = interview?.started_at` |
| 248 | `    ? new Date(normalizeUtcTimestamp(interview.started_at)).getTime()` |
| 249 | `    : null;` |
| 250 | `  const elapsedSeconds = startedAtMs` |
| 251 | `    ? Math.max(0, Math.floor((now - startedAtMs) / 1000))` |
| 252 | `    : 0;` |
| 253 | `  const remainingSeconds = Math.max(0, INTERVIEW_DURATION_SECONDS - elapsedSeconds);` |
| 254 | `  const timeExpired = !!startedAtMs && remainingSeconds === 0;` |
| 255 | `  const canRespond = interview?.status === 'in_progress' && !timeExpired;` |
| 256 | `  const questionCount = interview?.conversation_history?.filter(` |
| 257 | `    (message) =&gt; message.role === 'assistant' && !!message.metadata?.question_record` |
| 258 | `  ).length ?? 0;` |
| 259 | `  const responseCount = interview?.conversation_history?.filter(` |
| 260 | `    (message) =&gt; message.role === 'user' && !!message.content.trim()` |
| 261 | `  ).length ?? 0;` |
| 262 | `  const exerciseHints = Array.isArray(interview?.sandbox?.hints_provided)` |
| 263 | `    ? interview.sandbox.hints_provided.filter(` |
| 264 | `        (hint): hint is string =&gt; typeof hint === 'string' && !!hint.trim()` |
| 265 | `      )` |
| 266 | `    : [];` |
| 267 | `` |
| 268 | `  const formatClock = (seconds: number) =&gt; {` |
| 269 | `    const minutes = Math.floor(seconds / 60);` |
| 270 | `    const remainder = seconds % 60;` |
| 271 | `    return `${minutes}:${remainder.toString().padStart(2, '0')}`;` |
| 272 | `  };` |
| 273 | `` |
| 274 | `  // The completed-interview report is generated on demand and polled while it` |
| 275 | `  // is being built in the background.` |
| 276 | `  const {` |
| 277 | `    data: reportEnvelope,` |
| 278 | `    isLoading: reportLoading,` |
| 279 | `    error: reportError,` |
| 280 | `    refetch: refetchReport,` |
| 281 | `    generateAsync: generateReportAsync,` |
| 282 | `    generateError,` |
| 283 | `    isStartingGeneration,` |
| 284 | `  } = useInterviewReport(interviewId, isCompleted);` |
| 285 | `` |
| 286 | `  // Get voice token mutation` |
| 287 | `  const voiceTokenMutation = useMutation({` |
| 288 | `    mutationFn: async () =&gt; {` |
| 289 | `      const roomName = `interview-${interviewId}`;` |
| 290 | `      const response = await voiceApi.getToken({` |
| 291 | `        room_name: roomName,` |
| 292 | `        participant_name: user?.full_name \|\| 'User',` |
| 293 | `        participant_identity: user?.id.toString() \|\| '',` |
| 294 | `        can_publish: true,` |
| 295 | `        can_subscribe: true,` |
| 296 | `      });` |
| 297 | `      return response;` |
| 298 | `    },` |
| 299 | `    onSuccess: (data) =&gt; {` |
| 300 | `      setVoiceToken({ token: data.token, url: data.url });` |
| 301 | `      setShowVoiceVideo(true);` |
| 302 | `      toast.success('Voice token obtained. Connecting to room...');` |
| 303 | `    },` |
| 304 | `    onError: (error: any) =&gt; {` |
| 305 | `      console.error('Failed to get voice token:', error);` |
| 306 | `    },` |
| 307 | `  });` |
| 308 | `` |
| 309 | `  // Start interview mutation` |
| 310 | `  const startMutation = useMutation({` |
| 311 | `    mutationFn: async () =&gt; {` |
| 312 | `      const data = await interviewsApi.start(interviewId);` |
| 313 | `      try {` |
| 314 | `        await voiceTokenMutation.mutateAsync();` |
| 315 | `      } catch (error) {` |
| 316 | `        console.warn('Voice token failed, continuing with text-only interview');` |
| 317 | `      }` |
| 318 | `      return data;` |
| 319 | `    },` |
| 320 | `    onSuccess: (data) =&gt; {` |
| 321 | `      queryClient.setQueryData(['interview', interviewId], data);` |
| 322 | `      setIsStarting(false);` |
| 323 | `      toast.success('Interview started!');` |
| 324 | `    },` |
| 325 | `    onError: (error: any) =&gt; {` |
| 326 | `      toast.error(error.message \|\| 'Failed to start interview');` |
| 327 | `      setIsStarting(false);` |
| 328 | `    },` |
| 329 | `  });` |
| 330 | `` |
| 331 | `  // Complete mutation` |
| 332 | `  const completeMutation = useMutation({` |
| 333 | `    mutationFn: () =&gt; interviewsApi.complete(interviewId),` |
| 334 | `    onSuccess: (data) =&gt; {` |
| 335 | `      queryClient.setQueryData(['interview', interviewId], data);` |
| 336 | `      toast.success('Interview completed!');` |
| 337 | `    },` |
| 338 | `    onError: (error: any) =&gt; {` |
| 339 | `      toast.error(error.message \|\| 'Failed to complete interview');` |
| 340 | `    },` |
| 341 | `  });` |
| 342 | `` |
| 343 | `  const handleStart = () =&gt; {` |
| 344 | `    setIsStarting(true);` |
| 345 | `    startMutation.mutate();` |
| 346 | `  };` |
| 347 | `` |
| 348 | `  const handleComplete = () =&gt; {` |
| 349 | `    if (timeExpired) {` |
| 350 | `      toast.warning(`The ${interviewDurationMinutes}-minute interview window has ended. Your interview is ready to submit.`);` |
| 351 | `    }` |
| 352 | `    if (confirm('Are you sure you want to complete this interview?')) {` |
| 353 | `      completeMutation.mutate();` |
| 354 | `    }` |
| 355 | `  };` |
| 356 | `` |
| 357 | `  const handleGenerateReport = async (force: boolean) =&gt; {` |
| 358 | `    try {` |
| 359 | `      const result = await generateReportAsync(force);` |
| 360 | `      if (result.status === 'generating') {` |
| 361 | `        toast.info('The intelligence report is being generated from your interview evidence.');` |
| 362 | `      } else if (result.status === 'insufficient_data') {` |
| 363 | `        toast.info('There was not enough substantive evidence for a scored report.');` |
| 364 | `      } else if (result.status === 'ready') {` |
| 365 | `        toast.success('The intelligence report is ready.');` |
| 366 | `      }` |
| 367 | `    } catch (error: any) {` |
| 368 | `      toast.error(error?.message \|\| 'Could not generate the intelligence report');` |
| 369 | `    }` |
| 370 | `  };` |
| 371 | `` |
| 372 | `  const handleRegenerateReport = () =&gt; {` |
| 373 | `    if (` |
| 374 | `      confirm(` |
| 375 | `        'Rebuild the report from the stored interview evidence? This replaces the current report.'` |
| 376 | `      )` |
| 377 | `    ) {` |
| 378 | `      void handleGenerateReport(true);` |
| 379 | `    }` |
| 380 | `  };` |
| 381 | `` |
| 382 | `  // Audio test function - triggers interviewer to speak` |
| 383 | `  const testAudio = async () =&gt; {` |
| 384 | `    console.log('testAudio called', { roomInstance: !!roomInstance, state: roomState, isConnected });` |
| 385 | `    ` |
| 386 | `    try {` |
| 387 | `      if (!roomInstance \|\| !isConnected) {` |
| 388 | `        toast.error('Not connected to room yet. Please wait for connection.');` |
| 389 | `        return;` |
| 390 | `      }` |
| 391 | `` |
| 392 | `      // Request microphone permission first (browser requirement)` |
| 393 | `      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });` |
| 394 | `      stream.getTracks().forEach(track =&gt; track.stop()); // Stop immediately, we just needed permission` |
| 395 | `` |
| 396 | `      // Send test audio request to interviewer via data channel` |
| 397 | `      const testMessage = JSON.stringify({ type: 'test_audio' });` |
| 398 | `      await roomInstance.localParticipant.publishData(` |
| 399 | `        new TextEncoder().encode(testMessage),` |
| 400 | `        { reliable: true }` |
| 401 | `      );` |
| 402 | `` |
| 403 | `      toast.info('Sent test request to interviewer. Listen for greeting...');` |
| 404 | `      ` |
| 405 | `      // Check if interviewer audio tracks are available` |
| 406 | `      let hasAudioTracks = false;` |
| 407 | `      for (const participant of roomInstance.remoteParticipants.values()) {` |
| 408 | `        const audioPublications = Array.from(participant.trackPublications.values()).filter(` |
| 409 | `          pub =&gt; pub.kind === 'audio' && pub.isSubscribed` |
| 410 | `        );` |
| 411 | `        if (audioPublications.length &gt; 0) {` |
| 412 | `          hasAudioTracks = true;` |
| 413 | `          break;` |
| 414 | `        }` |
| 415 | `      }` |
| 416 | `` |
| 417 | `      if (!hasAudioTracks) {` |
| 418 | `        toast.warning('Waiting for interviewer audio tracks. The interviewer should speak shortly...');` |
| 419 | `      }` |
| 420 | `    } catch (error: any) {` |
| 421 | `      console.error('Audio test failed:', error);` |
| 422 | `      toast.error(` |
| 423 | `        error.name === 'NotAllowedError'` |
| 424 | `          ? 'Please allow microphone access to test audio'` |
| 425 | `          : `Audio test failed: ${error.message}`` |
| 426 | `      );` |
| 427 | `    }` |
| 428 | `  };` |
| 429 | `` |
| 430 | `  if (isLoading) {` |
| 431 | `    return (` |
| 432 | `      &lt;div className="h-[calc(100vh-65px)] flex flex-col"&gt;` |
| 433 | `        &lt;Skeleton className="h-16 w-full" /&gt;` |
| 434 | `        &lt;div className="flex-1 flex"&gt;` |
| 435 | `          &lt;Skeleton className="w-96 h-full" /&gt;` |
| 436 | `          &lt;Skeleton className="flex-1 h-full" /&gt;` |
| 437 | `        &lt;/div&gt;` |
| 438 | `      &lt;/div&gt;` |
| 439 | `    );` |
| 440 | `  }` |
| 441 | `` |
| 442 | `  if (!interview) {` |
| 443 | `    return (` |
| 444 | `      &lt;div className="h-[calc(100vh-65px)] flex items-center justify-center"&gt;` |
| 445 | `        &lt;Card&gt;` |
| 446 | `          &lt;CardContent className="py-12 text-center"&gt;` |
| 447 | `            &lt;p className="text-muted-foreground"&gt;Interview not found&lt;/p&gt;` |
| 448 | `            &lt;Button asChild className="mt-4" variant="outline"&gt;` |
| 449 | `              &lt;Link href="/dashboard/interviews"&gt;Back to Interviews&lt;/Link&gt;` |
| 450 | `            &lt;/Button&gt;` |
| 451 | `          &lt;/CardContent&gt;` |
| 452 | `        &lt;/Card&gt;` |
| 453 | `      &lt;/div&gt;` |
| 454 | `    );` |
| 455 | `  }` |
| 456 | `` |
| 457 | `  return (` |
| 458 | `    &lt;div className="h-[calc(100vh-65px)] flex flex-col"&gt;` |
| 459 | `      &lt;div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#344338] bg-[#172219] px-3 py-3 text-white sm:px-5"&gt;` |
| 460 | `        &lt;div className="flex min-w-0 items-center gap-2 sm:gap-4"&gt;` |
| 461 | `          &lt;Button variant="ghost" size="sm" className="shrink-0 text-white hover:bg-white/10 hover:text-white" asChild&gt;` |
| 462 | `            &lt;Link href="/dashboard/interviews"&gt;` |
| 463 | `              &lt;ArrowLeft className="mr-2 h-4 w-4" /&gt;` |
| 464 | `              Back` |
| 465 | `            &lt;/Link&gt;` |
| 466 | `          &lt;/Button&gt;` |
| 467 | `          &lt;div className="min-w-0"&gt;` |
| 468 | `            &lt;h1 className="truncate text-base font-semibold sm:text-lg"&gt;{interview.title}&lt;/h1&gt;` |
| 469 | `            &lt;p className="mt-0.5 truncate text-[11px] capitalize text-white/60 sm:text-xs"&gt;` |
| 470 | `              {interview.question_style ?? 'mixed'} interview` |
| 471 | `              &lt;span className="px-1.5"&gt;·&lt;/span&gt;` |
| 472 | `              {interviewDurationMinutes} minutes` |
| 473 | `              &lt;span className="px-1.5"&gt;·&lt;/span&gt;` |
| 474 | `              {questionCount} questions` |
| 475 | `              &lt;span className="px-1.5"&gt;·&lt;/span&gt;` |
| 476 | `              {responseCount} responses` |
| 477 | `            &lt;/p&gt;` |
| 478 | `          &lt;/div&gt;` |
| 479 | `        &lt;/div&gt;` |
| 480 | `        &lt;div className="flex flex-wrap items-center justify-end gap-2"&gt;` |
| 481 | `          {canRespond && showVoiceVideo && (` |
| 482 | `            &lt;span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90"&gt;` |
| 483 | `              {isConnected ? &lt;Wifi className="h-3.5 w-3.5 text-emerald-300" /&gt; : &lt;WifiOff className="h-3.5 w-3.5 text-amber-300" /&gt;}` |
| 484 | `              {isConnected ? 'Room connected' : isConnecting ? 'Connecting' : 'Room offline'}` |
| 485 | `            &lt;/span&gt;` |
| 486 | `          )}` |
| 487 | `          {canRespond && isConnected && (` |
| 488 | `            &lt;&gt;` |
| 489 | `              &lt;span` |
| 490 | `                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90"` |
| 491 | `                title={isMicMuted ? 'Microphone muted' : 'Microphone on'}` |
| 492 | `              &gt;` |
| 493 | `                {isMicMuted ? &lt;MicOff className="h-3.5 w-3.5 text-amber-300" /&gt; : &lt;Mic className="h-3.5 w-3.5 text-emerald-300" /&gt;}` |
| 494 | `                &lt;span className="hidden sm:inline"&gt;{isMicMuted ? 'Muted' : 'Mic on'}&lt;/span&gt;` |
| 495 | `              &lt;/span&gt;` |
| 496 | `              &lt;span` |
| 497 | `                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90"` |
| 498 | `                title={isCameraEnabled ? 'Camera on' : 'Camera off'}` |
| 499 | `              &gt;` |
| 500 | `                {isCameraEnabled ? &lt;Camera className="h-3.5 w-3.5 text-emerald-300" /&gt; : &lt;CameraOff className="h-3.5 w-3.5 text-amber-300" /&gt;}` |
| 501 | `                &lt;span className="hidden sm:inline"&gt;{isCameraEnabled ? 'Camera on' : 'Camera off'}&lt;/span&gt;` |
| 502 | `              &lt;/span&gt;` |
| 503 | `            &lt;/&gt;` |
| 504 | `          )}` |
| 505 | `          {canRespond && (` |
| 506 | `            &lt;div className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold ${timeExpired \|\| remainingSeconds &lt;= 60 ? 'border-red-300/40 bg-red-500/15 text-red-100' : remainingSeconds &lt;= 300 ? 'border-amber-300/40 bg-amber-500/15 text-amber-100' : 'border-white/15 bg-white/10 text-white'}`}&gt;` |
| 507 | `              &lt;Clock3 className="h-4 w-4" /&gt;` |
| 508 | `              &lt;span&gt;{timeExpired ? 'Time ended' : formatClock(remainingSeconds)}&lt;/span&gt;` |
| 509 | `            &lt;/div&gt;` |
| 510 | `          )}` |
| 511 | `          {interview.status === 'pending' && (` |
| 512 | `            &lt;Button` |
| 513 | `              onClick={handleStart}` |
| 514 | `              disabled={isStarting \|\| startMutation.isPending}` |
| 515 | `            &gt;` |
| 516 | `              {isStarting \|\| startMutation.isPending ? (` |
| 517 | `                &lt;&gt;` |
| 518 | `                  &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 519 | `                  Starting...` |
| 520 | `                &lt;/&gt;` |
| 521 | `              ) : (` |
| 522 | `                &lt;&gt;` |
| 523 | `                  &lt;Play className="mr-2 h-4 w-4" /&gt;` |
| 524 | `                  Start Interview` |
| 525 | `                &lt;/&gt;` |
| 526 | `              )}` |
| 527 | `            &lt;/Button&gt;` |
| 528 | `          )}` |
| 529 | `          {canRespond && !showVoiceVideo && (` |
| 530 | `            &lt;Button` |
| 531 | `              variant="outline"` |
| 532 | `              onClick={() =&gt; voiceTokenMutation.mutate()}` |
| 533 | `              disabled={voiceTokenMutation.isPending}` |
| 534 | `            &gt;` |
| 535 | `              {voiceTokenMutation.isPending ? (` |
| 536 | `                &lt;&gt;` |
| 537 | `                  &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 538 | `                  Connecting...` |
| 539 | `                &lt;/&gt;` |
| 540 | `              ) : (` |
| 541 | `                &lt;&gt;` |
| 542 | `                  &lt;Video className="mr-2 h-4 w-4" /&gt;` |
| 543 | `                  Enable Video` |
| 544 | `                &lt;/&gt;` |
| 545 | `              )}` |
| 546 | `            &lt;/Button&gt;` |
| 547 | `          )}` |
| 548 | `          {canRespond && showVoiceVideo && (` |
| 549 | `            &lt;&gt;` |
| 550 | `              {isConnecting && (` |
| 551 | `                &lt;Button variant="outline" disabled&gt;` |
| 552 | `                  &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 553 | `                  Connecting...` |
| 554 | `                &lt;/Button&gt;` |
| 555 | `              )}` |
| 556 | `              {roomState === 'disconnected' && (` |
| 557 | `                &lt;Button` |
| 558 | `                  variant="default"` |
| 559 | `                  onClick={reconnectRoom}` |
| 560 | `                  title="Reconnect to room"` |
| 561 | `                  disabled={isConnecting}` |
| 562 | `                &gt;` |
| 563 | `                  {isConnecting ? (` |
| 564 | `                    &lt;&gt;` |
| 565 | `                      &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 566 | `                      Reconnecting...` |
| 567 | `                    &lt;/&gt;` |
| 568 | `                  ) : (` |
| 569 | `                    &lt;&gt;` |
| 570 | `                      &lt;RefreshCw className="mr-2 h-4 w-4" /&gt;` |
| 571 | `                      Reconnect` |
| 572 | `                    &lt;/&gt;` |
| 573 | `                  )}` |
| 574 | `                &lt;/Button&gt;` |
| 575 | `              )}` |
| 576 | `              {isConnected && roomInstance && (` |
| 577 | `                &lt;Button` |
| 578 | `                  variant="outline"` |
| 579 | `                  onClick={testAudio}` |
| 580 | `                  title="Test audio playback"` |
| 581 | `                &gt;` |
| 582 | `                  &lt;Volume2 className="mr-2 h-4 w-4" /&gt;` |
| 583 | `                  Test Audio` |
| 584 | `                &lt;/Button&gt;` |
| 585 | `              )}` |
| 586 | `            &lt;/&gt;` |
| 587 | `          )}` |
| 588 | `          {canRespond && (` |
| 589 | `            &lt;Button` |
| 590 | `              variant="outline"` |
| 591 | `              onClick={handleComplete}` |
| 592 | `              disabled={completeMutation.isPending}` |
| 593 | `            &gt;` |
| 594 | `              {completeMutation.isPending ? (` |
| 595 | `                &lt;&gt;` |
| 596 | `                  &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 597 | `                  Completing...` |
| 598 | `                &lt;/&gt;` |
| 599 | `              ) : (` |
| 600 | `                &lt;&gt;` |
| 601 | `                  &lt;CheckCircle2 className="mr-2 h-4 w-4" /&gt;` |
| 602 | `                  Complete` |
| 603 | `                &lt;/&gt;` |
| 604 | `              )}` |
| 605 | `            &lt;/Button&gt;` |
| 606 | `          )}` |
| 607 | `        &lt;/div&gt;` |
| 608 | `      &lt;/div&gt;` |
| 609 | `` |
| 610 | `      {/* Disconnect Banner - Always visible at top when disconnected */}` |
| 611 | `      {showVoiceVideo && roomState === 'disconnected' && (` |
| 612 | `        &lt;div className="bg-destructive text-white px-4 py-3 flex items-center justify-between border-b border-destructive/20 shadow-lg"&gt;` |
| 613 | `          &lt;div className="flex items-center space-x-3"&gt;` |
| 614 | `            &lt;AlertCircle className="h-5 w-5 shrink-0" /&gt;` |
| 615 | `            &lt;div&gt;` |
| 616 | `              &lt;p className="font-semibold text-sm"&gt;Room Disconnected&lt;/p&gt;` |
| 617 | `              &lt;p className="text-xs text-destructive-foreground/80"&gt;` |
| 618 | `                Your connection to the interview room has been lost. Click reconnect to continue.` |
| 619 | `              &lt;/p&gt;` |
| 620 | `            &lt;/div&gt;` |
| 621 | `          &lt;/div&gt;` |
| 622 | `          &lt;Button ` |
| 623 | `            size="sm" ` |
| 624 | `            variant="secondary"` |
| 625 | `            className="bg-white text-destructive hover:bg-white/90 font-semibold"` |
| 626 | `            onClick={reconnectRoom}` |
| 627 | `            disabled={isConnecting}` |
| 628 | `          &gt;` |
| 629 | `            {isConnecting ? (` |
| 630 | `              &lt;&gt;` |
| 631 | `                &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 632 | `                Reconnecting...` |
| 633 | `              &lt;/&gt;` |
| 634 | `            ) : (` |
| 635 | `              &lt;&gt;` |
| 636 | `                &lt;RefreshCw className="mr-2 h-4 w-4" /&gt;` |
| 637 | `                Reconnect Now` |
| 638 | `              &lt;/&gt;` |
| 639 | `            )}` |
| 640 | `          &lt;/Button&gt;` |
| 641 | `        &lt;/div&gt;` |
| 642 | `      )}` |
| 643 | `` |
| 644 | `      {timeExpired && !isCompleted && (` |
| 645 | `        &lt;div className="flex items-center justify-between border-b border-red-200 bg-red-50 px-5 py-3 text-red-800"&gt;` |
| 646 | `          &lt;div className="flex items-center gap-2"&gt;` |
| 647 | `            &lt;AlertCircle className="h-4 w-4" /&gt;` |
| 648 | `            &lt;span className="text-sm font-semibold"&gt;The {interviewDurationMinutes}-minute interview window has ended.&lt;/span&gt;` |
| 649 | `          &lt;/div&gt;` |
| 650 | `          &lt;Button size="sm" variant="destructive" onClick={handleComplete} disabled={completeMutation.isPending}&gt;` |
| 651 | `            Submit interview` |
| 652 | `          &lt;/Button&gt;` |
| 653 | `        &lt;/div&gt;` |
| 654 | `      )}` |
| 655 | `` |
| 656 | `      {/* Main Content Area */}` |
| 657 | `      &lt;div className="flex flex-1 min-h-0 flex-col overflow-y-auto md:flex-row md:overflow-hidden"&gt;` |
| 658 | `        {isCompleted ? (` |
| 659 | `          &lt;div className="flex-1 overflow-y-auto"&gt;` |
| 660 | `            {reportLoading ? (` |
| 661 | `              &lt;ReportLoadingState /&gt;` |
| 662 | `            ) : reportError ? (` |
| 663 | `              &lt;ReportFetchErrorState` |
| 664 | `                error={reportError as Error}` |
| 665 | `                onRetry={() =&gt; void refetchReport()}` |
| 666 | `              /&gt;` |
| 667 | `            ) : !reportEnvelope ? (` |
| 668 | `              &lt;ReportLoadingState /&gt;` |
| 669 | `            ) : reportEnvelope.status === 'ready' && reportEnvelope.report ? (` |
| 670 | `              &lt;InterviewIntelligenceReportView` |
| 671 | `                report={reportEnvelope.report}` |
| 672 | `                transcript={interview.conversation_history}` |
| 673 | `                onRegenerate={handleRegenerateReport}` |
| 674 | `                isRegenerating={isStartingGeneration}` |
| 675 | `              /&gt;` |
| 676 | `            ) : reportEnvelope.status === 'generating' ? (` |
| 677 | `              &lt;ReportGeneratingState interview={interview} /&gt;` |
| 678 | `            ) : reportEnvelope.status === 'insufficient_data' ? (` |
| 679 | `              &lt;ReportInsufficientState` |
| 680 | `                envelope={reportEnvelope}` |
| 681 | `                interview={interview}` |
| 682 | `                onRegenerate={() =&gt; void handleGenerateReport(true)}` |
| 683 | `                isRegenerating={isStartingGeneration}` |
| 684 | `              /&gt;` |
| 685 | `            ) : reportEnvelope.status === 'failed' ? (` |
| 686 | `              &lt;ReportFailedState` |
| 687 | `                envelope={reportEnvelope}` |
| 688 | `                onRetry={() =&gt; void handleGenerateReport(false)}` |
| 689 | `                isRetrying={isStartingGeneration}` |
| 690 | `              /&gt;` |
| 691 | `            ) : (` |
| 692 | `              &lt;ReportIntroState` |
| 693 | `                interview={interview}` |
| 694 | `                onGenerate={() =&gt; void handleGenerateReport(false)}` |
| 695 | `                isStarting={isStartingGeneration}` |
| 696 | `                error={generateError?.message ?? null}` |
| 697 | `              /&gt;` |
| 698 | `            )}` |
| 699 | `          &lt;/div&gt;` |
| 700 | `        ) : (` |
| 701 | `          &lt;&gt;` |
| 702 | `            {/* Left Side - 1/3 width (Video Area + Transcription) */}` |
| 703 | `            &lt;div className="flex min-h-[360px] w-full shrink-0 flex-col border-b border-border md:min-h-0 md:w-1/3 md:border-b-0 md:border-r"&gt;` |
| 704 | `              {/* Connection Status Banner */}` |
| 705 | `              {showVoiceVideo && roomState === 'disconnected' && (` |
| 706 | `                &lt;div className="bg-destructive/10 border-b border-destructive/20 px-4 py-3 flex items-center justify-between"&gt;` |
| 707 | `                  &lt;div className="flex items-center space-x-2"&gt;` |
| 708 | `                    &lt;AlertCircle className="h-5 w-5 text-destructive" /&gt;` |
| 709 | `                    &lt;span className="text-sm font-medium text-destructive"&gt;Room disconnected. Click reconnect to continue.&lt;/span&gt;` |
| 710 | `                  &lt;/div&gt;` |
| 711 | `                  &lt;Button ` |
| 712 | `                    size="sm" ` |
| 713 | `                    variant="default"` |
| 714 | `                    className="bg-destructive hover:bg-destructive/90 text-white"` |
| 715 | `                    onClick={reconnectRoom}` |
| 716 | `                    disabled={isConnecting}` |
| 717 | `                  &gt;` |
| 718 | `                    {isConnecting ? (` |
| 719 | `                      &lt;&gt;` |
| 720 | `                        &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 721 | `                        Reconnecting...` |
| 722 | `                      &lt;/&gt;` |
| 723 | `                    ) : (` |
| 724 | `                      &lt;&gt;` |
| 725 | `                        &lt;RefreshCw className="mr-2 h-4 w-4" /&gt;` |
| 726 | `                        Reconnect` |
| 727 | `                      &lt;/&gt;` |
| 728 | `                    )}` |
| 729 | `                  &lt;/Button&gt;` |
| 730 | `                &lt;/div&gt;` |
| 731 | `              )}` |
| 732 | `              {showVoiceVideo && isConnecting && (` |
| 733 | `                &lt;div className="bg-blue-500/10 border-b border-blue-500/20 px-4 py-2 flex items-center justify-between"&gt;` |
| 734 | `                  &lt;div className="flex items-center space-x-2"&gt;` |
| 735 | `                    &lt;Loader2 className="h-4 w-4 animate-spin text-blue-600" /&gt;` |
| 736 | `                    &lt;span className="text-sm text-blue-600"&gt;Connecting to room...&lt;/span&gt;` |
| 737 | `                  &lt;/div&gt;` |
| 738 | `                &lt;/div&gt;` |
| 739 | `              )}` |
| 740 | `              {/* Show "Interviewer is preparing" when connected but agent not ready yet */}` |
| 741 | `              {showVoiceVideo && isConnected && roomInstance && !agentReady && (` |
| 742 | `                &lt;div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between"&gt;` |
| 743 | `                  &lt;div className="flex items-center space-x-2"&gt;` |
| 744 | `                    &lt;Loader2 className="h-4 w-4 animate-spin text-amber-600" /&gt;` |
| 745 | `                    &lt;span className="text-sm text-amber-700"&gt;Interviewer is preparing... Please wait a moment.&lt;/span&gt;` |
| 746 | `                  &lt;/div&gt;` |
| 747 | `                &lt;/div&gt;` |
| 748 | `              )}` |
| 749 | `              ` |
| 750 | `              {canRespond && showVoiceVideo && voiceToken ? (` |
| 751 | `            &lt;&gt;` |
| 752 | `              {/* Top Row: Participant Video \| Interviewer Avatar side by side */}` |
| 753 | `              &lt;div className="h-64 p-4 grid grid-cols-2 gap-4"&gt;` |
| 754 | `                {/* Left Column: Participant Video */}` |
| 755 | `                &lt;ParticipantVideo ` |
| 756 | `                  room={roomInstance} ` |
| 757 | `                  userName={user?.full_name \|\| 'You'}` |
| 758 | `                  isMicMuted={isMicMuted}` |
| 759 | `                /&gt;` |
| 760 | `                ` |
| 761 | `                {/* Right Column: Interviewer Avatar with Waves */}` |
| 762 | `                &lt;AvatarWithWaves room={roomInstance} /&gt;` |
| 763 | `              &lt;/div&gt;` |
| 764 | `              ` |
| 765 | `              {/* Room Controls (Mute/Video) - Only show when connected */}` |
| 766 | `              {isConnected && (` |
| 767 | `                &lt;div className="px-4 pb-2"&gt;` |
| 768 | `                  &lt;RoomControls` |
| 769 | `                    room={roomInstance}` |
| 770 | `                    onMuteChange={setIsMicMuted}` |
| 771 | `                    onVideoChange={setIsCameraEnabled}` |
| 772 | `                  /&gt;` |
| 773 | `                &lt;/div&gt;` |
| 774 | `              )}` |
| 775 | `              ` |
| 776 | `              {/* Conversation, live transcription, and private notes */}` |
| 777 | `              &lt;div className="flex-1 min-h-0 p-4 pt-0"&gt;` |
| 778 | `                &lt;TranscriptionDisplay` |
| 779 | `                  room={roomInstance}` |
| 780 | `                  interviewId={interviewId}` |
| 781 | `                  conversationHistory={interview.conversation_history}` |
| 782 | `                /&gt;` |
| 783 | `              &lt;/div&gt;` |
| 784 | `            &lt;/&gt;` |
| 785 | `          ) : (` |
| 786 | `            &lt;div className="flex-1 flex flex-col p-4 space-y-4"&gt;` |
| 787 | `              {/* Placeholder state */}` |
| 788 | `              &lt;div className="h-64 grid grid-cols-2 gap-4"&gt;` |
| 789 | `                &lt;Card className="flex items-center justify-center"&gt;` |
| 790 | `                  &lt;CardContent className="text-center"&gt;` |
| 791 | `                    &lt;p className="text-sm font-medium mb-2"&gt;Your Video&lt;/p&gt;` |
| 792 | `                    &lt;p className="text-xs text-muted-foreground"&gt;` |
| 793 | `                      {canRespond ? 'Enable video to start' : 'Start interview to begin'}` |
| 794 | `                    &lt;/p&gt;` |
| 795 | `                  &lt;/CardContent&gt;` |
| 796 | `                &lt;/Card&gt;` |
| 797 | `                    &lt;Card className="flex items-center justify-center bg-primary/5"&gt;` |
| 798 | `                      &lt;CardContent className="text-center"&gt;` |
| 799 | `                        &lt;p className="text-sm font-medium mb-2"&gt;Interviewer&lt;/p&gt;` |
| 800 | `                        &lt;p className="text-xs text-muted-foreground"&gt;Will appear when connected&lt;/p&gt;` |
| 801 | `                      &lt;/CardContent&gt;` |
| 802 | `                    &lt;/Card&gt;` |
| 803 | `              &lt;/div&gt;` |
| 804 | `              ` |
| 805 | `              {canRespond && !showVoiceVideo && (` |
| 806 | `                &lt;div className="flex justify-center"&gt;` |
| 807 | `                  &lt;Button` |
| 808 | `                    onClick={() =&gt; voiceTokenMutation.mutate()}` |
| 809 | `                    disabled={voiceTokenMutation.isPending}` |
| 810 | `                  &gt;` |
| 811 | `                    {voiceTokenMutation.isPending ? (` |
| 812 | `                      &lt;&gt;` |
| 813 | `                        &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 814 | `                        Connecting...` |
| 815 | `                      &lt;/&gt;` |
| 816 | `                    ) : (` |
| 817 | `                      &lt;&gt;` |
| 818 | `                        &lt;Video className="mr-2 h-4 w-4" /&gt;` |
| 819 | `                        Enable Video` |
| 820 | `                      &lt;/&gt;` |
| 821 | `                    )}` |
| 822 | `                  &lt;/Button&gt;` |
| 823 | `                &lt;/div&gt;` |
| 824 | `              )}` |
| 825 | `              ` |
| 826 | `              &lt;div className="flex-1"&gt;` |
| 827 | `                {canRespond ? (` |
| 828 | `                  &lt;TranscriptionDisplay` |
| 829 | `                    room={roomInstance}` |
| 830 | `                    interviewId={interviewId}` |
| 831 | `                    conversationHistory={interview.conversation_history}` |
| 832 | `                  /&gt;` |
| 833 | `                ) : (` |
| 834 | `                  &lt;Card className="h-full"&gt;` |
| 835 | `                    &lt;CardContent className="flex h-full items-center justify-center"&gt;` |
| 836 | `                      &lt;p className="text-center text-sm text-muted-foreground"&gt;` |
| 837 | `                        Conversation and live transcript will appear here once the interview starts.` |
| 838 | `                      &lt;/p&gt;` |
| 839 | `                    &lt;/CardContent&gt;` |
| 840 | `                  &lt;/Card&gt;` |
| 841 | `                )}` |
| 842 | `              &lt;/div&gt;` |
| 843 | `            &lt;/div&gt;` |
| 844 | `              )}` |
| 845 | `            &lt;/div&gt;` |
| 846 | `` |
| 847 | `            {/* Right Side - detailed plan before start; keep the editor mounted while switching tabs. */}` |
| 848 | `            &lt;div className="flex h-[70vh] w-full min-w-0 shrink-0 flex-col p-4 md:h-full md:w-2/3"&gt;` |
| 849 | `              {canRespond ? (` |
| 850 | `                &lt;div` |
| 851 | `                  role="tablist"` |
| 852 | `                  aria-label="Interview workspace"` |
| 853 | `                  onKeyDown={(event) =&gt; {` |
| 854 | `                    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;` |
| 855 | `                    const tabs = Array.from(event.currentTarget.querySelectorAll&lt;HTMLButtonElement&gt;('[role="tab"]'));` |
| 856 | `                    const currentIndex = tabs.findIndex((tab) =&gt; tab === document.activeElement);` |
| 857 | `                    if (currentIndex &lt; 0) return;` |
| 858 | `                    event.preventDefault();` |
| 859 | `                    const nextIndex = event.key === 'Home'` |
| 860 | `                      ? 0` |
| 861 | `                      : event.key === 'End'` |
| 862 | `                        ? tabs.length - 1` |
| 863 | `                        : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;` |
| 864 | `                    tabs[nextIndex].focus();` |
| 865 | `                    tabs[nextIndex].click();` |
| 866 | `                  }}` |
| 867 | `                  className="mb-3 inline-flex max-w-full w-fit shrink-0 gap-1 overflow-x-auto rounded-lg border border-border bg-muted/40 p-1"` |
| 868 | `                &gt;` |
| 869 | `                  &lt;button` |
| 870 | `                    id="interview-code-tab"` |
| 871 | `                    type="button"` |
| 872 | `                    role="tab"` |
| 873 | `                    aria-selected={workspaceTab === 'code'}` |
| 874 | `                    tabIndex={workspaceTab === 'code' ? 0 : -1}` |
| 875 | `                    aria-controls="interview-code-panel"` |
| 876 | `                    onClick={() =&gt; setWorkspaceTab('code')}` |
| 877 | `                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${` |
| 878 | `                      workspaceTab === 'code' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'` |
| 879 | `                    }`}` |
| 880 | `                  &gt;` |
| 881 | `                    &lt;Code2 className="h-4 w-4" /&gt;` |
| 882 | `                    Code` |
| 883 | `                  &lt;/button&gt;` |
| 884 | `                  &lt;button` |
| 885 | `                    id="interview-problem-tab"` |
| 886 | `                    type="button"` |
| 887 | `                    role="tab"` |
| 888 | `                    aria-selected={workspaceTab === 'problem'}` |
| 889 | `                    tabIndex={workspaceTab === 'problem' ? 0 : -1}` |
| 890 | `                    aria-controls="interview-problem-panel"` |
| 891 | `                    onClick={() =&gt; setWorkspaceTab('problem')}` |
| 892 | `                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${` |
| 893 | `                      workspaceTab === 'problem' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'` |
| 894 | `                    }`}` |
| 895 | `                  &gt;` |
| 896 | `                    &lt;BookOpen className="h-4 w-4" /&gt;` |
| 897 | `                    Problem` |
| 898 | `                  &lt;/button&gt;` |
| 899 | `                  &lt;button` |
| 900 | `                    id="interview-plan-tab"` |
| 901 | `                    type="button"` |
| 902 | `                    role="tab"` |
| 903 | `                    aria-selected={workspaceTab === 'plan'}` |
| 904 | `                    tabIndex={workspaceTab === 'plan' ? 0 : -1}` |
| 905 | `                    aria-controls="interview-plan-panel"` |
| 906 | `                    onClick={() =&gt; setWorkspaceTab('plan')}` |
| 907 | `                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${` |
| 908 | `                      workspaceTab === 'plan' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'` |
| 909 | `                    }`}` |
| 910 | `                  &gt;` |
| 911 | `                    &lt;ListChecks className="h-4 w-4" /&gt;` |
| 912 | `                    Plan` |
| 913 | `                  &lt;/button&gt;` |
| 914 | `                  {exerciseHints.length &gt; 0 && (` |
| 915 | `                    &lt;button` |
| 916 | `                      id="interview-hints-tab"` |
| 917 | `                      type="button"` |
| 918 | `                      role="tab"` |
| 919 | `                      aria-selected={workspaceTab === 'hints'}` |
| 920 | `                      tabIndex={workspaceTab === 'hints' ? 0 : -1}` |
| 921 | `                      aria-controls="interview-hints-panel"` |
| 922 | `                      onClick={() =&gt; setWorkspaceTab('hints')}` |
| 923 | `                      className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${` |
| 924 | `                        workspaceTab === 'hints' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'` |
| 925 | `                      }`}` |
| 926 | `                    &gt;` |
| 927 | `                      &lt;Lightbulb className="h-4 w-4" /&gt;` |
| 928 | `                      Hints` |
| 929 | `                    &lt;/button&gt;` |
| 930 | `                  )}` |
| 931 | `                &lt;/div&gt;` |
| 932 | `              ) : null}` |
| 933 | `              &lt;div className="min-h-0 flex-1"&gt;` |
| 934 | `                {canRespond ? (` |
| 935 | `                  &lt;&gt;` |
| 936 | `                    &lt;div` |
| 937 | `                      id="interview-code-panel"` |
| 938 | `                      role="tabpanel"` |
| 939 | `                      aria-labelledby="interview-code-tab"` |
| 940 | `                      hidden={workspaceTab !== 'code'}` |
| 941 | `                      className="h-full min-h-0"` |
| 942 | `                    &gt;` |
| 943 | `                      &lt;CodeSandbox interviewId={interviewId} /&gt;` |
| 944 | `                    &lt;/div&gt;` |
| 945 | `                    &lt;div` |
| 946 | `                      id="interview-problem-panel"` |
| 947 | `                      role="tabpanel"` |
| 948 | `                      aria-labelledby="interview-problem-tab"` |
| 949 | `                      hidden={workspaceTab !== 'problem'}` |
| 950 | `                      className="h-full min-h-0"` |
| 951 | `                    &gt;` |
| 952 | `                      &lt;ProblemPanel sandbox={interview.sandbox} /&gt;` |
| 953 | `                    &lt;/div&gt;` |
| 954 | `                    &lt;div` |
| 955 | `                      id="interview-plan-panel"` |
| 956 | `                      role="tabpanel"` |
| 957 | `                      aria-labelledby="interview-plan-tab"` |
| 958 | `                      hidden={workspaceTab !== 'plan'}` |
| 959 | `                      className="h-full min-h-0"` |
| 960 | `                    &gt;` |
| 961 | `                      &lt;InterviewPlanPanel` |
| 962 | `                        interviewTitle={interview.title}` |
| 963 | `                        questionStyle={interview.question_style}` |
| 964 | `                        durationMinutes={interviewDurationMinutes}` |
| 965 | `                        interviewStatus={interview.status}` |
| 966 | `                        elapsedSeconds={elapsedSeconds}` |
| 967 | `                        remainingSeconds={remainingSeconds}` |
| 968 | `                      /&gt;` |
| 969 | `                    &lt;/div&gt;` |
| 970 | `                    {exerciseHints.length &gt; 0 && (` |
| 971 | `                      &lt;div` |
| 972 | `                        id="interview-hints-panel"` |
| 973 | `                        role="tabpanel"` |
| 974 | `                        aria-labelledby="interview-hints-tab"` |
| 975 | `                        hidden={workspaceTab !== 'hints'}` |
| 976 | `                        className="h-full min-h-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"` |
| 977 | `                      &gt;` |
| 978 | `                        &lt;div className="mb-5 flex items-center gap-3"&gt;` |
| 979 | `                          &lt;span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"&gt;` |
| 980 | `                            &lt;Lightbulb className="h-4 w-4" /&gt;` |
| 981 | `                          &lt;/span&gt;` |
| 982 | `                          &lt;div&gt;` |
| 983 | `                            &lt;h2 className="text-sm font-semibold text-slate-900"&gt;Interviewer hints&lt;/h2&gt;` |
| 984 | `                            &lt;p className="mt-0.5 text-xs text-slate-500"&gt;Hints already shared by the interviewer&lt;/p&gt;` |
| 985 | `                          &lt;/div&gt;` |
| 986 | `                        &lt;/div&gt;` |
| 987 | `                        &lt;ol className="space-y-3"&gt;` |
| 988 | `                          {exerciseHints.map((hint, index) =&gt; (` |
| 989 | `                            &lt;li key={`${index}-${hint}`} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"&gt;` |
| 990 | `                              &lt;span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-emerald-700 shadow-sm"&gt;` |
| 991 | `                                {index + 1}` |
| 992 | `                              &lt;/span&gt;` |
| 993 | `                              &lt;p className="whitespace-pre-wrap pt-0.5 text-sm leading-6 text-slate-700"&gt;{hint}&lt;/p&gt;` |
| 994 | `                            &lt;/li&gt;` |
| 995 | `                          ))}` |
| 996 | `                        &lt;/ol&gt;` |
| 997 | `                      &lt;/div&gt;` |
| 998 | `                    )}` |
| 999 | `                  &lt;/&gt;` |
| 1000 | `                ) : (` |
| 1001 | `                  &lt;InterviewPlanPanel` |
| 1002 | `                    interviewTitle={interview.title}` |
| 1003 | `                    questionStyle={interview.question_style}` |
| 1004 | `                    durationMinutes={interviewDurationMinutes}` |
| 1005 | `                    interviewStatus={interview.status}` |
| 1006 | `                    elapsedSeconds={elapsedSeconds}` |
| 1007 | `                    remainingSeconds={remainingSeconds}` |
| 1008 | `                  /&gt;` |
| 1009 | `                )}` |
| 1010 | `              &lt;/div&gt;` |
| 1011 | `            &lt;/div&gt;` |
| 1012 | `          &lt;/&gt;` |
| 1013 | `        )}` |
| 1014 | `      &lt;/div&gt;` |
| 1015 | `    &lt;/div&gt;` |
| 1016 | `  );` |
| 1017 | `}` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
