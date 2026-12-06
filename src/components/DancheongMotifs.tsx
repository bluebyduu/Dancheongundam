import type { OhaengKey } from '@/src/types/saju';

export function DancheongDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-10 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--accent-crimson)]/35 to-[var(--accent-crimson)]/55" />
      <svg
        width="108"
        height="24"
        viewBox="0 0 108 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 opacity-90"
      >
        {/* Left cloud scroll */}
        <path
          d="M4 12C9 12 11 8 16 8C20 8 22 12 27 12"
          stroke="var(--accent-crimson)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M12 15C15 15 17 13 20 13C23 13 24 15 27 15"
          stroke="var(--accent-jade)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Center 5-petal Minhwa plum blossom */}
        <circle cx="54" cy="6.5" r="3.2" fill="var(--accent-jade)" fillOpacity="0.45" stroke="var(--accent-crimson)" strokeWidth="1" />
        <circle cx="59.2" cy="10.3" r="3.2" fill="var(--accent-jade)" fillOpacity="0.45" stroke="var(--accent-crimson)" strokeWidth="1" />
        <circle cx="57.2" cy="16.3" r="3.2" fill="var(--accent-jade)" fillOpacity="0.45" stroke="var(--accent-crimson)" strokeWidth="1" />
        <circle cx="50.8" cy="16.3" r="3.2" fill="var(--accent-jade)" fillOpacity="0.45" stroke="var(--accent-crimson)" strokeWidth="1" />
        <circle cx="48.8" cy="10.3" r="3.2" fill="var(--accent-jade)" fillOpacity="0.45" stroke="var(--accent-crimson)" strokeWidth="1" />
        <circle cx="54" cy="12" r="2.2" fill="var(--accent-crimson)" />

        {/* Right cloud scroll */}
        <path
          d="M81 12C86 12 88 8 92 8C97 8 99 12 104 12"
          stroke="var(--accent-crimson)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M81 15C84 15 85 13 88 13C91 13 93 15 96 15"
          stroke="var(--accent-jade)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--accent-jade)]/45 to-[var(--accent-jade)]/65" />
    </div>
  );
}

export function DancheongSeal({
  text = '丹靑運談',
  size = 44,
  className = '',
}: {
  text?: string;
  size?: number;
  className?: string;
}) {
  const topLeft = text[0] || '丹';
  const topRight = text[1] || '靑';
  const bottomLeft = text[2] || '運';
  const bottomRight = text[3] || '談';

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="5"
          fill="var(--accent-jade)"
          fillOpacity="0.22"
          stroke="var(--accent-crimson)"
          strokeWidth="1.5"
        />
        <rect
          x="6.5"
          y="6.5"
          width="35"
          height="35"
          rx="2.5"
          fill="none"
          stroke="var(--accent-crimson)"
          strokeWidth="0.7"
          strokeOpacity="0.55"
        />
        <text
          x="32"
          y="20"
          textAnchor="middle"
          fill="var(--text-hanji)"
          fontSize="11.5"
          fontWeight="700"
          className="font-display"
        >
          {topLeft}
        </text>
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="var(--text-hanji)"
          fontSize="11.5"
          fontWeight="700"
          className="font-display"
        >
          {topRight}
        </text>
        <text
          x="16"
          y="20"
          textAnchor="middle"
          fill="var(--accent-crimson)"
          fontSize="11.5"
          fontWeight="700"
          className="font-display"
        >
          {bottomLeft}
        </text>
        <text
          x="16"
          y="36"
          textAnchor="middle"
          fill="var(--accent-crimson)"
          fontSize="11.5"
          fontWeight="700"
          className="font-display"
        >
          {bottomRight}
        </text>
      </svg>
    </div>
  );
}

export function ChangsalFrameCorners() {
  return (
    <>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        className="pointer-events-none absolute top-2.5 left-2.5 opacity-60"
        aria-hidden="true"
      >
        <path d="M1 26V1H26" stroke="var(--accent-crimson)" strokeWidth="1.1" />
        <path d="M6 17V6H17" stroke="var(--accent-jade)" strokeWidth="1" />
        <rect x="4" y="4" width="4" height="4" stroke="var(--accent-crimson)" strokeWidth="0.8" />
      </svg>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        className="pointer-events-none absolute top-2.5 right-2.5 opacity-60"
        aria-hidden="true"
      >
        <path d="M31 26V1H6" stroke="var(--accent-crimson)" strokeWidth="1.1" />
        <path d="M26 17V6H15" stroke="var(--accent-jade)" strokeWidth="1" />
        <rect x="24" y="4" width="4" height="4" stroke="var(--accent-crimson)" strokeWidth="0.8" />
      </svg>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        className="pointer-events-none absolute bottom-2.5 left-2.5 opacity-60"
        aria-hidden="true"
      >
        <path d="M1 6V31H26" stroke="var(--accent-crimson)" strokeWidth="1.1" />
        <path d="M6 15V26H17" stroke="var(--accent-jade)" strokeWidth="1" />
        <rect x="4" y="24" width="4" height="4" stroke="var(--accent-crimson)" strokeWidth="0.8" />
      </svg>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        className="pointer-events-none absolute bottom-2.5 right-2.5 opacity-60"
        aria-hidden="true"
      >
        <path d="M31 6V31H6" stroke="var(--accent-crimson)" strokeWidth="1.1" />
        <path d="M26 15V26H15" stroke="var(--accent-jade)" strokeWidth="1" />
        <rect x="24" y="24" width="4" height="4" stroke="var(--accent-crimson)" strokeWidth="0.8" />
      </svg>
    </>
  );
}

/**
 * Subtle Minhwa line/halftone motif featuring pine branch, magpie silhouette, cloud & stone bridge arch
 */
export function MinhwaLineAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cloud lines */}
      <path
        d="M12 20C18 14 28 14 34 19C38 15 46 16 50 20"
        stroke="var(--accent-crimson)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M22 25C27 22 36 22 42 25"
        stroke="var(--accent-jade)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      {/* Stone bridge arch */}
      <path
        d="M72 38C82 24 108 24 118 38"
        stroke="var(--accent-crimson)"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      <path
        d="M78 38C86 28 104 28 112 38"
        stroke="var(--text-muted)"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />
      {/* Pine needles & Blossom dots */}
      <path
        d="M138 30C146 24 156 22 168 23"
        stroke="var(--text-hanji)"
        strokeWidth="1.1"
        strokeOpacity="0.6"
      />
      <path
        d="M150 25L146 17M150 25L151 16M150 25L156 18"
        stroke="var(--accent-crimson)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="164" cy="18" r="2.3" fill="var(--accent-jade)" fillOpacity="0.8" />
      <circle cx="169" cy="21" r="1.8" fill="var(--accent-jade)" fillOpacity="0.65" />
    </svg>
  );
}

export function OhaengEmblem({
  ohaeng,
  className = 'w-4 h-4',
}: {
  ohaeng: OhaengKey;
  className?: string;
}) {
  switch (ohaeng) {
    case 'wood':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 21V6M12 10C9.5 10 7.5 8 7.5 5.5C9.8 5.5 11.7 7.3 12 10ZM12 13C14.5 13 16.5 11 16.5 8.5C14.2 8.5 12.3 10.3 12 13Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M8 21H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'fire':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3C14.5 7 17.5 9.5 17.5 14C17.5 17.5 15 20.5 12 20.5C9 20.5 6.5 17.5 6.5 14C6.5 11 8 8.8 9.8 7.2C9.8 9.2 11 10.5 12 10.5C12 8.2 12 5.5 12 3Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'earth':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 18.5L9.5 8.5L13.5 14.5L16.5 10.5L20.5 18.5H3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'metal':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,3 19.5,9.5 16.5,19.5 7.5,19.5 4.5,9.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 10C6.5 8 9 8 12 10C15 12 17.5 12 20 10M4 15.5C6.5 13.5 9 13.5 12 15.5C15 17.5 17.5 17.5 20 15.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
