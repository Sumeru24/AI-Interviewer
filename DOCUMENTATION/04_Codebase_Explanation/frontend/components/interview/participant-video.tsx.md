# File: `frontend/components/interview/participant-video.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/participant-video.tsx`
- Source file line count: 119

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useRef, useState } from 'react';` |
| 2 | `import { Room, RoomEvent, Track, TrackPublication } from 'livekit-client';` |
| 3 | `import { Card, CardContent } from '@/components/ui/card';` |
| 4 | `import { Mic, MicOff, VideoOff } from 'lucide-react';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 14 | Function/export | `ParticipantVideo` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useRef, useState } from 'react';` |
| 4 | `import { Room, RoomEvent, Track, TrackPublication } from 'livekit-client';` |
| 5 | `import { Card, CardContent } from '@/components/ui/card';` |
| 6 | `import { Mic, MicOff, VideoOff } from 'lucide-react';` |
| 7 | `` |
| 8 | `interface ParticipantVideoProps {` |
| 9 | `  room: Room \| null;` |
| 10 | `  userName?: string;` |
| 11 | `  isMicMuted?: boolean;` |
| 12 | `}` |
| 13 | `` |
| 14 | `export function ParticipantVideo({ room, userName = 'You', isMicMuted = false }: ParticipantVideoProps) {` |
| 15 | `  const localVideoRef = useRef&lt;HTMLVideoElement&gt;(null);` |
| 16 | `  const [hasVideo, setHasVideo] = useState(false);` |
| 17 | `` |
| 18 | `  useEffect(() =&gt; {` |
| 19 | `    const videoElement = localVideoRef.current;` |
| 20 | `` |
| 21 | `    // Only run when room is connected and video element exists` |
| 22 | `    if (!room \|\| room.state !== 'connected' \|\| !videoElement) return;` |
| 23 | `` |
| 24 | `    // Idempotent attachment function - handles both event-based and reconciliation cases` |
| 25 | `    const attachIfExists = () =&gt; {` |
| 26 | `      for (const pub of room.localParticipant.videoTrackPublications.values()) {` |
| 27 | `        if (` |
| 28 | `          pub.source === Track.Source.Camera &&` |
| 29 | `          pub.track` |
| 30 | `        ) {` |
| 31 | `          try {` |
| 32 | `            console.log('🎥 Attaching local camera track');` |
| 33 | `            pub.track.attach(videoElement);` |
| 34 | `            setHasVideo(true);` |
| 35 | `            console.log('✅ Video track attached successfully');` |
| 36 | `            return true;` |
| 37 | `          } catch (error) {` |
| 38 | `            console.error('❌ Failed to attach video track:', error);` |
| 39 | `            setHasVideo(false);` |
| 40 | `            return false;` |
| 41 | `          }` |
| 42 | `        }` |
| 43 | `      }` |
| 44 | `      return false;` |
| 45 | `    };` |
| 46 | `` |
| 47 | `    // Event handler for when tracks are published after listener is registered` |
| 48 | `    const handleLocalTrackPublished = (publication: TrackPublication) =&gt; {` |
| 49 | `      if (` |
| 50 | `        publication?.source === Track.Source.Camera &&` |
| 51 | `        publication.track` |
| 52 | `      ) {` |
| 53 | `        console.log('🎥 Local camera track published event received');` |
| 54 | `        attachIfExists();` |
| 55 | `      }` |
| 56 | `    };` |
| 57 | `` |
| 58 | `    // Handle track being unpublished (camera disabled)` |
| 59 | `    const handleLocalTrackUnpublished = (publication: TrackPublication) =&gt; {` |
| 60 | `      if (publication?.source === Track.Source.Camera) {` |
| 61 | `        console.log('🎥 Local video track unpublished');` |
| 62 | `        setHasVideo(false);` |
| 63 | `        videoElement.srcObject = null;` |
| 64 | `      }` |
| 65 | `    };` |
| 66 | `` |
| 67 | `    // Register event listeners` |
| 68 | `    room.on(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);` |
| 69 | `    room.on(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);` |
| 70 | `` |
| 71 | `    // 🔑 CRITICAL: Reconcile immediately - handles case where track was published` |
| 72 | `    // before component mounted or before listener was registered` |
| 73 | `    attachIfExists();` |
| 74 | `` |
| 75 | `    return () =&gt; {` |
| 76 | `      room.off(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);` |
| 77 | `      room.off(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);` |
| 78 | `      // Cleanup: detach track on unmount` |
| 79 | `      videoElement.srcObject = null;` |
| 80 | `    };` |
| 81 | `  }, [room, room?.state]); // Re-run when room or room state changes` |
| 82 | `` |
| 83 | `  return (` |
| 84 | `    &lt;Card className="h-full w-full"&gt;` |
| 85 | `      &lt;CardContent className="relative h-full overflow-hidden rounded-lg bg-slate-950 p-0"&gt;` |
| 86 | `        {/* Always render video element - track attachment happens regardless */}` |
| 87 | `        &lt;video` |
| 88 | `          ref={localVideoRef}` |
| 89 | `          autoPlay` |
| 90 | `          playsInline` |
| 91 | `          muted` |
| 92 | `          className="h-full w-full object-cover"` |
| 93 | `        /&gt;` |
| 94 | `        {/* Show overlay when no video track is available */}` |
| 95 | `        {!hasVideo && (` |
| 96 | `          &lt;div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950"&gt;` |
| 97 | `            &lt;div className="text-center text-slate-300"&gt;` |
| 98 | `              &lt;span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/10"&gt;` |
| 99 | `                &lt;VideoOff className="h-5 w-5" /&gt;` |
| 100 | `              &lt;/span&gt;` |
| 101 | `              &lt;p className="mt-2 text-xs"&gt;Camera is off&lt;/p&gt;` |
| 102 | `            &lt;/div&gt;` |
| 103 | `          &lt;/div&gt;` |
| 104 | `        )}` |
| 105 | `        &lt;div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-white"&gt;` |
| 106 | `          &lt;span className="truncate text-xs font-medium"&gt;{userName}&lt;/span&gt;` |
| 107 | `          &lt;span` |
| 108 | `            className={`flex h-7 w-7 items-center justify-center rounded-full ${isMicMuted ? 'bg-red-500/90' : 'bg-black/40'}`}` |
| 109 | `            title={isMicMuted ? 'Microphone muted' : 'Microphone on'}` |
| 110 | `            aria-label={isMicMuted ? 'Microphone muted' : 'Microphone on'}` |
| 111 | `          &gt;` |
| 112 | `            {isMicMuted ? &lt;MicOff className="h-3.5 w-3.5" /&gt; : &lt;Mic className="h-3.5 w-3.5" /&gt;}` |
| 113 | `          &lt;/span&gt;` |
| 114 | `        &lt;/div&gt;` |
| 115 | `      &lt;/CardContent&gt;` |
| 116 | `    &lt;/Card&gt;` |
| 117 | `  );` |
| 118 | `}` |
| 119 | `` |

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
