interface PathshalaLogoProps {
  className?: string;
}

/** Custom Pathshala brand emblem: open book ascending into a scholarly arch. */
export function PathshalaLogo({ className = 'h-9 w-9' }: PathshalaLogoProps) {
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ps-logo-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#28236E" />
          <stop offset="52%" stopColor="#1E4E8C" />
          <stop offset="100%" stopColor="#0EA5B7" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="30" fill="url(#ps-logo-grad)" />
      <g
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M24 83L64 98L104 83L92 60L79 62" />
        <path d="M24 83L36 60L49 62" />
        <path d="M64 98V67" />
        <path d="M64 98L84 78V54C84 40 75 29 64 22C53 29 44 40 44 54V78L64 98Z" />
        <path d="M64 67L75 59V49C75 41 70 35 64 31C58 35 53 41 53 49V59L64 67Z" />
        <path d="M64 22V31" />
      </g>
    </svg>
  );
}
