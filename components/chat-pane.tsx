"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { EmptyChips } from "@/components/empty-state";
import { IconArrowUp, IconCopy, IconPaperclip, IconRefresh, IconStop } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ScriptureMarkdown } from "@/components/scripture-markdown";

type ChatPaneProps = {
  id: string;
  initialMessages: UIMessage[];
  onPersist: (messages: UIMessage[]) => void;
};

function messageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n\n")
    .trim();
}

function signature(messages: UIMessage[]): string {
  const last = messages.at(-1);
  const text = last ? messageText(last).slice(-32) : "";
  return `${messages.length}:${last?.id ?? ""}:${text}`;
}

function friendlyError(error: Error | undefined): string | null {
  if (!error) return null;
  const text = error.message.trim();
  if (text.startsWith("The guide") || text.startsWith("The reply")) return text;
  const lower = text.toLowerCase();
  if (
    lower.includes("credit") ||
    lower.includes("402") ||
    lower.includes("insufficient")
  ) {
    return "The guide is unavailable until AI Gateway credits are added for this Vercel team.";
  }
  if (
    lower.includes("401") ||
    lower.includes("unauthorized") ||
    lower.includes("api key") ||
    lower.includes("api_key") ||
    lower.includes("oidc") ||
    lower.includes("unauthenticated")
  ) {
    return "The guide could not sign in. On Vercel this is automatic; a local copy needs AI_GATEWAY_API_KEY.";
  }
  return "The reply was interrupted. Please try again.";
}

export function ChatPane({ id, initialMessages, onPersist }: ChatPaneProps) {
  const { messages, sendMessage, status, stop, error, clearError, regenerate } = useChat({
    id,
    messages: initialMessages,
  });
  const [draft, setDraft] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const latestMessages = useRef(messages);
  const savedSignature = useRef(signature(initialMessages));
  const onPersistRef = useRef(onPersist);

  const busy = status === "submitted" || status === "streaming";
  const hasConversation = messages.some((message) => message.role === "user");

  useEffect(() => {
    latestMessages.current = messages;
    onPersistRef.current = onPersist;

    const next = signature(messages);
    if (next === savedSignature.current) return;
    if (!messages.some((message) => message.role === "user")) return;

    const handle = window.setTimeout(() => {
      savedSignature.current = signature(messages);
      onPersist(messages);
    }, 300);

    return () => window.clearTimeout(handle);
  }, [messages, onPersist]);

  useEffect(() => {
    return () => {
      const current = latestMessages.current;
      const next = signature(current);
      if (next === savedSignature.current) return;
      if (!current.some((message) => message.role === "user")) return;
      savedSignature.current = next;
      onPersistRef.current(current);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, status]);

  function resize(element: HTMLTextAreaElement) {
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
  }

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    clearError();
    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    void sendMessage({ text: trimmed });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  const notice = friendlyError(error);
  const lastAssistantId = [...messages].reverse().find((message) => message.role === "assistant")?.id;

  const composer = (
    <Composer
      draft={draft}
      busy={busy}
      textareaRef={textareaRef}
      onChange={(value, element) => {
        setDraft(value);
        resize(element);
      }}
      onSubmit={onSubmit}
      onAsk={ask}
      onStop={() => stop()}
    />
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {hasConversation ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <h1 className="sr-only">Conversation</h1>
          <ol className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 py-6 sm:px-6">
            {messages.map((message) => {
              const text = messageText(message);
              if (!text && message.role === "user") return null;
              const streaming =
                message.role === "assistant" &&
                message.id === messages.at(-1)?.id &&
                status === "streaming";
              const waiting =
                message.role === "assistant" &&
                !text &&
                (streaming || status === "submitted");

              if (message.role === "assistant" && !text && !waiting) return null;

              if (message.role === "user") {
                return (
                  <li key={message.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-3xl bg-user px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">
                      {text}
                    </div>
                  </li>
                );
              }

              return (
                <li key={message.id} className="[overflow-wrap:anywhere]">
                  {text ? (
                    <ScriptureMarkdown text={text} streaming={streaming} />
                  ) : (
                    <p className="flex items-center gap-1 py-2" aria-label="Thinking">
                      <span className="think-dot size-1.5 rounded-full bg-muted" />
                      <span className="think-dot size-1.5 rounded-full bg-muted" />
                      <span className="think-dot size-1.5 rounded-full bg-muted" />
                    </p>
                  )}
                  {text && !streaming ? (
                    <div className="mt-2 flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={copiedId === message.id ? "Copied" : "Copy"}
                        onClick={() => {
                          void navigator.clipboard.writeText(text);
                          setCopiedId(message.id);
                          window.setTimeout(() => setCopiedId(null), 1500);
                        }}
                        className="rounded-full p-1.5 text-muted hover:bg-panel hover:text-ink"
                      >
                        <IconCopy />
                      </button>
                      {message.id === lastAssistantId ? (
                        <button
                          type="button"
                          aria-label="Regenerate"
                          onClick={() => {
                            clearError();
                            void regenerate();
                          }}
                          className="rounded-full p-1.5 text-muted hover:bg-panel hover:text-ink"
                        >
                          <IconRefresh />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <div ref={endRef} />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-10">
          <h1 className="sr-only">1688</h1>
          <Logo markClassName="size-16 sm:size-20" wordClassName="text-5xl sm:text-6xl" />
          <div className="mt-8 w-full max-w-[720px]">{composer}</div>
          <EmptyChips onPrompt={ask} disabled={busy} />
        </div>
      )}

      {hasConversation ? (
        <div className="px-4 pt-2 pb-4 sm:px-6">
          {notice ? (
            <p role="alert" className="mx-auto mb-2 max-w-3xl text-sm text-muted">
              {notice}
            </p>
          ) : null}
          <div className="mx-auto max-w-3xl">{composer}</div>
        </div>
      ) : notice ? (
        <p role="alert" className="px-4 pb-4 text-center text-sm text-muted">
          {notice}
        </p>
      ) : null}
      <p className="sr-only" role="status">
        {busy ? "Thinking." : ""}
      </p>
    </div>
  );
}

function Composer({
  draft,
  busy,
  textareaRef,
  onChange,
  onSubmit,
  onAsk,
  onStop,
}: {
  draft: string;
  busy: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string, element: HTMLTextAreaElement) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onAsk: (text: string) => void;
  onStop: () => void;
}) {
  const multiline = draft.includes("\n") || draft.length > 80;

  return (
    <form onSubmit={onSubmit}>
      <div
        className={`composer-shadow flex items-end gap-1 border border-line bg-surface py-1.5 pr-1.5 pl-3 ${
          multiline ? "rounded-[28px]" : "rounded-full"
        }`}
      >
        <span className="mb-2 text-muted">
          <IconPaperclip />
        </span>
        <label htmlFor="composer" className="sr-only">
          Message
        </label>
        <textarea
          id="composer"
          ref={textareaRef}
          rows={1}
          value={draft}
          placeholder="Ask anything about the Bible..."
          enterKeyHint="send"
          autoComplete="off"
          onChange={(event) => onChange(event.target.value, event.target)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onAsk(draft);
            }
          }}
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-ink outline-none placeholder:text-muted"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop"
            className="mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-white hover:bg-navy-hover"
          >
            <IconStop />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send"
            className="mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-white hover:bg-navy-hover disabled:bg-panel-2 disabled:text-muted"
          >
            <IconArrowUp />
          </button>
        )}
      </div>
    </form>
  );
}
