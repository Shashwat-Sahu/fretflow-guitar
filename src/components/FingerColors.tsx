import React from 'react';

export const FINGER_COLORS: Record<
  number,
  { name: string; bg: string; border: string; text: string; svgFill: string }
> = {
  1: {
    name: '1 · Index',
    bg: 'bg-sky-400',
    border: 'border-sky-200',
    text: 'text-slate-950',
    svgFill: '#38bdf8',
  },
  2: {
    name: '2 · Middle',
    bg: 'bg-emerald-400',
    border: 'border-emerald-200',
    text: 'text-slate-950',
    svgFill: '#34d399',
  },
  3: {
    name: '3 · Ring',
    bg: 'bg-amber-400',
    border: 'border-amber-200',
    text: 'text-slate-950',
    svgFill: '#fbbf24',
  },
  4: {
    name: '4 · Pinky',
    bg: 'bg-pink-400',
    border: 'border-pink-200',
    text: 'text-slate-950',
    svgFill: '#f472b6',
  },
};

export const FingerColorLegend: React.FC = () => (
  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs">
    <span className="font-bold text-slate-400 mr-1">Finger Colors:</span>
    {[1, 2, 3, 4].map((num) => {
      const f = FINGER_COLORS[num];
      return (
        <span
          key={num}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-0.5 border border-slate-800"
        >
          <span className={`h-3 w-3 rounded-full ${f.bg}`} />
          <span className="font-semibold text-slate-200">{f.name}</span>
        </span>
      );
    })}
  </div>
);

interface CelebrationBurstProps {
  triggerKey: number;
  message?: string;
}

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({
  triggerKey,
  message = 'Awesome Job!',
}) => {
  if (triggerKey === 0) return null;

  const particles = [
    { left: '15%', delay: '0ms', emoji: '⭐' },
    { left: '30%', delay: '80ms', emoji: '🎸' },
    { left: '50%', delay: '40ms', emoji: '✨' },
    { left: '70%', delay: '100ms', emoji: '🌟' },
    { left: '85%', delay: '60ms', emoji: '🎉' },
  ];

  return (
    <div
      key={triggerKey}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-2xl"
    >
      {particles.map((p, i) => (
        <span
          key={i}
          className="animate-float-star absolute bottom-6 text-2xl"
          style={{ left: p.left, animationDelay: p.delay }}
        >
          {p.emoji}
        </span>
      ))}
      <div className="animate-pop-bounce rounded-full border-2 border-emerald-300 bg-emerald-500 px-5 py-2 text-sm font-black text-slate-950 shadow-[0_0_25px_rgba(52,211,153,0.7)]">
        {message}
      </div>
    </div>
  );
};
