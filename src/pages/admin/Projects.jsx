import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import ProjectForm, { toForm } from '../../components/ProjectForm';
import { btn, Empty, Notice, TableSkeleton, formatDateTime } from './ui';

const STATUS = {
  en_attente: { label: 'À valider', cls: 'bg-amber-100 text-amber-900' },
  publie:     { label: 'Publié',    cls: 'bg-green-100 text-green-900' },
  refuse:     { label: 'Refusé',    cls: 'bg-red-100 text-red-900' },
  archive:    { label: 'Archivé',   cls: 'bg-surface-alt text-ink-2' },
};

const FILTERS = [['tous', 'Tous'], ['en_attente', 'À valider'], ['publie', 'Publiés'], ['refuse', 'Refusés'], ['archive', 'Archivés']];

/** Onglet admin : valider, modifier, archiver ou supprimer les cours et projets. */
export default function AdminProjects() {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState('en_attente');
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const load = () => api.admin.projets().then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  useEffect(() => { load(); }, []);

  const shown = (items || []).filter(p => filter === 'tous' || p.status === filter);

  const setStatus = async (p, status) => {
    let note = null;
    if (status === 'refuse') {
      note = prompt('Raison du refus (visible par l\'auteur) :') ?? null;
      if (note === null) return;
    }
    try {
      await api.admin.setProjetStatus(p.id, status, note);
      setMessage(`« ${p.title} » : ${STATUS[status].label.toLowerCase()}.`);
      load();
    } catch (e) { setError(e.message); }
  };

  const remove = async (p) => {
    if (!confirm(`Supprimer définitivement « ${p.title} » et ses fichiers ?`)) return;
    try { await api.admin.deleteProjet(p.id); setMessage('Fiche supprimée.'); load(); } catch (e) { setError(e.message); }
  };

  if (editing) {
    return (
      <div className="rounded-md border border-line bg-surface p-6">
        <h2 className="mb-6 font-serif text-2xl font-medium">Modifier « {editing.title} »</h2>
        <ProjectForm initial={toForm(editing)} submitLabel="Enregistrer"
          onCancel={() => setEditing(null)}
          onSubmit={async (payload) => { await api.admin.updateProjet(editing.id, payload); setEditing(null); setMessage('Fiche mise à jour.'); load(); }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {message && <Notice tone="success" onClose={() => setMessage(null)}>{message}</Notice>}
      {error && <Notice tone="error" onClose={() => setError(null)}>{error}</Notice>}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer par statut">
        {FILTERS.map(([k, label]) => {
          const n = k === 'tous' ? items?.length : items?.filter(p => p.status === k).length;
          return (
            <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`rounded-sm border px-3 py-1.5 font-mono text-xs uppercase tracking-wider ${filter === k ? 'border-accent bg-accent text-on-accent' : 'border-line text-ink-2 hover:border-ink'}`}>
              {label}{items ? ` · ${n}` : ''}
            </button>
          );
        })}
      </div>

      {!items ? <TableSkeleton cols={4} /> : shown.length === 0 ? (
        <Empty message="Rien dans cette catégorie." />
      ) : (
        <ul className="space-y-3">
          {shown.map(p => (
            <li key={p.id} className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:flex-row sm:items-center">
              <div className="h-20 w-full shrink-0 overflow-hidden rounded-sm border border-line bg-surface-alt sm:w-32">
                {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-accent-ink">{p.kind}</span>
                  <span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${STATUS[p.status].cls}`}>{STATUS[p.status].label}</span>
                </p>
                <p className="mt-1 truncate font-serif text-lg font-semibold">{p.title}</p>
                <p className="text-sm text-ink-muted">Par {p.author_name} · {formatDateTime(p.created_at)} · {p.people.length} personne{p.people.length > 1 ? 's' : ''} · {p.documents.length} document{p.documents.length > 1 ? 's' : ''}</p>
                {p.review_note && <p className="mt-1 text-sm italic text-ink-2">Note : {p.review_note}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status !== 'publie' && <button className={btn.small} onClick={() => setStatus(p, 'publie')}>Publier</button>}
                {p.status === 'en_attente' && <button className={btn.danger} onClick={() => setStatus(p, 'refuse')}>Refuser</button>}
                {p.status === 'publie' && <button className={btn.small} onClick={() => setStatus(p, 'archive')}>Archiver</button>}
                <button className={btn.small} onClick={() => setEditing(p)}>Modifier</button>
                <button className={btn.danger} onClick={() => remove(p)}>Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
