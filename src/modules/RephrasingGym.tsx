import { useState, useMemo } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Info, RotateCcw } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface RephrasingGymProps {
  onBack: () => void;
}

interface Exercise {
  id: number;
  original: string;
  keyword: string;
  rewrittenWithGaps: string;
  gapsCorrect: string[];
  wordBank: string[];
  area: string;
  explanation: string;
}

const AREA_LABEL: Record<string, string> = {
  'verb-tenses': 'Verb tenses',
  'modals': 'Modals',
  'conditionals': 'Conditionals',
  'gerunds-infinitives': 'Gerunds & infinitives',
  'passive-reported': 'Passive & reported speech',
  'inversion-prepositions': 'Inversion & prepositions',
};

export const RephrasingGym = ({ onBack }: RephrasingGymProps) => {
  const exercises = contentData.rephrasingGym as Exercise[];
  const [idx, setIdx] = useState(0);
  const exercise = exercises[idx];

  const [filled, setFilled] = useState<Record<number, string>>({});
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const shuffledBank = useMemo(
    () => [...exercise.wordBank].sort(() => Math.random() - 0.5),
    [idx]
  );

  const totalGaps = exercise.gapsCorrect.length;
  const usedWords = Object.values(filled);

  const handleWordTap = (word: string) => {
    if (showFeedback) return;
    setSelectedWord(prev => (prev === word ? null : word));
  };

  const handleGapTap = (gapIndex: number) => {
    if (showFeedback) return;
    if (selectedWord) {
      setFilled(prev => ({ ...prev, [gapIndex]: selectedWord }));
      setSelectedWord(null);
    } else if (filled[gapIndex]) {
      const n = { ...filled };
      delete n[gapIndex];
      setFilled(n);
    }
  };

  const check = () => {
    let correct = 0;
    exercise.gapsCorrect.forEach((ans, i) => {
      if ((filled[i + 1] || '').toLowerCase() === ans.toLowerCase()) correct++;
    });
    const allCorrect = correct === totalGaps;
    if (allCorrect && !isChallengeCompleted(`rephrasing-${exercise.id}`)) {
      addXP(calculateXP(correct, totalGaps));
      markChallengeComplete(`rephrasing-${exercise.id}`);
    }
    setShowFeedback(true);
  };

  const reset = () => {
    setFilled({});
    setSelectedWord(null);
    setShowFeedback(false);
  };

  const next = () => {
    if (idx < exercises.length - 1) {
      setIdx(idx + 1);
      reset();
    } else {
      onBack();
    }
  };

  const tokens = useMemo(() => {
    const parts: Array<{ kind: 'text'; value: string } | { kind: 'gap'; n: number }> = [];
    const re = /\[(\d+)\]/g;
    let lastIdx = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(exercise.rewrittenWithGaps)) !== null) {
      if (m.index > lastIdx) parts.push({ kind: 'text', value: exercise.rewrittenWithGaps.slice(lastIdx, m.index) });
      parts.push({ kind: 'gap', n: Number(m[1]) });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < exercise.rewrittenWithGaps.length) parts.push({ kind: 'text', value: exercise.rewrittenWithGaps.slice(lastIdx) });
    return parts;
  }, [idx]);

  const correctCount = exercise.gapsCorrect.reduce(
    (acc, ans, i) => acc + ((filled[i + 1] || '').toLowerCase() === ans.toLowerCase() ? 1 : 0),
    0
  );
  const allCorrect = correctCount === totalGaps;

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">Rephrasing Gym</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {idx + 1} of {exercises.length} · {AREA_LABEL[exercise.area] || exercise.area}
            </p>
          </div>
          <button onClick={reset} className="btn-ghost btn text-xs !py-1.5 !px-3">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Progress */}
        <div className="w-full bg-line rounded-full h-1 mb-6 overflow-hidden">
          <div
            className="h-1 bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${((idx + 1) / exercises.length) * 100}%` }}
          />
        </div>

        <div className="bg-surface-1 rounded-xl p-4 mb-4 border border-line">
          <p className="text-[11px] uppercase tracking-wider text-ink-faint font-semibold mb-1">
            Original
          </p>
          <p className="text-ink">{exercise.original}</p>
        </div>

        <div className="flex items-center gap-2 mb-5">
          <span className="text-xs text-ink-mute">Key word:</span>
          <span className="chip bg-amber-50 text-amber-700 font-semibold tracking-wider">
            {exercise.keyword}
          </span>
        </div>

        <div className="bg-surface-1 border border-line p-5 rounded-xl mb-6 leading-relaxed text-[17px]">
          {tokens.map((t, i) => {
            if (t.kind === 'text') return <span key={i}>{t.value}</span>;
            const word = filled[t.n];
            const correctAns = exercise.gapsCorrect[t.n - 1];
            const isCorrect = showFeedback && word && word.toLowerCase() === correctAns.toLowerCase();
            const isWrong = showFeedback && word && word.toLowerCase() !== correctAns.toLowerCase();
            return (
              <button
                key={i}
                onClick={() => handleGapTap(t.n)}
                disabled={showFeedback}
                className={`inline-block mx-1 px-3 py-1 rounded-lg min-w-[90px] text-center font-medium transition-all ${
                  showFeedback
                    ? isCorrect
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                      : 'bg-red-50 border border-red-300 text-red-700'
                    : word
                    ? 'bg-surface border border-ink/20 text-ink'
                    : 'bg-surface border border-dashed border-line text-ink-faint hover:border-ink/30'
                }`}
              >
                {word || '___'}
                {isWrong && <span className="block text-[11px] text-emerald-700 mt-0.5">→ {correctAns}</span>}
              </button>
            );
          })}
        </div>

        {!showFeedback && (
          <div className="mb-6">
            <p className="text-xs text-ink-mute mb-2">Tap a word, then tap a gap to place it.</p>
            <div className="flex flex-wrap gap-2">
              {shuffledBank.map((w, i) => {
                const used = usedWords.includes(w);
                const isSel = selectedWord === w;
                return (
                  <button
                    key={`${w}-${i}`}
                    onClick={() => !used && handleWordTap(w)}
                    disabled={used}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      used
                        ? 'bg-surface-1 text-ink-faint line-through cursor-not-allowed'
                        : isSel
                        ? 'bg-ink text-white'
                        : 'bg-surface border border-line text-ink hover:border-ink/30'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!showFeedback ? (
          <button
            disabled={Object.keys(filled).length !== totalGaps}
            onClick={check}
            className="btn btn-primary w-full"
          >
            Check answer
          </button>
        ) : (
          <>
            <div className={`p-3.5 rounded-xl mb-4 border ${
              allCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <div className="flex items-center gap-2">
                {allCorrect ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span className="text-sm font-semibold">
                  {allCorrect ? 'Perfect!' : `${correctCount} of ${totalGaps} correct`}
                </span>
              </div>
            </div>

            <div className="bg-surface-1 border border-line p-4 rounded-xl mb-4">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-ink-mute flex-shrink-0 mt-0.5" />
                <p className="text-sm text-ink">{exercise.explanation}</p>
              </div>
            </div>

            <button onClick={next} className="btn btn-primary w-full">
              {idx < exercises.length - 1 ? 'Next exercise →' : 'Finish module'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
