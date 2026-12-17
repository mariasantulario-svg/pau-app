import { useState } from 'react';
import { User, Lock, AlertCircle } from 'lucide-react';

interface LoginPageProps {
  onLogin: (username: string, password: string) => { success: boolean; error?: string };
}

export const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = onLogin(username, password);
    if (!result.success && result.error) setError(result.error);
  };

  return (
    <div className="min-h-screen bg-surface-2 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-ink rounded-2xl mb-4">
            <span className="text-white font-semibold text-lg tracking-tight">P</span>
          </div>
          <h1 className="text-2xl font-semibold text-ink tracking-tight mb-1">
            PAU Writing Master
          </h1>
          <p className="text-sm text-ink-mute">English PAU preparation</p>
        </div>

        {/* Card */}
        <div className="card p-7">
          <h2 className="text-lg font-semibold text-ink tracking-tight mb-1">
            {isNewUser ? 'Create account' : 'Sign in'}
          </h2>
          <p className="text-sm text-ink-mute mb-6">
            {isNewUser ? 'Pick a username and password' : 'Enter your details to continue'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1.5">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-faint" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your username"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-line bg-surface-1 focus:bg-surface focus:border-ink/30 outline-none transition-colors text-[15px] text-ink placeholder:text-ink-faint"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-faint" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="your password"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-line bg-surface-1 focus:bg-surface focus:border-ink/30 outline-none transition-colors text-[15px] text-ink placeholder:text-ink-faint"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-bad bg-red-50 border border-red-100 rounded-lg p-2.5 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full">
              {isNewUser ? 'Create account and continue' : 'Continue'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              onClick={() => { setIsNewUser(!isNewUser); setError(''); }}
              className="text-sm text-ink-mute hover:text-ink font-medium"
            >
              {isNewUser ? 'Already have an account? Sign in' : 'First time? Create an account'}
            </button>
          </div>

          <p className="mt-3 text-[11px] text-ink-faint text-center">
            Your account is created automatically on first login.
          </p>
        </div>
      </div>
    </div>
  );
};
