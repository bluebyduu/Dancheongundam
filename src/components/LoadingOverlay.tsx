import { useEffect, useState } from 'react';

const LOADING_MESSAGES = [
  '하늘의 별을 읽고 있습니다...',
  '당신의 사주 원국을 해독 중입니다...',
  '10년의 대운 흐름을 살피고 있습니다...',
  '깊이 있는 심층 조언을 갈무리하고 있습니다...',
  '당신의 인생 지도를 완성 중입니다...',
];

interface LoadingOverlayProps {
  name: string;
}

export function LoadingOverlay({ name }: LoadingOverlayProps) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev));
    }, 520);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2230]/92 backdrop-blur-md px-5"
    >
      <div className="relative w-full max-w-md rounded-xl border border-[#6BA4D9]/35 bg-[#1B2230] p-8 md:p-10 text-center shadow-2xl overflow-hidden">
        {/* Subtle night-sky stars */}
        <svg
          viewBox="0 0 400 260"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
          aria-hidden="true"
        >
          <circle cx="48" cy="42" r="1.4" fill="#F2B5C4" />
          <circle cx="112" cy="28" r="1" fill="#6BA4D9" />
          <circle cx="318" cy="36" r="1.5" fill="#F2B5C4" />
          <circle cx="352" cy="84" r="1.1" fill="#6BA4D9" />
          <circle cx="72" cy="204" r="1.2" fill="#6BA4D9" />
          <circle cx="330" cy="215" r="1.3" fill="#F2B5C4" />
          <path
            d="M30 220 C80 202, 130 202, 180 220 C230 238, 290 232, 370 212"
            stroke="#6BA4D9"
            strokeOpacity="0.22"
            strokeWidth="1"
            fill="none"
          />
        </svg>

        {/* Celadon-Blue & Sunset-Pink Moon / Taegeuk Spinner */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            className="w-24 h-24 animate-spin"
            style={{ animationDuration: '5s' }}
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="#6BA4D9"
              strokeOpacity="0.25"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              fill="none"
            />
            <circle
              cx="50"
              cy="50"
              r="37"
              stroke="#F2B5C4"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="18 10"
              fill="none"
            />
            {/* Taegeuk Dual Arcs */}
            <path
              d="M50 18 A32 32 0 0 1 50 82 A16 16 0 0 1 50 50 A16 16 0 0 0 50 18 Z"
              fill="#6BA4D9"
              fillOpacity="0.88"
            />
            <path
              d="M50 82 A32 32 0 0 1 50 18 A16 16 0 0 1 50 50 A16 16 0 0 0 50 82 Z"
              fill="#F2B5C4"
              fillOpacity="0.9"
            />
            <circle cx="50" cy="34" r="4.5" fill="#1B2230" />
            <circle cx="50" cy="66" r="4.5" fill="#1B2230" />
          </svg>
        </div>

        <p className="mt-6 text-xs tracking-widest text-[#F2B5C4]">
          단청운담 · 丹靑運談
        </p>

        <h2 className="font-display text-lg md:text-xl font-bold text-[#F6F4EF] mt-2">
          {name.trim() || '의뢰인'}님의 명식을 살피고 있습니다
        </h2>

        <p
          key={msgIdx}
          className="mt-3 text-sm text-[#9EC9F2] min-h-[1.5rem] transition-opacity duration-300"
        >
          {LOADING_MESSAGES[msgIdx]}
        </p>

        {/* Progress step indicator */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {LOADING_MESSAGES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= msgIdx ? 'w-6 bg-[#F2B5C4]' : 'w-2 bg-[#6BA4D9]/30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
