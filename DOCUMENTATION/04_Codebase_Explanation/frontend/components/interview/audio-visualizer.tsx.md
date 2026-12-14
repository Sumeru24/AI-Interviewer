# File: `frontend/components/interview/audio-visualizer.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/audio-visualizer.tsx`
- Source file line count: 197

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useRef, useState } from 'react';` |
| 2 | `import { Room, RemoteParticipant, Track, TrackPublication } from 'livekit-client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Function/export | `AudioVisualizer` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useRef, useState } from 'react';` |
| 4 | `import { Room, RemoteParticipant, Track, TrackPublication } from 'livekit-client';` |
| 5 | `` |
| 6 | `interface AudioVisualizerProps {` |
| 7 | `  room: Room \| null;` |
| 8 | `  participantIdentity?: string; // Identity of the AI agent participant` |
| 9 | `}` |
| 10 | `` |
| 11 | `export function AudioVisualizer({ room, participantIdentity }: AudioVisualizerProps) {` |
| 12 | `  const [audioLevel, setAudioLevel] = useState(0);` |
| 13 | `  const animationFrameRef = useRef&lt;number \| undefined&gt;(undefined);` |
| 14 | `  const analyserRef = useRef&lt;AnalyserNode \| null&gt;(null);` |
| 15 | `  const audioContextRef = useRef&lt;AudioContext \| null&gt;(null);` |
| 16 | `  const dataArrayRef = useRef&lt;Uint8Array \| null&gt;(null);` |
| 17 | `` |
| 18 | `  useEffect(() =&gt; {` |
| 19 | `    if (!room) {` |
| 20 | `      setAudioLevel(0);` |
| 21 | `      return;` |
| 22 | `    }` |
| 23 | `` |
| 24 | `    // Find the AI agent participant (usually has a specific identity or name)` |
| 25 | `    const findAgentParticipant = (): RemoteParticipant \| null =&gt; {` |
| 26 | `      for (const participant of room.remoteParticipants.values()) {` |
| 27 | `        // Check if this is the agent (not the local user)` |
| 28 | `        if (participantIdentity) {` |
| 29 | `          if (participant.identity === participantIdentity) {` |
| 30 | `            return participant;` |
| 31 | `          }` |
| 32 | `        } else {` |
| 33 | `          // If no identity specified, use first remote participant that's not the user` |
| 34 | `          // In LiveKit, agents typically have specific naming patterns` |
| 35 | `          if (participant.name && participant.name.toLowerCase().includes('agent')) {` |
| 36 | `            return participant;` |
| 37 | `          }` |
| 38 | `        }` |
| 39 | `      }` |
| 40 | `      // Fallback: use first remote participant` |
| 41 | `      const firstRemote = Array.from(room.remoteParticipants.values())[0];` |
| 42 | `      return firstRemote \|\| null;` |
| 43 | `    };` |
| 44 | `` |
| 45 | `    const setupAudioAnalysis = async () =&gt; {` |
| 46 | `      const agentParticipant = findAgentParticipant();` |
| 47 | `      if (!agentParticipant) {` |
| 48 | `        setAudioLevel(0);` |
| 49 | `        return;` |
| 50 | `      }` |
| 51 | `` |
| 52 | `      // Find audio track from agent` |
| 53 | `      let audioTrack: Track \| null = null;` |
| 54 | `      for (const publication of agentParticipant.audioTrackPublications.values()) {` |
| 55 | `        if (publication.track) {` |
| 56 | `          audioTrack = publication.track;` |
| 57 | `          break;` |
| 58 | `        }` |
| 59 | `      }` |
| 60 | `` |
| 61 | `      if (!audioTrack) {` |
| 62 | `        setAudioLevel(0);` |
| 63 | `        return;` |
| 64 | `      }` |
| 65 | `` |
| 66 | `      // Wait for track to be ready` |
| 67 | `      const waitForTrack = async () =&gt; {` |
| 68 | `        let attempts = 0;` |
| 69 | `        while (attempts &lt; 10 && !audioTrack?.mediaStreamTrack) {` |
| 70 | `          await new Promise(resolve =&gt; setTimeout(resolve, 100));` |
| 71 | `          attempts++;` |
| 72 | `        }` |
| 73 | `` |
| 74 | `        if (!audioTrack?.mediaStreamTrack) {` |
| 75 | `          setAudioLevel(0);` |
| 76 | `          return;` |
| 77 | `        }` |
| 78 | `` |
| 79 | `        try {` |
| 80 | `          // Create audio context and analyser` |
| 81 | `          const audioContext = new (window.AudioContext \|\| (window as any).webkitAudioContext)();` |
| 82 | `          const analyser = audioContext.createAnalyser();` |
| 83 | `          analyser.fftSize = 256;` |
| 84 | `          analyser.smoothingTimeConstant = 0.8;` |
| 85 | `` |
| 86 | `          const source = audioContext.createMediaStreamSource(` |
| 87 | `            new MediaStream([audioTrack.mediaStreamTrack])` |
| 88 | `          );` |
| 89 | `          source.connect(analyser);` |
| 90 | `` |
| 91 | `          const dataArray = new Uint8Array(analyser.frequencyBinCount);` |
| 92 | `` |
| 93 | `          audioContextRef.current = audioContext;` |
| 94 | `          analyserRef.current = analyser;` |
| 95 | `          dataArrayRef.current = dataArray;` |
| 96 | `` |
| 97 | `          // Start analyzing audio levels` |
| 98 | `          const analyzeAudio = () =&gt; {` |
| 99 | `            if (!analyserRef.current \|\| !dataArrayRef.current) return;` |
| 100 | `` |
| 101 | `            // @ts-ignore - TypeScript type mismatch, but works at runtime` |
| 102 | `            analyserRef.current.getByteFrequencyData(dataArrayRef.current);` |
| 103 | `` |
| 104 | `            // Calculate average audio level` |
| 105 | `            const sum = Array.from(dataArrayRef.current).reduce((a, b) =&gt; a + b, 0);` |
| 106 | `            const average = sum / dataArrayRef.current.length;` |
| 107 | `            const normalizedLevel = Math.min(average / 128, 1); // Normalize to 0-1` |
| 108 | `` |
| 109 | `            setAudioLevel(normalizedLevel);` |
| 110 | `` |
| 111 | `            animationFrameRef.current = requestAnimationFrame(analyzeAudio);` |
| 112 | `          };` |
| 113 | `` |
| 114 | `          analyzeAudio();` |
| 115 | `        } catch (error) {` |
| 116 | `          console.error('Error setting up audio analysis:', error);` |
| 117 | `          setAudioLevel(0);` |
| 118 | `        }` |
| 119 | `      };` |
| 120 | `` |
| 121 | `      waitForTrack();` |
| 122 | `    };` |
| 123 | `` |
| 124 | `    // Set up audio analysis when room or participants change` |
| 125 | `    const handleParticipantChange = () =&gt; {` |
| 126 | `      setupAudioAnalysis();` |
| 127 | `    };` |
| 128 | `` |
| 129 | `    room.on('participantConnected', handleParticipantChange);` |
| 130 | `    room.on('trackSubscribed', handleParticipantChange);` |
| 131 | `` |
| 132 | `    setupAudioAnalysis();` |
| 133 | `` |
| 134 | `    return () =&gt; {` |
| 135 | `      if (animationFrameRef.current) {` |
| 136 | `        cancelAnimationFrame(animationFrameRef.current);` |
| 137 | `      }` |
| 138 | `      if (audioContextRef.current) {` |
| 139 | `        audioContextRef.current.close().catch(console.error);` |
| 140 | `      }` |
| 141 | `      room.off('participantConnected', handleParticipantChange);` |
| 142 | `      room.off('trackSubscribed', handleParticipantChange);` |
| 143 | `    };` |
| 144 | `  }, [room, participantIdentity]);` |
| 145 | `` |
| 146 | `  // Generate wave bars based on audio level` |
| 147 | `  const [timeOffset, setTimeOffset] = useState(0);` |
| 148 | `` |
| 149 | `  useEffect(() =&gt; {` |
| 150 | `    const interval = setInterval(() =&gt; {` |
| 151 | `      setTimeOffset(Date.now() / 150);` |
| 152 | `    }, 50); // Update every 50ms for smooth animation` |
| 153 | `` |
| 154 | `    return () =&gt; clearInterval(interval);` |
| 155 | `  }, []);` |
| 156 | `` |
| 157 | `  const generateBars = () =&gt; {` |
| 158 | `    const barCount = 16; // Fewer bars for bigger waves` |
| 159 | `    const bars = [];` |
| 160 | `    const baseHeight = 8; // Bigger base` |
| 161 | `    const maxHeight = 60; // Much bigger max height for "big waves"` |
| 162 | `` |
| 163 | `    for (let i = 0; i &lt; barCount; i++) {` |
| 164 | `      // Create wave pattern with variation based on audio level` |
| 165 | `      const phase = (i / barCount) * Math.PI * 2;` |
| 166 | `      const wave = Math.sin(phase + timeOffset);` |
| 167 | `      ` |
| 168 | `      // Vary the height based on audio level and wave pattern` |
| 169 | `      // Bigger waves when audio is present` |
| 170 | `      const heightMultiplier = audioLevel &gt; 0.1 ` |
| 171 | `        ? audioLevel * (1 + wave * 0.6) // More variation` |
| 172 | `        : 0.3 + Math.sin(phase + timeOffset * 0.5) * 0.2; // More visible idle animation` |
| 173 | `      ` |
| 174 | `      const height = baseHeight + heightMultiplier * (maxHeight - baseHeight);` |
| 175 | `` |
| 176 | `      bars.push(` |
| 177 | `        &lt;div` |
| 178 | `          key={i}` |
| 179 | `          className="bg-primary rounded-full transition-all duration-75 ease-out"` |
| 180 | `          style={{` |
| 181 | `            height: `${Math.max(height, baseHeight)}px`,` |
| 182 | `            width: '4px', // Slightly wider bars` |
| 183 | `            opacity: audioLevel &gt; 0.1 ? 0.8 + audioLevel * 0.2 : 0.5,` |
| 184 | `          }}` |
| 185 | `        /&gt;` |
| 186 | `      );` |
| 187 | `    }` |
| 188 | `    return bars;` |
| 189 | `  };` |
| 190 | `` |
| 191 | `  return (` |
| 192 | `    &lt;div className="w-full h-10 flex items-center justify-center gap-1 px-2"&gt;` |
| 193 | `      {generateBars()}` |
| 194 | `    &lt;/div&gt;` |
| 195 | `  );` |
| 196 | `}` |
| 197 | `` |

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
