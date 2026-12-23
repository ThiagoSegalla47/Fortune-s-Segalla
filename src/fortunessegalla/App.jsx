import React, { useState, useEffect, useRef } from "react";
import MultiplierReel from "./MultiplierReel.jsx";
import SlotGrid from "./SlotGrid.jsx";
import SlotSymbol from "./SlotSymbol.jsx";
import "./Guardian.css";
import { createMultiplierSpin } from "./multiplierReel.js";
import {
  calculateWinWithHighlights, createGuaranteedWinGrid, createRandomGrid,
  drawSpecialTarget, getRandomSymbol, GUARANTEED_COST, SPECIAL_SPINS, WILD,
} from "./gameRules.js";

const BET_VALUES = [
  0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6, 4.0,
  8.0, 12.0, 15.0, 16.0, 20.0, 24.0, 28.0, 30.0, 32.0,
  36.0, 40.0, 45.0, 50.0, 75.0, 100.0, 120.0, 150.0, 250.0, 500.0,
];

const AUTOSPIN_OPTIONS = [10, 30, 80, 1000];

export default function SlotMachine() {
  const [board, setBoard] = useState(() => ({ grid: createRandomGrid(), id: 0 }));

  const [balance, setBalance] = useState(1000);
  const [betIndex, setBetIndex] = useState(5);
  const bet = BET_VALUES[betIndex];

  const [lastWin, setLastWin] = useState(0);
  const [roundMultiplier, setRoundMultiplier] = useState(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [guaranteedWinEnabled, setGuaranteedWinEnabled] = useState(false);

  const [autoSpinRemaining, setAutoSpinRemaining] = useState(0);
  const [highlightedCells, setHighlightedCells] = useState(() => new Set());
  const [paylines, setPaylines] = useState(null);

  const [winOverlay, setWinOverlay] = useState({
    visible: false,
    title: "",
    finalAmount: 0,
  });
  const [winOverlayAmount, setWinOverlayAmount] = useState(0);

  const [specialEvent, setSpecialEvent] = useState({
    active: false,
    phase: "none",
    targetSymbol: null,
    spinsLeft: 0,
  });

  const [isAutoModalOpen, setIsAutoModalOpen] = useState(false);
  const [threatEventActive, setThreatEventActive] = useState(false);

  const [multiplierReel, setMultiplierReel] = useState({
    id: 0,
    items: [1, 2, 5, 10],
    stopPosition: 1.5,
    duration: 0,
  });
  const [isMultiplierSpinning, setIsMultiplierSpinning] = useState(false);
  const multiplierReelRef = useRef(multiplierReel);

  const balanceRef = useRef(balance);
  const betRef = useRef(bet);
  const autoSpinRemainingRef = useRef(autoSpinRemaining);
  const spinningRef = useRef(isSpinning);
  const guaranteedWinEnabledRef = useRef(guaranteedWinEnabled);

  const timeoutRef = useRef(null);
  const animationRef = useRef(null);
  const threatTimeoutRef = useRef(null);

  const spinSoundRef = useRef(null);
  const specialEventSoundRef = useRef(null);
  const bigWinSoundRef = useRef(null);
  const bgMusicRef = useRef(null);
  const bgMusicStartedRef = useRef(false);

  const effectiveBet = guaranteedWinEnabled ? bet * GUARANTEED_COST : bet;

  useEffect(() => {
    spinSoundRef.current = new Audio("/sounds/spin.mp3");
    specialEventSoundRef.current = new Audio("/sounds/special.mp3");
    bigWinSoundRef.current = new Audio("/sounds/bigwin.mp3");
    bgMusicRef.current = new Audio("/sounds/bg-music.mp3");

    if (bgMusicRef.current) {
      bgMusicRef.current.loop = true;
      bgMusicRef.current.volume = 0.35;
    }

    return () => {
      if (spinSoundRef.current) spinSoundRef.current.pause();
      if (specialEventSoundRef.current) specialEventSoundRef.current.pause();
      if (bigWinSoundRef.current) bigWinSoundRef.current.pause();
      if (bgMusicRef.current) bgMusicRef.current.pause();
    };
  }, []);

  const playSpinSound = () => {
    const a = spinSoundRef.current;
    if (!a) return;
    try {
      a.currentTime = 0;
      a.play();
    } catch {}
  };

  const playSpecialEventSound = () => {
    const a = specialEventSoundRef.current;
    if (!a) return;
    try {
      a.currentTime = 0;
      a.play();
    } catch {}
  };

  const stopSpecialEventSound = () => {
    const a = specialEventSoundRef.current;
    if (!a) return;
    try {
      a.pause();
      a.currentTime = 0;
    } catch {}
  };

  const playBigWinSound = () => {
    const a = bigWinSoundRef.current;
    if (!a) return;
    try {
      a.currentTime = 0;
      a.play();
    } catch {}
  };

  const ensureBgMusicPlaying = () => {
    const a = bgMusicRef.current;
    if (!a || bgMusicStartedRef.current) return;
    try {
      a.play();
      bgMusicStartedRef.current = true;
    } catch {}
  };

  useEffect(() => {
    balanceRef.current = balance;
  }, [balance]);

  useEffect(() => {
    betRef.current = bet;
  }, [bet]);

  useEffect(() => {
    autoSpinRemainingRef.current = autoSpinRemaining;
  }, [autoSpinRemaining]);

  useEffect(() => {
    spinningRef.current = isSpinning;
  }, [isSpinning]);

  useEffect(() => {
    guaranteedWinEnabledRef.current = guaranteedWinEnabled;
  }, [guaranteedWinEnabled]);

  useEffect(() => {
    if (!winOverlay.visible) return;

    const duration = 2000;
    const start = performance.now();
    const target = winOverlay.finalAmount;

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const current = target * progress;
      setWinOverlayAmount(Math.round(current * 100) / 100);
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(step);
      }
    };

    animationRef.current = requestAnimationFrame(step);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [winOverlay.visible, winOverlay.finalAmount]);

  // Only the destination grid is scored. Filler pages scroll past during the fall.
  function cascade(grid, duration, onSettled, target = null) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Each later reel travels one extra grid before it stops.
    const turns = duration < 1000 ? (reduced ? 5 : 6) : (reduced ? 7 : 10);
    const fillers = target ? [] : Array.from({ length: turns - 1 }, () => createRandomGrid());
    setBoard((last) => ({
      id: last.id + 1, previous: last.grid, grid, fillers, duration, target,
    }));
    timeoutRef.current = setTimeout(() => {
      // Keep the landing delays stable while the final WILD finishes pulsing.
      setBoard((last) => ({ id: last.id, grid, duration }));
      onSettled();
    }, duration);
  }

  function spin() {
    if (spinningRef.current) return;

    const baseBet = betRef.current;
    const guaranteed = guaranteedWinEnabledRef.current;
    const spinCost = guaranteed ? baseBet * GUARANTEED_COST : baseBet;

    if (balanceRef.current < spinCost) {
      if (autoSpinRemainingRef.current > 0) setAutoSpinRemaining(0);
      return;
    }

    playSpinSound();

    setIsSpinning(true);
    spinningRef.current = true;

    setHighlightedCells(new Set());
    setPaylines(null);
    setWinOverlay((prev) => ({ ...prev, visible: false }));
    setWinOverlayAmount(0);
    setRoundMultiplier(null);
    setLastWin(0);

    setSpecialEvent({
      active: false,
      phase: "none",
      targetSymbol: null,
      spinsLeft: 0,
    });

    setThreatEventActive(false);
    stopSpecialEventSound();

    if (threatTimeoutRef.current) clearTimeout(threatTimeoutRef.current);

    setBalance((prev) => {
      const next = Math.round((prev - spinCost) * 100) / 100;
      balanceRef.current = next;
      return next;
    });

    const baseSpinDuration = turbo ? 700 : 1600;
    clearTimeout(timeoutRef.current);

    const targetSymbol = drawSpecialTarget();
    const triggerThreat = !targetSymbol && Math.random() < 0.07;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reelResult = createMultiplierSpin(Math.random, multiplierReelRef.current, reducedMotion);
    const round = { baseBet, spinCost, multiplier: reelResult.multiplier };
    const nextReel = {
      ...reelResult,
      id: multiplierReelRef.current.id + 1,
      duration: baseSpinDuration,
    };
    multiplierReelRef.current = nextReel;
    setMultiplierReel(nextReel);
    setIsMultiplierSpinning(true);

    if (triggerThreat) {
      setThreatEventActive(true);
      threatTimeoutRef.current = setTimeout(() => {
        setThreatEventActive(false);
      }, baseSpinDuration - (turbo ? 210 : 300));
    }

    const finalGrid = guaranteed && !targetSymbol ? createGuaranteedWinGrid() : createRandomGrid();
    cascade(finalGrid, baseSpinDuration, () => {
      setThreatEventActive(false);
      setRoundMultiplier(round.multiplier);
      setIsMultiplierSpinning(false);

      if (!targetSymbol) {
        finishSpinWithPayout(finalGrid, round);
        return;
      }

      const eventState = {
        active: true,
        phase: "fading",
        targetSymbol,
        spinsLeft: SPECIAL_SPINS,
      };
      setSpecialEvent(eventState);
      playSpecialEventSound();

      const initialGrid = createRandomGrid();
      cascade(initialGrid, 1500, () => {
        runSpecialEventActive({ ...eventState, phase: "active" }, initialGrid, round);
      });
    });
  }

  function runSpecialEventActive(state, currentGrid, round) {
    setSpecialEvent(state);
    const isLocked = (symbol) => symbol === state.targetSymbol || symbol === WILD;
    const newGrid = currentGrid.map((row) =>
      row.map((symbol) => isLocked(symbol) ? symbol : getRandomSymbol())
    );

    cascade(newGrid, 450, () => {
      const allMatch = newGrid.every((row) => row.every(isLocked));
      if (!allMatch && state.spinsLeft > 1) {
        runSpecialEventActive({ ...state, spinsLeft: state.spinsLeft - 1 }, newGrid, round);
        return;
      }

      finishSpinWithPayout(newGrid, round, allMatch);
      setSpecialEvent({ active: false, phase: "none", targetSymbol: null, spinsLeft: 0 });
      stopSpecialEventSound();
    }, state.targetSymbol);
  }

  function finishSpinWithPayout(finalGrid, round, fullBonus = false) {
    const { spinCost } = round;
    const { payout, winCells, winLines } = calculateWinWithHighlights(finalGrid, round, fullBonus);
    let autoDelay = turbo ? 150 : 700;
    setHighlightedCells(winCells);
    setLastWin(payout);

    if (payout > 0) {
      setBalance((prev) => {
        const next = Math.round((prev + payout) * 100) / 100;
        balanceRef.current = next;
        return next;
      });

      const effectiveMult = payout / spinCost;

      if (effectiveMult >= 8) {
        let title = "BIG WIN";
        if (effectiveMult >= 10 && effectiveMult < 15) title = "SUPER WIN";
        else if (effectiveMult >= 15) title = "MEGA WIN";

        setWinOverlay({
          visible: true,
          title,
          finalAmount: payout,
        });

        playBigWinSound();

        setTimeout(() => {
          setWinOverlay((prev) => ({ ...prev, visible: false }));
        }, 2500);
      } else {
        const duration = turbo ? 850 : winLines.length > 1 ? 1100 : 1400;
        setPaylines({ lines: winLines, duration });
        autoDelay = duration * winLines.length;
      }
    }

    setIsSpinning(false);
    spinningRef.current = false;

    if (autoSpinRemainingRef.current > 0 && balanceRef.current >= spinCost) {
      setAutoSpinRemaining((prev) => prev - 1);
      timeoutRef.current = setTimeout(() => {
        if (autoSpinRemainingRef.current > 0 && !spinningRef.current) spin();
      }, autoDelay);
    } else {
      setAutoSpinRemaining(0);
    }
  }

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
      clearTimeout(threatTimeoutRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const isFading = specialEvent.phase === "fading";
  const isEventActive = specialEvent.phase === "active";
  const dangerTheme = isFading || isEventActive || threatEventActive;

  const bgClass = dangerTheme
    ? "bg-gradient-to-b from-black to-red-800 transition-colors duration-500"
    : "bg-gradient-to-b from-black to-blue-600 transition-colors duration-500";

  const cardBgClass = dangerTheme
    ? "bg-gradient-to-br from-red-900 to-red-700 border-red-400"
    : "bg-gradient-to-br from-blue-900 to-purple-800 border-blue-400";

  const handleBetDown = () => {
    setBetIndex((idx) => Math.max(0, idx - 1));
  };

  const handleBetUp = () => {
    setBetIndex((idx) => Math.min(BET_VALUES.length - 1, idx + 1));
  };

  const openAutoSpinModal = () => {
    if (isSpinning) return;
    ensureBgMusicPlaying();
    setIsAutoModalOpen(true);
  };

  const handleSelectAutoSpin = (value) => {
    if (!AUTOSPIN_OPTIONS.includes(value)) return;
    if (balanceRef.current < effectiveBet) {
      setIsAutoModalOpen(false);
      return;
    }
    setIsAutoModalOpen(false);
    setAutoSpinRemaining(value);
    if (!spinningRef.current) spin();
  };

  const handleSpinButtonClick = () => {
    ensureBgMusicPlaying();
    if (autoSpinRemainingRef.current > 0 && !isSpinning) {
      setAutoSpinRemaining(0);
      clearTimeout(timeoutRef.current);
      return;
    }
    spin();
  };

  const handleToggleTurbo = () => {
    ensureBgMusicPlaying();
    setTurbo((t) => !t);
  };

  const handleToggleGuaranteedWin = () => {
    if (isSpinning) return;
    ensureBgMusicPlaying();
    setGuaranteedWinEnabled((prev) => !prev);
  };

  const spinButtonLabel =
    autoSpinRemaining > 0
      ? `AUTO: ${autoSpinRemaining}`
      : isSpinning
      ? "..."
      : "SPIN";

  return (
    <>
      {winOverlay.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="text-center animate-bounce">
            <div aria-hidden="true" className="guardian is-roaring guardian-prize" />
            <div className="text-4xl md:text-6xl font-extrabold text-yellow-300 drop-shadow-[0_0_25px_rgba(250,204,21,0.9)] mb-4">
              {winOverlay.title}
            </div>
            <div className="text-2xl md:text-4xl font-bold text-white mb-2">
              PRIZE
            </div>
            <div className="text-3xl md:text-5xl font-extrabold text-green-300 drop-shadow-[0_0_20px_rgba(74,222,128,0.9)]">
              R$ {winOverlayAmount.toFixed(2)}
            </div>
          </div>
        </div>
      )}

      {isAutoModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60">
          <div className="bg-gradient-to-br from-purple-900 to-blue-800 border border-pink-300 rounded-2xl p-4 w-72 shadow-2xl">
            <h3 className="text-center text-sm font-bold text-yellow-200 mb-3">
              Selecionar giros automáticos
            </h3>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {AUTOSPIN_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleSelectAutoSpin(opt)}
                  className="py-2 rounded-xl bg-gradient-to-b from-yellow-300 to-yellow-500 text-pink-900 text-sm font-bold shadow-[0_0_10px_rgba(250,204,21,0.7)] hover:scale-105 transition-transform"
                >
                  {opt} giros
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsAutoModalOpen(false)}
              className="w-full py-1.5 rounded-xl bg-pink-800/70 text-xs text-yellow-100 font-semibold hover:bg-pink-700"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className={`min-h-screen flex items-center justify-center p-2 sm:p-4 [@media(max-height:830px)]:py-1 text-white ${bgClass}`}>
        <div className={`w-full max-w-md rounded-2xl p-3 sm:p-4 [@media(max-height:830px)]:py-2.5 shadow-2xl border-2 ${cardBgClass}`}>
          <header className="guardian-header">
            <div
              role="img"
              aria-label="Dragão de jade"
              className={`guardian ${lastWin > 0 || specialEvent.active ? "is-roaring" : isSpinning ? "is-watching" : ""}`}
            />
            <h2 className="guardian-title">
              <span>Fortune&apos;s</span> Segalla
            </h2>
          </header>

          <div className="mx-auto mb-2 w-full max-w-[clamp(248px,calc(85svh-330px),320px)]">
            <MultiplierReel
              reel={multiplierReel}
              multiplier={roundMultiplier}
              isSpinning={isMultiplierSpinning}
            />
            <SlotGrid board={board} danger={dangerTheme} highlightedCells={highlightedCells} paylines={paylines} />

            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="text-xs text-yellow-100/80">Ganho Certo</span>
              <button
                onClick={handleToggleGuaranteedWin}
                disabled={isSpinning}
                aria-label="Ganho Certo"
                aria-pressed={guaranteedWinEnabled}
                className={`w-20 rounded-full border-2 px-2 py-1 text-[11px] font-extrabold tracking-wider transition-all ${
                  guaranteedWinEnabled
                    ? "bg-green-500 border-green-200 text-white shadow-[0_0_14px_rgba(34,197,94,0.7)]"
                    : "bg-red-600 border-red-200 text-white shadow-[0_0_14px_rgba(220,38,38,0.55)]"
                } ${isSpinning ? "opacity-60 cursor-not-allowed" : "hover:scale-105"}`}
              >
                {guaranteedWinEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          <div className="mb-2 text-center">
            {isSpinning ? (
              <span className="inline-block px-3 py-1 rounded-full bg-blue-950/60 text-yellow-100 text-xs">
                {isEventActive ? (
                  <>Cartinha <SlotSymbol symbol={specialEvent.targetSymbol} /> · {specialEvent.spinsLeft} giros</>
                ) : "Girando…"}
              </span>
            ) : lastWin > 0 ? (
              <span className="inline-block px-3 py-1 rounded-full bg-yellow-300 text-purple-800 font-bold text-sm shadow-md">
                Prêmio da rodada R$ {lastWin.toFixed(2)}
              </span>
            ) : (
              <span className="inline-block px-3 py-1 rounded-full bg-gray-700 text-gray-200 text-xs">
                Nenhum ganho nesta rodada
              </span>
            )}
          </div>

          <div className="flex justify-between items-center mb-3 text-xs">
            <div className="flex flex-col items-start">
              <span className="text-[10px] text-gray-300">Saldo</span>
              <span className="font-bold text-sm">
                R$ {balance.toFixed(2)}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-[10px] text-gray-300">
                {guaranteedWinEnabled ? "Custo do giro" : "Aposta"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBetDown}
                  disabled={isSpinning || betIndex === 0}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-blue-700 border border-purple-300 shadow-md text-xs disabled:opacity-40"
                >
                  −
                </button>
                <span className="min-w-[88px] text-center text-sm font-bold">
                  R$ {effectiveBet.toFixed(2)}
                </span>
                <button
                  onClick={handleBetUp}
                  disabled={isSpinning || betIndex === BET_VALUES.length - 1}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-blue-700 border border-purple-300 shadow-md text-xs disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-[10px] text-gray-300">Último ganho</span>
              <span className="font-bold text-sm">
                R$ {lastWin.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-2 pt-3 pb-2 px-3 bg-gradient-to-t from-purple-900 to-blue-700 rounded-[40px] border border-pink-300 shadow-inner [@media(max-height:720px)]:py-1">
            <div className="flex items-center justify-between">
              <button
                onClick={handleToggleTurbo}
                className="flex flex-col items-center text-yellow-200 text-[11px] font-semibold"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center border-2 ${
                    turbo
                      ? "bg-yellow-300 text-pink-900 border-yellow-200 shadow-[0_0_12px_rgba(250,204,21,0.9)]"
                      : "bg-pink-800/60 border-pink-200"
                  }`}
                >
                  <span className="text-xs font-bold">⚡</span>
                </div>
                <span className="mt-1 tracking-wide">TURBO</span>
              </button>

              <button
                onClick={handleSpinButtonClick}
                disabled={(isSpinning && autoSpinRemaining === 0) || balance < effectiveBet}
                className="relative flex flex-col items-center -mt-4"
              >
                <div
                  className={`size-20 [@media(max-height:720px)]:size-16 rounded-full flex items-center justify-center border-[3px] border-yellow-300 shadow-[0_0_18px_rgba(250,204,21,0.9)] bg-gradient-to-b from-yellow-400 to-yellow-700 ${
                    (isSpinning && autoSpinRemaining === 0) || balance < effectiveBet
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:scale-105 transition-transform"
                  }`}
                >
                  <div className="w-12 h-12 rounded-full border-2 border-yellow-200 flex items-center justify-center text-lg font-extrabold text-yellow-100">
                    {spinButtonLabel === "..."
                      ? "•••"
                      : spinButtonLabel.startsWith("AUTO")
                      ? "A"
                      : "S"}
                  </div>
                </div>
                <span className="mt-1 text-[11px] font-semibold text-yellow-200 tracking-widest">
                  {spinButtonLabel.startsWith("AUTO") ? spinButtonLabel : "SPIN"}
                </span>
              </button>

              <button
                onClick={openAutoSpinModal}
                disabled={isSpinning}
                className="flex flex-col items-center text-yellow-200 text-[11px] font-semibold disabled:opacity-50"
              >
                <div className="w-11 h-11 rounded-full flex items-center justify-center border-2 border-pink-200 bg-pink-800/60">
                  <span className="text-xs font-bold">▶</span>
                </div>
                <span className="mt-1 tracking-wide">AUTO</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
