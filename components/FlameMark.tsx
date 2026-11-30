/** Flame mark — original On Fire logo (inline SVG, no copied artwork). */
export default function FlameMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5c.8 2.6-.6 4.3-1.9 5.8C8.9 9.7 7.5 11.4 7.5 14a4.5 4.5 0 0 0 9 0c0-1.5-.7-2.7-1.6-3.8-.4 1-.9 1.6-1.9 2.1.5-2.5-.3-6.6-1-9.8Z"
        fill="url(#flameGrad)"
      />
      <path
        d="M12 21.5a2.6 2.6 0 0 1-2.6-2.6c0-1.2.8-2 1.5-2.9.3-.4.7-.9 1.1-1.5.4.6.8 1.1 1.1 1.5.7.9 1.5 1.7 1.5 2.9A2.6 2.6 0 0 1 12 21.5Z"
        fill="#fde68a"
      />
      <defs>
        <linearGradient id="flameGrad" x1="12" y1="2.5" x2="12" y2="18.5">
          <stop stopColor="#fbbf24" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
    </svg>
  );
}
