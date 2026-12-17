import { Video as LucideIcon } from 'lucide-react';

interface ModuleCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  /**
   * Accent token: one of 'sky', 'violet', 'indigo', 'amber', 'rose',
   * 'emerald', 'teal', 'cyan', 'pink', 'green'. Used to colour the icon chip.
   * Old gradient classes are ignored but kept for backward compatibility.
   */
  color?: string;
  accent?: 'sky' | 'violet' | 'indigo' | 'amber' | 'rose' | 'emerald' | 'teal' | 'cyan' | 'pink' | 'green';
  onClick: () => void;
  completed?: number;
  total?: number;
}

const ACCENT: Record<string, { bg: string; fg: string }> = {
  sky:     { bg: 'bg-sky-50',     fg: 'text-sky-600' },
  violet:  { bg: 'bg-violet-50',  fg: 'text-violet-600' },
  indigo:  { bg: 'bg-indigo-50',  fg: 'text-indigo-600' },
  amber:   { bg: 'bg-amber-50',   fg: 'text-amber-600' },
  rose:    { bg: 'bg-rose-50',    fg: 'text-rose-600' },
  emerald: { bg: 'bg-emerald-50', fg: 'text-emerald-600' },
  teal:    { bg: 'bg-teal-50',    fg: 'text-teal-600' },
  cyan:    { bg: 'bg-cyan-50',    fg: 'text-cyan-600' },
  pink:    { bg: 'bg-pink-50',    fg: 'text-pink-600' },
  green:   { bg: 'bg-green-50',   fg: 'text-green-600' },
};

export const ModuleCard = ({
  title,
  description,
  icon: Icon,
  accent = 'indigo',
  onClick,
  completed = 0,
  total = 0,
}: ModuleCardProps) => {
  const progress = total > 0 ? (completed / total) * 100 : 0;
  const a = ACCENT[accent] ?? ACCENT.indigo;

  return (
    <button
      onClick={onClick}
      className="group w-full text-left p-5 rounded-2xl bg-surface border border-line shadow-card hover:shadow-lift hover:border-ink/10 transition-all duration-200 active:scale-[0.99]"
    >
      <div className="flex items-start gap-4">
        <div className={`flex-shrink-0 w-11 h-11 ${a.bg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${a.fg}`} strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[17px] font-semibold text-ink tracking-tight mb-1">{title}</h3>
          <p className="text-[13px] text-ink-mute leading-snug mb-3">{description}</p>

          {total > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-ink-faint font-medium">
                <span>
                  {completed} / {total}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full h-1 bg-line rounded-full overflow-hidden">
                <div
                  className="h-full bg-ink rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </button>
  );
};
