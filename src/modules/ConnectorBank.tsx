import { useState, useMemo } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Info } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface ConnectorBankProps {
  onBack: () => void;
}

export const ConnectorBank = ({ onBack }: ConnectorBankProps) => {
  const [currentExercise, setCurrentExercise] = useState(0);
  const exercise = contentData.connectorBank[currentExercise] as any;

  const [filledGaps, setFilledGaps] = useState<{ [key: number]: string }>({});
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const availableWords = useMemo(
    () => [...exercise.connectors.map((c: any) => c.word), ...exercise.distractors]
      .sort(() => Math.random() - 0.5),
    [currentExercise]
  );

  const isGapCorrect = (c: { position: number; word: string; acceptedWords?: string[] }) => {
    const userAns = filledGaps[c.position];
    if (!userAns) return false;
    const accepted = c.acceptedWords ?? [c.word];
    return accepted.includes(userAns);
  };

  const handleWordTap = (word: string) => {
    if (showFeedback) return;
    setSelectedWord(prev => (prev === word ? null : word));
  };

  const handleGapTap = (position: number) => {
    if (showFeedback) return;
    if (selectedWord) {
      setFilledGaps(prev => ({ ...prev, [position]: selectedWord }));
      setSelectedWord(null);
    } else if (filledGaps[position]) {
      const newGaps = { ...filledGaps };
      delete newGaps[position];
      setFilledGaps(newGaps);
    }
  };

  const removeWord = (position: number) => {
    if (showFeedback) return;
    const newGaps = { ...filledGaps };
    delete newGaps[position];
    setFilledGaps(newGaps);
    setSelectedWord(null);
  };

  const score = exercise.connectors.filter((c: any) => isGapCorrect(c)).length;
  const total = exercise.connectors.length;

  const checkAnswer = () => {
    const allCorrect = exercise.connectors.every((c: any) => isGapCorrect(c));
    if (allCorrect && !isChallengeCompleted(`connector-${exercise.id}`)) {
      addXP(calculateXP(score, total));
      markChallengeComplete(`connector-${exercise.id}`);
    }
    setShowFeedback(true);
  };

  const nextExercise = () => {
    if (currentExercise < contentData.connectorBank.length - 1) {
      setCurrentExercise(currentExercise + 1);
      setFilledGaps({});
      setSelectedWord(null);
      setShowFeedback(false);
    } else {
      onBack();
    }
  };

  const usedWords = Object.values(filledGaps);
  const remainingWords = availableWords.filter((w: string) => !usedWords.includes(w));

  const renderTextWithGaps = () => {
    const parts = exercise.text.split(/\{(\d+)\}/);
    return parts.map((part: string, index: number) => {
      if (index % 2 === 0) return <span key={index}>{part}</span>;

      const gapPosition = parseInt(part);
      const filledWord = filledGaps[gapPosition];
      const c = exercise.connectors.find((c: any) => c.position === gapPosition);
      const accepted: string[] = c?.acceptedWords ?? (c ? [c.word] : []);
      const isCorrect = showFeedback && !!filledWord && accepted.includes(filledWord);
      const isIncorrect = showFeedback && !!filledWord && !accepted.includes(filledWord);
      const isTargeted = selectedWord && !filledWord;

      return (
        <span key={index} className="inline-block mx-1 my-1">
          {filledWord ? (
            <button
              onClick={() => removeWord(gapPosition)}
              disabled={showFeedback}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-sm font-medium transition-all ${
                showFeedback
                  ? isCorrect
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                    : 'bg-red-50 border border-red-300 text-red-700'
                  : 'bg-surface border border-ink/20 text-ink hover:bg-surface-1'
              }`}
            >
              {filledWord}
              {!showFeedback && <span className="text-[10px] text-ink-faint">✕</span>}
              {showFeedback && isCorrect && <CheckCircle className="w-3 h-3" />}
              {showFeedback && isIncorrect && <XCircle className="w-3 h-3" />}
            </button>
          ) : (
            <button
              onClick={() => handleGapTap(gapPosition)}
              className={`inline-block w-28 h-7 border border-dashed rounded-lg transition-colors ${
                isTargeted
                  ? 'border-ink bg-surface-1'
                  : 'border-line bg-surface hover:border-ink/30'
              }`}
            />
          )}
        </span>
      );
    });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">Connector Bank</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {currentExercise + 1} of {contentData.connectorBank.length} · {exercise.title}
            </p>
          </div>
        </div>

        <div className="w-full bg-line rounded-full h-1 mb-6 overflow-hidden">
          <div
            className="h-1 bg-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${((currentExercise + 1) / contentData.connectorBank.length) * 100}%` }}
          />
        </div>

        <div className="bg-surface-1 border border-line p-5 rounded-xl mb-6 text-[17px] leading-relaxed text-ink">
          {renderTextWithGaps()}
        </div>

        {!showFeedback && (
          <>
            <p className="text-xs text-ink-mute mb-2">
              {selectedWord
                ? `"${selectedWord}" selected · tap a gap to place it`
                : 'Tap a word, then tap a gap to place it.'}
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              {remainingWords.map((word: string, index: number) => (
                <button
                  key={`${word}-${index}`}
                  onClick={() => handleWordTap(word)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedWord === word
                      ? 'bg-ink text-white'
                      : 'bg-surface border border-line text-ink hover:border-ink/30'
                  }`}
                >
                  {word}
                </button>
              ))}
            </div>

            <button
              onClick={checkAnswer}
              disabled={Object.keys(filledGaps).length !== exercise.connectors.length}
              className="btn btn-primary w-full"
            >
              Check answer
            </button>
          </>
        )}

        {showFeedback && (
          <>
            <div className={`p-3.5 rounded-xl mb-5 border ${
              score === total
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : score > 0
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {score === total ? 'Perfect!' : score > 0 ? 'Close' : 'Keep practising'}
                </span>
                <span className="text-sm">{score} / {total} correct</span>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              {exercise.connectors.map((connector: any) => {
                const userAnswer = filledGaps[connector.position];
                const accepted: string[] = connector.acceptedWords ?? [connector.word];
                const isCorrect = !!userAnswer && accepted.includes(userAnswer);
                const isAlternative = isCorrect && userAnswer !== connector.word;

                return (
                  <div
                    key={connector.id}
                    className={`p-4 rounded-xl border ${
                      isCorrect
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-red-50/50 border-red-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <span className="font-semibold text-ink text-sm">
                            {isAlternative ? userAnswer : connector.word}
                          </span>
                          {isAlternative && (
                            <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Also valid: {accepted.filter((w: string) => w !== userAnswer).join(', ')}
                            </span>
                          )}
                          {!isCorrect && userAnswer && (
                            <span className="text-xs text-ink-mute">(your answer: {userAnswer})</span>
                          )}
                        </div>

                        {!isCorrect && userAnswer && (() => {
                          const distractorReason = exercise.distractorReasons?.[userAnswer];
                          const misplacedConnector = exercise.connectors.find((c: any) => c.word === userAnswer);
                          const reason = distractorReason ||
                            (misplacedConnector
                              ? `"${userAnswer}" is a ${misplacedConnector.type.toUpperCase()} connector, but it belongs at another gap.`
                              : null);
                          return reason ? (
                            <div className="bg-surface border border-line p-2.5 rounded-lg mb-2">
                              <p className="text-xs text-ink-mute">{reason}</p>
                            </div>
                          ) : null;
                        })()}

                        <div className="flex items-start gap-2">
                          <Info className="w-3.5 h-3.5 text-ink-mute flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="text-[11px] uppercase tracking-wider text-ink-faint font-semibold">
                              {connector.type}
                            </span>
                            <p className="text-xs text-ink-mute mt-0.5">{connector.explanation}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={nextExercise} className="btn btn-primary w-full">
              {currentExercise < contentData.connectorBank.length - 1 ? 'Next exercise →' : 'Finish module'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
