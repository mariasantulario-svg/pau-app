import { useState } from 'react';
import { ArrowLeft, BookOpen, MapPin } from 'lucide-react';
import contentData from '../data/content.json';

interface PAUSimulatorProps {
  onBack: () => void;
}

export const PAUSimulator = ({ onBack }: PAUSimulatorProps) => {
  const [selectedRegion, setSelectedRegion] =
    useState<keyof typeof contentData.pauRules.wordLimits>('valencia');
  const [wordCount, setWordCount] = useState(140);
  const [spellingErrors, setSpellingErrors] = useState(0);

  const wordLimit = contentData.pauRules.wordLimits[selectedRegion];
  const isWithinLimit = wordCount >= wordLimit.min && wordCount <= wordLimit.max;
  const wordPenalty = isWithinLimit ? 0 : 10;
  const totalPenalty = wordPenalty + spellingErrors * 10;
  const finalScore = Math.max(0, 100 - totalPenalty);

  const scoreTone =
    finalScore >= 70 ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : finalScore >= 50 ? 'bg-amber-50 text-amber-700 border-amber-200'
    : 'bg-red-50 text-red-700 border-red-200';

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-ink-mute hover:text-ink mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="card p-8 mb-6">
        <h2 className="text-xl font-semibold text-ink tracking-tight mb-1">
          PAU 10% Rule Simulator
        </h2>
        <p className="text-[13px] text-ink-mute mb-5">
          Simulate how word-count limits and spelling errors affect your final score.
        </p>

        <div className="bg-surface-1 border border-line rounded-xl p-4 mb-6">
          <p className="text-sm text-ink">{contentData.pauRules.penaltyRule}</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-mute uppercase tracking-wider mb-3">
              <MapPin className="w-3.5 h-3.5" />
              Autonomous community
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.keys(contentData.pauRules.wordLimits).map((region) => (
                <button
                  key={region}
                  onClick={() => setSelectedRegion(region as keyof typeof contentData.pauRules.wordLimits)}
                  className={`p-2 rounded-lg text-sm font-medium capitalize transition-all ${
                    selectedRegion === region
                      ? 'bg-ink text-white'
                      : 'bg-surface-1 text-ink border border-line hover:border-ink/30'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-ink-mute uppercase tracking-wider">
                Word count
              </label>
              <span className="text-2xl font-semibold text-ink tracking-tight">{wordCount}</span>
            </div>
            <input
              type="range"
              min="100"
              max="200"
              value={wordCount}
              onChange={(e) => setWordCount(parseInt(e.target.value))}
              className="w-full accent-ink"
            />
            <div className="flex justify-between text-xs text-ink-mute mt-1.5">
              <span>Min: {wordLimit.min}</span>
              <span className={isWithinLimit ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                {isWithinLimit ? 'Within limit' : 'Out of range'}
              </span>
              <span>Max: {wordLimit.max}</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-ink-mute uppercase tracking-wider">
                Spelling / punctuation errors
              </label>
              <span className="text-2xl font-semibold text-ink tracking-tight">{spellingErrors}</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              value={spellingErrors}
              onChange={(e) => setSpellingErrors(parseInt(e.target.value))}
              className="w-full accent-ink"
            />
            <div className="flex justify-between text-xs text-ink-mute mt-1.5">
              <span>0</span>
              <span>10</span>
            </div>
          </div>

          <div className={`p-6 rounded-2xl text-center border ${scoreTone}`}>
            <p className="text-xs uppercase tracking-wider font-semibold opacity-70 mb-1">
              Estimated final score
            </p>
            <div className="text-5xl font-semibold tracking-tight mb-2">{finalScore}%</div>
            <div className="text-xs space-y-0.5 opacity-80">
              {wordPenalty > 0 && <div>− {wordPenalty}% word-count penalty</div>}
              {spellingErrors > 0 && <div>− {spellingErrors * 10}% for {spellingErrors} error(s)</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-8">
        <h2 className="text-xl font-semibold text-ink tracking-tight mb-1 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-ink-mute" />
          PAU 2025-2026 tips
        </h2>
        <p className="text-[13px] text-ink-mute mb-5">
          Region-agnostic guidance from the official PAU guidelines.
        </p>
        <div className="space-y-2">
          {contentData.pauRules.tips.map((tip, index) => {
            const [head, ...rest] = tip.split(':');
            const body = rest.join(':');
            return (
              <div key={index} className="bg-surface-1 border border-line rounded-xl p-3.5">
                <p className="text-sm text-ink">
                  {body ? <span className="font-semibold text-ink">{head}: </span> : null}
                  <span className="text-ink-mute">{body || head}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
