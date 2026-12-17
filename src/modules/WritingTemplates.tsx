import { useState, useMemo } from 'react';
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
  text: string;
  role: string;
  correctOrder: number;
}

interface Exercise {
  id: number;
  writingType: string;
  topic: string;
  blocks: Block[];
  tips: string[];
}

interface WritingTemplatesProps {
  onBack: () => void;
}

const TYPE_LABEL: Record<string, string> = {
  'opinion-essay': 'Opinion essay',
  'for-and-against': 'For-and-against essay',
  'formal-email': 'Formal email',
  'informal-email': 'Informal email',
  'description-place': 'Description (place)',
  'description-person': 'Description (person)',
  'description-review': 'Review',
  'narrative': 'Narrative',
};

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
    <div className="flex-shrink-0 w-6 h-6 bg-ink text-white rounded-full flex items-center justify-center font-semibold text-xs">
      ·
    </div>
    <p className="text-ink text-sm flex-1 leading-relaxed">{block.text}</p>
    <GripVertical className="w-4 h-4 text-ink-mute" />
  </div>
);

export const WritingTemplates = ({ onBack }: WritingTemplatesProps) => {
  const exercises = contentData.writingTemplates as Exercise[];
  const [idx, setIdx] = useState(0);
  const exercise = exercises[idx];

  const shuffled = useMemo(
    () => [...exercise.blocks].sort(() => Math.random() - 0.5),
    [idx]
  );

  const [order, setOrder] = useState<Block[]>(shuffled);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { addXP, markChallengeComplete, isChallengeCompleted } = useGamification();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  const activeBlock = activeId ? order.find(b => b.id === activeId) : null;

  const handleDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (over && active.id !== over.id) {
      const oldIdx = order.findIndex(b => b.id === active.id);
      const newIdx = order.findIndex(b => b.id === over.id);
      setOrder(arrayMove(order, oldIdx, newIdx));
    }
  };

  const check = () => {
    const correct = order.filter((b, i) => b.correctOrder === i + 1).length;
    if (correct === exercise.blocks.length && !isChallengeCompleted(`writing-${exercise.id}`)) {
      addXP(calculateXP(correct, exercise.blocks.length));
      markChallengeComplete(`writing-${exercise.id}`);
    }
    setShowFeedback(true);
  };

  const reset = () => {
    setOrder([...exercise.blocks].sort(() => Math.random() - 0.5));
    setShowFeedback(false);
  };

  const next = () => {
    if (idx < exercises.length - 1) {
      setIdx(idx + 1);
      const nextShuffled = [...exercises[idx + 1].blocks].sort(() => Math.random() - 0.5);
      setOrder(nextShuffled);
      setShowFeedback(false);
    } else {
      onBack();
    }
  };

  const correctCount = order.filter((b, i) => b.correctOrder === i + 1).length;
  const allCorrect = correctCount === exercise.blocks.length;
  const orderedByCorrect = [...exercise.blocks].sort((a, b) => a.correctOrder - b.correctOrder);

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-ink tracking-tight">Writing Templates</h2>
            <p className="text-[13px] text-ink-mute mt-0.5">
              Exercise {idx + 1} of {exercises.length} ·{' '}
              <span className="text-emerald-600 font-semibold">
                {TYPE_LABEL[exercise.writingType] || exercise.writingType}
              </span>
            </p>
          </div>
          <button onClick={reset} className="btn-ghost btn text-xs !py-1.5 !px-3">
            <RotateCcw className="w-3.5 h-3.5" /> Shuffle
          </button>
        </div>

        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl mb-4">
          <p className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold mb-1">Topic</p>
          <p className="text-ink">{exercise.topic}</p>
        </div>

        <div className="bg-surface-1 border border-line p-3 rounded-xl mb-5">
          <div className="flex items-start gap-2">
            <Lightbulb className="w-3.5 h-3.5 text-ink-mute flex-shrink-0 mt-0.5" />
            <ul className="text-xs text-ink-mute space-y-0.5">
              {exercise.tips.map((t, i) => (
                <li key={i}>· {t}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="w-full bg-line rounded-full h-1 mb-5 overflow-hidden">
          <div
            className="h-1 bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${((idx + 1) / exercises.length) * 100}%` }}
          />
        </div>

        {!showFeedback ? (
          <>
            <p className="text-xs text-ink-mute mb-3">
              Drag the blocks into the correct order.
            </p>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={order.map(b => b.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2 mb-6">
                  {order.map((b, i) => (
                    <SortableItem key={b.id} block={b} index={i} isActive={activeId === b.id} />
                  ))}
                </div>
              </SortableContext>
              <DragOverlay>{activeBlock && <DragCard block={activeBlock} />}</DragOverlay>
            </DndContext>

            <button onClick={check} className="btn btn-primary w-full">
              Check order
            </button>
          </>
        ) : (
          <>
            <div className={`p-3.5 rounded-xl mb-4 border ${
              allCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <div className="flex items-center gap-2">
                {allCorrect ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span className="text-sm font-semibold">
                  {allCorrect
                    ? 'Perfect structure!'
                    : `${correctCount} of ${exercise.blocks.length} in the right place`}
                </span>
              </div>
            </div>

            <p className="text-xs text-ink-mute mb-3">Correct order with roles:</p>
            <div className="space-y-2 mb-4">
              {orderedByCorrect.map((b, i) => (
                <div key={b.id} className="p-3.5 rounded-xl border border-line bg-surface-1">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-surface text-ink-mute rounded-full flex items-center justify-center font-semibold text-xs border border-line">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <span className="chip bg-surface text-ink-mute border border-line mb-1.5">
                        {b.role}
                      </span>
                      <p className="text-ink text-sm leading-relaxed mt-1.5">{b.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={next} className="btn btn-primary w-full">
              {idx < exercises.length - 1 ? 'Next template →' : 'Finish module'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
