import { useEffect, useState } from 'react';
import { authClient } from '../lib/auth-client';
import Layout from '../components/Layout';
import { GoogleIcon } from '../components/Icons';

export default function Login() {
  const { data: session, isPending } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isPending && session) window.location.href = '/mon-espace';
  }, [session, isPending]);

  // Refus renvoyé par Better Auth (adresse non autorisée, etc.)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('error')) {
      setError("Connexion refusée : utilise l'adresse e-mail de ton école.");
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setBusy(true); setError(null);
    try {
      await authClient.signIn.social({ provider: 'google', callbackURL: '/mon-espace' });
    } catch {
      setError('La connexion a échoué. Réessaie dans un instant.');
      setBusy(false);
    }
  };

  return (
    <Layout>
      <section>
        <div className="wrap flex justify-center py-16 md:py-24">
          <div className="w-full max-w-md border border-line bg-surface-alt p-8 md:p-10">
            <img src="/logos/cyris-marque-sombre.svg" alt="" width="70" height="56" className="logo-sombre" />
            <img src="/logos/cyris-marque-clair.svg" alt="" width="70" height="56" className="logo-clair" />
            <p className="kicker mt-6">Espace membres</p>
            <h1 className="h2 mt-2">Connexion</h1>
            <p className="mt-4 text-[17px] leading-[26px] text-ink-2">
              Connecte-toi avec le compte Google de ton école pour proposer un cours ou un projet.
            </p>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="mt-8 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-sm border border-line-strong bg-surface px-6 font-mono text-[14px] font-medium text-ink transition-colors hover:border-ink"
            >
              <GoogleIcon />
              {busy ? 'Redirection…' : 'Continuer avec Google'}
            </button>

            {error && (
              <p role="alert" className="mt-4 text-[16px] text-red-500">{error}</p>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
