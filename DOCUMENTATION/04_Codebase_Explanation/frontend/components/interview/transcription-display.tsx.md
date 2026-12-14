# File: `frontend/components/interview/transcription-display.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/transcription-display.tsx`
- Source file line count: 291

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useMemo, useRef, useState } from "react"` |
| 2 | `import type { Room } from "livekit-client"` |
| 3 | `import type { ConversationMessage } from "@/lib/api/interviews"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 21 | Function/export | `formatTimestamp` |
| 30 | Function/export | `InterviewNotes` |
| 69 | Function/export | `TranscriptionDisplay` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import { useEffect, useMemo, useRef, useState } from "react"` |
| 4 | `import type { Room } from "livekit-client"` |
| 5 | `import type { ConversationMessage } from "@/lib/api/interviews"` |
| 6 | `` |
| 7 | `type LiveTranscriptMessage = {` |
| 8 | `  id: string` |
| 9 | `  text: string` |
| 10 | `  participant: string` |
| 11 | `  isFinal: boolean` |
| 12 | `  timestamp: Date` |
| 13 | `}` |
| 14 | `` |
| 15 | `type TranscriptionDisplayProps = {` |
| 16 | `  room: Room \| null` |
| 17 | `  interviewId?: number` |
| 18 | `  conversationHistory?: ConversationMessage[] \| null` |
| 19 | `}` |
| 20 | `` |
| 21 | `function formatTimestamp(timestamp?: string): string \| null {` |
| 22 | `  if (!timestamp) return null` |
| 23 | `` |
| 24 | `  const date = new Date(timestamp)` |
| 25 | `  if (Number.isNaN(date.getTime())) return null` |
| 26 | `` |
| 27 | `  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })` |
| 28 | `}` |
| 29 | `` |
| 30 | `function InterviewNotes({ interviewId }: { interviewId: number \| null }) {` |
| 31 | `  const notesRef = useRef&lt;HTMLTextAreaElement&gt;(null)` |
| 32 | `` |
| 33 | `  useEffect(() =&gt; {` |
| 34 | `    if (!interviewId \|\| !notesRef.current) return` |
| 35 | `` |
| 36 | `    try {` |
| 37 | `      notesRef.current.value = window.localStorage.getItem(`interview-notes-${interviewId}`) ?? ""` |
| 38 | `    } catch (error) {` |
| 39 | `      console.error("Failed to load local interview notes", error)` |
| 40 | `    }` |
| 41 | `  }, [interviewId])` |
| 42 | `` |
| 43 | `  return (` |
| 44 | `    &lt;div className="flex min-h-0 flex-1 flex-col p-4"&gt;` |
| 45 | `      &lt;label htmlFor="interview-notes" className="mb-2 text-xs font-medium text-slate-700"&gt;` |
| 46 | `        Private notes` |
| 47 | `      &lt;/label&gt;` |
| 48 | `      &lt;textarea` |
| 49 | `        ref={notesRef}` |
| 50 | `        id="interview-notes"` |
| 51 | `        defaultValue=""` |
| 52 | `        onChange={(event) =&gt; {` |
| 53 | `          if (!interviewId) return` |
| 54 | `          try {` |
| 55 | `            window.localStorage.setItem(`interview-notes-${interviewId}`, event.target.value)` |
| 56 | `          } catch (error) {` |
| 57 | `            console.error("Failed to save local interview notes", error)` |
| 58 | `          }` |
| 59 | `        }}` |
| 60 | `        placeholder="Write down points you want to remember..."` |
| 61 | `        className="min-h-40 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"` |
| 62 | `        disabled={!interviewId}` |
| 63 | `      /&gt;` |
| 64 | `      &lt;p className="mt-2 text-[11px] text-slate-500"&gt;Saved on this device only. These notes are not sent to the interviewer.&lt;/p&gt;` |
| 65 | `    &lt;/div&gt;` |
| 66 | `  )` |
| 67 | `}` |
| 68 | `` |
| 69 | `export function TranscriptionDisplay({` |
| 70 | `  room,` |
| 71 | `  interviewId,` |
| 72 | `  conversationHistory = [],` |
| 73 | `}: TranscriptionDisplayProps) {` |
| 74 | `  const [messages, setMessages] = useState&lt;LiveTranscriptMessage[]&gt;([])` |
| 75 | `  const [activeTab, setActiveTab] = useState&lt;"conversation" \| "transcript" \| "notes"&gt;("conversation")` |
| 76 | `  const [search, setSearch] = useState("")` |
| 77 | `` |
| 78 | `  useEffect(() =&gt; {` |
| 79 | `    if (!room) return` |
| 80 | `` |
| 81 | `    let disposed = false` |
| 82 | `    setMessages([])` |
| 83 | `` |
| 84 | `    room.registerTextStreamHandler("lk.transcription", async (reader, participantInfo) =&gt; {` |
| 85 | `      try {` |
| 86 | `        const segmentId = reader.info.attributes?.["lk.segment_id"] \|\| reader.info.id` |
| 87 | `        const messageId = `${participantInfo.identity}:${segmentId}`` |
| 88 | `        const identity = participantInfo.identity \|\| "Unknown participant"` |
| 89 | `        const participant =` |
| 90 | `          room.getParticipantByIdentity(identity)?.name \|\| identity` |
| 91 | `        const isFinal =` |
| 92 | `          String(reader.info.attributes?.["lk.transcription_final"]).toLowerCase() === "true"` |
| 93 | `` |
| 94 | `        for await (const partialText of reader) {` |
| 95 | `          if (disposed) return` |
| 96 | `` |
| 97 | `          const text = partialText.trim()` |
| 98 | `          if (!text) continue` |
| 99 | `` |
| 100 | `          setMessages((currentMessages) =&gt; {` |
| 101 | `            const existingIndex = currentMessages.findIndex(` |
| 102 | `              (message) =&gt; message.id === messageId,` |
| 103 | `            )` |
| 104 | `            const existingMessage =` |
| 105 | `              existingIndex &gt;= 0 ? currentMessages[existingIndex] : undefined` |
| 106 | `` |
| 107 | `            if (existingMessage?.isFinal && !isFinal) {` |
| 108 | `              return currentMessages` |
| 109 | `            }` |
| 110 | `` |
| 111 | `            const updatedMessage: LiveTranscriptMessage = {` |
| 112 | `              id: messageId,` |
| 113 | `              text,` |
| 114 | `              participant,` |
| 115 | `              isFinal: isFinal \|\| !!existingMessage?.isFinal,` |
| 116 | `              timestamp: new Date(),` |
| 117 | `            }` |
| 118 | `` |
| 119 | `            if (existingIndex &gt;= 0) {` |
| 120 | `              const nextMessages = [...currentMessages]` |
| 121 | `              nextMessages[existingIndex] = updatedMessage` |
| 122 | `              return nextMessages` |
| 123 | `            }` |
| 124 | `` |
| 125 | `            return [...currentMessages, updatedMessage].slice(-100)` |
| 126 | `          })` |
| 127 | `        }` |
| 128 | `      } catch (error) {` |
| 129 | `        if (!disposed) {` |
| 130 | `          console.error("Failed to process LiveKit transcription", error)` |
| 131 | `        }` |
| 132 | `      }` |
| 133 | `    })` |
| 134 | `    return () =&gt; {` |
| 135 | `      disposed = true` |
| 136 | `      room.unregisterTextStreamHandler("lk.transcription")` |
| 137 | `    }` |
| 138 | `  }, [room])` |
| 139 | `` |
| 140 | `  const filteredMessages = useMemo(() =&gt; {` |
| 141 | `    const query = search.trim().toLocaleLowerCase()` |
| 142 | `    if (!query) return messages` |
| 143 | `    return messages.filter((message) =&gt; message.text.toLocaleLowerCase().includes(query))` |
| 144 | `  }, [messages, search])` |
| 145 | `  const visibleConversation = conversationHistory?.filter(` |
| 146 | `    (message) =&gt; message.role === "assistant" \|\| message.role === "user",` |
| 147 | `  ) ?? []` |
| 148 | `` |
| 149 | `  const tabs = [` |
| 150 | `    { id: "conversation", label: "Conversation" },` |
| 151 | `    { id: "transcript", label: "Live transcript" },` |
| 152 | `    { id: "notes", label: "Notes" },` |
| 153 | `  ] as const` |
| 154 | `` |
| 155 | `  return (` |
| 156 | `    &lt;section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"&gt;` |
| 157 | `      &lt;div className="border-b border-slate-200 px-4 pt-4"&gt;` |
| 158 | `        &lt;div className="flex items-center justify-between gap-3"&gt;` |
| 159 | `          &lt;div&gt;` |
| 160 | `            &lt;h2 className="text-sm font-semibold text-slate-900"&gt;Interview workspace&lt;/h2&gt;` |
| 161 | `            &lt;p className="mt-1 text-xs text-slate-500"&gt;Conversation, live speech, and your notes&lt;/p&gt;` |
| 162 | `          &lt;/div&gt;` |
| 163 | `          {activeTab === "transcript" && (` |
| 164 | `            &lt;span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"&gt;` |
| 165 | `              &lt;span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /&gt;` |
| 166 | `              Live` |
| 167 | `            &lt;/span&gt;` |
| 168 | `          )}` |
| 169 | `        &lt;/div&gt;` |
| 170 | `        &lt;div className="mt-4 flex gap-1 overflow-x-auto" role="tablist" aria-label="Interview workspace"&gt;` |
| 171 | `          {tabs.map((tab) =&gt; (` |
| 172 | `            &lt;button` |
| 173 | `              key={tab.id}` |
| 174 | `              type="button"` |
| 175 | `              id={`interview-${tab.id}-tab`}` |
| 176 | `              role="tab"` |
| 177 | `              aria-selected={activeTab === tab.id}` |
| 178 | `              aria-controls={`interview-${tab.id}-panel`}` |
| 179 | `              onClick={() =&gt; setActiveTab(tab.id)}` |
| 180 | `              className={`shrink-0 border-b-2 px-3 pb-2.5 text-xs font-medium transition-colors ${` |
| 181 | `                activeTab === tab.id` |
| 182 | `                  ? "border-emerald-600 text-emerald-700"` |
| 183 | `                  : "border-transparent text-slate-500 hover:text-slate-800"` |
| 184 | `              }`}` |
| 185 | `            &gt;` |
| 186 | `              {tab.label}` |
| 187 | `            &lt;/button&gt;` |
| 188 | `          ))}` |
| 189 | `        &lt;/div&gt;` |
| 190 | `      &lt;/div&gt;` |
| 191 | `` |
| 192 | `      {activeTab === "conversation" && (` |
| 193 | `        &lt;div id="interview-conversation-panel" aria-labelledby="interview-conversation-tab" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" role="tabpanel"&gt;` |
| 194 | `          {visibleConversation.length ? (` |
| 195 | `            visibleConversation.map((message, index) =&gt; {` |
| 196 | `              const isAssistant = message.role === "assistant"` |
| 197 | `              const timestamp = formatTimestamp(message.timestamp)` |
| 198 | `` |
| 199 | `              return (` |
| 200 | `                &lt;article` |
| 201 | `                  key={`${message.timestamp ?? "message"}-${index}`}` |
| 202 | `                  className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}` |
| 203 | `                &gt;` |
| 204 | `                  &lt;div` |
| 205 | `                    className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${` |
| 206 | `                      isAssistant` |
| 207 | `                        ? "rounded-tl-md bg-slate-100 text-slate-800"` |
| 208 | `                        : "rounded-tr-md bg-emerald-600 text-white"` |
| 209 | `                    }`}` |
| 210 | `                  &gt;` |
| 211 | `                    &lt;div className="mb-1.5 flex items-center justify-between gap-4"&gt;` |
| 212 | `                      &lt;span className={`text-[11px] font-semibold ${isAssistant ? "text-slate-600" : "text-emerald-50"}`}&gt;` |
| 213 | `                        {isAssistant ? "Interviewer" : "You"}` |
| 214 | `                      &lt;/span&gt;` |
| 215 | `                      {timestamp && (` |
| 216 | `                        &lt;time className={`text-[10px] ${isAssistant ? "text-slate-400" : "text-emerald-100"}`}&gt;` |
| 217 | `                          {timestamp}` |
| 218 | `                        &lt;/time&gt;` |
| 219 | `                      )}` |
| 220 | `                    &lt;/div&gt;` |
| 221 | `                    &lt;p className="whitespace-pre-wrap break-words text-sm leading-6"&gt;{message.content}&lt;/p&gt;` |
| 222 | `                  &lt;/div&gt;` |
| 223 | `                &lt;/article&gt;` |
| 224 | `              )` |
| 225 | `            })` |
| 226 | `          ) : (` |
| 227 | `            &lt;div className="flex h-full min-h-48 items-center justify-center px-6 text-center"&gt;` |
| 228 | `              &lt;div&gt;` |
| 229 | `                &lt;p className="text-sm font-medium text-slate-700"&gt;No conversation messages yet&lt;/p&gt;` |
| 230 | `                &lt;p className="mt-1 text-xs leading-5 text-slate-500"&gt;` |
| 231 | `                  Messages appear here as they are saved for this interview.` |
| 232 | `                &lt;/p&gt;` |
| 233 | `              &lt;/div&gt;` |
| 234 | `            &lt;/div&gt;` |
| 235 | `          )}` |
| 236 | `        &lt;/div&gt;` |
| 237 | `      )}` |
| 238 | `` |
| 239 | `      {activeTab === "transcript" && (` |
| 240 | `        &lt;div id="interview-transcript-panel" aria-labelledby="interview-transcript-tab" className="flex min-h-0 flex-1 flex-col" role="tabpanel"&gt;` |
| 241 | `          &lt;div className="border-b border-slate-100 p-3"&gt;` |
| 242 | `            &lt;input` |
| 243 | `              aria-label="Search live transcript"` |
| 244 | `              type="search"` |
| 245 | `              value={search}` |
| 246 | `              onChange={(event) =&gt; setSearch(event.target.value)}` |
| 247 | `              placeholder="Search transcript"` |
| 248 | `              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"` |
| 249 | `            /&gt;` |
| 250 | `          &lt;/div&gt;` |
| 251 | `          &lt;div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4"&gt;` |
| 252 | `            {filteredMessages.length ? (` |
| 253 | `              filteredMessages.map((message) =&gt; (` |
| 254 | `                &lt;article key={message.id} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"&gt;` |
| 255 | `                  &lt;div className="mb-1.5 flex items-center justify-between gap-3"&gt;` |
| 256 | `                    &lt;span className="text-xs font-semibold text-slate-700"&gt;{message.participant}&lt;/span&gt;` |
| 257 | `                    &lt;time className="text-[10px] text-slate-400"&gt;` |
| 258 | `                      {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` |
| 259 | `                    &lt;/time&gt;` |
| 260 | `                  &lt;/div&gt;` |
| 261 | `                  &lt;p className={`whitespace-pre-wrap text-sm leading-6 ${message.isFinal ? "text-slate-800" : "text-slate-500"}`}&gt;` |
| 262 | `                    {message.text}` |
| 263 | `                  &lt;/p&gt;` |
| 264 | `                &lt;/article&gt;` |
| 265 | `              ))` |
| 266 | `            ) : (` |
| 267 | `              &lt;div className="flex h-full min-h-48 items-center justify-center px-6 text-center"&gt;` |
| 268 | `                &lt;div&gt;` |
| 269 | `                  &lt;p className="text-sm font-medium text-slate-700"&gt;` |
| 270 | `                    {messages.length ? "No transcript matches" : "Live transcript will appear here"}` |
| 271 | `                  &lt;/p&gt;` |
| 272 | `                  &lt;p className="mt-1 text-xs leading-5 text-slate-500"&gt;` |
| 273 | `                    {messages.length` |
| 274 | `                      ? "Try a different search term."` |
| 275 | `                      : "Speech is shown when transcription is available in the live room."}` |
| 276 | `                  &lt;/p&gt;` |
| 277 | `                &lt;/div&gt;` |
| 278 | `              &lt;/div&gt;` |
| 279 | `            )}` |
| 280 | `          &lt;/div&gt;` |
| 281 | `        &lt;/div&gt;` |
| 282 | `      )}` |
| 283 | `` |
| 284 | `      {activeTab === "notes" && (` |
| 285 | `        &lt;div id="interview-notes-panel" aria-labelledby="interview-notes-tab" className="flex min-h-0 flex-1" role="tabpanel"&gt;` |
| 286 | `          &lt;InterviewNotes key={interviewId ?? "no-interview"} interviewId={interviewId ?? null} /&gt;` |
| 287 | `        &lt;/div&gt;` |
| 288 | `      )}` |
| 289 | `    &lt;/section&gt;` |
| 290 | `  )` |
| 291 | `}` |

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
