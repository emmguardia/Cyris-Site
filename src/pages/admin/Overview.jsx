import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { onLinkClick } from '../../lib/router';
import { PageTitle, Notice, formatDateTime } from './ui';
import { ACTION_LABELS, describeEntry } from './Audit';
import { ComptaSummary } from './compta/Operations';
import { SummaryCard } from './compta/shared';
import { frDate } from './compta/money';

function Stat({ label, value, href, hint }) {
  return (
    <a href={href} onClick={(e) => onLinkClick(e, href)}
      className="block bg-surface rounded-md border border-line p-5 hover:border-line-strong transition-colors">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="font-serif text-3xl font-semibold text-ink mt-1">{value ?? '—'}</p>
      {hint && <p className="text-xs text-ink-muted mt-2">{hint}</p>}
    </a>
  );
}

export default function Overview({ summary }) {
  const [activity, setActivity] = useState(null);
  const [compta, setCompta] = useState(null);
  const [materiel, setMateriel] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.compta.summary().then(setCompta).catch(err => setError(err.message));
    api.materiel.list({ status: 'actif' }).then(d => setMateriel(d.summary)).catch(() => {});
    api.audit.list({ limit: 8 })
      .then(d => setActivity(d.entries || []))
      .catch(err => setError(err.message));
  }, []);

  return (
    <div>
      <PageTitle title="Tableau de bord" />

      {compta && (
        <section className="mb-8">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-semibold text-ink">Trésorerie</h2>
            <a href="/admin/compta" onClick={(e) => onLinkClick(e, '/admin/compta')}
              className="text-sm font-semibold text-accent-ink hover:underline">Comptabilité</a>
          </div>
          <ComptaSummary summary={compta} />
        </section>
      )}

      {materiel && (
        <section className="mb-8">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-semibold text-ink">Matériel</h2>
            <a href="/admin/materiel" onClick={(e) => onLinkClick(e, '/admin/materiel')}
              className="text-sm font-semibold text-accent-ink hover:underline">Matériel</a>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <SummaryCard label="Objets" value={materiel.objets} hint={`${materiel.fiches} fiche${materiel.fiches > 1 ? 's' : ''}`} />
            <SummaryCard label="Hors service" value={materiel.hors_service} tone={materiel.hors_service ? 'negative' : 'default'} />
            <SummaryCard label="Dernier contrôle" value={materiel.dernier_controle ? frDate(materiel.dernier_controle) : 'Jamais'}
              hint={materiel.controle_en_cours ? 'Un contrôle est en cours' : null} />
            <SummaryCard label="Manquants au dernier contrôle" value={materiel.manquants_dernier_controle}
              tone={materiel.manquants_dernier_controle ? 'negative' : 'default'} />
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        <Stat label="Demandes à valider" value={summary?.to_review} href="/admin/demandes"
          hint={summary?.to_review ? 'Des actions attendent votre accord' : 'Rien en attente'} />
        <Stat label="Mes demandes en attente" value={summary?.mine} href="/admin/demandes" />
      </div>

      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-semibold text-ink">Activité récente</h2>
          <a href="/admin/historique" onClick={(e) => onLinkClick(e, '/admin/historique')}
            className="text-sm font-semibold text-accent-ink hover:underline">
            Tout l'historique
          </a>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        {activity && (
          activity.length === 0 ? (
            <p className="text-sm text-ink-muted">Aucune action enregistrée pour l'instant.</p>
          ) : (
            <ul className="bg-surface rounded-md border border-line divide-y divide-line">
              {activity.map(e => (
                <li key={e.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm">
                  <span className="text-ink-muted whitespace-nowrap sm:w-36">{formatDateTime(e.created_at)}</span>
                  <span className="text-ink font-semibold sm:w-40">{e.actor_name ?? e.actor_email ?? 'Système'}</span>
                  <span className="text-ink-2 flex-1">
                    {ACTION_LABELS[e.action] ?? e.action}
                    {describeEntry(e) && <span className="text-ink-muted"> — {describeEntry(e)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )
        )}
      </section>
    </div>
  );
}
