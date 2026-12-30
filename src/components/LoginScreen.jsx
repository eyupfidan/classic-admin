import { useEffect, useRef, useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Field } from './Field.jsx';
import { Checkbox, PasswordInput, TextInput } from './Inputs.jsx';
import { Notice } from './Notice.jsx';

/**
 * The full-page login form with its "Lost your password?" step. It only collects the data:
 * check the password, limit the attempts and start the session on your server.
 * @param {string} props.siteName - Shown above the form
 * @param {ReactNode} [props.logo] - Picture above the form; replaces the visible name
 * @param {string} [props.siteUrl] - Shows the "Go to" link
 * @param {(data: {username, password, remember}) => string|void|Promise<string|void>} props.onLogin - Return an error text to show it, or nothing after a successful login
 * @param {(data: {username}) => string|void|Promise<string|void>} [props.onForgotPassword] - Shows "Lost your password?"; return an error text or nothing
 * @param {ReactNode} [props.message] - Notice above the form, e.g. after logging out
 * @param {string} [props.defaultUsername=''] - Prefills the username
 * @param {ReactNode} [props.children] - Extra content under the password, e.g. a one-time code
 */
export function LoginScreen({
  siteName,
  logo,
  siteUrl,
  onLogin,
  onForgotPassword,
  message,
  defaultUsername = '',
  className,
  children,
  ...rest
}) {
  const t = useStrings();
  const [step, setStep] = useState('login');
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const form = useRef(null);
  const login = step === 'login';

  const focus = (name) => form.current?.elements[name]?.focus();
  // The other step has its own fields, so the focus can only move after the next render.
  const [focusNext, setFocusNext] = useState(null);
  useEffect(() => {
    if (!focusNext || busy) return;
    focus(focusNext);
    setFocusNext(null);
  }, [focusNext, busy]);

  const go = (next) => {
    setStep(next);
    setError(null);
    setSent(false);
    setPassword('');
    setFocusNext('username');
  };
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const missing = !username.trim() ? 'username' : login && !password ? 'password' : null;
    if (missing) {
      setError(missing === 'username' ? t.usernameEmpty : t.passwordEmpty);
      focus(missing);
      return;
    }
    setBusy(true);
    setError(null);
    let problem;
    try {
      problem = login
        ? await onLogin({ username: username.trim(), password, remember })
        : await onForgotPassword({ username: username.trim() });
    } catch {
      problem = t.loginFailed;
    }
    setBusy(false);
    if (problem) {
      setError(problem);
      setPassword('');
      setFocusNext(login ? 'password' : 'username');
    } else if (!login) {
      go('login');
      setSent(true);
    }
  };

  const note = sent ? t.resetSent : login ? message : t.resetIntro;
  return (
    <main className={cx('cl-login', className)} {...rest}>
      <div className="cl-login-box">
        <h1>
          {logo}
          <span className={cx(logo && 'cl-sr')}>{siteName}</span>
        </h1>
        <div aria-live="polite">
          {error ? <Notice type="error">{error}</Notice> : note && <Notice type={sent ? 'success' : 'info'}>{note}</Notice>}
        </div>
        {/* A new form per step, so password managers do not mix the two up. */}
        <form key={step} ref={form} onSubmit={submit} noValidate>
          <Field label={t.username}>
            <TextInput
              name="username"
              width="full"
              value={username}
              onChange={setUsername}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={busy}
            />
          </Field>
          {login && (
            <>
              <Field label={t.password}>
                <PasswordInput name="password" value={password} onChange={setPassword} autoComplete="current-password" readOnly={busy} />
              </Field>
              {children}
            </>
          )}
          <div className="cl-login-actions">
            {login && <Checkbox label={t.rememberMe} checked={remember} onChange={setRemember} />}
            <Button type="submit" variant="primary" size="large" busy={busy}>
              {login ? t.logIn : t.getNewPassword}
            </Button>
          </div>
        </form>
        <nav>
          {onForgotPassword && (
            <button type="button" onClick={() => go(login ? 'forgot' : 'login')}>
              {login ? t.lostPassword : t.logIn}
            </button>
          )}
          {siteUrl && <a href={siteUrl}>{t.goToSite(siteName)}</a>}
        </nav>
      </div>
    </main>
  );
}
