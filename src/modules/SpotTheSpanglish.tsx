import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Clock, Zap } from 'lucide-react';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface SpanglishError {
  id: string;
  block: string;
  explanation: string;
  correction: string;
}

interface Exercise {
  id: number;
  paragraph: string;
  timeSeconds: number;
  errors: SpanglishError[];
}

interface SpotTheSpanglishProps {
  onBack: () => void;
  exercises: Exercise[];
}

const parseSegments = (paragraph: string, errors: SpanglishError[]) => {
  const errorBlocks = errors.map(e => e.block);
  const parts = paragraph.split(/\{([^}]+)\}/g);
  return parts.map((part, index) => ({
    text: part,
    isClickable: index % 2 === 1,
    isError: index % 2 === 1 && errorBlocks.includes(part),
    block: index % 2 === 1 ? part : null,
  }));
};

export const SpotTheSpanglish = ({ onBack, exercises }: SpotTheSpanglishProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(exercises[0].timeSeconds);
  const [selected, setSelected] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [score, setScore] = useState(0);
  const [revealed, setRevealed] = useState<string[]>([]);
  const { addXP } = useGamification();

  const exercise = exercises[currentIndex];
  const segments = parseSegments(exercise.paragraph, exercise.errors);
  const errorBlocks = exercise.errors.map(e => e.block);

  const finishRound = useCallback((timeout = false) => {
    setShowFeedback(true);
    setTimedOut(timeout);
    const correct = selected.filter(s => errorBlocks.includes(s)).length;
    const wrong = selected.filter(s => !errorBlocks.includes(s)).length;
    const missed = errorBlocks.filter(b => !selected.includes(b)).length;
    const pts = Math.max(0, correct * 25 - wrong * 10 - missed * 5);
    setScore(prev => prev + pts);
    addXP(calculateXP(correct, exercise.errors.length));
  }, [selected, errorBlocks, addXP]);

  useEffect(() => {
    if (showFeedback) return;
    if (timeLeft <= 0) { finishRound(true); return; }
    const t = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, showFeedback, finishRound]);

  const handleBlockTap = (block: string) => {
    if (showFeedback) return;
    if (selected.includes(block)) {
      setSelected(prev => prev.filter(s => s !== block));
    } else {
      setSelected(prev => [...prev, block]);
      if (!errorBlocks.includes(block)) {
        setTimeLeft(prev => Math.max(0, prev - 5));
      } else {
        setTimeLeft(prev => Math.min(exercise.timeSeconds, prev + 3));
      }
    }
  };

  const handleReveal = (block: string) => {
    if (!revealed.includes(block)) setRevealed(prev => [...prev, block]);
  };

  const nextExercise = () => {
    if (currentIndex < exercises.length - 1) {
      const next = currentIndex + 1;
      setCurrentIndex(next);
      setTimeLeft(exercises[next].timeSeconds);
      setSelected([]);
      setShowFeedback(false);
      setTimedOut(false);
      setRevealed([]);
    } else {
      onBack();
    }
  };

  const correct = selected.filter(s => errorBlocks.includes(s));
  const wrong = selected.filter(s => !errorBlocks.includes(s));
  const missed = errorBlocks.filter(b => !selected.includes(b));
  const timePct = (timeLeft / exercise.timeSeconds) * 100;

  const getCorrection = (block: string) =>
    exercise.errors.find(e => e.block === block)?.correction ?? '';

  const timeTone =
    timeLeft <= 10 ? 'text-red-600' : timeLeft <= 20 ? 'text-amber-600' : 'text-ink';

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">Spot the Spanglish</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {currentIndex + 1} of {exercises.length}
            </p>
          </div>
          <div className={`chip bg-surface-1 ${timeTone}`}>
            <Clock className="w-3.5 h-3.5" />
            <span className="font-semibold">{timeLeft}s</span>
          </div>
        </div>

        <div className="w-full bg-line rounded-full h-1 mb-6 overflow-hidden">
          <div
            className={`h-1 rounded-full transition-all duration-700 ${
              timePct > 50 ? 'bg-ink' : timePct > 25 ? 'bg-amber-500' : 'bg-red-500'
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>

        {!showFeedback && (
          <div className="bg-surface-1 border border-line p-3 rounded-xl mb-5">
            <p className="text-xs text-ink-mute">
              Tap the blocks that contain errors. Correct: <span className="font-semibold">+3s</span> · wrong: <span className="font-semibold">−5s</span>.
            </p>
          </div>
        )}

        <div className="bg-surface-1 border border-line p-5 rounded-xl mb-6 text-[17px] leading-loose text-ink">
          {segments.map((seg, i) => {
            if (!seg.isClickable) return <span key={i}>{seg.text}</span>;
            const block = seg.block!;
            const isSelectedByUser = selected.includes(block);
            const isRevealedCorrection = revealed.includes(block);

            if (!showFeedback) {
              return (
                <button
                  key={i}
                  onClick={() => handleBlockTap(block)}
                  className={`inline-block mx-0.5 px-2 py-0.5 rounded-md border text-[16px] font-medium transition-all ${
                    isSelectedByUser
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-surface border-line text-ink hover:border-ink/30'
                  }`}
                >
                  {seg.text}
                </button>
              );
            }

            if (seg.isError && isSelectedByUser) {
              if (isRevealedCorrection) {
                return (
                  <span key={i} className="inline-flex items-center gap-1 mx-0.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md border border-red-300 bg-red-50 text-red-700 line-through opacity-70">
                      {block}
                    </span>
                    <span className="px-2 py-0.5 rounded-md border border-emerald-300 bg-emerald-50 text-emerald-700 font-semibold">
                      {getCorrection(block)}
                    </span>
                  </span>
                );
              }
              return (
                <span key={i} className="inline-block mx-0.5 px-2 py-0.5 rounded-md border border-red-300 bg-red-50 text-red-700 font-medium">
                  {block}
                </span>
              );
            }

            if (seg.isError && !isSelectedByUser) {
              if (isRevealedCorrection) {
                return (
                  <span key={i} className="inline-flex items-center gap-1 mx-0.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md border border-amber-300 bg-amber-50 text-amber-700 line-through opacity-70">
                      {block}
                    </span>
                    <span className="px-2 py-0.5 rounded-md border border-emerald-300 bg-emerald-50 text-emerald-700 font-semibold">
                      {getCorrection(block)}
                    </span>
                  </span>
                );
              }
              return (
                <span key={i} className="inline-block mx-0.5 px-2 py-0.5 rounded-md border border-amber-300 bg-amber-50 text-amber-700 font-medium">
                  {block}
                </span>
              );
            }

            if (!seg.isError && isSelectedByUser) {
              return (
                <span key={i} className="inline-block mx-0.5 px-2 py-0.5 rounded-md border border-red-200 bg-red-50/50 text-red-400 font-medium">
                  {block}
                </span>
              );
            }

            return (
              <span key={i} className="inline-block mx-0.5 px-2 py-0.5 rounded-md border border-line bg-surface text-ink-mute">
                {block}
              </span>
            );
          })}
        </div>

        {!showFeedback && (
          <button onClick={() => finishRound(false)} className="btn btn-primary w-full">
            I'm done · see results
          </button>
        )}

        {showFeedback && (
          <div className="space-y-3">
            {timedOut && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center text-red-700 text-sm font-semibold">
                Time's up!
              </div>
            )}

            <div className={`p-3.5 rounded-xl border ${
              wrong.length === 0 && missed.length === 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : correct.length > 0
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm font-semibold">
                  {wrong.length === 0 && missed.length === 0
                    ? 'All errors found'
                    : correct.length > 0 ? 'Partially correct' : 'Keep practising'}
                </span>
                <div className="flex gap-3 text-xs">
                  <span>{correct.length} found</span>
                  <span>{wrong.length} wrong</span>
                  <span>{missed.length} missed</span>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-ink-mute">
              Tap the green button of each error to reveal the correction in the text.
            </p>

            <div className="space-y-2">
              {exercise.errors.map((error) => {
                const wasFound = selected.includes(error.block);
                const isRevealed = revealed.includes(error.block);
                return (
                  <div
                    key={error.id}
                    className={`p-3.5 rounded-xl border ${
                      wasFound ? 'bg-surface-1 border-line' : 'bg-amber-50/50 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="chip bg-red-50 text-red-700 border border-red-200 font-mono">
                        {error.block}
                      </span>
                      <span className="text-ink-faint text-xs">→</span>
                      <button
                        onClick={() => handleReveal(error.block)}
                        className={`chip font-mono transition-colors ${
                          isRevealed
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {error.correction}
                        {!isRevealed && <span className="text-[10px] opacity-70">· tap</span>}
                      </button>
                    </div>
                    <p className="text-xs text-ink-mute">{error.explanation}</p>
                  </div>
                );
              })}

              {wrong.length > 0 && (
                <div className="bg-red-50/50 border border-red-200 rounded-xl p-3">
                  <p className="text-red-700 text-xs font-semibold mb-1.5">You picked correct English as errors:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {wrong.map((w, i) => (
                      <span key={i} className="chip bg-red-50 text-red-700 border border-red-200 font-mono">{w}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 bg-surface-1 border border-line rounded-xl p-2.5">
              <Zap className="w-3.5 h-3.5 text-ink-mute" />
              <span className="text-xs text-ink-mute">Score: <span className="text-ink font-semibold">{score} pts</span></span>
            </div>

            <button onClick={nextExercise} className="btn btn-primary w-full">
              {currentIndex < exercises.length - 1 ? 'Next exercise →' : 'Finish module'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
