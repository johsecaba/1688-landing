import { Streamdown } from "streamdown";
import type { ComponentProps, ReactNode } from "react";

type MarkdownProps = {
  text: string;
  streaming?: boolean;
};

type TagProps = { children?: ReactNode };

function Paragraph({ children }: TagProps) {
  return <p className="mb-4 text-[15.5px] leading-7 text-ink last:mb-0">{children}</p>;
}

function Heading({ children }: TagProps) {
  return (
    <h2 className="mt-5 mb-2 text-lg leading-snug font-semibold tracking-[-0.02em] text-ink first:mt-0">
      {children}
    </h2>
  );
}

function Quote({ children }: TagProps) {
  return (
    <blockquote className="my-4 border-l-2 border-navy pl-4 text-[15.5px] leading-7 text-ink">
      {children}
    </blockquote>
  );
}

function Link({
  href,
  children,
}: {
  href?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={href}
      className="text-navy underline decoration-navy/40 underline-offset-[3px]"
      rel="noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}

const components = {
  p: Paragraph,
  h1: Heading,
  h2: Heading,
  h3: Heading,
  blockquote: Quote,
  a: Link,
  ul: ({ children }) => (
    <ul className="mb-4 list-disc space-y-1 pl-5 text-[15.5px] leading-7 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-4 list-decimal space-y-1 pl-5 text-[15.5px] leading-7 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  code: ({ children }) => (
    <code className="rounded-md bg-panel px-1 py-0.5 text-[0.92em]">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-2xl border border-line bg-panel p-4 text-sm leading-relaxed">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-6 border-0 border-t border-line" />,
} as ComponentProps<typeof Streamdown>["components"];

export function ScriptureMarkdown({ text, streaming = false }: MarkdownProps) {
  return (
    <Streamdown
      mode={streaming ? "streaming" : "static"}
      isAnimating={streaming}
      animated={false}
      controls={false}
      lineNumbers={false}
      components={components}
    >
      {text}
    </Streamdown>
  );
}
