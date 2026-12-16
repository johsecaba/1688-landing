import Image from "next/image";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <Image
      src="/logo-mark.svg"
      alt=""
      width={64}
      height={64}
      className={className}
      priority
    />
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
