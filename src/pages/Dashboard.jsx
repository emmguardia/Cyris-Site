import { useEffect, useState } from 'react';
import Layout, { PageHead } from '../components/Layout';
import ProjectForm from '../components/ProjectForm';
import { authClient } from '../lib/auth-client';
import { api } from '../lib/api';

const STATUS = { en_attente: 'En attente de validation', publie: 'Publié', refuse: 'Refusé', archive: 'Archivé' };

/** Espace membre : proposer un cours ou un projet et suivre ses propositions. */
export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();
  const [mine, setMine] = useState(null);
  const [proposing, setProposing] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!isPending && !session) window.location.href = '/login';
  }, [isPending, session]);

  const load = () => api.projets.mine().then(d => setMine(d.items)).catch(() => setMine([]));
  useEffect(() => { if (session) load(); }, [session]);

  if (isPending || !session) return <div className="min-h-screen bg-surface" />;
  const user = session.user;

  return (
    <Layout>
      <PageHead kicker="Mon espace" title={`Bonjour ${user.name?.split(' ')[0] || ''}`}>
        <p>Propose un cours ou un projet : il apparaîtra sur le site une fois validé par le bureau.</p>
      </PageHead>

      <section className="wrap py-12">
        {message && <p role="status" className="mb-6 border-l-0 bg-surface-alt px-4 py-3 text-ink-2">{message}</p>}

        {proposing ? (
          <div className="border border-line p-6 md:p-8">
            <h2 className="h2 mb-6">Nouvelle proposition</h2>
            <ProjectForm submitLabel="Envoyer au bureau" onCancel={() => setProposing(false)}
              onSubmit={async (payload) => {
                await api.projets.propose(payload);
                setProposing(false);
                setMessage('Merci ! Ta proposition est envoyée, le bureau va la relire.');
                load();
              }} />
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="h2">Mes propositions</h2>
            <div className="flex flex-wrap gap-3">
              {user.role === 'admin' && <a href="/admin" className="btn">Administration</a>}
              <button type="button" className="btn btn-primary" onClick={() => { setProposing(true); setMessage(null); }}>Proposer un cours ou un projet</button>
            </div>
          </div>
        )}

        {!proposing && (
          <ul className="mt-8 border-t border-line">
            {mine === null && <li className="py-6 text-ink-muted">Chargement…</li>}
            {mine?.length === 0 && <li className="py-6 text-ink-muted">Aucune proposition pour l'instant.</li>}
            {mine?.map(p => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line py-4">
                <div>
                  <p className="label text-accent-ink">{p.kind}</p>
                  <p className="h3 mt-1">{p.title}</p>
                  {p.review_note && <p className="mt-1 text-[16px] italic text-ink-2">Retour du bureau : {p.review_note}</p>}
                </div>
                <span className="label text-ink-muted">{STATUS[p.status]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Layout>
  );
}
