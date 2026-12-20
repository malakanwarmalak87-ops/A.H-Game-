import { X } from 'lucide-react';
import { ROYAL_EDICTS } from '../game/deck';
import { EdictOption, PILLAR_META, Pillars } from '../game/types';

interface EdictModalProps {
  pillars: Pillars;
  charges: number;
  onSelect: (edict: EdictOption) => void;
  onClose: () => void;
}

export function EdictModal({
  pillars,
  charges,
  onSelect,
  onClose,
}: EdictModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edict-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#11192c] border border-[#d4a349]/40 shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#28354f]">
          <div>
            <h2 id="edict-title" className="font-display text-lg font-semibold text-amber-100">
              Royal Edict
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {charges} {charges === 1 ? 'seal' : 'seals'} available · Recharges every 10 years
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Royal Edict"
            className="h-9 w-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 grid sm:grid-cols-2 gap-3">
          {ROYAL_EDICTS.map((edict) => {
            const targetVal = Math.round(pillars[edict.target]);
            const costVal = Math.round(pillars[edict.costPillar]);
            const nextTarget = Math.min(100, targetVal + edict.delta);
            const nextCost = Math.max(0, costVal + edict.costDelta);
            const targetLabel = PILLAR_META[edict.target].label;
            const costLabel = PILLAR_META[edict.costPillar].label;

            return (
              <button
                key={edict.id}
                type="button"
                disabled={charges <= 0}
                onClick={() => onSelect(edict)}
                className="text-left p-4 rounded-xl bg-[#182238] border border-[#28354f] hover:border-[#d4a349]/70 hover:bg-[#1d2a45] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349]"
              >
                <p className="font-display text-sm font-semibold text-amber-100 mb-1">
                  {edict.title}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {edict.summary}
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono-tabular pt-2 border-t border-white/10">
                  <span className="text-emerald-300">
                    {targetLabel} +{edict.delta} ({nextTarget})
                  </span>
                  <span className="text-rose-300">
                    {costLabel} {edict.costDelta} ({nextCost})
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
