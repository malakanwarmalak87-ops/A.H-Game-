import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import courtBackdrop from './assets/images/court_backdrop.jpg';
import {
  DIFFICULTY_META,
  Difficulty,
  EdictOption,
  EndingInfo,
  GameState,
  PILLAR_META,
  PillarKey,
  Pillars,
  ReignRecord,
  Season,
} from './game/types';
import {
  FLAG_LEGACY_TEXT,
  drawNextDecree,
  getEndingForPillars,
} from './game/deck';
import {
  loadRecords,
  loadSettings,
  saveRecord,
  saveSettings,
} from './game/storage';
import { royalAudio } from './game/sound';
import { PillarHud } from './components/PillarHud';
import { DecreeCardView } from './components/DecreeCardView';
import { EdictModal } from './components/EdictModal';

const INITIAL_PILLARS: Pillars = {
  treasury: 50,
  harvest: 50,
  people: 50,
  might: 50,
};

const SEASONS: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter'];

const SEASON_TINT: Record<Season, string> = {
  Spring: 'from-[#0c1424]/70 via-[#0e1a29]/45 to-[#090e19]/85',
  Summer: 'from-[#161510]/68 via-[#191812]/40 to-[#090e19]/85',
  Autumn: 'from-[#1a1314]/70 via-[#1d1514]/42 to-[#090e19]/85',
  Winter: 'from-[#0b1526]/74 via-[#0d192b]/46 to-[#080d17]/88',
};

function clampPillar(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function getScaledEffects(
  effects: Partial<Pillars>,
  difficulty: Difficulty
): Partial<Pillars> {
  const scale = DIFFICULTY_META[difficulty].effectScale;
  const scaled: Partial<Pillars> = {};
  (Object.keys(effects) as PillarKey[]).forEach((key) => {
    const raw = effects[key];
    if (raw) {
      scaled[key] = Math.round(raw * scale);
    }
  });
  return scaled;
}

export default function App() {
  const initialSettings = useMemo(() => loadSettings(), []);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialSettings.difficulty);
  const [rulerName, setRulerName] = useState<string>(initialSettings.rulerName);
  const [muted, setMuted] = useState<boolean>(initialSettings.muted);
  const [records, setRecords] = useState<ReignRecord[]>(() => loadRecords());

  // Reign state
  const [pillars, setPillars] = useState<Pillars>(INITIAL_PILLARS);
  const [year, setYear] = useState(1);
  const [decreeCount, setDecreeCount] = useState(0);
  const [flags, setFlags] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [currentCard, setCurrentCard] = useState(() =>
    drawNextDecree(1, new Set(), [], INITIAL_PILLARS)
  );
  const [edictCharges, setEdictCharges] = useState(1);
  const [showEdictModal, setShowEdictModal] = useState(false);
  const [showRecordsModal, setShowRecordsModal] = useState(false);

  // Tactile card feedback
  const [hoveredSide, setHoveredSide] = useState<'left' | 'right' | null>(null);
  const [dragSide, setDragSide] = useState<'left' | 'right' | null>(null);
  const [exitingDirection, setExitingDirection] = useState<'left' | 'right' | null>(null);
  const [lastDeltas, setLastDeltas] = useState<Partial<Pillars> | null>(null);
  const [lastNote, setLastNote] = useState<string>(
    'Weigh every petition. Neither neglect nor excess lasts long.'
  );
  const [milestoneBanner, setMilestoneBanner] = useState<string | null>(null);
  const [ending, setEnding] = useState<EndingInfo | null>(null);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);
  const deltaTimerRef = useRef<number | null>(null);
  const milestoneTimerRef = useRef<number | null>(null);

  useEffect(() => {
    royalAudio.setMuted(muted);
    saveSettings({
      muted,
      difficulty,
      rulerName: rulerName.trim() || 'Al-Malik',
    });
  }, [muted, difficulty, rulerName]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
      if (milestoneTimerRef.current) window.clearTimeout(milestoneTimerRef.current);
    };
  }, []);

  const season: Season = SEASONS[(Math.max(1, year) - 1) % 4];
  const bestYears = records.length > 0 ? records[0].years : 0;

  const activeSide = dragSide ?? hoveredSide;
  const previewEffects = useMemo(() => {
    if (gameState !== 'PLAYING' || !activeSide || exitingDirection) return null;
    const raw =
      activeSide === 'left'
        ? currentCard.left.effects
        : currentCard.right.effects;
    return getScaledEffects(raw, difficulty);
  }, [gameState, activeSide, exitingDirection, currentCard, difficulty]);

  const startNewReign = useCallback(() => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
    if (milestoneTimerRef.current) window.clearTimeout(milestoneTimerRef.current);

    const freshPillars: Pillars = { ...INITIAL_PILLARS };
    const firstCard = drawNextDecree(1, new Set(), [], freshPillars);

    setPillars(freshPillars);
    setYear(1);
    setDecreeCount(0);
    setFlags([]);
    setRecentIds([firstCard.id]);
    setCurrentCard(firstCard);
    setEdictCharges(1);
    setShowEdictModal(false);
    setShowRecordsModal(false);
    setHoveredSide(null);
    setDragSide(null);
    setExitingDirection(null);
    setLastDeltas(null);
    setMilestoneBanner(null);
    setEnding(null);
    setLastNote('Weigh every petition. Neither neglect nor excess lasts long.');
    setGameState('PLAYING');
    royalAudio.playEdict();
  }, []);

  const triggerGameOver = useCallback(
    (
      endingInfo: EndingInfo,
      finalYear: number,
      finalDecrees: number
    ) => {
      setEnding(endingInfo);
      setGameState('GAME_OVER');
      royalAudio.playReignEnd();
      const record: ReignRecord = {
        id: `${Date.now()}`,
        rulerName: rulerName.trim() || 'Al-Malik',
        years: finalYear,
        decrees: finalDecrees,
        difficulty,
        endingTitle: endingInfo.title,
        recordedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
      };
      setRecords(saveRecord(record));
    },
    [rulerName, difficulty]
  );

  const commitChoice = useCallback(
    (side: 'left' | 'right') => {
      if (gameState !== 'PLAYING' || exitingDirection || showEdictModal) return;
      const choice = side === 'left' ? currentCard.left : currentCard.right;
      const scaled = getScaledEffects(choice.effects, difficulty);

      setExitingDirection(side);
      setHoveredSide(null);
      setDragSide(null);
      royalAudio.playSealDecision(side);

      transitionTimerRef.current = window.setTimeout(() => {
        const nextPillars: Pillars = {
          treasury: clampPillar(pillars.treasury + (scaled.treasury ?? 0)),
          harvest: clampPillar(pillars.harvest + (scaled.harvest ?? 0)),
          people: clampPillar(pillars.people + (scaled.people ?? 0)),
          might: clampPillar(pillars.might + (scaled.might ?? 0)),
        };

        const nextFlagsSet = new Set(flags);
        choice.setFlags?.forEach((f) => nextFlagsSet.add(f));
        choice.clearFlags?.forEach((f) => nextFlagsSet.delete(f));
        const nextFlags = Array.from(nextFlagsSet);

        const nextYear = year + 1;
        const nextDecrees = decreeCount + 1;

        setPillars(nextPillars);
        setFlags(nextFlags);
        setLastDeltas(scaled);
        setLastNote(choice.resultNote);
        setDecreeCount(nextDecrees);

        if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
        deltaTimerRef.current = window.setTimeout(() => {
          setLastDeltas(null);
        }, 1250);

        const fallen = getEndingForPillars(nextPillars);
        if (fallen) {
          setExitingDirection(null);
          triggerGameOver(fallen, year, nextDecrees);
          return;
        }

        // Recharge Royal Edict every 10 years
        if (nextYear > 1 && nextYear % 10 === 0) {
          setEdictCharges((prev) => Math.min(2, prev + 1));
          setMilestoneBanner(`Year ${nextYear} — Royal Edict seal renewed`);
          royalAudio.playMilestone();
          if (milestoneTimerRef.current) window.clearTimeout(milestoneTimerRef.current);
          milestoneTimerRef.current = window.setTimeout(() => {
            setMilestoneBanner(null);
          }, 2800);
        }

        const nextRecent = [...recentIds.slice(-7), currentCard.id];
        const nextCard = drawNextDecree(
          nextYear,
          nextFlagsSet,
          nextRecent,
          nextPillars
        );

        setYear(nextYear);
        setRecentIds([...nextRecent, nextCard.id].slice(-10));
        setCurrentCard(nextCard);
        setExitingDirection(null);
      }, 210);
    },
    [
      gameState,
      exitingDirection,
      showEdictModal,
      currentCard,
      difficulty,
      pillars,
      flags,
      year,
      decreeCount,
      recentIds,
      triggerGameOver,
    ]
  );

  const applyEdict = useCallback(
    (edict: EdictOption) => {
      if (edictCharges <= 0) return;
      const deltas: Partial<Pillars> = {
        [edict.target]: edict.delta,
        [edict.costPillar]: edict.costDelta,
      };
      const nextPillars: Pillars = {
        treasury: clampPillar(pillars.treasury + (deltas.treasury ?? 0)),
        harvest: clampPillar(pillars.harvest + (deltas.harvest ?? 0)),
        people: clampPillar(pillars.people + (deltas.people ?? 0)),
        might: clampPillar(pillars.might + (deltas.might ?? 0)),
      };

      setPillars(nextPillars);
      setEdictCharges((c) => c - 1);
      setLastDeltas(deltas);
      setLastNote(`Issued ${edict.title}.`);
      setShowEdictModal(false);
      royalAudio.playEdict();

      if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
      deltaTimerRef.current = window.setTimeout(() => {
        setLastDeltas(null);
      }, 1350);

      const fallen = getEndingForPillars(nextPillars);
      if (fallen) {
        triggerGameOver(fallen, year, decreeCount);
      }
    },
    [edictCharges, pillars, year, decreeCount, triggerGameOver]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (gameState === 'PLAYING') {
        if (e.key === 'Escape') {
          if (showEdictModal) {
            setShowEdictModal(false);
          } else {
            setGameState('PAUSED');
          }
          return;
        }
        if (showEdictModal) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          commitChoice('left');
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          commitChoice('right');
        } else if (e.key === 'e' || e.key === 'E') {
          if (edictCharges > 0) setShowEdictModal(true);
        }
      } else if (gameState === 'PAUSED' && e.key === 'Escape') {
        setGameState('PLAYING');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, showEdictModal, commitChoice, edictCharges]);

  const activeLegacies = flags
    .map((f) => FLAG_LEGACY_TEXT[f])
    .filter(Boolean);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0b1120] text-[#f3efe6] flex flex-col">
      {/* Full-bleed royal throne hall backdrop */}
      {!backdropFailed && (
        <img
          src={courtBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="fixed inset-0 w-full h-full object-cover object-center scale-[1.01] select-none pointer-events-none"
        />
      )}
      <div
        aria-hidden="true"
        className={`fixed inset-0 bg-gradient-to-b transition-colors duration-700 pointer-events-none ${SEASON_TINT[season]}`}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(5,9,18,0.72)_100%)] pointer-events-none"
      />

      {/* Audio toggle available on title screen */}
      {gameState === 'TITLE_MENU' && (
        <div className="relative z-20 flex items-center justify-end px-5 pt-4 sm:px-8 sm:pt-6">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="h-10 w-10 rounded-lg border border-white/15 bg-[#0f172a]/70 backdrop-blur-sm flex items-center justify-center text-amber-100 hover:bg-[#1e293b]/85 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      )}

      {/* ==================== TITLE MENU ==================== */}
      {gameState === 'TITLE_MENU' && (
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 pb-12 pt-4">
          <div className="w-full max-w-md text-center animate-fade-up">
            <div className="inline-flex items-center justify-center mb-4 text-[#e7c47d]">
              <Crown className="h-10 w-10" strokeWidth={1.5} />
            </div>

            <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[0.14em] text-[#f8f3e6] leading-none">
              MALIK
            </h1>
            <p className="font-display text-sm sm:text-base tracking-[0.22em] text-[#e7c47d] mt-3 mb-7">
              Reign of the Crown
            </p>

            <div className="rounded-2xl bg-[#0e1628]/82 backdrop-blur-md border border-[#d4a349]/35 p-6 shadow-[0_28px_70px_rgba(0,0,0,0.55)] text-left">
              <div className="mb-5">
                <label
                  htmlFor="ruler-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Ruler name
                </label>
                <input
                  id="ruler-name"
                  type="text"
                  maxLength={24}
                  value={rulerName}
                  onChange={(e) => setRulerName(e.target.value)}
                  placeholder="Al-Malik"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#090f1d]/90 border border-[#2d3b58] text-sm text-[#f8f3e6] placeholder:text-slate-500 focus:outline-none focus:border-[#d4a349] transition-colors"
                />
              </div>

              <div className="mb-6">
                <span className="block text-xs font-medium text-slate-300 mb-2">
                  Court mode
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#090f1d]/90 border border-[#24314a]">
                  {(['STANDARD', 'SCHOLAR', 'IRON_CROWN'] as Difficulty[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setDifficulty(mode)}
                        className={`h-9 px-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349] ${
                          difficulty === mode
                            ? 'bg-[#d4a349] text-[#11151f] font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {DIFFICULTY_META[mode].label}
                      </button>
                    )
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  {DIFFICULTY_META[difficulty].hint}
                </p>
              </div>

              <button
                type="button"
                onClick={startNewReign}
                className="w-full h-12 rounded-xl bg-[#d4a349] hover:bg-[#e2b45d] active:scale-[0.99] text-[#11151f] font-display text-sm font-bold tracking-[0.12em] uppercase transition-all shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7c47d]"
              >
                Start Reign
              </button>

              {records.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowRecordsModal(true)}
                  className="w-full mt-3 h-10 rounded-lg border border-white/10 hover:border-[#d4a349]/40 text-xs font-medium text-amber-100/85 hover:text-amber-100 flex items-center justify-center gap-2 transition-colors"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#e7c47d]" />
                  <span>
                    Best Reigns · Longest: <strong className="font-mono-tabular">{bestYears}</strong> yrs
                  </span>
                </button>
              )}
            </div>

            <p className="text-xs text-slate-300/85 mt-6 max-w-sm mx-auto leading-relaxed">
              Balance Treasury, Harvest, People, and Might between 1 and 99.
              Both collapse and excess end the reign.
            </p>
          </div>
        </main>
      )}

      {/* ==================== ACTIVE PLAY ==================== */}
      {gameState !== 'TITLE_MENU' && (
        <div className="relative z-10 flex-1 flex flex-col justify-between min-h-screen px-4 sm:px-6 py-3 sm:py-4 max-w-4xl w-full mx-auto">
          {/* Compact top HUD bar */}
          <header className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5 min-w-0">
                <span className="font-display text-lg sm:text-xl font-bold text-[#f8f3e6] whitespace-nowrap shrink-0">
                  MALIK
                </span>
                <span className="text-xs text-amber-100/80 truncate hidden sm:inline">
                  {rulerName.trim() || 'Al-Malik'} · Year{' '}
                  <span className="font-mono-tabular font-semibold">{year}</span> ·{' '}
                  {season}
                </span>
                <span className="text-xs text-amber-100/85 whitespace-nowrap sm:hidden font-mono-tabular">
                  Yr {year} · {season}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (edictCharges > 0 && gameState === 'PLAYING') {
                      setShowEdictModal(true);
                    }
                  }}
                  disabled={edictCharges <= 0 || gameState !== 'PLAYING'}
                  className={`h-9 px-3 rounded-lg border text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349] ${
                    edictCharges > 0 && gameState === 'PLAYING'
                      ? 'bg-[#d4a349]/15 border-[#d4a349]/60 text-amber-100 hover:bg-[#d4a349]/25'
                      : 'bg-[#0f172a]/50 border-white/10 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  <span>Edict ({edictCharges})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                  className="h-9 w-9 rounded-lg border border-white/15 bg-[#0f172a]/70 text-slate-200 hover:text-white hover:bg-[#1e293b]/80 flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349]"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setGameState((prev) =>
                      prev === 'PAUSED' ? 'PLAYING' : 'PAUSED'
                    )
                  }
                  disabled={gameState === 'GAME_OVER'}
                  aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
                  className="h-9 w-9 rounded-lg border border-white/15 bg-[#0f172a]/70 text-slate-200 hover:text-white hover:bg-[#1e293b]/80 disabled:opacity-40 flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349]"
                >
                  {gameState === 'PAUSED' ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <PillarHud
              pillars={pillars}
              previewEffects={previewEffects}
              lastDeltas={lastDeltas}
              difficulty={difficulty}
            />
          </header>

          {/* Center decree card stage */}
          <main className="flex-1 flex flex-col items-center justify-center py-4 sm:py-5">
            {milestoneBanner && (
              <div className="mb-3 px-4 py-1.5 rounded-lg bg-[#d4a349]/20 border border-[#d4a349]/50 text-xs font-medium text-amber-100 animate-fade-up">
                {milestoneBanner}
              </div>
            )}

            <DecreeCardView
              card={currentCard}
              activeChoice={hoveredSide}
              exitingDirection={exitingDirection}
              onDragSideChange={(side) => {
                if (side && side !== dragSide) {
                  royalAudio.playCardHover();
                }
                setDragSide(side);
              }}
              onCommitChoice={commitChoice}
              disabled={gameState !== 'PLAYING' || showEdictModal}
            />
          </main>

          {/* Choice buttons & subtle chronicle note */}
          <footer className="w-full max-w-xl mx-auto pb-1">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                disabled={gameState !== 'PLAYING' || Boolean(exitingDirection)}
                onMouseEnter={() => {
                  setHoveredSide('left');
                  royalAudio.playCardHover();
                }}
                onMouseLeave={() => setHoveredSide(null)}
                onFocus={() => setHoveredSide('left')}
                onBlur={() => setHoveredSide(null)}
                onClick={() => commitChoice('left')}
                className={`min-h-[54px] px-4 py-2.5 rounded-xl border text-left transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349] disabled:opacity-50 ${
                  hoveredSide === 'left' || dragSide === 'left'
                    ? 'bg-[#3d1f1d]/92 border-[#c87d76] text-[#faf5e9] -translate-y-0.5'
                    : 'bg-[#101829]/85 border-[#2c3b57] text-[#f3efe6] hover:border-[#b89a5b]/70'
                } backdrop-blur-sm`}
              >
                <span className="block text-[11px] text-slate-400 leading-tight mb-0.5">
                  ← {currentCard.left.stamp}
                </span>
                <span className="block text-sm font-semibold leading-snug">
                  {currentCard.left.label}
                </span>
              </button>

              <button
                type="button"
                disabled={gameState !== 'PLAYING' || Boolean(exitingDirection)}
                onMouseEnter={() => {
                  setHoveredSide('right');
                  royalAudio.playCardHover();
                }}
                onMouseLeave={() => setHoveredSide(null)}
                onFocus={() => setHoveredSide('right')}
                onBlur={() => setHoveredSide(null)}
                onClick={() => commitChoice('right')}
                className={`min-h-[54px] px-4 py-2.5 rounded-xl border text-right transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4a349] disabled:opacity-50 ${
                  hoveredSide === 'right' || dragSide === 'right'
                    ? 'bg-[#16362b]/92 border-[#6ab598] text-[#faf5e9] -translate-y-0.5'
                    : 'bg-[#101829]/85 border-[#2c3b57] text-[#f3efe6] hover:border-[#b89a5b]/70'
                } backdrop-blur-sm`}
              >
                <span className="block text-[11px] text-slate-400 leading-tight mb-0.5">
                  {currentCard.right.stamp} →
                </span>
                <span className="block text-sm font-semibold leading-snug">
                  {currentCard.right.label}
                </span>
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4 text-xs text-slate-300/90 px-1 min-h-[20px]">
              <p className="truncate">{lastNote}</p>
              <span className="font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                {decreeCount} sealed{bestYears > 0 ? ` · Best ${bestYears}y` : ''}
              </span>
            </div>
          </footer>
        </div>
      )}

      {/* ==================== EDICT MODAL ==================== */}
      {showEdictModal && gameState === 'PLAYING' && (
        <EdictModal
          pillars={pillars}
          charges={edictCharges}
          onSelect={applyEdict}
          onClose={() => setShowEdictModal(false)}
        />
      )}

      {/* ==================== PAUSED MODAL ==================== */}
      {gameState === 'PAUSED' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="paused-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#11192c] border border-[#d4a349]/40 shadow-2xl p-6 text-center animate-fade-up">
            <h2
              id="paused-title"
              className="font-display text-2xl font-bold text-amber-100 mb-1"
            >
              Council Paused
            </h2>
            <p className="text-xs text-slate-400 mb-5">
              Year <span className="font-mono-tabular">{year}</span> · {season} ·{' '}
              {DIFFICULTY_META[difficulty].label}
            </p>

            <div className="text-left text-xs text-slate-300 bg-[#0b1221] border border-[#24314a] rounded-xl p-4 mb-5 space-y-1.5 leading-relaxed">
              <p>Keep all four pillars between 1 and 99 to remain on the throne.</p>
              <p>Drag left/right, click either choice, or use Arrow keys / A & D.</p>
              <p>Press E or click Edict to restore a slipping pillar once a decade.</p>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setGameState('PLAYING')}
                className="h-11 rounded-xl bg-[#d4a349] hover:bg-[#e2b45d] text-[#11151f] font-display text-sm font-bold tracking-wide transition-colors"
              >
                Resume Reign
              </button>
              <button
                type="button"
                onClick={startNewReign}
                className="h-10 rounded-xl border border-[#2d3b58] hover:border-[#d4a349]/60 text-sm text-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restart Reign
              </button>
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="h-10 rounded-xl text-sm text-slate-400 hover:text-slate-100 transition-colors"
              >
                Return to Title
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== GAME OVER MODAL ==================== */}
      {gameState === 'GAME_OVER' && ending && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ending-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#11192c] border border-[#d4a349]/45 shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden animate-fade-up">
            <div className="px-6 pt-7 pb-5 text-center border-b border-[#24314a] bg-gradient-to-b from-[#1f171a]/80 to-transparent">
              <p className="text-xs font-medium text-rose-200/90 tracking-wide mb-2">
                End of Reign · {ending.epitaph}
              </p>
              <h2
                id="ending-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#f8f3e6] [text-wrap:balance]"
              >
                {ending.title}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mt-3 max-w-md mx-auto">
                {ending.detail}
              </p>
            </div>

            <div className="p-6">
              {/* Summary numbers */}
              <div className="grid grid-cols-3 gap-3 text-center mb-5 pb-5 border-b border-[#24314a]">
                <div>
                  <p className="font-mono-tabular text-2xl font-bold text-[#e7c47d]">
                    {year}
                  </p>
                  <p className="text-[11px] text-slate-400">Years Reigned</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl font-bold text-slate-100">
                    {decreeCount}
                  </p>
                  <p className="text-[11px] text-slate-400">Decrees Sealed</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl font-bold text-slate-100">
                    {Math.max(bestYears, year)}
                  </p>
                  <p className="text-[11px] text-slate-400">Longest Reign</p>
                </div>
              </div>

              {/* Final pillar snapshot */}
              <div className="grid grid-cols-4 gap-2 mb-5">
                {(['treasury', 'harvest', 'people', 'might'] as PillarKey[]).map(
                  (key) => {
                    const val = Math.round(pillars[key]);
                    const isCause = ending.pillar === key;
                    return (
                      <div
                        key={key}
                        className={`rounded-lg px-2 py-2 text-center border ${
                          isCause
                            ? 'bg-[#2a1518] border-[#9e3a3a]'
                            : 'bg-[#0b1221] border-[#24314a]'
                        }`}
                      >
                        <p className="text-[11px] text-slate-400">
                          {PILLAR_META[key].label}
                        </p>
                        <p
                          className={`font-mono-tabular text-sm font-semibold mt-0.5 ${
                            isCause ? 'text-rose-200' : 'text-slate-100'
                          }`}
                        >
                          {val}
                        </p>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Legacy deeds earned */}
              {activeLegacies.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-medium text-amber-100/85 mb-2">
                    Remembered for
                  </p>
                  <ul className="space-y-1 text-xs text-slate-300 leading-relaxed">
                    {activeLegacies.slice(0, 3).map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={startNewReign}
                  className="flex-1 h-11 rounded-xl bg-[#d4a349] hover:bg-[#e2b45d] text-[#11151f] font-display text-sm font-bold tracking-wider uppercase transition-colors"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={() => setGameState('TITLE_MENU')}
                  className="h-11 px-4 rounded-xl border border-[#2d3b58] hover:border-[#d4a349]/50 text-sm text-slate-200 transition-colors whitespace-nowrap"
                >
                  Title Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BEST REIGNS MODAL ==================== */}
      {showRecordsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="records-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#11192c] border border-[#d4a349]/40 shadow-2xl overflow-hidden animate-fade-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#24314a]">
              <h2
                id="records-title"
                className="font-display text-lg font-semibold text-amber-100"
              >
                Past Reigns
              </h2>
              <button
                type="button"
                onClick={() => setShowRecordsModal(false)}
                aria-label="Close Past Reigns"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 divide-y divide-[#24314a]">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-[#f8f3e6] truncate">
                      {rec.rulerName}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {rec.endingTitle} · {DIFFICULTY_META[rec.difficulty].label} ·{' '}
                      {rec.recordedAt}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-tabular text-sm font-bold text-[#e7c47d]">
                      {rec.years} yrs
                    </p>
                    <p className="text-[11px] font-mono-tabular text-slate-400">
                      {rec.decrees} sealed
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
