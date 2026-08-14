import { useState } from 'react';
import { IconSatellite } from './icons';
import { navigate } from '../router';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

type Mode = 'login' | 'signup';
type Values = { name: string; email: string; password: string };
export type AccessErrors = Partial<Record<keyof Values, string>>;

export function validateAccess(mode: Mode, v: Values): AccessErrors {
  const errors: AccessErrors = {};
  if (mode === 'signup' && !v.name.trim()) errors.name = 'Enter your name.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  if (v.password.length < 8) errors.password = 'Use at least 8 characters.';
  return errors;
}

export function AccessPage({ mode }: { mode: Mode }) {
  const isLogin = mode === 'login';
  const [values, setValues] = useState<Values>({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<AccessErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const set = (key: keyof Values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: event.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    const found = validateAccess(mode, values);
    setErrors(found);
    if (Object.keys(found).length || !supabase) return;
    setSubmitting(true);
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
      setSubmitting(false);
      if (error) { setAuthError(error.message); return; }
      navigate('/workspace');
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: { data: { full_name: values.name } },
      });
      setSubmitting(false);
      if (error) { setAuthError(error.message); return; }
      if (data.session) navigate('/workspace');
      else setCheckEmail(true);
    }
  };

  return <main className="access-page">
    <a className="access-page__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
    <section className="access-card" aria-labelledby="access-title">
      <p className="landing__eyebrow">EVENT OPERATIONS PLATFORM</p>
      <h1 id="access-title">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
      {checkEmail
        ? <p>Check your email to confirm your account, then sign in.</p>
        : <>
          <p>{isLogin ? 'Sign in to open your operational workspace.' : 'Set up access to the live event operations workspace.'}</p>
          <form className="access-form" onSubmit={onSubmit} noValidate>
            {!isLogin && <Field label="Full name" error={errors.name}>
              <input type="text" autoComplete="name" placeholder="Jane Operator" value={values.name} onChange={set('name')} disabled={submitting} />
            </Field>}
            <Field label="Email" error={errors.email}>
              <input type="email" autoComplete="email" placeholder="name@organisation.com" value={values.email} onChange={set('email')} disabled={submitting} />
            </Field>
            <Field label="Password" error={errors.password}>
              <input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'} value={values.password} onChange={set('password')} disabled={submitting} />
            </Field>
            {authError && <small className="access-form__error" role="alert">{authError}</small>}
            <button className="btn btn--primary" type="submit" disabled={submitting || !isSupabaseConfigured}>
              {submitting
                ? <><span className="access-form__spin" aria-hidden="true" /> {isLogin ? 'Signing in…' : 'Creating account…'}</>
                : (isLogin ? 'Sign in' : 'Create account')}
            </button>
            {!isSupabaseConfigured && <p className="access-form__note">Demo · no real account is created</p>}
            <a href={isLogin ? '/signup' : '/login'}>{isLogin ? 'Need access? Create an account' : 'Already have access? Sign in'}</a>
          </form>
        </>}
      <a className="access-card__back" href="/">← Back to overview</a>
    </section>
  </main>;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div className="access-field">
    <label>{label}{children}</label>
    {error && <small className="access-form__error" role="alert">{error}</small>}
  </div>;
}
