"use client";

import { useState, type ReactNode } from "react";
import { Logo, LogoMark } from "@/components/logo";
import {
  IconClose,
  IconMoon,
  IconPanel,
  IconPlus,
  IconSearch,
  IconSun,
} from "@/components/icons";
import { formatWhen, type Conversation } from "@/lib/conversations";

type SidebarProps = {
  conversations: Conversation[];
  activeId: string | null;
  showTimes: boolean;
  collapsed: boolean;
  theme: "light" | "dark";
  onToggleCollapse: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleTheme: () => void;
  onClose?: () => void;
};

export function Sidebar({
  conversations,
  activeId,
  showTimes,
  collapsed,
  theme,
  onToggleCollapse,
  onNewChat,
  onSelect,
  onDelete,
  onToggleTheme,
  onClose,
}: SidebarProps) {
  const [query, setQuery] = useState("");
  const filtered = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  if (collapsed && !onClose) {
    return (
      <div className="flex h-full w-[4.25rem] flex-col items-center gap-2 border-r border-line bg-bg py-3">
        <LogoMark className="size-8" />
        <RailButton label="New chat" onClick={onNewChat}>
          <IconPlus />
        </RailButton>
        <RailButton label="Search chats" onClick={onToggleCollapse}>
          <IconSearch />
        </RailButton>
        <RailButton
          label="Open sidebar"
          onClick={onToggleCollapse}
        >
          <IconPanel />
        </RailButton>
        <div className="mt-auto">
          <RailButton
            label={theme === "dark" ? "Use light mode" : "Use dark mode"}
            onClick={onToggleTheme}
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </RailButton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-[17.5rem] flex-col bg-bg">
      <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
        <Logo markClassName="size-8" wordClassName="text-[1.35rem]" />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-full p-2 text-muted hover:bg-panel hover:text-ink"
          >
            <IconClose />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-full p-2 text-muted hover:bg-panel hover:text-ink"
          >
            <IconPanel />
          </button>
        )}
      </div>
      <div className="px-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex h-10 w-full items-center gap-2 rounded-full px-3 text-sm font-medium text-ink hover:bg-panel"
        >
          <IconPlus className="size-4" />
          New chat
        </button>
        <label className="mt-1 flex h-10 items-center gap-2 rounded-full bg-panel px-3 text-muted">
          <IconSearch className="size-4 shrink-0" />
          <span className="sr-only">Search chats</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
        </label>
      </div>
      <nav aria-label="Past conversations" className="mt-3 min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {conversations.length === 0 ? (
          <p className="px-3 text-sm text-muted">No conversations yet.</p>
        ) : filtered.length === 0 ? (
          <p className="px-3 text-sm text-muted">No matches.</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {filtered.map((conversation) => {
              const selected = conversation.id === activeId;
              return (
                <li key={conversation.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(conversation.id)}
                    aria-current={selected ? "page" : undefined}
                    className={`flex w-full flex-col rounded-xl py-2 pr-8 pl-3 text-left ${
                      selected ? "bg-panel-2" : "hover:bg-panel"
                    }`}
                  >
                    <span className="truncate text-sm text-ink">{conversation.title}</span>
                    {showTimes ? (
                      <span className="mt-0.5 text-[11px] text-muted">
                        {formatWhen(conversation.updatedAt)}
                      </span>
                    ) : null}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(conversation.id)}
                    aria-label={`Delete ${conversation.title}`}
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-1.5 text-muted opacity-100 hover:bg-surface hover:text-ink md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                  >
                    <IconClose className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
      <div className="border-t border-line p-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex h-10 w-full items-center gap-2 rounded-full px-3 text-sm text-muted hover:bg-panel hover:text-ink"
        >
          {theme === "dark" ? <IconSun /> : <IconMoon />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </div>
  );
}

function RailButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="rounded-full p-2.5 text-muted hover:bg-panel hover:text-ink"
    >
      {children}
    </button>
  );
}
