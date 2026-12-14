# File: `frontend/components/interview/voice-video-simple.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/voice-video-simple.tsx`
- Source file line count: 343

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useRef, useState } from 'react';` |
| 2 | `import { Room, RoomEvent, Track, ParticipantEvent, RemoteParticipant, LocalParticipant } from 'livekit-client';` |
| 3 | `import { Button } from '@/components/ui/button';` |
| 4 | `import { Card, CardContent } from '@/components/ui/card';` |
| 5 | `import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';` |
| 6 | `import { toast } from 'sonner';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 20 | Function/export | `VoiceVideoRoom` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useRef, useState } from 'react';` |
| 4 | `import { Room, RoomEvent, Track, ParticipantEvent, RemoteParticipant, LocalParticipant } from 'livekit-client';` |
| 5 | `import { Button } from '@/components/ui/button';` |
| 6 | `import { Card, CardContent } from '@/components/ui/card';` |
| 7 | `import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';` |
| 8 | `import { toast } from 'sonner';` |
| 9 | `` |
| 10 | `interface VoiceVideoProps {` |
| 11 | `  token: string;` |
| 12 | `  serverUrl: string;` |
| 13 | `  roomName: string;` |
| 14 | `  userName: string;` |
| 15 | `  onDisconnect?: () =&gt; void;` |
| 16 | `  onError?: (error: Error) =&gt; void;` |
| 17 | `  onRoomReady?: (room: Room) =&gt; void;` |
| 18 | `}` |
| 19 | `` |
| 20 | `export function VoiceVideoRoom({` |
| 21 | `  token,` |
| 22 | `  serverUrl,` |
| 23 | `  roomName,` |
| 24 | `  userName,` |
| 25 | `  onDisconnect,` |
| 26 | `  onError,` |
| 27 | `  onRoomReady,` |
| 28 | `}: VoiceVideoProps) {` |
| 29 | `  const [isConnected, setIsConnected] = useState(false);` |
| 30 | `  const [isMuted, setIsMuted] = useState(false);` |
| 31 | `  const [isVideoEnabled, setIsVideoEnabled] = useState(true);` |
| 32 | `  const [isLoading, setIsLoading] = useState(true);` |
| 33 | `  const [participants, setParticipants] = useState&lt;(LocalParticipant \| RemoteParticipant)[]&gt;([]);` |
| 34 | `  const roomRef = useRef&lt;Room \| null&gt;(null);` |
| 35 | `  const localVideoRef = useRef&lt;HTMLVideoElement&gt;(null);` |
| 36 | `  const remoteVideoRef = useRef&lt;HTMLVideoElement&gt;(null);` |
| 37 | `  const remoteAudioRef = useRef&lt;HTMLAudioElement&gt;(null);` |
| 38 | `` |
| 39 | `  useEffect(() =&gt; {` |
| 40 | `    let isMounted = true;` |
| 41 | `    let roomInstance: Room \| null = null;` |
| 42 | `    let isIntentionallyDisconnecting = false;` |
| 43 | `` |
| 44 | `    const connectToRoom = async () =&gt; {` |
| 45 | `      try {` |
| 46 | `        const room = new Room({` |
| 47 | `          adaptiveStream: true,` |
| 48 | `          dynacast: true,` |
| 49 | `          publishDefaults: {` |
| 50 | `            videoCodec: 'vp9',` |
| 51 | `          },` |
| 52 | `        });` |
| 53 | `` |
| 54 | `        roomInstance = room;` |
| 55 | `        roomRef.current = room;` |
| 56 | `` |
| 57 | `        const updateParticipants = () =&gt; {` |
| 58 | `          if (!isMounted \|\| !roomInstance) return;` |
| 59 | `          const allParticipants = [` |
| 60 | `            roomInstance.localParticipant,` |
| 61 | `            ...Array.from(roomInstance.remoteParticipants.values()),` |
| 62 | `          ];` |
| 63 | `          setParticipants(allParticipants);` |
| 64 | `        };` |
| 65 | `` |
| 66 | `        // Set up event listeners` |
| 67 | `        room.on(RoomEvent.Connected, () =&gt; {` |
| 68 | `          if (!isMounted) return;` |
| 69 | `          setIsConnected(true);` |
| 70 | `          setIsLoading(false);` |
| 71 | `          toast.success('Connected to interview room');` |
| 72 | `          updateParticipants();` |
| 73 | `          // Notify parent component that room is ready` |
| 74 | `          if (onRoomReady) {` |
| 75 | `            onRoomReady(room);` |
| 76 | `          }` |
| 77 | `        });` |
| 78 | `` |
| 79 | `        room.on(RoomEvent.Disconnected, () =&gt; {` |
| 80 | `          if (!isMounted) return;` |
| 81 | `          setIsConnected(false);` |
| 82 | `          if (onDisconnect) {` |
| 83 | `            onDisconnect();` |
| 84 | `          }` |
| 85 | `        });` |
| 86 | `` |
| 87 | `        room.on(RoomEvent.Reconnecting, () =&gt; {` |
| 88 | `          if (!isMounted) return;` |
| 89 | `          toast.info('Reconnecting to room...');` |
| 90 | `        });` |
| 91 | `` |
| 92 | `        room.on(RoomEvent.Reconnected, () =&gt; {` |
| 93 | `          if (!isMounted) return;` |
| 94 | `          toast.success('Reconnected to room');` |
| 95 | `        });` |
| 96 | `` |
| 97 | `        room.on(RoomEvent.ParticipantConnected, () =&gt; {` |
| 98 | `          if (!isMounted) return;` |
| 99 | `          updateParticipants();` |
| 100 | `        });` |
| 101 | `` |
| 102 | `        room.on(RoomEvent.ParticipantDisconnected, () =&gt; {` |
| 103 | `          if (!isMounted) return;` |
| 104 | `          updateParticipants();` |
| 105 | `        });` |
| 106 | `` |
| 107 | `        room.on(RoomEvent.TrackSubscribed, (track, publication, participant) =&gt; {` |
| 108 | `          if (!isMounted) return;` |
| 109 | `          if (track.kind === 'video') {` |
| 110 | `            const videoElement = remoteVideoRef.current;` |
| 111 | `            if (videoElement) {` |
| 112 | `              track.attach(videoElement);` |
| 113 | `            }` |
| 114 | `          } else if (track.kind === 'audio') {` |
| 115 | `            // Create audio element if it doesn't exist` |
| 116 | `            if (!remoteAudioRef.current) {` |
| 117 | `              const audioElement = document.createElement('audio');` |
| 118 | `              audioElement.autoplay = true;` |
| 119 | `              audioElement.setAttribute('playsinline', 'true');` |
| 120 | `              // Important: Enable autoplay and mute control` |
| 121 | `              audioElement.muted = false;` |
| 122 | `              remoteAudioRef.current = audioElement;` |
| 123 | `              document.body.appendChild(audioElement);` |
| 124 | `              console.log('Created audio element for remote audio');` |
| 125 | `            }` |
| 126 | `            // Attach audio track to audio element` |
| 127 | `            if (remoteAudioRef.current) {` |
| 128 | `              track.attach(remoteAudioRef.current);` |
| 129 | `              console.log('Audio track attached to element:', publication.trackSid, participant.name);` |
| 130 | `            }` |
| 131 | `          }` |
| 132 | `        });` |
| 133 | `` |
| 134 | `        room.on(RoomEvent.TrackUnsubscribed, (track) =&gt; {` |
| 135 | `          if (!isMounted) return;` |
| 136 | `          track.detach();` |
| 137 | `          // Clean up audio element if needed` |
| 138 | `          if (track.kind === 'audio' && remoteAudioRef.current) {` |
| 139 | `            // Audio element will be cleaned up on component unmount` |
| 140 | `          }` |
| 141 | `        });` |
| 142 | `` |
| 143 | `        // Connect to room` |
| 144 | `        await room.connect(serverUrl, token);` |
| 145 | `` |
| 146 | `        if (!isMounted) {` |
| 147 | `          await room.disconnect();` |
| 148 | `          return;` |
| 149 | `        }` |
| 150 | `` |
| 151 | `        // Enable local tracks` |
| 152 | `        await room.localParticipant.setCameraEnabled(true);` |
| 153 | `        await room.localParticipant.setMicrophoneEnabled(true);` |
| 154 | `` |
| 155 | `        // Attach local video` |
| 156 | `        const localVideoTrack = room.localParticipant.getTrackPublication(Track.Source.Camera);` |
| 157 | `        if (localVideoTrack?.track && localVideoRef.current) {` |
| 158 | `          localVideoTrack.track.attach(localVideoRef.current);` |
| 159 | `        }` |
| 160 | `      } catch (error: any) {` |
| 161 | `        if (!isMounted \|\| isIntentionallyDisconnecting) return;` |
| 162 | `        ` |
| 163 | `        // Don't show error for expected disconnects during development (Fast Refresh)` |
| 164 | `        const isDisconnectError = error?.message?.includes('Client initiated disconnect') \|\| ` |
| 165 | `                                  error?.message?.includes('disconnect') \|\|` |
| 166 | `                                  error?.message?.includes('cancelled');` |
| 167 | `        ` |
| 168 | `        if (!isDisconnectError) {` |
| 169 | `          console.error('Failed to connect to room:', error);` |
| 170 | `          setIsLoading(false);` |
| 171 | `          if (onError) {` |
| 172 | `            onError(error as Error);` |
| 173 | `          } else {` |
| 174 | `            toast.error('Failed to connect to interview room');` |
| 175 | `          }` |
| 176 | `        } else {` |
| 177 | `          // Silently handle expected disconnects (cleanup, Fast Refresh, etc.)` |
| 178 | `          setIsLoading(false);` |
| 179 | `        }` |
| 180 | `      }` |
| 181 | `    };` |
| 182 | `` |
| 183 | `    connectToRoom();` |
| 184 | `` |
| 185 | `    return () =&gt; {` |
| 186 | `      isMounted = false;` |
| 187 | `      isIntentionallyDisconnecting = true;` |
| 188 | `      // Clean up audio element` |
| 189 | `      if (remoteAudioRef.current) {` |
| 190 | `        remoteAudioRef.current.remove();` |
| 191 | `        remoteAudioRef.current = null;` |
| 192 | `      }` |
| 193 | `      if (roomInstance) {` |
| 194 | `        // Disconnect the room - errors are expected during Fast Refresh/unmount` |
| 195 | `        roomInstance.disconnect().catch(() =&gt; {` |
| 196 | `          // Silently ignore disconnect errors during cleanup` |
| 197 | `        });` |
| 198 | `        roomInstance = null;` |
| 199 | `      }` |
| 200 | `      roomRef.current = null;` |
| 201 | `    };` |
| 202 | `  }, [token, serverUrl]);` |
| 203 | `` |
| 204 | `  const toggleMute = async () =&gt; {` |
| 205 | `    if (!roomRef.current) return;` |
| 206 | `` |
| 207 | `    const localParticipant = roomRef.current.localParticipant;` |
| 208 | `    const micTrack = localParticipant.getTrackPublication(Track.Source.Microphone);` |
| 209 | `` |
| 210 | `    if (micTrack && micTrack.isMuted) {` |
| 211 | `      await localParticipant.setMicrophoneEnabled(true);` |
| 212 | `      setIsMuted(false);` |
| 213 | `    } else {` |
| 214 | `      await localParticipant.setMicrophoneEnabled(false);` |
| 215 | `      setIsMuted(true);` |
| 216 | `    }` |
| 217 | `  };` |
| 218 | `` |
| 219 | `  const toggleVideo = async () =&gt; {` |
| 220 | `    if (!roomRef.current) return;` |
| 221 | `` |
| 222 | `    const localParticipant = roomRef.current.localParticipant;` |
| 223 | `    const cameraTrack = localParticipant.getTrackPublication(Track.Source.Camera);` |
| 224 | `` |
| 225 | `    if (cameraTrack && !cameraTrack.isMuted) {` |
| 226 | `      await localParticipant.setCameraEnabled(false);` |
| 227 | `      setIsVideoEnabled(false);` |
| 228 | `    } else {` |
| 229 | `      await localParticipant.setCameraEnabled(true);` |
| 230 | `      setIsVideoEnabled(true);` |
| 231 | `    }` |
| 232 | `  };` |
| 233 | `` |
| 234 | `  const handleDisconnect = async () =&gt; {` |
| 235 | `    if (roomRef.current) {` |
| 236 | `      try {` |
| 237 | `        await roomRef.current.disconnect();` |
| 238 | `      } catch (error) {` |
| 239 | `        // Ignore disconnect errors` |
| 240 | `      }` |
| 241 | `      roomRef.current = null;` |
| 242 | `    }` |
| 243 | `    if (onDisconnect) {` |
| 244 | `      onDisconnect();` |
| 245 | `    }` |
| 246 | `  };` |
| 247 | `` |
| 248 | `  return (` |
| 249 | `    &lt;div className="flex flex-col h-full"&gt;` |
| 250 | `      {isLoading && (` |
| 251 | `        &lt;div className="flex items-center justify-center h-full"&gt;` |
| 252 | `          &lt;Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /&gt;` |
| 253 | `          &lt;span className="ml-2 text-muted-foreground"&gt;Connecting...&lt;/span&gt;` |
| 254 | `        &lt;/div&gt;` |
| 255 | `      )}` |
| 256 | `` |
| 257 | `      {isConnected && (` |
| 258 | `        &lt;&gt;` |
| 259 | `          &lt;div className="flex-1 relative bg-black rounded-lg overflow-hidden mb-4"&gt;` |
| 260 | `            {participants.length === 0 ? (` |
| 261 | `              &lt;div className="flex items-center justify-center h-full text-white"&gt;` |
| 262 | `                &lt;p&gt;Waiting for participants...&lt;/p&gt;` |
| 263 | `              &lt;/div&gt;` |
| 264 | `            ) : participants.length === 1 ? (` |
| 265 | `              &lt;div className="flex items-center justify-center h-full"&gt;` |
| 266 | `                &lt;video` |
| 267 | `                  ref={localVideoRef}` |
| 268 | `                  autoPlay` |
| 269 | `                  playsInline` |
| 270 | `                  muted` |
| 271 | `                  className="w-full h-full object-cover"` |
| 272 | `                /&gt;` |
| 273 | `                &lt;div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs"&gt;` |
| 274 | `                  {userName}` |
| 275 | `                &lt;/div&gt;` |
| 276 | `              &lt;/div&gt;` |
| 277 | `            ) : (` |
| 278 | `              &lt;div className="grid grid-cols-2 gap-2 h-full p-2"&gt;` |
| 279 | `                &lt;div className="relative rounded-lg overflow-hidden"&gt;` |
| 280 | `                  &lt;video` |
| 281 | `                    ref={localVideoRef}` |
| 282 | `                    autoPlay` |
| 283 | `                    playsInline` |
| 284 | `                    muted` |
| 285 | `                    className="w-full h-full object-cover"` |
| 286 | `                  /&gt;` |
| 287 | `                  &lt;div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs"&gt;` |
| 288 | `                    You` |
| 289 | `                  &lt;/div&gt;` |
| 290 | `                &lt;/div&gt;` |
| 291 | `                &lt;div className="relative rounded-lg overflow-hidden"&gt;` |
| 292 | `                  &lt;video` |
| 293 | `                    ref={remoteVideoRef}` |
| 294 | `                    autoPlay` |
| 295 | `                    playsInline` |
| 296 | `                    className="w-full h-full object-cover"` |
| 297 | `                  /&gt;` |
| 298 | `                  &lt;div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs"&gt;` |
| 299 | `                    {participants.find((p) =&gt; !p.isLocal)?.name \|\| 'Participant'}` |
| 300 | `                  &lt;/div&gt;` |
| 301 | `                &lt;/div&gt;` |
| 302 | `              &lt;/div&gt;` |
| 303 | `            )}` |
| 304 | `          &lt;/div&gt;` |
| 305 | `` |
| 306 | `          &lt;Card&gt;` |
| 307 | `            &lt;CardContent className="p-4"&gt;` |
| 308 | `              &lt;div className="flex items-center justify-center space-x-4"&gt;` |
| 309 | `                &lt;Button` |
| 310 | `                  variant={isMuted ? 'destructive' : 'default'}` |
| 311 | `                  size="lg"` |
| 312 | `                  onClick={toggleMute}` |
| 313 | `                  className="rounded-full"` |
| 314 | `                &gt;` |
| 315 | `                  {isMuted ? &lt;MicOff className="h-5 w-5" /&gt; : &lt;Mic className="h-5 w-5" /&gt;}` |
| 316 | `                &lt;/Button&gt;` |
| 317 | `` |
| 318 | `                &lt;Button` |
| 319 | `                  variant={isVideoEnabled ? 'default' : 'secondary'}` |
| 320 | `                  size="lg"` |
| 321 | `                  onClick={toggleVideo}` |
| 322 | `                  className="rounded-full"` |
| 323 | `                &gt;` |
| 324 | `                  {isVideoEnabled ? &lt;Video className="h-5 w-5" /&gt; : &lt;VideoOff className="h-5 w-5" /&gt;}` |
| 325 | `                &lt;/Button&gt;` |
| 326 | `` |
| 327 | `                &lt;Button` |
| 328 | `                  variant="destructive"` |
| 329 | `                  size="lg"` |
| 330 | `                  onClick={handleDisconnect}` |
| 331 | `                  className="rounded-full"` |
| 332 | `                &gt;` |
| 333 | `                  &lt;PhoneOff className="h-5 w-5" /&gt;` |
| 334 | `                &lt;/Button&gt;` |
| 335 | `              &lt;/div&gt;` |
| 336 | `            &lt;/CardContent&gt;` |
| 337 | `          &lt;/Card&gt;` |
| 338 | `        &lt;/&gt;` |
| 339 | `      )}` |
| 340 | `    &lt;/div&gt;` |
| 341 | `  );` |
| 342 | `}` |
| 343 | `` |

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
