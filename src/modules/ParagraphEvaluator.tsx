import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft, CheckCircle, AlertCircle, Lightbulb, Star, TrendingUp, GripVertical,
} from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface ParagraphEvaluatorProps {
  onBack: () => void;
}

interface StructuredFeedback {
  tier: 'TOP' | 'MID' | 'POOR';
  points: number;
  label: string;
  explanation: string;
  wowEffect: string[];
  highlights: string[];
  penalties: string[];
}

interface Paragraph {
  id: string;
  text: string;
  rank: number;
  feedback: StructuredFeedback;
}

const SortableCard = ({ paragraph, index, isActive }: { paragraph: Paragraph; index: number; isActive: boolean }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: paragraph.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isActive ? 0.4 : 1 }}
      className="bg-surface border border-line p-4 rounded-xl flex items-start gap-3"
    >
      <div className="flex-shrink-0 w-7 h-7 bg-surface-1 border border-line text-ink-mute rounded-full flex items-center justify-center font-semibold text-xs">
        {index + 1}
      </div>
      <p className="text-ink text-sm flex-1 leading-relaxed">{paragraph.text}</p>
      <div
        {...attributes}
        {...listeners}
        className="flex-shrink-0 cursor-grab active:cursor-grabbing text-ink-faint hover:text-ink p-1 touch-none"
      >
        <GripVertical className="w-4 h-4" />
      </div>
    </div>
  );
};

const DragCard = ({ paragraph }: { paragraph: Paragraph }) => (
  <div className="bg-surface border border-ink/30 p-4 rounded-xl flex items-start gap-3 shadow-lift">
    <div className="flex-shrink-0 w-7 h-7 bg-ink text-white rounded-full flex items-center justify-center font-semibold text-xs">·</div>
    <p className="text-ink text-sm flex-1 leading-relaxed">{paragraph.text}</p>
    <GripVertical className="w-4 h-4 text-ink-mute" />
  </div>
);

const TierBadge = ({ tier }: { tier: 'TOP' | 'MID' | 'POOR' }) => {
  const styles = {
    TOP: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MID: 'bg-sky-50 text-sky-700 border-sky-200',
    POOR: 'bg-red-50 text-red-700 border-red-200',
  };
  return <span className={`chip border ${styles[tier]}`}>{tier}</span>;
};

const shuffleArray = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const ParagraphEvaluator = ({ onBack }: ParagraphEvaluatorProps) => {
  const [exerciseOrder] = useState<number[]>(() =>
    shuffleArray(contentData.paragraphEvaluator.map((_, i) => i))
  );
  const [currentStep, setCurrentStep] = useState(0);
  const currentExercise = exerciseOrder[currentStep];

  const [items, setItems] = useState<Paragraph[]>(() =>
    shuffleArray(contentData.paragraphEvaluator[exerciseOrder[0]].paragraphs as Paragraph[])
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const currentEx = contentData.paragraphEvaluator[currentExercise];
  const isCompleted = isChallengeCompleted(`paragraph-${currentEx.id}`);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string);
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;
    setItems(prev => {
      const oldIndex = prev.findIndex(p => p.id === active.id);
      const newIndex = prev.findIndex(p => p.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const checkAnswer = () => {
    let pts = 0;
    items.forEach((p, index) => { if (p.rank === index + 1) pts += 10; });
    setScore(pts);
    const correct = items.filter((p, index) => p.rank === index + 1).length;
    const xpEarned = calculateXP(correct, items.length);
    if (correct === items.length && !isCompleted) {
      addXP(xpEarned);
      markChallengeComplete(`paragraph-${currentEx.id}`);
    } else if (correct > 0 && !isCompleted) addXP(xpEarned);
    setShowFeedback(true);
  };

  const nextExercise = () => {
    const nextStep = currentStep + 1;
    if (nextStep < exerciseOrder.length) {
      const nextIndex = exerciseOrder[nextStep];
      setCurrentStep(nextStep);
      setItems(shuffleArray(contentData.paragraphEvaluator[nextIndex].paragraphs as Paragraph[]));
      setShowFeedback(false);
      setScore(0);
      setActiveId(null);
    } else {
      onBack();
    }
  };

  const activeItem = items.find(p => p.id === activeId);
  const allCorrect = score === 30;

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">The Paragraph Evaluator</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {currentStep + 1} of {exerciseOrder.length}
            </p>
          </div>
        </div>

        <div className="bg-sky-50 border border-sky-100 p-4 rounded-xl mb-5">
          <p className="text-ink text-[15px]">{currentEx.prompt}</p>
        </div>

        {!showFeedback ? (
          <>
            <p className="text-xs text-ink-mute mb-3 flex items-center gap-1.5">
              <GripVertical className="w-3.5 h-3.5" />
              Drag paragraphs from best (top) to worst (bottom).
            </p>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={items.map(p => p.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2 mb-5">
                  {items.map((paragraph, index) => (
                    <SortableCard
                      key={paragraph.id}
                      paragraph={paragraph}
                      index={index}
                      isActive={activeId === paragraph.id}
                    />
                  ))}
                </div>
              </SortableContext>
              <DragOverlay>{activeItem ? <DragCard paragraph={activeItem} /> : null}</DragOverlay>
            </DndContext>

            <button onClick={checkAnswer} className="btn btn-primary w-full">
              Check order
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <div className={`p-3.5 rounded-xl border ${
              allCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : score > 0
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {allCorrect ? 'Perfect' : score > 0 ? 'Close' : 'Keep practising'}
                </span>
                <span className="text-sm">{score} / 30</span>
              </div>
            </div>

            {[...(currentEx.paragraphs as Paragraph[])]
              .sort((a, b) => a.rank - b.rank)
              .map((paragraph, index) => {
                const userRank = items.findIndex(p => p.id === paragraph.id) + 1;
                const isCorrect = userRank === paragraph.rank;
                const fb = (paragraph.feedback || {}) as Partial<StructuredFeedback>;

                return (
                  <div
                    key={paragraph.id}
                    className={`p-4 rounded-xl border ${
                      isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-red-50/50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {fb.tier && <TierBadge tier={fb.tier} />}
                      <span className="text-xs text-ink-mute font-medium">Position {index + 1}</span>
                      {isCorrect ? (
                        <span className="flex items-center gap-1 text-emerald-700 text-xs font-semibold">
                          <CheckCircle className="w-3.5 h-3.5" /> +10 pts
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-700 text-xs">
                          <AlertCircle className="w-3.5 h-3.5" /> you placed it {userRank}º
                        </span>
                      )}
                    </div>

                    <p className="text-ink text-sm italic mb-2 leading-relaxed">"{paragraph.text}"</p>

                    {fb.explanation && (
                      <div className="bg-surface border border-line rounded-lg p-2.5 mb-2">
                        <p className="text-xs text-ink-mute">{fb.explanation}</p>
                      </div>
                    )}

                    {(fb.wowEffect?.length ?? 0) > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-1 mb-1">
                          <Star className="w-3 h-3 text-amber-600" />
                          <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">WOW effect</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {fb.wowEffect!.map((w, i) => (
                            <span key={i} className="chip bg-amber-50 text-amber-700 border border-amber-200 font-mono">{w}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(fb.highlights?.length ?? 0) > 0 && (
                      <div className="space-y-0.5 mb-2">
                        {fb.highlights!.map((h, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <TrendingUp className="w-3 h-3 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span className="text-xs text-emerald-700">{h}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {(fb.penalties?.length ?? 0) > 0 && (
                      <div className="bg-red-50/50 border border-red-100 rounded-lg p-2">
                        <div className="flex items-center gap-1 mb-1">
                          <AlertCircle className="w-3 h-3 text-red-600" />
                          <span className="text-[11px] font-semibold text-red-700 uppercase tracking-wider">Penalties</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {fb.penalties!.map((p, i) => (
                            <span key={i} className="chip bg-red-50 text-red-700 border border-red-200">{p}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

            <div className="bg-surface-1 border border-line p-3.5 rounded-xl">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-semibold text-ink-mute uppercase tracking-wider">PAU strategy</span>
                  <p className="text-sm text-ink mt-0.5">{currentEx.strategy}</p>
                </div>
              </div>
            </div>

            <button onClick={nextExercise} className="btn btn-primary w-full">
              {currentStep < exerciseOrder.length - 1 ? 'Next exercise →' : 'Finish module'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
