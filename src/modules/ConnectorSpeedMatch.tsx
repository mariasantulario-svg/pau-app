import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Clock, Zap, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface ConnectorSpeedMatchProps {
  onBack: () => void;
}

interface Question {
  id: number;
  sentence: string;
  correct: string;
  options: string[];
  explanation: string;
}

const INITIAL_TIME = 12;
const TIME_DECREASE = 1;
const MIN_TIME = 5;

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const ConnectorSpeedMatch = ({ onBack }: ConnectorSpeedMatchProps) => {
  const [questions] = useState<Question[]>(() => shuffle(contentData.connectorSpeedMatch as Question[]));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [selected, setSelected] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState<string[]>(() => shuffle(questions[0].options));
  const { addXP } = useGamification();

  const question = questions[currentIndex];
  const timeForRound = Math.max(MIN_TIME, INITIAL_TIME - currentIndex * TIME_DECREASE);

  const handleAnswer = useCallback((word: string) => {
    if (showFeedback || selected) return;
    setSelected(word);
    setShowFeedback(true);
    const isCorrect = word === question.correct;
    const timeBonus = Math.floor(timeLeft / 2);
    const streakBonus = streak >= 3 ? 5 : 0;
    const pts = isCorrect ? 10 + timeBonus + streakBonus : 0;
    setScore(prev => prev + pts);
    setStreak(prev => isCorrect ? prev + 1 : 0);
    setResults(prev => [...prev, isCorrect]);
    if (isCorrect) addXP(calculateXP(1, 1));
  }, [showFeedback, selected, question, timeLeft, streak, addXP]);

  useEffect(() => {
    if (showFeedback || gameOver) return;
    if (timeLeft <= 0) { handleAnswer('__timeout__'); return; }
    const t = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, showFeedback, gameOver, handleAnswer]);

  const next = () => {
    if (currentIndex >= questions.length - 1) {
      setGameOver(true);
      return;
    }
    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setTimeLeft(Math.max(MIN_TIME, INITIAL_TIME - nextIndex * TIME_DECREASE));
    setSelected(null);
    setShowFeedback(false);
    setShuffledOptions(shuffle(questions[nextIndex].options));
  };

  const restart = () => {
    setCurrentIndex(0);
    setTimeLeft(INITIAL_TIME);
    setSelected(null);
    setShowFeedback(false);
    setScore(0);
    setStreak(0);
    setResults([]);
    setGameOver(false);
    setShuffledOptions(shuffle(questions[0].options));
  };

  const isCorrect = selected === question.correct;
  const timePct = (timeLeft / timeForRound) * 100;
  const totalCorrect = results.filter(Boolean).length;

  if (gameOver) {
    const pct = Math.round((totalCorrect / questions.length) * 100);
    return (
      <div className="max-w-xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="card p-10 text-center">
          <h2 className="text-2xl font-semibold text-ink tracking-tight mb-1">
            {pct === 100 ? 'Perfect' : pct >= 70 ? 'Excellent' : pct >= 50 ? 'Good work' : 'Keep practising'}
          </h2>
          <div className="text-5xl font-semibold text-ink tracking-tight mt-4 mb-1">{score}</div>
          <p className="text-sm text-ink-mute mb-1">total points</p>
          <p className="text-sm text-ink-mute mb-6">{totalCorrect} of {questions.length} correct</p>

          <div className="flex justify-center gap-1 flex-wrap mb-8">
            {results.map((r, i) => (
              <span
                key={i}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold border ${
                  r
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                {r ? '✓' : '✗'}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={restart} className="btn btn-primary flex-1">Play again</button>
            <button onClick={onBack} className="btn btn-secondary flex-1">Back to menu</button>
          </div>
        </div>
      </div>
    );
  }

  const timeTone = timeLeft <= 3 ? 'text-red-600' : timeLeft <= 6 ? 'text-amber-600' : 'text-ink';

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-ink-mute">{currentIndex + 1} / {questions.length}</span>
            <div className="chip bg-surface-1 text-ink-soft">
              <Zap className="w-3 h-3 text-amber-600" />
              <span>{score} pts</span>
            </div>
            {streak >= 3 && (
              <div className="chip bg-amber-50 text-amber-700 border border-amber-100">
                <TrendingUp className="w-3 h-3" />
                <span>{streak} streak</span>
              </div>
            )}
          </div>
          <div className={`chip bg-surface-1 ${timeTone}`}>
            <Clock className="w-3.5 h-3.5" />
            <span className="font-semibold">{timeLeft}s</span>
          </div>
        </div>

        <div className="w-full bg-line rounded-full h-1 mb-4 overflow-hidden">
          <div
            className={`h-1 rounded-full transition-all duration-700 ${
              timePct > 60 ? 'bg-ink' : timePct > 30 ? 'bg-amber-500' : 'bg-red-500'
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>

        <div className="flex items-center gap-1.5 mb-5 text-[11px] text-ink-faint">
          <span>Speed:</span>
          {Array.from({ length: questions.length }).map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full ${i <= currentIndex ? 'bg-ink' : 'bg-line'}`}
            />
          ))}
          <span className="ml-1">({timeForRound}s per round)</span>
        </div>

        <div className="bg-surface-1 border border-line p-5 rounded-xl mb-6">
          <p className="text-ink text-[17px] leading-relaxed">
            {question.sentence.split('___').map((part, i, arr) => (
              <span key={i}>
                {part}
                {i < arr.length - 1 && (
                  <span
                    className={`inline-block mx-1 px-3 py-0.5 rounded-md border font-medium min-w-[100px] text-center ${
                      showFeedback
                        ? isCorrect
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-red-50 border-red-300 text-red-700'
                        : 'bg-surface border-dashed border-line text-ink-faint'
                    }`}
                  >
                    {showFeedback ? question.correct : '?'}
                  </span>
                )}
              </span>
            ))}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5">
          {shuffledOptions.map((option) => {
            const isSelected = selected === option;
            const isRight = option === question.correct;
            let classes = 'bg-surface-1 border border-line text-ink hover:border-ink/30';
            if (showFeedback) {
              if (isRight) classes = 'bg-emerald-50 border border-emerald-300 text-emerald-700';
              else if (isSelected) classes = 'bg-red-50 border border-red-300 text-red-700';
              else classes = 'bg-surface-1 border border-line text-ink-faint';
            }
            return (
              <button
                key={option}
                onClick={() => handleAnswer(option)}
                disabled={showFeedback}
                className={`p-3 rounded-xl font-medium text-sm transition-all flex items-center justify-between ${classes}`}
              >
                <span>{option}</span>
                {showFeedback && isRight && <CheckCircle className="w-3.5 h-3.5" />}
                {showFeedback && isSelected && !isRight && <XCircle className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>

        {showFeedback && (
          <>
            {selected === '__timeout__' && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 mb-3 text-center text-red-700 text-sm">
                Time's up. Correct: <span className="font-semibold">{question.correct}</span>
              </div>
            )}
            {isCorrect && selected !== '__timeout__' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 mb-3 text-center text-emerald-700 text-sm font-semibold">
                +{10 + Math.floor(timeLeft / 2) + (streak >= 3 ? 5 : 0)} pts
                {streak >= 3 && <span className="ml-2 text-amber-700">+5 streak bonus</span>}
              </div>
            )}
            <div className="bg-surface-1 border border-line p-3.5 rounded-xl mb-4">
              <p className="text-sm text-ink-mute">{question.explanation}</p>
            </div>
            <button onClick={next} className="btn btn-primary w-full">
              {currentIndex < questions.length - 1 ? 'Next →' : 'See results'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
