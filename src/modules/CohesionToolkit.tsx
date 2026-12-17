import { useState, useMemo } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Info } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface CohesionToolkitProps {
  onBack: () => void;
}

interface Exercise {
  id: number;
  subtype: string;
  text: string;
  question: string;
  correct: string;
  options: string[];
  explanation: string;
}

export const CohesionToolkit = ({ onBack }: CohesionToolkitProps) => {
  const exercises = contentData.cohesionToolkit as Exercise[];
  const [idx, setIdx] = useState(0);
  const exercise = exercises[idx];

  const [selected, setSelected] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const shuffledOptions = useMemo(
    () => [...exercise.options].sort(() => Math.random() - 0.5),
    [idx]
  );

  const check = () => {
    if (!selected) return;
    const correct = selected.toLowerCase() === exercise.correct.toLowerCase();
    if (correct && !isChallengeCompleted(`cohesion-${exercise.id}`)) {
      addXP(calculateXP(1, 1));
      markChallengeComplete(`cohesion-${exercise.id}`);
    }
    setShowFeedback(true);
  };

  const next = () => {
    if (idx < exercises.length - 1) {
      setIdx(idx + 1);
      setSelected(null);
      setShowFeedback(false);
    } else {
      onBack();
    }
  };

  const isCorrect = selected && selected.toLowerCase() === exercise.correct.toLowerCase();
  const subtypeLabel = exercise.subtype === 'referencing' ? 'Referencing' : 'Substitution';

  const textParts = useMemo(() => {
    const [before, after] = exercise.text.split('{___}');
    return { before, after };
  }, [idx]);

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-ink tracking-tight">Cohesion Toolkit</h2>
          <p className="text-[13px] text-ink-mute mt-0.5">
            Exercise {idx + 1} of {exercises.length} ·{' '}
            <span className="text-pink-600 font-semibold">{subtypeLabel}</span>
          </p>
        </div>

        <div className="w-full bg-line rounded-full h-1 mb-6 overflow-hidden">
          <div
            className="h-1 bg-pink-500 rounded-full transition-all duration-500"
            style={{ width: `${((idx + 1) / exercises.length) * 100}%` }}
          />
        </div>

        <div className="bg-surface-1 border border-line p-5 rounded-xl mb-5 text-[17px] leading-relaxed">
          <span>{textParts.before}</span>
          <span
            className={`inline-block mx-1 px-3 py-1 rounded-lg min-w-[80px] text-center font-medium ${
              showFeedback
                ? isCorrect
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                  : 'bg-red-50 border border-red-300 text-red-700'
                : selected
                ? 'bg-surface border border-ink/20 text-ink'
                : 'bg-surface border border-dashed border-line text-ink-faint'
            }`}
          >
            {selected || '___'}
          </span>
          <span>{textParts.after}</span>
        </div>

        <p className="text-sm text-ink-mute mb-3">{exercise.question}</p>

        <div className="grid grid-cols-2 gap-2 mb-5">
          {shuffledOptions.map((opt, i) => {
            const isSel = selected === opt;
            const isRight = opt.toLowerCase() === exercise.correct.toLowerCase();
            let classes =
              'bg-surface-1 border border-line text-ink hover:border-ink/30';
            if (showFeedback) {
              if (isRight) classes = 'bg-emerald-50 border border-emerald-300 text-emerald-700';
              else if (isSel) classes = 'bg-red-50 border border-red-300 text-red-700';
              else classes = 'bg-surface-1 border border-line text-ink-faint';
            } else if (isSel) {
              classes = 'bg-ink text-white border border-ink';
            }
            return (
              <button
                key={`${opt}-${i}`}
                onClick={() => !showFeedback && setSelected(opt)}
                disabled={showFeedback}
                className={`p-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-between ${classes}`}
              >
                <span>{opt}</span>
                {showFeedback && isRight && <CheckCircle className="w-3.5 h-3.5" />}
                {showFeedback && isSel && !isRight && <XCircle className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>

        {!showFeedback ? (
          <button disabled={!selected} onClick={check} className="btn btn-primary w-full">
            Check answer
          </button>
        ) : (
          <>
            <div className="bg-surface-1 border border-line p-3.5 rounded-xl mb-4">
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
