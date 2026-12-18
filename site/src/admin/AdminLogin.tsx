import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react';
import type { AdminSession } from '../../shared/types';
import { BRAND } from '../../shared/brand';
import { adminLogin } from '../lib/api';
import { useVideos } from '../lib/hooks';
import { formatDuration } from '../lib/format';
import { Brand, BrandMark } from '../components/Brand';

export function AdminLogin({ onSuccess }: { onSuccess: (session: AdminSession) => void }) {
  const { videos } = useVideos();
  const featured = useMemo(() => videos.find((video) => video.featured) ?? videos[0] ?? null, [videos]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (!username.trim() || !password) {
      setError('Enter both your username and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await adminLogin(username.trim(), password);
      onSuccess(session);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign in failed.');
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-visual">
        <div className="login-visual__top">
          <Link to="/" className="brand-link">
            <Brand compact className="login-brand" />
          </Link>
          <span className="login-visual__badge">{BRAND.studio}</span>
        </div>
        <div className="login-visual__art" aria-hidden="true">
          {featured?.posterUrl ? (
            <div className="login-reel">
              <img src={featured.posterUrl} alt="" />
              <span className="login-reel__veil" />
              <div className="login-reel__meta">
                <span>{formatDuration(featured.durationSeconds)}</span>
                <strong>{featured.title}</strong>
              </div>
            </div>
          ) : (
            <div className="login-reel login-reel--empty">
              <BrandMark />
            </div>
          )}
          <span className="login-orbit login-orbit--one" />
          <span className="login-orbit login-orbit--two" />
        </div>
        <div className="login-visual__foot">
          <p className="eyebrow">Publishing desk</p>
          <h1>
            The library
            <br />
            starts <em>here.</em>
          </h1>
          <p>
            Upload a reel, write the case note, tag the procedure. It appears in the library the
            moment you publish it.
          </p>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-panel__inner">
          <div className="login-panel__mobile-brand">
            <Brand compact className="login-brand" />
          </div>
          <Link to="/" className="login-back">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to the library
          </Link>
          <div className="login-heading">
            <span className="login-heading__kicker">Restricted access</span>
            <h2>Sign in to the studio</h2>
          </div>

          <form className="login-form" onSubmit={(event) => void submit(event)}>
            <label className="field">
              <span className="field__label">Username</span>
              <span className="field__control">
                <UserRound size={17} aria-hidden="true" />
                <input
                  type="text"
                  name="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="Username"
                  autoFocus
                  required
                />
              </span>
            </label>
            <label className="field">
              <span className="field__label">Password</span>
              <span className="field__control">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Password"
                  required
                />
                <button
                  type="button"
                  className="field__reveal"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="login-submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>
                  Enter the studio
                  <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </button>
          </form>
          <div className="login-panel__foot">
            <span>
              © {BRAND.year} {BRAND.name}
            </span>
            <span>Clinical 3D graphics for orthodontists</span>
          </div>
        </div>
      </main>
    </div>
  );
}
