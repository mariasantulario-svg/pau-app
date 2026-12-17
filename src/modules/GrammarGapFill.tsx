import { useState, useMemo } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Info, Lightbulb } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface GrammarGapFillProps {
  onBack: () => void;
}

interface Gap {
  correct: string;
  options: string[];
  explanation: string;
}

interface Exercise {
  id: number;
  title: string;
  text: string;
  gaps: Gap[];
  area: string;
  tip: string;
}

const AREA_LABEL: Record<string, string> = {
  'verb-tenses': 'Verb tenses',
  'modals': 'Modals',
  'conditionals': 'Conditionals',
  'gerunds-infinitives': 'Gerunds & infinitives',
  'passive-reported': 'Passive & reported speech',
  'inversion-prepositions': 'Inversion & prepositions',
};

export const GrammarGapFill = ({ onBack }: GrammarGapFillProps) => {
  const exercises = contentData.grammarGapFill as Exercise[];
  const [idx, setIdx] = useState(0);
  const exercise = exercises[idx];

  const [picked, setPicked] = useState<Record<number, string>>({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const shuffledGaps = useMemo(
    () =>
      exercise.gaps.map(g => ({
        ...g,
        shuffledOptions: [...g.options].sort(() => Math.random() - 0.5),
      })),
    [idx]
  );

  const totalGaps = exercise.gaps.length;
  const filledCount = Object.keys(picked).length;

  const pick = (gapIdx: number, option: string) => {
    if (showFeedback) return;
    setPicked(prev => ({ ...prev, [gapIdx]: option }));
  };

  const check = () => {
    let correct = 0;
    exercise.gaps.forEach((g, i) => {
      if ((picked[i] || '').toLowerCase() === g.correct.toLowerCase()) correct++;
    });
    if (correct === totalGaps && !isChallengeCompleted(`gapfill-${exercise.id}`)) {
      addXP(calculateXP(correct, totalGaps));
      markChallengeComplete(`gapfill-${exercise.id}`);
    }
    setShowFeedback(true);
  };

  const next = () => {
    if (idx < exercises.length - 1) {
      setIdx(idx + 1);
      setPicked({});
      setShowFeedback(false);
      setShowTip(false);
    } else {
      onBack();
    }
  };

  const correctCount = exercise.gaps.reduce(
    (acc, g, i) => acc + ((picked[i] || '').toLowerCase() === g.correct.toLowerCase() ? 1 : 0),
    0
  );
  const allCorrect = correctCount === totalGaps;

  const tokens = useMemo(() => {
    const parts: Array<{ kind: 'text'; value: string } | { kind: 'gap'; n: number }> = [];
    const re = /\{(\d+)\}/g;
    let lastIdx = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(exercise.text)) !== null) {
      if (m.index > lastIdx) parts.push({ kind: 'text', value: exercise.text.slice(lastIdx, m.index) });
      parts.push({ kind: 'gap', n: Number(m[1]) });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < exercise.text.length) parts.push({ kind: 'text', value: exercise.text.slice(lastIdx) });
    return parts;
  }, [idx]);

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">{exercise.title}</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {idx + 1} of {exercises.length} · {AREA_LABEL[exercise.area] || exercise.area}
            </p>
          </div>
          <button onClick={() => setShowTip(t => !t)} className="btn-ghost btn text-xs !py-1.5 !px-3">
            <Lightbulb className="w-3.5 h-3.5" /> Tip
          </button>
        </div>

        {showTip && (
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl mb-4 text-sm text-amber-900">
            {exercise.tip}
          </div>
        )}

        <div className="w-full bg-line rounded-full h-1 mb-6 overflow-hidden">
          <div
            className="h-1 bg-cyan-500 rounded-full transition-all duration-500"
            style={{ width: `${((idx + 1) / exercises.length) * 100}%` }}
          />
        </div>

        <div className="bg-surface-1 border border-line p-5 rounded-xl mb-6 leading-relaxed text-[17px]">
          {tokens.map((t, i) => {
            if (t.kind === 'text') return <span key={i}>{t.value}</span>;
            const word = picked[t.n];
            const correctAns = exercise.gaps[t.n].correct;
            const isCorrect = showFeedback && word && word.toLowerCase() === correctAns.toLowerCase();
            const isWrong = showFeedback && word && word.toLowerCase() !== correctAns.toLowerCase();
            return (
              <span
                key={i}
                className={`inline-block mx-1 px-3 py-1 rounded-lg min-w-[90px] text-center font-medium ${
                  showFeedback
                    ? isCorrect
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                      : 'bg-red-50 border border-red-300 text-red-700'
                    : word
                    ? 'bg-surface border border-ink/20 text-ink'
                    : 'bg-surface border border-dashed border-line text-ink-faint'
                }`}
              >
                {word || '___'}
                {isWrong && <span className="block text-[11px] text-emerald-700 mt-0.5">→ {correctAns}</span>}
              </span>
            );
          })}
        </div>

        {!showFeedback && (
          <div className="space-y-3 mb-6">
            {shuffledGaps.map((g, gIdx) => (
              <div key={gIdx} className="border border-line rounded-xl p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-ink-faint font-semibold mb-2">
                  Gap {gIdx + 1}
                </p>
                <div className="flex flex-wrap gap-2">
                  {g.shuffledOptions.map((opt, oIdx) => {
                    const isPicked = picked[gIdx] === opt;
                    return (
                      <button
                        key={`${opt}-${oIdx}`}
                        onClick={() => pick(gIdx, opt)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          isPicked
                            ? 'bg-ink text-white'
                            : 'bg-surface-1 text-ink border border-line hover:border-ink/30'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {!showFeedback ? (
          <button disabled={filledCount !== totalGaps} onClick={check} className="btn btn-primary w-full">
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

            <div className="space-y-2 mb-4">
              {exercise.gaps.map((g, i) => {
                const userAns = picked[i] || '';
                const correct = userAns.toLowerCase() === g.correct.toLowerCase();
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border-l-4 ${
                      correct ? 'border-emerald-400 bg-emerald-50/50' : 'border-red-400 bg-red-50/50'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-ink-mute flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-ink">
                        <span className="font-semibold">Gap {i + 1}:</span> {g.explanation}
                      </p>
                    </div>
                  </div>
                );
              })}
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
