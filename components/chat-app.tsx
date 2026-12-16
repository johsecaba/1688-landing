"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { UIMessage } from "ai";
import { ChatPane } from "@/components/chat-pane";
import { IconMoon, IconPanel, IconSun } from "@/components/icons";
import { Sidebar } from "@/components/sidebar";
import {
  createConversationId,
  loadConversations,
  saveConversations,
  titleFromMessages,
  type Conversation,
} from "@/lib/conversations";

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useTheme(): "light" | "dark" {
  return useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("1688-theme", onStoreChange);
      return () => window.removeEventListener("1688-theme", onStoreChange);
    },
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light",
  );
}

function setTheme(next: "light" | "dark") {
  if (next === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  localStorage.setItem("1688.theme", next);
  window.dispatchEvent(new Event("1688-theme"));
}

type Session = {
  conversations: Conversation[];
  activeId: string;
};

export function ChatApp() {
  const hydrated = useHydrated();
  const theme = useTheme();
  const [session, setSession] = useState<Session | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  if (hydrated && session === null) {
    const loaded = loadConversations();
    setSession({
      conversations: loaded,
      activeId: loaded[0]?.id ?? createConversationId(),
    });
  }

  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    function closeOnDesktop() {
      if (media.matches) setDrawerOpen(false);
    }
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  const persist = useCallback((id: string, messages: UIMessage[]) => {
    setSession((current) => {
      if (!current) return current;
      const nextConversation: Conversation = {
        id,
        title: titleFromMessages(messages),
        messages,
        updatedAt: Date.now(),
      };
      const conversations = [
        nextConversation,
        ...current.conversations.filter((item) => item.id !== id),
      ];
      saveConversations(conversations);
      return { ...current, conversations };
    });
  }, []);

  function startNewChat() {
    setSession((current) =>
      current ? { ...current, activeId: createConversationId() } : current,
    );
    setDrawerOpen(false);
  }

  function selectConversation(id: string) {
    setSession((current) => (current ? { ...current, activeId: id } : current));
    setDrawerOpen(false);
  }

  function deleteConversation(id: string) {
    setSession((current) => {
      if (!current) return current;
      const conversations = current.conversations.filter((item) => item.id !== id);
      saveConversations(conversations);
      return {
        conversations,
        activeId:
          current.activeId === id
            ? (conversations[0]?.id ?? createConversationId())
            : current.activeId,
      };
    });
  }

  const conversations = session?.conversations ?? [];
  const activeId = session?.activeId ?? null;
  const active = conversations.find((item) => item.id === activeId);
  const initialMessages = active?.messages ?? [];

  const sidebarProps = {
    conversations,
    activeId,
    showTimes: session !== null,
    theme,
    onNewChat: startNewChat,
    onSelect: selectConversation,
    onDelete: deleteConversation,
    onToggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-bg text-ink">
      <aside className="hidden shrink-0 md:block">
        <Sidebar
          {...sidebarProps}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />
      </aside>

      <div
        className={`fixed inset-0 z-40 md:hidden ${drawerOpen ? "" : "pointer-events-none"}`}
        inert={drawerOpen ? undefined : true}
        aria-hidden={drawerOpen ? undefined : true}
      >
        <button
          type="button"
          aria-label="Close conversations"
          tabIndex={drawerOpen ? 0 : -1}
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-[#130032]/40 transition-opacity ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          id="conversations"
          className={`absolute inset-y-0 left-0 flex transition-transform ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar
            {...sidebarProps}
            collapsed={false}
            onToggleCollapse={() => setDrawerOpen(false)}
            onClose={() => setDrawerOpen(false)}
          />
        </div>
      </div>

      <div
        className="canvas-glow relative flex min-w-0 flex-1 flex-col"
        inert={drawerOpen ? true : undefined}
      >
        <header className="flex h-14 shrink-0 items-center justify-between px-3 md:h-3">
          <button
            type="button"
            aria-label="Open conversations"
            aria-expanded={drawerOpen}
            aria-controls="conversations"
            onClick={() => setDrawerOpen(true)}
            className="rounded-full p-2 text-muted hover:bg-panel hover:text-ink md:hidden"
          >
            <IconPanel />
          </button>
          <span className="hidden md:block" />
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Use light mode" : "Use dark mode"}
            className="rounded-full p-2 text-muted hover:bg-panel hover:text-ink md:hidden"
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </button>
        </header>

        {hydrated && activeId ? (
          <ChatPane
            key={activeId}
            id={activeId}
            initialMessages={initialMessages}
            onPersist={(messages) => persist(activeId, messages)}
          />
        ) : (
          <div className="flex-1" />
        )}
      </div>
    </div>
  );
}
