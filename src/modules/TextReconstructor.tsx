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
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, GripVertical, CheckCircle, XCircle, Lightbulb, RotateCcw } from 'lucide-react';
import contentData from '../data/content.json';
import { useGamification } from '../hooks/useGamification';
import { calculateXP } from '../shared/constants';

interface Block {
  id: string;
  type: string;
  text: string;
  correctOrder: number;
}

const SortableItem = ({ block, index, isActive }: { block: Block; index: number; isActive: boolean }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isActive ? 0.4 : 1 }}
      className="bg-surface border border-line p-3.5 rounded-xl flex items-start gap-3"
    >
      <div className="flex-shrink-0 w-6 h-6 bg-surface-1 text-ink-mute rounded-full flex items-center justify-center font-semibold text-xs">
        {index + 1}
      </div>
      <p className="text-ink text-sm flex-1 leading-relaxed">{block.text}</p>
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

const DragCard = ({ block }: { block: Block }) => (
  <div className="bg-surface border border-ink/30 p-3.5 rounded-xl flex items-start gap-3 shadow-lift">
    <div className="flex-shrink-0 w-6 h-6 bg-ink text-white rounded-full flex items-center justify-center font-semibold text-xs">·</div>
    <p className="text-ink text-sm flex-1 leading-relaxed">{block.text}</p>
    <GripVertical className="w-4 h-4 text-ink-mute" />
  </div>
);

const getTypeStyle = (type: string) => {
  if (type.includes('Introduction') || type.includes('A')) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (type.includes('Body') || type.includes('B') || type.includes('C')) return 'bg-violet-50 text-violet-700 border-violet-200';
  if (type.includes('Conclusion') || type.includes('D')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return 'bg-surface-1 text-ink-mute border-line';
};

interface TextReconstructorProps { onBack: () => void; }

export const TextReconstructor = ({ onBack }: TextReconstructorProps) => {
  const [currentExercise, setCurrentExercise] = useState(0);
  const exercise = contentData.textReconstructor[currentExercise];

  const shuffle = <T,>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const [items, setItems] = useState<Block[]>(() => shuffle(exercise.blocks as Block[]));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  const handleDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);
  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);
    if (!over || active.id === over.id) return;
    setItems(prev => {
      const oldIndex = prev.findIndex(i => i.id === active.id);
      const newIndex = prev.findIndex(i => i.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const checkAnswer = () => {
    const correct = items.every((item, index) => item.correctOrder === index + 1);
    const correctCount = items.filter((item, index) => item.correctOrder === index + 1).length;
    const xpEarned = calculateXP(correctCount, items.length);
    if (correct && !isChallengeCompleted(`reconstructor-${exercise.id}`)) {
      addXP(xpEarned);
      markChallengeComplete(`reconstructor-${exercise.id}`);
    } else if (correctCount > 0) addXP(xpEarned);
    setShowFeedback(true);
  };

  const nextExercise = () => {
    const next = currentExercise + 1;
    if (next < contentData.textReconstructor.length) {
      setCurrentExercise(next);
      setItems(shuffle(contentData.textReconstructor[next].blocks as Block[]));
      setShowFeedback(false);
      setActiveId(null);
    } else {
      onBack();
    }
  };

  const resetExercise = () => {
    setItems(shuffle(exercise.blocks as Block[]));
    setShowFeedback(false);
    setActiveId(null);
  };

  const activeItem = items.find(i => i.id === activeId);
  const isAllCorrect = items.every((item, index) => item.correctOrder === index + 1);
  const correctCount = items.filter((item, index) => item.correctOrder === index + 1).length;

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">The Text Reconstructor</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {currentExercise + 1} of {contentData.textReconstructor.length}
            </p>
          </div>
          <button onClick={resetExercise} className="btn-ghost btn text-xs !py-1.5 !px-3">
            <RotateCcw className="w-3.5 h-3.5" /> Shuffle
          </button>
        </div>

        <div className="bg-violet-50 border border-violet-100 p-4 rounded-xl mb-5">
          <p className="text-[11px] uppercase tracking-wider text-violet-700 font-semibold mb-1">Topic</p>
          <p className="text-ink">{exercise.topic}</p>
        </div>

        {!showFeedback ? (
          <>
            <p className="text-xs text-ink-mute mb-3 flex items-center gap-1.5">
              <GripVertical className="w-3.5 h-3.5" />
              Drag the blocks into the correct order to build a well-structured PAU essay.
            </p>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2 mb-5">
                  {items.map((block, index) => (
                    <SortableItem
                      key={block.id}
                      block={block}
                      index={index}
                      isActive={activeId === block.id}
                    />
                  ))}
                </div>
              </SortableContext>
              <DragOverlay>{activeItem ? <DragCard block={activeItem} /> : null}</DragOverlay>
            </DndContext>

            <button onClick={checkAnswer} className="btn btn-primary w-full">
              Check order
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <div className={`p-3.5 rounded-xl border ${
              isAllCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : correctCount > 0
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {isAllCorrect ? 'Perfect structure' : correctCount > 0 ? 'Close — review the order' : 'Review the PAU structure'}
                </span>
                <span className="text-sm">{correctCount} / {items.length}</span>
              </div>
            </div>

            <div className="space-y-2">
              {[...(exercise.blocks as Block[])]
                .sort((a, b) => a.correctOrder - b.correctOrder)
                .map((block, index) => {
                  const userOrder = items.findIndex(i => i.id === block.id) + 1;
                  const isCorrect = userOrder === block.correctOrder;
                  return (
                    <div key={block.id} className="bg-surface border border-line p-3.5 rounded-xl">
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                          isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span className={`chip border ${getTypeStyle(block.type)}`}>{block.type}</span>
                            {isCorrect ? (
                              <span className="flex items-center gap-1 text-emerald-700 text-xs font-semibold">
                                <CheckCircle className="w-3 h-3" /> Correct
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-red-700 text-xs">
                                <XCircle className="w-3 h-3" /> you placed it {userOrder}º
                              </span>
                            )}
                          </div>
                          <p className="text-ink text-sm leading-relaxed">{block.text}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="bg-surface-1 border border-line p-3.5 rounded-xl">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-[11px] font-semibold text-ink-mute uppercase tracking-wider">PAU structure</span>
                  <p className="text-sm text-ink mt-0.5">
                    Every PAU writing follows: <strong>Introduction</strong> (hook + thesis) → <strong>Body 1</strong> → <strong>Body 2</strong> → <strong>Conclusion</strong>.
                  </p>
                </div>
              </div>
            </div>

            <button onClick={nextExercise} className="btn btn-primary w-full">
              {currentExercise < contentData.textReconstructor.length - 1 ? 'Next exercise →' : 'Finish module'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
