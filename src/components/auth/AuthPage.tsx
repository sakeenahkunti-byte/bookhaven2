import React, {useState} from 'react';
import {Info} from 'lucide-react';
import {useBookhaven} from '../../context/BookhavenContext';
import {AuthLayout} from './AuthLayout';
import {EditorialHeading} from '../brand/BrandTypography';
import {PrimaryButton} from '../brand/PrimaryButton';

export type AuthMode = 'login' | 'register' | 'forgot';

interface AuthPageProps {
  mode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  onBackToWelcome: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  onChangeMode,
  onBackToWelcome,
}) => {
  const {state, t, signInLocal, registerLocal} = useBookhaven();
  const [name, setName] = useState(state.profile.displayName !== 'Reader' ? state.profile.displayName : '');
  const [email, setEmail] = useState(state.session.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [infoNote, setInfoNote] = useState('');

  const clearFeedback = () => {
    setError('');
    setInfoNote('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    if (mode === 'forgot') {
      onChangeMode('login');
      return;
    }

    const emailTrim = email.trim();
    if (!emailTrim || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setError(t.auth.invalidEmail);
      return;
    }
    if (password.length < 6) {
      setError(t.auth.passwordShort);
      return;
    }
    if (mode === 'register') {
      if (!name.trim()) {
        setError(t.auth.nameRequired);
        return;
      }
      registerLocal(name.trim(), emailTrim);
    } else {
      signInLocal(emailTrim);
    }
  };

  const inputCls =
    'h-12 w-full rounded-xl border border-[#111B2E]/14 bg-[#FDFBF8] px-4 text-sm text-[#111B2E] placeholder:text-[#8C7E71]/70 transition-colors focus:border-[#C6A979] focus:bg-white focus:outline-none dark:border-[#F4EFE7]/14 dark:bg-[#131C2D] dark:text-[#F4EFE7] dark:placeholder:text-[#A59789]/55 dark:focus:bg-[#162135]';

  const labelCls = 'mb-1.5 block text-xs font-medium text-[#6F6358] dark:text-[#B5AAA0]';

  return (
    <AuthLayout onBack={onBackToWelcome}>
      <div className="space-y-6">
        <div className="space-y-2">
          <EditorialHeading as="h1" size="display">
            {mode === 'login'
              ? t.auth.loginTitle
              : mode === 'register'
              ? t.auth.registerTitle
              : t.auth.forgotTitle}
          </EditorialHeading>
          <p className="text-sm leading-relaxed text-[#6F6358] dark:text-[#A59789]">
            {mode === 'login'
              ? t.auth.loginSubtitle
              : mode === 'register'
              ? t.auth.registerSubtitle
              : t.auth.forgotSubtitle}
          </p>
        </div>

        {/* Honest Local Mode notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-[#C6A979]/35 bg-[#C6A979]/[0.08] px-3.5 py-3 text-xs leading-relaxed text-[#6F6358] dark:text-[#DFC9A1]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B59460]" />
          <span>{mode === 'forgot' ? t.auth.forgotLocalNote : t.auth.localNotice}</span>
        </div>

        {error && (
          <div className="rounded-xl border border-[#9E7377]/45 bg-[#9E7377]/12 px-4 py-3 text-xs font-medium text-[#6E3E43] dark:text-[#EAC9CC]">
            {error}
          </div>
        )}

        {infoNote && (
          <div className="rounded-xl border border-[#111B2E]/14 bg-[#EFEAE1]/70 px-4 py-3 text-xs leading-relaxed text-[#111B2E] dark:border-[#F4EFE7]/15 dark:bg-[#182640]/60 dark:text-[#F4EFE7]">
            {infoNote}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className={labelCls}>{t.auth.nameLabel}</label>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.auth.namePlaceholder}
                className={inputCls}
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <>
              <div>
                <label className={labelCls}>{t.auth.emailLabel}</label>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className={inputCls}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-[#6F6358] dark:text-[#B5AAA0]">
                    {t.auth.passwordLabel}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        onChangeMode('forgot');
                      }}
                      className="text-xs font-medium text-[#8E7142] hover:underline dark:text-[#DFC9A1]"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className={inputCls}
                />
              </div>
            </>
          )}

          <div className="pt-1">
            <PrimaryButton type="submit" size="lg" fullWidth>
              {mode === 'login'
                ? t.auth.signIn
                : mode === 'register'
                ? t.auth.createAccount
                : t.auth.sendResetNote}
            </PrimaryButton>
          </div>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-[#111B2E]/10 dark:bg-[#F4EFE7]/10" />
              <span className="text-[11px] font-medium text-[#8C7E71]">or</span>
              <span className="h-px flex-1 bg-[#111B2E]/10 dark:bg-[#F4EFE7]/10" />
            </div>

            <PrimaryButton
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => {
                setError('');
                setInfoNote(t.auth.googleUnavailable);
              }}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24a7.17 7.17 0 0 1 0-4.48V6.62H1.29a12 12 0 0 0 0 10.76l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{t.auth.continueGoogle}</span>
            </PrimaryButton>
          </>
        )}

        <p className="pt-2 text-center text-xs text-[#6F6358] dark:text-[#A59789]">
          {mode === 'login' ? (
            <>
              {t.auth.noAccount}{' '}
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  onChangeMode('register');
                }}
                className="font-semibold text-[#111B2E] underline-offset-4 hover:underline dark:text-[#DFC9A1]"
              >
                {t.auth.switchToRegister}
              </button>
            </>
          ) : (
            <>
              {mode === 'register' && `${t.auth.alreadyAccount} `}
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  onChangeMode('login');
                }}
                className="font-semibold text-[#111B2E] underline-offset-4 hover:underline dark:text-[#DFC9A1]"
              >
                {mode === 'register' ? t.auth.switchToLogin : t.auth.backToLogin}
              </button>
            </>
          )}
        </p>
      </div>
    </AuthLayout>
  );
};
