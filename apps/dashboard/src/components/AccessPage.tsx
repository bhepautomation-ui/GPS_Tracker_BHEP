import { IconSatellite } from './icons';

type Mode = 'login' | 'signup';

export function AccessPage({ mode }: { mode: Mode }) {
  const isLogin = mode === 'login';
  return <main className="access-page">
    <a className="access-page__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
    <section className="access-card" aria-labelledby="access-title">
      <p className="landing__eyebrow">EVENT OPERATIONS PLATFORM</p>
      <h1 id="access-title">{isLogin ? 'Welcome back' : 'Get started with GPS Tracker'}</h1>
      <p>{isLogin ? 'Sign in to open your authorised operational workspace.' : 'Choose the access path that matches your role in the event.'}</p>
      {isLogin ? <form className="access-form" onSubmit={(event) => event.preventDefault()}>
        <label>Email<input type="email" autoComplete="email" placeholder="name@organisation.com" required /></label>
        <label>Password<input type="password" autoComplete="current-password" placeholder="Enter your password" required /></label>
        <button className="btn btn--primary" type="submit">Sign in</button>
        <a href="/signup">Need access? Sign up</a>
      </form> : <div className="access-options">
        <article><h2>Event participant</h2><p>Activate your event access with the QR code supplied by the organiser.</p><a className="btn btn--primary" href="/dashboard">Activate with QR</a></article>
        <article><h2>Event staff</h2><p>Request an invitation from your event administrator. Role access is assigned by the organiser.</p><a className="btn" href="mailto:operations@example.com?subject=GPS%20Tracker%20access%20request">Request staff access</a></article>
      </div>}
      <a className="access-card__back" href="/">← Back to overview</a>
    </section>
  </main>;
}
