import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

type Mode = 'signin' | 'signup' | 'reset';

export function AuthPage() {
  const { configured, user, signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setBusy(true);
    let result: { error: string | null };
    if (mode === 'signup') result = await signUp(email.trim(), password, displayName.trim());
    else if (mode === 'reset') result = await resetPassword(email.trim());
    else result = await signIn(email.trim(), password);
    setBusy(false);
    if (result.error) {
      setFeedback({ kind: 'error', text: result.error });
      return;
    }
    setFeedback({ kind: 'success', text: mode === 'signup' ? 'Inscription envoyée. Si la confirmation par e-mail est activée dans Supabase, consultez votre boîte de réception.' : mode === 'reset' ? 'Si cette adresse correspond à un compte, un lien de récupération va être envoyé.' : 'Connexion réussie.' });
  }

  if (user) return <div className="page-content auth-page"><div className="auth-card"><div className="auth-icon"><CheckCircle2 size={23} /></div><div className="eyebrow">SESSION ACTIVE</div><h1>Vous êtes connecté.</h1><p>Votre compte Supabase est actif pour cette session.</p><p className="auth-user-email">{user.email}</p><Link to="/profile" className="button button-primary">Mon profil <ArrowRight size={16} /></Link></div></div>;

  const title = mode === 'signup' ? 'Créer un compte' : mode === 'reset' ? 'Réinitialiser le mot de passe' : 'Ravi de vous revoir';
  const subtitle = mode === 'signup' ? 'Votre compte vous permettra de retrouver vos préférences.' : mode === 'reset' ? 'Entrez l’adresse associée à votre compte.' : 'Connectez-vous pour retrouver vos préférences.';

  return <div className="page-content auth-page">
    <div className="auth-card">
      <Link to="/" className="auth-back"><ArrowLeft size={15} /> Retour à l’accueil</Link>
      <div className="auth-icon"><LockKeyhole size={22} /></div>
      <div className="eyebrow">VOTRE COMPTE CLOVER</div>
      <h1>{title}</h1><p>{subtitle}</p>
      {!configured && <div className="config-notice" role="status"><ShieldCheck size={17} /><div><strong>Authentification non configurée</strong><span>Les actions de compte s’activeront après l’ajout de <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> dans <code>.env.local</code>, puis l’application de la migration SQL.</span></div></div>}
      {configured && <div className="auth-tabs" role="tablist" aria-label="Type d’accès">
        <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'selected' : ''} onClick={() => { setMode('signin'); setFeedback(null); }}>Connexion</button>
        <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'selected' : ''} onClick={() => { setMode('signup'); setFeedback(null); }}>Inscription</button>
      </div>}
      <form className="auth-form" onSubmit={(event) => void submit(event)}>
        {mode === 'signup' && <label className="form-field"><span>Nom affiché</span><span className="input-wrap"><UserRound size={17} /><input autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required minLength={2} maxLength={60} placeholder="Votre nom" disabled={!configured} /></span></label>}
        <label className="form-field"><span>Adresse e-mail</span><span className="input-wrap"><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="vous@exemple.fr" disabled={!configured} /></span></label>
        {mode !== 'reset' && <label className="form-field"><span>Mot de passe</span><span className="input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} placeholder={mode === 'signup' ? '6 caractères minimum' : 'Votre mot de passe'} disabled={!configured} /></span></label>}
        {feedback && <p className={`auth-feedback ${feedback.kind}`} role="status">{feedback.text}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={!configured || busy}>{busy ? 'Veuillez patienter…' : mode === 'signup' ? 'Créer mon compte' : mode === 'reset' ? 'Envoyer le lien' : 'Se connecter'} <ArrowRight size={16} /></button>
      </form>
      {configured && mode === 'signin' && <button className="auth-text-button" type="button" onClick={() => { setMode('reset'); setFeedback(null); }}>Mot de passe oublié ?</button>}
      {configured && mode === 'reset' && <button className="auth-text-button" type="button" onClick={() => { setMode('signin'); setFeedback(null); }}>Retour à la connexion</button>}
      <div className="auth-divider"><span>ou</span></div>
      <Link to="/" className="button button-secondary auth-guest">Continuer en mode invité <ArrowRight size={15} /></Link>
      <p className="auth-privacy">Aucun compte n’est créé tant que vous n’avez pas soumis le formulaire.</p>
    </div>
  </div>;
}
