type MarkProps = { className?: string };

const vertical =
  "M 23 4 H 41 V 12 H 36 V 36 L 32 58 L 28 36 V 12 H 23 Z";
const horizontal =
  "M 5 15.5 H 13 V 19.4 H 34 L 56 23.2 L 34 27 H 13 V 30.8 H 5 Z";
const verticalHead = "M 25 5.2 H 39 V 7.2 H 25 Z";
const horizontalHead = "M 6.2 17 H 8.2 V 29.2 H 6.2 Z";

export function LogoMark({ className = "size-8" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`nail-mark ${className}`}
      aria-hidden="true"
    >
      <path className="nail" d={vertical} />
      <path className="nail" d={horizontal} />
      <path className="nail-head" d={verticalHead} />
      <path className="nail-head" d={horizontalHead} />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-sans leading-none font-bold tracking-[-0.045em] text-ink ${className}`}
    >
      1688
    </span>
  );
}

export function Logo({
  markClassName = "size-9",
  wordClassName = "text-[1.7rem]",
}: {
  markClassName?: string;
  wordClassName?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={markClassName} />
      <Wordmark className={wordClassName} />
    </span>
  );
}
