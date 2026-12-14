"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { Room } from "livekit-client"
import type { ConversationMessage } from "@/lib/api/interviews"

type LiveTranscriptMessage = {
  id: string
  text: string
  participant: string
  isFinal: boolean
  timestamp: Date
}

type TranscriptionDisplayProps = {
  room: Room | null
  interviewId?: number
  conversationHistory?: ConversationMessage[] | null
}

function formatTimestamp(timestamp?: string): string | null {
  if (!timestamp) return null

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function InterviewNotes({ interviewId }: { interviewId: number | null }) {
  const notesRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!interviewId || !notesRef.current) return

    try {
      notesRef.current.value = window.localStorage.getItem(`interview-notes-${interviewId}`) ?? ""
    } catch (error) {
      console.error("Failed to load local interview notes", error)
    }
  }, [interviewId])

  return (
    <div className="flex min-h-0 flex-1 flex-col p-4">
      <label htmlFor="interview-notes" className="mb-2 text-xs font-medium text-slate-700">
        Private notes
      </label>
      <textarea
        ref={notesRef}
        id="interview-notes"
        defaultValue=""
        onChange={(event) => {
          if (!interviewId) return
          try {
            window.localStorage.setItem(`interview-notes-${interviewId}`, event.target.value)
          } catch (error) {
            console.error("Failed to save local interview notes", error)
          }
        }}
        placeholder="Write down points you want to remember..."
        className="min-h-40 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        disabled={!interviewId}
      />
      <p className="mt-2 text-[11px] text-slate-500">Saved on this device only. These notes are not sent to the interviewer.</p>
    </div>
  )
}

export function TranscriptionDisplay({
  room,
  interviewId,
  conversationHistory = [],
}: TranscriptionDisplayProps) {
  const [messages, setMessages] = useState<LiveTranscriptMessage[]>([])
  const [activeTab, setActiveTab] = useState<"conversation" | "transcript" | "notes">("conversation")
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (!room) return

    let disposed = false
    setMessages([])

    room.registerTextStreamHandler("lk.transcription", async (reader, participantInfo) => {
      try {
        const segmentId = reader.info.attributes?.["lk.segment_id"] || reader.info.id
        const messageId = `${participantInfo.identity}:${segmentId}`
        const identity = participantInfo.identity || "Unknown participant"
        const participant =
          room.getParticipantByIdentity(identity)?.name || identity
        const isFinal =
          String(reader.info.attributes?.["lk.transcription_final"]).toLowerCase() === "true"

        for await (const partialText of reader) {
          if (disposed) return

          const text = partialText.trim()
          if (!text) continue

          setMessages((currentMessages) => {
            const existingIndex = currentMessages.findIndex(
              (message) => message.id === messageId,
            )
            const existingMessage =
              existingIndex >= 0 ? currentMessages[existingIndex] : undefined

            if (existingMessage?.isFinal && !isFinal) {
              return currentMessages
            }

            const updatedMessage: LiveTranscriptMessage = {
              id: messageId,
              text,
              participant,
              isFinal: isFinal || !!existingMessage?.isFinal,
              timestamp: new Date(),
            }

            if (existingIndex >= 0) {
              const nextMessages = [...currentMessages]
              nextMessages[existingIndex] = updatedMessage
              return nextMessages
            }

            return [...currentMessages, updatedMessage].slice(-100)
          })
        }
      } catch (error) {
        if (!disposed) {
          console.error("Failed to process LiveKit transcription", error)
        }
      }
    })
    return () => {
      disposed = true
      room.unregisterTextStreamHandler("lk.transcription")
    }
  }, [room])

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return messages
    return messages.filter((message) => message.text.toLocaleLowerCase().includes(query))
  }, [messages, search])
  const visibleConversation = conversationHistory?.filter(
    (message) => message.role === "assistant" || message.role === "user",
  ) ?? []

  const tabs = [
    { id: "conversation", label: "Conversation" },
    { id: "transcript", label: "Live transcript" },
    { id: "notes", label: "Notes" },
  ] as const

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Interview workspace</h2>
            <p className="mt-1 text-xs text-slate-500">Conversation, live speech, and your notes</p>
          </div>
          {activeTab === "transcript" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          )}
        </div>
        <div className="mt-4 flex gap-1 overflow-x-auto" role="tablist" aria-label="Interview workspace">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              id={`interview-${tab.id}-tab`}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`interview-${tab.id}-panel`}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-3 pb-2.5 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "conversation" && (
        <div id="interview-conversation-panel" aria-labelledby="interview-conversation-tab" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" role="tabpanel">
          {visibleConversation.length ? (
            visibleConversation.map((message, index) => {
              const isAssistant = message.role === "assistant"
              const timestamp = formatTimestamp(message.timestamp)

              return (
                <article
                  key={`${message.timestamp ?? "message"}-${index}`}
                  className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${
                      isAssistant
                        ? "rounded-tl-md bg-slate-100 text-slate-800"
                        : "rounded-tr-md bg-emerald-600 text-white"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-4">
                      <span className={`text-[11px] font-semibold ${isAssistant ? "text-slate-600" : "text-emerald-50"}`}>
                        {isAssistant ? "Interviewer" : "You"}
                      </span>
                      {timestamp && (
                        <time className={`text-[10px] ${isAssistant ? "text-slate-400" : "text-emerald-100"}`}>
                          {timestamp}
                        </time>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.content}</p>
                  </div>
                </article>
              )
            })
          ) : (
            <div className="flex h-full min-h-48 items-center justify-center px-6 text-center">
              <div>
                <p className="text-sm font-medium text-slate-700">No conversation messages yet</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Messages appear here as they are saved for this interview.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "transcript" && (
        <div id="interview-transcript-panel" aria-labelledby="interview-transcript-tab" className="flex min-h-0 flex-1 flex-col" role="tabpanel">
          <div className="border-b border-slate-100 p-3">
            <input
              aria-label="Search live transcript"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search transcript"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {filteredMessages.length ? (
              filteredMessages.map((message) => (
                <article key={message.id} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-700">{message.participant}</span>
                    <time className="text-[10px] text-slate-400">
                      {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </time>
                  </div>
                  <p className={`whitespace-pre-wrap text-sm leading-6 ${message.isFinal ? "text-slate-800" : "text-slate-500"}`}>
                    {message.text}
                  </p>
                </article>
              ))
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center px-6 text-center">
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    {messages.length ? "No transcript matches" : "Live transcript will appear here"}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {messages.length
                      ? "Try a different search term."
                      : "Speech is shown when transcription is available in the live room."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "notes" && (
        <div id="interview-notes-panel" aria-labelledby="interview-notes-tab" className="flex min-h-0 flex-1" role="tabpanel">
          <InterviewNotes key={interviewId ?? "no-interview"} interviewId={interviewId ?? null} />
        </div>
      )}
    </section>
  )
}
