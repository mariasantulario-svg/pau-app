import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Zap, CheckCircle, XCircle, Star } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface FlashSynonymsProps {
  onBack: () => void;
}

interface Option {
  word: string;
  score: number;
  level: string;
  wrongReason?: string;
  feedback?: string;
}

const scoreTone = (score: number) => {
  if (score === 100) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (score === 70) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (score === 40) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-700 border-red-200';
};

const scoreLabel = (score: number) => {
  if (score === 100) return 'Optimal · 100 pts';
  if (score === 70) return 'Good · 70 pts';
  if (score === 40) return 'Acceptable · 40 pts';
  return 'Wrong · 0 pts';
};

export const FlashSynonyms = ({ onBack }: FlashSynonymsProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [lastPoints, setLastPoints] = useState<number | null>(null);
  const [isGameActive, setIsGameActive] = useState(false);
  const [questionScores, setQuestionScores] = useState<number[]>([]);
  const { addXP } = useGamification();

  const question = contentData.flashSynonyms[currentQuestion];

  useEffect(() => {
    if (!isGameActive || showFeedback || timeLeft === 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setShowFeedback(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isGameActive, showFeedback, timeLeft]);

  const startGame = () => {
    setIsGameActive(true);
    setCurrentQuestion(0);
    setScore(0);
    setTimeLeft(10);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setLastPoints(null);
    setQuestionScores([]);
  };

  const handleAnswer = (word: string) => {
    if (showFeedback) return;
    setSelectedAnswer(word);
    setShowFeedback(true);
    const option = question.options.find((o: Option) => o.word === word);
    const points = option?.score ?? 0;
    setLastPoints(points);
    setScore(prev => prev + points);
    setQuestionScores(prev => [...prev, points]);
    addXP(calculateXP(points > 0 ? 1 : 0, 1));
  };

  const nextQuestion = () => {
    if (currentQuestion < contentData.flashSynonyms.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setTimeLeft(10);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setLastPoints(null);
    } else {
      setIsGameActive(false);
    }
  };

  const selectedOption = question?.options.find((o: Option) => o.word === selectedAnswer);
  const totalPossible = contentData.flashSynonyms.length * 100;
  const percentage = Math.round((score / totalPossible) * 100);

  // ── Start / Results screen ────────────────────────────────────────────
  if (!isGameActive) {
    const isResults = questionScores.length > 0;

    return (
      <div className="max-w-xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="card p-10 text-center">
          {!isResults ? (
            <>
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Zap className="w-6 h-6 text-amber-600" />
              </div>
              <h2 className="text-2xl font-semibold text-ink tracking-tight mb-2">Flash Synonyms</h2>
              <p className="text-sm text-ink-mute mb-6 leading-relaxed">
                10 seconds per question. Pick the most refined alternative for each basic word.
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs mb-8 text-left">
                <span className="chip bg-red-50 text-red-700 border border-red-100 justify-center">Wrong · 0</span>
                <span className="chip bg-amber-50 text-amber-700 border border-amber-100 justify-center">Acceptable · 40</span>
                <span className="chip bg-sky-50 text-sky-700 border border-sky-100 justify-center">Good · 70</span>
                <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-100 justify-center">Optimal · 100</span>
              </div>
              <button onClick={startGame} className="btn btn-primary w-full">
                Start challenge
              </button>
            </>
          ) : (
            <>
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Star className="w-6 h-6 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-semibold text-ink tracking-tight mb-2">Challenge complete</h2>
              <div className="text-5xl font-semibold text-ink tracking-tight mb-1">{score}</div>
              <p className="text-sm text-ink-mute mb-5">of {totalPossible} possible points</p>

              <div className="w-full bg-line rounded-full h-1.5 mb-6 overflow-hidden">
                <div
                  className="h-1.5 bg-ink rounded-full transition-all duration-1000"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="flex justify-center gap-1.5 mb-6 flex-wrap">
                {questionScores.map((pts, i) => (
                  <span
                    key={i}
                    className={`w-7 h-7 rounded-full text-[11px] font-semibold flex items-center justify-center border ${
                      pts === 100
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : pts === 70
                        ? 'bg-sky-50 text-sky-700 border-sky-200'
                        : pts === 40
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {pts}
                  </span>
                ))}
              </div>

              <p className="text-sm text-ink-mute mb-8">
                {percentage === 100 ? 'Perfect! You master B2-C1 vocabulary.' :
                 percentage >= 80 ? 'Excellent level.' :
                 percentage >= 60 ? 'Good work. Keep practising.' :
                 percentage >= 40 ? 'Acceptable. Study the optimal alternatives.' :
                 'You need more practice. Give it another go.'}
              </p>

              <div className="flex gap-2">
                <button onClick={startGame} className="btn btn-primary flex-1">Play again</button>
                <button onClick={onBack} className="btn btn-secondary flex-1">Back to menu</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── Game screen ───────────────────────────────────────────────────────
  const timeTone = timeLeft <= 3 ? 'text-red-600' : 'text-ink';

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-ink-mute">
              {currentQuestion + 1} / {contentData.flashSynonyms.length}
            </span>
            <div className="chip bg-surface-1 text-ink-soft">
              <Zap className="w-3 h-3 text-amber-600" />
              <span>{score} pts</span>
              {lastPoints !== null && lastPoints > 0 && (
                <span className="text-emerald-600 font-semibold ml-1">+{lastPoints}</span>
              )}
            </div>
          </div>
          <div className={`chip bg-surface-1 ${timeTone}`}>
            <Clock className="w-3.5 h-3.5" />
            <span className="font-semibold">{timeLeft}s</span>
          </div>
        </div>

        <div className="w-full bg-line rounded-full h-1 mb-6 overflow-hidden">
          <div
            className={`h-1 rounded-full transition-all ${timeLeft <= 3 ? 'bg-red-500' : 'bg-ink'}`}
            style={{ width: `${(timeLeft / 10) * 100}%` }}
          />
        </div>

        <div className="bg-amber-50 border border-amber-100 p-5 rounded-xl mb-6">
          <p className="text-[11px] uppercase tracking-wider text-amber-700 font-semibold mb-1">
            Improve this word
          </p>
          <h3 className="text-3xl font-semibold text-ink tracking-tight mb-3">"{question.basicWord}"</h3>
          <p className="text-sm text-ink-mute">
            <span className="font-medium">Context:</span>{' '}
            {question.context.replace('___', '______')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5">
          {question.options.map((option: Option, index: number) => {
            const isSelected = selectedAnswer === option.word;
            const isOptimal = option.score === 100;
            let classes = 'bg-surface-1 border border-line text-ink hover:border-ink/30';
            if (showFeedback) {
              if (isSelected) classes = `${scoreTone(option.score)} border`;
              else if (isOptimal) classes = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
              else classes = 'bg-surface-1 border border-line text-ink-faint';
            }
            return (
              <button
                key={index}
                onClick={() => handleAnswer(option.word)}
                disabled={showFeedback}
                className={`p-4 rounded-xl text-left font-medium transition-all ${classes}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[17px]">{option.word}</span>
                  {showFeedback && isSelected && (
                    option.score === 100 ? <Star className="w-4 h-4" />
                      : option.score > 0 ? <CheckCircle className="w-4 h-4" />
                      : <XCircle className="w-4 h-4" />
                  )}
                  {showFeedback && !isSelected && isOptimal && <Star className="w-4 h-4" />}
                </div>
                {showFeedback && isSelected && (
                  <div className="text-xs font-semibold mt-1.5 opacity-80">
                    {scoreLabel(option.score)}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {showFeedback && (
          <>
            {selectedOption && (
              <div className={`p-3.5 rounded-xl mb-3 border ${scoreTone(selectedOption.score)}`}>
                <p className="text-sm">{selectedOption.score === 0 ? selectedOption.wrongReason : selectedOption.feedback}</p>
              </div>
            )}

            {selectedOption && selectedOption.score < 100 && (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl mb-4 text-sm text-emerald-800">
                <span className="font-semibold">Optimal: </span>
                <span className="font-semibold">
                  {question.options.find((o: Option) => o.score === 100)?.word}
                </span>
                <span className="opacity-80">
                  {': '}{question.options.find((o: Option) => o.score === 100)?.feedback}
                </span>
              </div>
            )}

            <button onClick={nextQuestion} className="btn btn-primary w-full">
              {currentQuestion < contentData.flashSynonyms.length - 1 ? 'Next question →' : 'See results'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
