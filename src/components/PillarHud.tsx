import {
  ArrowDown,
  ArrowUp,
  Coins,
  Shield,
  Users,
  Wheat,
} from 'lucide-react';
import {
  Difficulty,
  PILLAR_META,
  PillarKey,
  Pillars,
} from '../game/types';

const PILLAR_ORDER: PillarKey[] = ['treasury', 'harvest', 'people', 'might'];

const PILLAR_ICON: Record<PillarKey, typeof Coins> = {
  treasury: Coins,
  harvest: Wheat,
  people: Users,
  might: Shield,
};

interface PillarHudProps {
  pillars: Pillars;
  previewEffects: Partial<Pillars> | null;
  lastDeltas: Partial<Pillars> | null;
  difficulty: Difficulty;
}

export function PillarHud({
  pillars,
  previewEffects,
  lastDeltas,
  difficulty,
}: PillarHudProps) {
  return (
    <div
      className="grid grid-cols-4 gap-2 sm:gap-4 w-full max-w-2xl mx-auto"
      role="region"
      aria-label="Royal pillars"
    >
      {PILLAR_ORDER.map((key) => {
        const value = Math.round(pillars[key]);
        const clamped = Math.max(0, Math.min(100, value));
        const meta = PILLAR_META[key];
        const Icon = PILLAR_ICON[key];
        const preview = previewEffects?.[key] ?? 0;
        const delta = lastDeltas?.[key] ?? 0;

        const isLowDanger = clamped <= 20;
        const isHighDanger = clamped >= 80;
        const isDanger = isLowDanger || isHighDanger;

        const absPreview = Math.abs(preview);
        const dotSize =
          absPreview >= 13
            ? 'h-2.5 w-2.5'
            : absPreview >= 7
              ? 'h-2 w-2'
              : 'h-1.5 w-1.5';

        const barColor = isDanger
          ? 'bg-[#c94a4a]'
          : clamped <= 35 || clamped >= 68
            ? 'bg-[#d4a349]'
            : 'bg-[#e7c47d]';

        return (
          <div
            key={key}
            className={`relative flex flex-col items-center px-2 py-2.5 sm:px-3 sm:py-3 rounded-xl border transition-colors duration-200 ${
              isDanger
                ? 'bg-[#2a1518]/85 border-[#9e3a3a]/70'
                : 'bg-[#101829]/80 border-[#28354f]/80'
            } backdrop-blur-sm`}
          >
            {/* Preview indicator slot */}
            <div className="h-4 flex items-center justify-center mb-1">
              {preview !== 0 ? (
                difficulty === 'SCHOLAR' ? (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-mono-tabular font-semibold ${
                      preview > 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {preview > 0 ? (
                      <ArrowUp className="h-3 w-3" strokeWidth={2.5} />
                    ) : (
                      <ArrowDown className="h-3 w-3" strokeWidth={2.5} />
                    )}
                    {Math.abs(preview)}
                  </span>
                ) : (
                  <span
                    aria-label={`${meta.label} will change`}
                    className={`rounded-full bg-[#e7c47d] transition-transform duration-150 ${
                      difficulty === 'IRON_CROWN' ? 'h-2 w-2' : dotSize
                    }`}
                  />
                )
              ) : delta !== 0 ? (
                <span
                  key={`${key}-${delta}`}
                  className={`text-[11px] font-mono-tabular font-semibold animate-fade-up ${
                    delta > 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {delta > 0 ? `+${delta}` : delta}
                </span>
              ) : isDanger ? (
                <span className="text-[10px] font-medium tracking-wide text-rose-200 animate-meter-alert">
                  {isLowDanger ? meta.lowLabel : meta.highLabel}
                </span>
              ) : null}
            </div>

            {/* Icon + Label */}
            <div className="flex items-center gap-1.5 text-amber-100/90 mb-1.5">
              <Icon className="h-4 w-4 shrink-0 text-[#e7c47d]" strokeWidth={1.8} />
              <span className="text-[11px] sm:text-xs font-medium tracking-wide whitespace-nowrap hidden sm:inline">
                {meta.label}
              </span>
              <span className="text-[11px] font-medium tracking-wide whitespace-nowrap sm:hidden">
                {meta.shortLabel}
              </span>
            </div>

            {/* Horizontal balance meter with center marker */}
            <div className="relative w-full h-2 rounded-full bg-slate-900/90 overflow-hidden mb-1.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${clamped}%` }}
              />
              <div
                className="absolute top-0 bottom-0 left-1/2 w-px bg-white/30"
                aria-hidden="true"
              />
            </div>

            {/* Tabular count */}
            <div className="flex items-baseline gap-1 leading-none">
              <span
                className={`font-mono-tabular text-xs sm:text-sm font-semibold ${
                  isDanger ? 'text-rose-200' : 'text-slate-100'
                }`}
              >
                {clamped}
              </span>
              <span className="text-[10px] text-slate-400 font-mono-tabular">/100</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
