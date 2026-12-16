export const SUGGESTED_PROMPTS = [
  "Explain Romans 8:28",
  "Who was King David?",
  "What does the Bible say about forgiveness?",
] as const;

type EmptyChipsProps = {
  onPrompt: (prompt: string) => void;
  disabled?: boolean;
};

export function EmptyChips({ onPrompt, disabled = false }: EmptyChipsProps) {
  return (
    <ul className="mt-4 flex max-w-[720px] flex-wrap justify-center gap-2">
      {SUGGESTED_PROMPTS.map((prompt) => (
        <li key={prompt}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPrompt(prompt)}
            className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-muted shadow-sm hover:text-ink disabled:opacity-50"
          >
            {prompt}
          </button>
        </li>
      ))}
    </ul>
  );
}
