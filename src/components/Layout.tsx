import { ReactNode } from 'react';
import { Flame, LogOut } from 'lucide-react';
import { useGamification } from '../hooks/useGamification';

interface LayoutProps {
  children: ReactNode;
  username?: string;
  onLogout?: () => void;
}

export const Layout = ({ children, username, onLogout }: LayoutProps) => {
  const { xp, level, streak, getProgressToNextLevel } = useGamification();

  return (
    <div className="min-h-screen bg-surface-2">
      <header className="bg-surface/80 backdrop-blur-md sticky top-0 z-50 border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-ink rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm tracking-tight">P</span>
              </div>
              <h1 className="text-[15px] font-semibold text-ink tracking-tight">
                PAU Writing Master
              </h1>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-2">
              {streak > 0 && (
                <div className="chip bg-surface-1 text-ink-soft">
                  <Flame className="w-3.5 h-3.5 text-warn" />
                  <span>{streak}</span>
                </div>
              )}

              {/* Level + progress bar */}
              <div className="hidden sm:flex items-center gap-2 chip bg-surface-1 text-ink-soft">
                <span className="text-xs">Lvl {level}</span>
                <div className="w-16 h-1 bg-line rounded-full overflow-hidden">
                  <div
                    className="h-full bg-ink transition-all duration-500"
                    style={{ width: `${getProgressToNextLevel()}%` }}
                  />
                </div>
              </div>

              <div className="chip bg-surface-1 text-ink-soft">
                <span className="text-xs font-semibold">{xp} XP</span>
              </div>

              {username && onLogout && (
                <>
                  <div className="hidden sm:block chip bg-surface-1 text-ink-soft">
                    <span className="text-xs">{username}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="p-2 rounded-lg text-ink-faint hover:text-ink hover:bg-surface-1 transition-colors"
                    title="Log out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
};
