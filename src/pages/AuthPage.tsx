import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { EASE_EDITORIAL, SPRING_SILK, SpotlightCard } from '../components/Motion';

type Mode = 'signin' | 'signup' | 'reset' | 'recovery';

export function AuthPage() {
  const {
    configured,
    user,
    recoveryMode,
    signIn,
    signInWithGoogle,
    signUp,
    resetPassword,
    updatePassword,
    clearRecoveryMode,
  } = useAuth();
  const [mode, setMode] = useState<Mode>(recoveryMode ? 'recovery' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (recoveryMode) {
      setMode('recovery');
      setFeedback(null);
    }
  }, [recoveryMode]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (mode === 'recovery' && password !== confirmPassword) {
      setFeedback({ kind: 'error', text: 'Les deux mots de passe ne correspondent pas.' });
      return;
    }

    setBusy(true);
    try {
      let result: { error: string | null };
      if (mode === 'signup') result = await signUp(email.trim(), password, displayName.trim());
      else if (mode === 'reset') result = await resetPassword(email.trim());
      else if (mode === 'recovery') result = await updatePassword(password);
      else result = await signIn(email.trim(), password);

      if (result.error) {
        setFeedback({ kind: 'error', text: result.error });
        return;
      }

      if (mode === 'recovery') {
        clearRecoveryMode();
        setMode('signin');
        setPassword('');
        setConfirmPassword('');
        setFeedback({
          kind: 'success',
          text: 'Votre mot de passe a été modifié. Vous pouvez maintenant utiliser votre nouveau mot de passe.',
        });
      } else {
        setFeedback({
          kind: 'success',
          text:
            mode === 'signup'
              ? 'Inscription envoyée. Si la confirmation par e-mail est activée, consultez votre boîte de réception.'
              : mode === 'reset'
                ? 'Si cette adresse correspond à un compte, un lien de récupération va être envoyé.'
                : 'Connexion réussie.',
        });
      }
    } catch (error) {
      setFeedback({
        kind: 'error',
        text: error instanceof Error ? error.message : 'Une erreur inattendue est survenue. Réessayez.',
      });
    } finally {
      setBusy(false);
    }
  }

  async function continueWithGoogle() {
    setFeedback(null);
    setGoogleBusy(true);
    try {
      const result = await signInWithGoogle();
      if (result.error) setFeedback({ kind: 'error', text: result.error });
    } catch (error) {
      setFeedback({
        kind: 'error',
        text: error instanceof Error ? error.message : 'La connexion Google a échoué. Réessayez.',
      });
    } finally {
      setGoogleBusy(false);
    }
  }

  if (user && mode !== 'recovery') {
    return (
      <div className="page-content auth-page">
        <SpotlightCard className="auth-card" intensity={0.12}>
          <div className="auth-icon">
            <CheckCircle2 size={23} />
          </div>
          <div className="eyebrow">SESSION ACTIVE</div>
          <h1>Vous êtes connecté.</h1>
          <p>Votre compte Supabase est actif pour cette session.</p>
          <p className="auth-user-email">{user.email}</p>
          <Link to="/profile" className="button button-primary">
            Mon profil <ArrowRight size={16} />
          </Link>
        </SpotlightCard>
      </div>
    );
  }

  const title =
    mode === 'signup'
      ? 'Créer un compte'
      : mode === 'reset'
        ? 'Réinitialiser le mot de passe'
        : mode === 'recovery'
          ? 'Nouveau mot de passe'
          : 'Ravi de vous revoir';
  const subtitle =
    mode === 'signup'
      ? 'Votre compte vous permettra de synchroniser vos préférences.'
      : mode === 'reset'
        ? 'Entrez l’adresse associée à votre compte.'
        : mode === 'recovery'
          ? 'Choisissez un nouveau mot de passe pour votre compte.'
          : 'Connectez-vous pour retrouver vos préférences et favoris.';

  return (
    <div className="page-content auth-page">
      <SpotlightCard className="auth-card" intensity={0.12}>
        <Link to="/" className="auth-back">
          <ArrowLeft size={14} /> Retour à l’accueil
        </Link>
        <div className="auth-icon">
          <LockKeyhole size={22} />
        </div>
        <div className="eyebrow">VOTRE COMPTE CLOVER</div>
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
          >
            <h1>{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </motion.div>
        </AnimatePresence>

        {!configured && (
          <div className="config-notice" role="status">
            <ShieldCheck size={17} />
            <div>
              <strong>Authentification non configurée</strong>
              <span>
                Les actions de compte s’activeront après l’ajout de{' '}
                <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> dans{' '}
                <code>.env.local</code>, puis l’application de la migration SQL.
              </span>
            </div>
          </div>
        )}

        {configured && mode !== 'reset' && mode !== 'recovery' && (
          <div className="auth-tabs" role="tablist" aria-label="Type d’accès">
            {[
              { id: 'signin' as const, label: 'Connexion' },
              { id: 'signup' as const, label: 'Inscription' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                className={mode === tab.id ? 'selected' : ''}
                onClick={() => {
                  setMode(tab.id);
                  setFeedback(null);
                }}
              >
                {mode === tab.id && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    className="auth-tab-pill"
                    transition={SPRING_SILK}
                  />
                )}
                <span className="auth-tab-label">{tab.label}</span>
              </button>
            ))}
          </div>
        )}

        {configured && (mode === 'signin' || mode === 'signup') && (
          <button
            className="button button-google"
            type="button"
            onClick={() => void continueWithGoogle()}
            disabled={googleBusy || busy}
          >
            {googleBusy ? (
              'Redirection vers Google…'
            ) : (
              <>
                <GoogleMark /> Continuer avec Google
              </>
            )}
          </button>
        )}
        {configured && (mode === 'signin' || mode === 'signup') && (
          <div className="auth-divider">
            <span>ou avec votre e-mail</span>
          </div>
        )}

        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          {mode === 'signup' && (
            <label className="form-field">
              <span>Nom affiché</span>
              <span className="input-wrap">
                <UserRound size={17} />
                <input
                  autoComplete="name"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  required
                  minLength={2}
                  maxLength={60}
                  placeholder="Votre nom"
                  disabled={!configured}
                />
              </span>
            </label>
          )}
          {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
            <label className="form-field">
              <span>Adresse e-mail</span>
              <span className="input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="vous@exemple.fr"
                  disabled={!configured}
                />
              </span>
            </label>
          )}
          {mode !== 'reset' && (
            <label className="form-field">
              <span>{mode === 'recovery' ? 'Nouveau mot de passe' : 'Mot de passe'}</span>
              <span className="input-wrap">
                <LockKeyhole size={17} />
                <input
                  type="password"
                  autoComplete={
                    mode === 'signup' || mode === 'recovery' ? 'new-password' : 'current-password'
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={mode === 'signin' ? 1 : 8}
                  placeholder={
                    mode === 'signup' || mode === 'recovery'
                      ? '8 caractères minimum'
                      : 'Votre mot de passe'
                  }
                  disabled={!configured}
                />
              </span>
            </label>
          )}
          {mode === 'recovery' && (
            <label className="form-field">
              <span>Confirmer le nouveau mot de passe</span>
              <span className="input-wrap">
                <LockKeyhole size={17} />
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={8}
                  placeholder="Répétez le mot de passe"
                  disabled={!configured}
                />
              </span>
            </label>
          )}
          {feedback && (
            <p className={`auth-feedback ${feedback.kind}`} role="status">
              {feedback.text}
            </p>
          )}
          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={!configured || busy}
          >
            {busy
              ? 'Veuillez patienter…'
              : mode === 'signup'
                ? 'Créer mon compte'
                : mode === 'reset'
                  ? 'Envoyer le lien'
                  : mode === 'recovery'
                    ? 'Enregistrer le nouveau mot de passe'
                    : 'Se connecter'}{' '}
            <ArrowRight size={16} />
          </button>
        </form>

        {configured && mode === 'signin' && (
          <button
            className="auth-text-button"
            type="button"
            onClick={() => {
              setMode('reset');
              setFeedback(null);
            }}
          >
            Mot de passe oublié ?
          </button>
        )}
        {configured && (mode === 'reset' || mode === 'recovery') && (
          <button
            className="auth-text-button"
            type="button"
            onClick={() => {
              clearRecoveryMode();
              setMode('signin');
              setFeedback(null);
            }}
          >
            Retour à la connexion
          </button>
        )}
        <div className="auth-divider">
          <span>ou</span>
        </div>
        <Link to="/" className="button button-secondary auth-guest">
          Continuer en mode invité <ArrowRight size={15} />
        </Link>
        <p className="auth-privacy">
          Aucun compte n’est créé tant que vous n’avez pas soumis le formulaire.
        </p>
      </SpotlightCard>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="17" height="17">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.94 46.98 31.75 46.98 24.55Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
