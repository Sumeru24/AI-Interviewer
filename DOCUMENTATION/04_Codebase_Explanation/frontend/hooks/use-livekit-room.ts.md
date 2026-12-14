# File: `frontend/hooks/use-livekit-room.ts`

## 1. File Path

- Repository path: `frontend/hooks/use-livekit-room.ts`
- Source file line count: 229

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useRef, useState, useCallback } from 'react';` |
| 2 | `import { Room, RoomEvent } from 'livekit-client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 19 | Function/export | `useLiveKitRoom` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `import { useEffect, useRef, useState, useCallback } from 'react';` |
| 2 | `import { Room, RoomEvent } from 'livekit-client';` |
| 3 | `` |
| 4 | `type ConnectionState =` |
| 5 | `  \| 'idle'` |
| 6 | `  \| 'connecting'` |
| 7 | `  \| 'connected'` |
| 8 | `  \| 'disconnected'` |
| 9 | `  \| 'error';` |
| 10 | `` |
| 11 | `interface UseLiveKitRoomOptions {` |
| 12 | `  token?: string \| null;` |
| 13 | `  url?: string \| null;` |
| 14 | `  onConnected?: (room: Room) =&gt; void;` |
| 15 | `  onDisconnected?: (reason?: unknown) =&gt; void;` |
| 16 | `  onError?: (error: Error) =&gt; void;` |
| 17 | `}` |
| 18 | `` |
| 19 | `export function useLiveKitRoom({` |
| 20 | `  token,` |
| 21 | `  url,` |
| 22 | `  onConnected,` |
| 23 | `  onDisconnected,` |
| 24 | `  onError,` |
| 25 | `}: UseLiveKitRoomOptions) {` |
| 26 | `  const roomRef = useRef&lt;Room \| null&gt;(null);` |
| 27 | `  const mountedRef = useRef(false);` |
| 28 | `  const connectingRef = useRef(false);` |
| 29 | `  const intentionallyDisconnectingRef = useRef(false);` |
| 30 | `  const remoteAudioElementRef = useRef&lt;HTMLAudioElement \| null&gt;(null);` |
| 31 | `  const onConnectedRef = useRef(onConnected);` |
| 32 | `  const onDisconnectedRef = useRef(onDisconnected);` |
| 33 | `  const onErrorRef = useRef(onError);` |
| 34 | `` |
| 35 | `  onConnectedRef.current = onConnected;` |
| 36 | `  onDisconnectedRef.current = onDisconnected;` |
| 37 | `  onErrorRef.current = onError;` |
| 38 | `` |
| 39 | `  const [state, setState] = useState&lt;ConnectionState&gt;('idle');` |
| 40 | `  const [error, setError] = useState&lt;Error \| null&gt;(null);` |
| 41 | `` |
| 42 | `  /** Create room only once */` |
| 43 | `  const getOrCreateRoom = useCallback(() =&gt; {` |
| 44 | `    if (!roomRef.current) {` |
| 45 | `      const room = new Room({` |
| 46 | `        adaptiveStream: true,` |
| 47 | `        dynacast: true,` |
| 48 | `      });` |
| 49 | `` |
| 50 | `      // Set up audio element for remote participant (agent)` |
| 51 | `      if (!remoteAudioElementRef.current) {` |
| 52 | `        const audioElement = document.createElement('audio');` |
| 53 | `        audioElement.autoplay = true;` |
| 54 | `        audioElement.setAttribute('playsinline', 'true');` |
| 55 | `        document.body.appendChild(audioElement);` |
| 56 | `        remoteAudioElementRef.current = audioElement;` |
| 57 | `      }` |
| 58 | `` |
| 59 | `      // Handle audio track subscription for agent` |
| 60 | `      room.on(RoomEvent.TrackSubscribed, (track, publication, participant) =&gt; {` |
| 61 | `        if (track.kind === 'audio' && !participant.isLocal && remoteAudioElementRef.current) {` |
| 62 | `          track.attach(remoteAudioElementRef.current);` |
| 63 | `          remoteAudioElementRef.current.play().catch((e) =&gt; {` |
| 64 | `            console.warn('Audio autoplay prevented:', e);` |
| 65 | `          });` |
| 66 | `        }` |
| 67 | `      });` |
| 68 | `` |
| 69 | `      room.on(RoomEvent.Connected, () =&gt; {` |
| 70 | `        console.log('✅ LiveKit connected');` |
| 71 | `        setState('connected');` |
| 72 | `        if (onConnectedRef.current && roomRef.current) {` |
| 73 | `          onConnectedRef.current(roomRef.current);` |
| 74 | `        }` |
| 75 | `      });` |
| 76 | `` |
| 77 | `      room.on(RoomEvent.Disconnected, (reason) =&gt; {` |
| 78 | `        if (intentionallyDisconnectingRef.current) {` |
| 79 | `          return;` |
| 80 | `        }` |
| 81 | `        console.warn('⚠️ LiveKit disconnected', reason);` |
| 82 | `        setState('disconnected');` |
| 83 | `        if (onDisconnectedRef.current) {` |
| 84 | `          onDisconnectedRef.current(reason);` |
| 85 | `        }` |
| 86 | `      });` |
| 87 | `` |
| 88 | `      room.on(RoomEvent.ConnectionStateChanged, (connectionState) =&gt; {` |
| 89 | `        console.log('🔁 Connection state changed:', connectionState);` |
| 90 | `        if (connectionState === 'disconnected' && !intentionallyDisconnectingRef.current) {` |
| 91 | `          setState('disconnected');` |
| 92 | `        }` |
| 93 | `      });` |
| 94 | `` |
| 95 | `      roomRef.current = room;` |
| 96 | `    }` |
| 97 | `` |
| 98 | `    return roomRef.current;` |
| 99 | `  }, []);` |
| 100 | `` |
| 101 | `  /** Connect */` |
| 102 | `  const connect = useCallback(async () =&gt; {` |
| 103 | `    if (!token \|\| !url) return;` |
| 104 | `    if (connectingRef.current) {` |
| 105 | `      console.log('⏳ Already connecting, skipping...');` |
| 106 | `      return;` |
| 107 | `    }` |
| 108 | `    if (roomRef.current?.state === 'connected') {` |
| 109 | `      console.log('✅ Already connected, skipping...');` |
| 110 | `      return;` |
| 111 | `    }` |
| 112 | `` |
| 113 | `    intentionallyDisconnectingRef.current = false;` |
| 114 | `    connectingRef.current = true;` |
| 115 | `    setState('connecting');` |
| 116 | `    setError(null);` |
| 117 | `` |
| 118 | `    try {` |
| 119 | `      const room = getOrCreateRoom();` |
| 120 | `      await room.connect(url, token);` |
| 121 | `      // State will be updated by Connected event handler` |
| 122 | `    } catch (err) {` |
| 123 | `      if (intentionallyDisconnectingRef.current) {` |
| 124 | `        return;` |
| 125 | `      }` |
| 126 | `` |
| 127 | `      const message = err instanceof Error ? err.message : String(err);` |
| 128 | `      const isExpectedDisconnect =` |
| 129 | `        message.includes('Client initiated disconnect') \|\|` |
| 130 | `        message.includes('cancelled') \|\|` |
| 131 | `        message.includes('canceled');` |
| 132 | `` |
| 133 | `      if (isExpectedDisconnect) {` |
| 134 | `        setState('idle');` |
| 135 | `        return;` |
| 136 | `      }` |
| 137 | `` |
| 138 | `      console.error('❌ LiveKit connection failed', err);` |
| 139 | `      const error = err as Error;` |
| 140 | `      setError(error);` |
| 141 | `      setState('error');` |
| 142 | `      if (onErrorRef.current) {` |
| 143 | `        onErrorRef.current(error);` |
| 144 | `      }` |
| 145 | `    } finally {` |
| 146 | `      connectingRef.current = false;` |
| 147 | `    }` |
| 148 | `  }, [token, url, getOrCreateRoom]);` |
| 149 | `` |
| 150 | `  /** Manual reconnect */` |
| 151 | `  const reconnect = useCallback(async () =&gt; {` |
| 152 | `    console.log('🔄 Reconnecting...');` |
| 153 | `    if (roomRef.current) {` |
| 154 | `      intentionallyDisconnectingRef.current = true;` |
| 155 | `      void Promise.resolve(roomRef.current.disconnect()).catch(() =&gt; {});` |
| 156 | `      roomRef.current = null;` |
| 157 | `    }` |
| 158 | `    // Clean up audio element` |
| 159 | `    if (remoteAudioElementRef.current?.parentNode) {` |
| 160 | `      remoteAudioElementRef.current.parentNode.removeChild(remoteAudioElementRef.current);` |
| 161 | `      remoteAudioElementRef.current = null;` |
| 162 | `    }` |
| 163 | `    await Promise.resolve();` |
| 164 | `    await connect();` |
| 165 | `  }, [connect]);` |
| 166 | `` |
| 167 | `  /** Disconnect manually */` |
| 168 | `  const disconnect = useCallback(() =&gt; {` |
| 169 | `    if (roomRef.current) {` |
| 170 | `      console.log('🔌 Disconnecting LiveKit room');` |
| 171 | `      intentionallyDisconnectingRef.current = true;` |
| 172 | `      void Promise.resolve(roomRef.current.disconnect()).catch(() =&gt; {});` |
| 173 | `      roomRef.current = null;` |
| 174 | `      setState('disconnected');` |
| 175 | `    }` |
| 176 | `    // Clean up audio element` |
| 177 | `    if (remoteAudioElementRef.current?.parentNode) {` |
| 178 | `      remoteAudioElementRef.current.parentNode.removeChild(remoteAudioElementRef.current);` |
| 179 | `      remoteAudioElementRef.current = null;` |
| 180 | `    }` |
| 181 | `  }, []);` |
| 182 | `` |
| 183 | `  /** Effect: connect when token appears */` |
| 184 | `  useEffect(() =&gt; {` |
| 185 | `    if (!token \|\| !url) {` |
| 186 | `      setState('idle');` |
| 187 | `      return;` |
| 188 | `    }` |
| 189 | `    connect();` |
| 190 | `  }, [token, url, connect]);` |
| 191 | `` |
| 192 | `  /** Effect: real unmount only - cleanup */` |
| 193 | `  useEffect(() =&gt; {` |
| 194 | `    mountedRef.current = true;` |
| 195 | `` |
| 196 | `    return () =&gt; {` |
| 197 | `      mountedRef.current = false;` |
| 198 | `` |
| 199 | `      if (roomRef.current) {` |
| 200 | `        console.log('🧹 Disconnecting LiveKit room (unmount)');` |
| 201 | `        intentionallyDisconnectingRef.current = true;` |
| 202 | `        void Promise.resolve(roomRef.current.disconnect()).catch(() =&gt; {});` |
| 203 | `        roomRef.current = null;` |
| 204 | `      }` |
| 205 | `` |
| 206 | `      // Clean up audio element` |
| 207 | `      if (remoteAudioElementRef.current?.parentNode) {` |
| 208 | `        remoteAudioElementRef.current.parentNode.removeChild(remoteAudioElementRef.current);` |
| 209 | `        remoteAudioElementRef.current = null;` |
| 210 | `      }` |
| 211 | `    };` |
| 212 | `  }, []);` |
| 213 | `` |
| 214 | `  return {` |
| 215 | `    room: roomRef.current,` |
| 216 | `    state,` |
| 217 | `    error,` |
| 218 | `    connect,` |
| 219 | `    reconnect,` |
| 220 | `    disconnect,` |
| 221 | `    isConnected: state === 'connected',` |
| 222 | `    isConnecting: state === 'connecting',` |
| 223 | `  };` |
| 224 | `}` |
| 225 | `` |
| 226 | `` |
| 227 | `` |
| 228 | `` |
| 229 | `` |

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
