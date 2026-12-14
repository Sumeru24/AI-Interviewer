# File: `frontend/components/interview/room-controls.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/room-controls.tsx`
- Source file line count: 165

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useState, useEffect } from 'react';` |
| 2 | `import { Button } from '@/components/ui/button';` |
| 3 | `import { Mic, MicOff, Video, VideoOff } from 'lucide-react';` |
| 4 | `import { Room, Track, RoomEvent } from 'livekit-client';` |
| 5 | `import { toast } from 'sonner';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 15 | Function/export | `RoomControls` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useState, useEffect } from 'react';` |
| 4 | `import { Button } from '@/components/ui/button';` |
| 5 | `import { Mic, MicOff, Video, VideoOff } from 'lucide-react';` |
| 6 | `import { Room, Track, RoomEvent } from 'livekit-client';` |
| 7 | `import { toast } from 'sonner';` |
| 8 | `` |
| 9 | `interface RoomControlsProps {` |
| 10 | `  room: Room \| null;` |
| 11 | `  onMuteChange?: (muted: boolean) =&gt; void;` |
| 12 | `  onVideoChange?: (enabled: boolean) =&gt; void;` |
| 13 | `}` |
| 14 | `` |
| 15 | `export function RoomControls({ room, onMuteChange, onVideoChange }: RoomControlsProps) {` |
| 16 | `  const [isMuted, setIsMuted] = useState(true);` |
| 17 | `  const [isVideoEnabled, setIsVideoEnabled] = useState(false);` |
| 18 | `  const [isLoading, setIsLoading] = useState(false);` |
| 19 | `` |
| 20 | `  // Sync state with actual track states` |
| 21 | `  useEffect(() =&gt; {` |
| 22 | `    if (!room) return;` |
| 23 | `` |
| 24 | `    const updateStates = () =&gt; {` |
| 25 | `      const micTrack = room.localParticipant.getTrackPublication(Track.Source.Microphone);` |
| 26 | `      const cameraTrack = room.localParticipant.getTrackPublication(Track.Source.Camera);` |
| 27 | `` |
| 28 | `      const muted = !micTrack \|\| micTrack.isMuted;` |
| 29 | `      const videoEnabled = !!cameraTrack && !cameraTrack.isMuted;` |
| 30 | `      setIsMuted(muted);` |
| 31 | `      setIsVideoEnabled(videoEnabled);` |
| 32 | `      onMuteChange?.(muted);` |
| 33 | `      onVideoChange?.(videoEnabled);` |
| 34 | `    };` |
| 35 | `` |
| 36 | `    updateStates();` |
| 37 | `    ` |
| 38 | `    room.on(RoomEvent.TrackPublished, updateStates);` |
| 39 | `    room.on(RoomEvent.TrackUnpublished, updateStates);` |
| 40 | `    room.on(RoomEvent.LocalTrackPublished, updateStates);` |
| 41 | `    room.on(RoomEvent.LocalTrackUnpublished, updateStates);` |
| 42 | `    room.on(RoomEvent.TrackSubscribed, updateStates);` |
| 43 | `    room.on(RoomEvent.TrackUnsubscribed, updateStates);` |
| 44 | `` |
| 45 | `    return () =&gt; {` |
| 46 | `      room.off(RoomEvent.TrackPublished, updateStates);` |
| 47 | `      room.off(RoomEvent.TrackUnpublished, updateStates);` |
| 48 | `      room.off(RoomEvent.LocalTrackPublished, updateStates);` |
| 49 | `      room.off(RoomEvent.LocalTrackUnpublished, updateStates);` |
| 50 | `      room.off(RoomEvent.TrackSubscribed, updateStates);` |
| 51 | `      room.off(RoomEvent.TrackUnsubscribed, updateStates);` |
| 52 | `    };` |
| 53 | `  }, [room, onMuteChange, onVideoChange]);` |
| 54 | `` |
| 55 | `  const toggleMute = async () =&gt; {` |
| 56 | `    console.log('toggleMute called', { room: !!room, roomState: room?.state });` |
| 57 | `    ` |
| 58 | `    if (!room) {` |
| 59 | `      toast.error('Room not available');` |
| 60 | `      return;` |
| 61 | `    }` |
| 62 | `` |
| 63 | `    // Only allow if room is connected` |
| 64 | `    if (room.state !== 'connected') {` |
| 65 | `      toast.error(`Room is ${room.state}. Please wait for connection.`);` |
| 66 | `      return;` |
| 67 | `    }` |
| 68 | `` |
| 69 | `    setIsLoading(true);` |
| 70 | `    try {` |
| 71 | `      const localParticipant = room.localParticipant;` |
| 72 | `      const micTrack = localParticipant.getTrackPublication(Track.Source.Microphone);` |
| 73 | `      const isCurrentlyMuted = !micTrack \|\| micTrack.isMuted;` |
| 74 | `` |
| 75 | `      if (isCurrentlyMuted) {` |
| 76 | `        await localParticipant.setMicrophoneEnabled(true);` |
| 77 | `        setIsMuted(false);` |
| 78 | `        onMuteChange?.(false);` |
| 79 | `        toast.success('Microphone enabled');` |
| 80 | `      } else {` |
| 81 | `        await localParticipant.setMicrophoneEnabled(false);` |
| 82 | `        setIsMuted(true);` |
| 83 | `        onMuteChange?.(true);` |
| 84 | `        toast.success('Microphone muted');` |
| 85 | `      }` |
| 86 | `    } catch (error) {` |
| 87 | `      console.error('Failed to toggle mute:', error);` |
| 88 | `      toast.error(`Failed to toggle microphone: ${error instanceof Error ? error.message : 'Unknown error'}`);` |
| 89 | `    } finally {` |
| 90 | `      setIsLoading(false);` |
| 91 | `    }` |
| 92 | `  };` |
| 93 | `` |
| 94 | `  const toggleVideo = async () =&gt; {` |
| 95 | `    console.log('toggleVideo called', { room: !!room, roomState: room?.state });` |
| 96 | `    ` |
| 97 | `    if (!room) {` |
| 98 | `      toast.error('Room not available');` |
| 99 | `      return;` |
| 100 | `    }` |
| 101 | `` |
| 102 | `    // Only allow if room is connected` |
| 103 | `    if (room.state !== 'connected') {` |
| 104 | `      toast.error(`Room is ${room.state}. Please wait for connection.`);` |
| 105 | `      return;` |
| 106 | `    }` |
| 107 | `` |
| 108 | `    setIsLoading(true);` |
| 109 | `    try {` |
| 110 | `      const localParticipant = room.localParticipant;` |
| 111 | `      const cameraTrack = localParticipant.getTrackPublication(Track.Source.Camera);` |
| 112 | `      const isCurrentlyEnabled = cameraTrack && !cameraTrack.isMuted;` |
| 113 | `` |
| 114 | `      if (isCurrentlyEnabled) {` |
| 115 | `        await localParticipant.setCameraEnabled(false);` |
| 116 | `        setIsVideoEnabled(false);` |
| 117 | `        onVideoChange?.(false);` |
| 118 | `        toast.success('Camera disabled');` |
| 119 | `      } else {` |
| 120 | `        await localParticipant.setCameraEnabled(true);` |
| 121 | `        setIsVideoEnabled(true);` |
| 122 | `        onVideoChange?.(true);` |
| 123 | `        toast.success('Camera enabled');` |
| 124 | `      }` |
| 125 | `    } catch (error) {` |
| 126 | `      console.error('Failed to toggle video:', error);` |
| 127 | `      toast.error(`Failed to toggle camera: ${error instanceof Error ? error.message : 'Unknown error'}`);` |
| 128 | `    } finally {` |
| 129 | `      setIsLoading(false);` |
| 130 | `    }` |
| 131 | `  };` |
| 132 | `` |
| 133 | `  const isRoomReady = room?.state === 'connected';` |
| 134 | `` |
| 135 | `  return (` |
| 136 | `    &lt;div className="flex items-center justify-center gap-3 p-2"&gt;` |
| 137 | `      &lt;Button` |
| 138 | `        variant={isMuted ? 'destructive' : 'default'}` |
| 139 | `        size="sm"` |
| 140 | `        onClick={toggleMute}` |
| 141 | `        className="rounded-full px-4"` |
| 142 | `        disabled={!isRoomReady \|\| isLoading}` |
| 143 | `        title={!isRoomReady ? 'Waiting for room connection...' : isMuted ? 'Unmute' : 'Mute'}` |
| 144 | `        aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}` |
| 145 | `      &gt;` |
| 146 | `        {isMuted ? &lt;MicOff className="h-4 w-4" /&gt; : &lt;Mic className="h-4 w-4" /&gt;}` |
| 147 | `        &lt;span className="ml-2 hidden sm:inline"&gt;{isMuted ? 'Unmute' : 'Mute'}&lt;/span&gt;` |
| 148 | `      &lt;/Button&gt;` |
| 149 | `` |
| 150 | `      &lt;Button` |
| 151 | `        variant={isVideoEnabled ? 'default' : 'secondary'}` |
| 152 | `        size="sm"` |
| 153 | `        onClick={toggleVideo}` |
| 154 | `        className="rounded-full px-4"` |
| 155 | `        disabled={!isRoomReady \|\| isLoading}` |
| 156 | `        title={!isRoomReady ? 'Waiting for room connection...' : isVideoEnabled ? 'Disable camera' : 'Enable camera'}` |
| 157 | `        aria-label={isVideoEnabled ? 'Disable camera' : 'Enable camera'}` |
| 158 | `      &gt;` |
| 159 | `        {isVideoEnabled ? &lt;Video className="h-4 w-4" /&gt; : &lt;VideoOff className="h-4 w-4" /&gt;}` |
| 160 | `        &lt;span className="ml-2 hidden sm:inline"&gt;{isVideoEnabled ? 'Camera on' : 'Camera off'}&lt;/span&gt;` |
| 161 | `      &lt;/Button&gt;` |
| 162 | `    &lt;/div&gt;` |
| 163 | `  );` |
| 164 | `}` |
| 165 | `` |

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
