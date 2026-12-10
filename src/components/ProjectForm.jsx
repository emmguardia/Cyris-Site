import { useState } from 'react';
import { uploadToR2 } from '../lib/api';
import { btn, input } from '../pages/admin/ui';

const MAX_PEOPLE = 5;

export const EMPTY_PROJECT = {
  kind: 'projet', title: '', summary: '', body: '', image_url: '',
  level: '', duration: '', ram: '', storage: '', cpu: '',
  people: [{ name: '', role: '' }], documents: [],
};

/** Convertit une fiche de l'API en valeurs du formulaire. */
export function toForm(p) {
  return {
    ...EMPTY_PROJECT,
    ...Object.fromEntries(Object.entries(p).filter(([, v]) => v != null)),
    body: Array.isArray(p.body) ? p.body.join('\n\n') : p.body || '',
    people: p.people?.length ? p.people.map(x => ({ name: x.name, role: x.role || '' })) : [{ name: '', role: '' }],
    documents: p.documents || [],
  };
}

/** Prépare l'envoi : champs vides → null, lignes vides retirées. */
function toPayload(f) {
  const opt = (v) => (v?.trim() ? v.trim() : null);
  return {
    kind: f.kind, title: f.title.trim(), summary: f.summary.trim(), body: f.body.trim(),
    image_url: opt(f.image_url), level: f.kind === 'cours' ? opt(f.level) : null,
    duration: opt(f.duration), ram: opt(f.ram), storage: opt(f.storage), cpu: opt(f.cpu),
    people: f.people.filter(p => p.name.trim()).map(p => ({ name: p.name.trim(), role: opt(p.role) })),
    documents: f.documents.map(d => ({ name: d.name, file_url: d.file_url, file_type: d.file_type, size_bytes: d.size_bytes ?? null })),
  };
}

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

/**
 * Formulaire d'un cours ou d'un projet.
 * onSubmit(payload) renvoie une promesse ; submitLabel = texte du bouton.
 */
export default function ProjectForm({ initial = EMPTY_PROJECT, onSubmit, onCancel, submitLabel = 'Envoyer' }) {
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [error, setError] = useState(null);
  const set = (patch) => setF((x) => ({ ...x, ...patch }));

  const setPerson = (i, patch) => set({ people: f.people.map((p, j) => (j === i ? { ...p, ...patch } : p)) });

  const upload = async (file, kind) => {
    setUploading(kind); setError(null);
    try {
      if (kind === 'image') {
        set({ image_url: await uploadToR2(file, 'projets') });
      } else {
        const url = await uploadToR2(file, 'documents');
        const ext = (file.name.split('.').pop() || 'FICHIER').toUpperCase().slice(0, 10);
        setF((x) => ({ ...x, documents: [...x.documents, { name: file.name.replace(/\.[^.]+$/, ''), file_url: url, file_type: ext, size_bytes: file.size }] }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(null);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await onSubmit(toPayload(f));
    } catch (err) {
      setError(err.details?.length ? `${err.message} : ${err.details.map(d => d.champ).join(', ')}` : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <Field label="Type">
          <select className={input} value={f.kind} onChange={(e) => set({ kind: e.target.value })}>
            <option value="projet">Projet</option>
            <option value="cours">Cours</option>
          </select>
        </Field>
        <Field label="Titre *">
          <input className={input} value={f.title} maxLength={160} required onChange={(e) => set({ title: e.target.value })} />
        </Field>
      </div>

      <Field label="Résumé *" hint="Une phrase, affichée sur la carte.">
        <input className={input} value={f.summary} maxLength={300} required onChange={(e) => set({ summary: e.target.value })} />
      </Field>

      <Field label="Texte complet *" hint="Séparez les paragraphes par une ligne vide.">
        <textarea className={`${input} min-h-[200px]`} value={f.body} maxLength={20000} required onChange={(e) => set({ body: e.target.value })} />
      </Field>

      <Field label="Schéma (image)" hint="JPG, PNG, WebP ou GIF, 5 Mo maximum.">
        <div className="flex flex-wrap items-center gap-4">
          {f.image_url && <img src={f.image_url} alt="" className="h-20 w-32 rounded-sm border border-line object-cover" />}
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'image')} className="text-sm" />
          {uploading === 'image' && <span className="text-sm text-ink-muted">Envoi…</span>}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {f.kind === 'cours' && (
          <Field label="Niveau"><input className={input} value={f.level} maxLength={30} placeholder="Débutant" onChange={(e) => set({ level: e.target.value })} /></Field>
        )}
        <Field label={f.kind === 'cours' ? 'Durée' : 'Temps passé'}><input className={input} value={f.duration} maxLength={40} placeholder={f.kind === 'cours' ? '2 h' : '6 semaines'} onChange={(e) => set({ duration: e.target.value })} /></Field>
        <Field label="RAM"><input className={input} value={f.ram} maxLength={20} placeholder="8 Go" onChange={(e) => set({ ram: e.target.value })} /></Field>
        <Field label="Stockage"><input className={input} value={f.storage} maxLength={20} placeholder="100 Go" onChange={(e) => set({ storage: e.target.value })} /></Field>
        <Field label="Processeur"><input className={input} value={f.cpu} maxLength={20} placeholder="4 vCPU" onChange={(e) => set({ cpu: e.target.value })} /></Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink-2">{f.kind === 'cours' ? 'Intervenants' : 'Équipe'} ({MAX_PEOPLE} au plus)</legend>
        <div className="space-y-2">
          {f.people.map((p, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input className={input} aria-label={`Nom ${i + 1}`} placeholder="Prénom Nom" maxLength={80} value={p.name} onChange={(e) => setPerson(i, { name: e.target.value })} />
              <input className={input} aria-label={`Rôle ${i + 1}`} placeholder="Rôle" maxLength={60} value={p.role} onChange={(e) => setPerson(i, { role: e.target.value })} />
              <button type="button" className={btn.danger} disabled={f.people.length === 1}
                onClick={() => set({ people: f.people.filter((_, j) => j !== i) })}>Retirer</button>
            </div>
          ))}
        </div>
        {f.people.length < MAX_PEOPLE && (
          <button type="button" className={`${btn.small} mt-3`} onClick={() => set({ people: [...f.people, { name: '', role: '' }] })}>Ajouter une personne</button>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink-2">Documents</legend>
        {f.documents.length > 0 && (
          <ul className="mb-3 divide-y divide-line rounded-md border border-line">
            {f.documents.map((d, i) => (
              <li key={d.file_url} className="flex items-center gap-3 px-3 py-2">
                <input className={`${input} flex-1`} aria-label="Nom du document" value={d.name} maxLength={120}
                  onChange={(e) => set({ documents: f.documents.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                <span className="font-mono text-xs text-ink-muted">{d.file_type}</span>
                <button type="button" className={btn.danger} onClick={() => set({ documents: f.documents.filter((_, j) => j !== i) })}>Retirer</button>
              </li>
            ))}
          </ul>
        )}
        <input type="file" accept=".pdf,.md,.txt,.zip,.png,.jpg,.jpeg" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'document')} className="text-sm" />
        {uploading === 'document' && <span className="ml-3 text-sm text-ink-muted">Envoi…</span>}
        <p className="mt-1 text-xs text-ink-muted">PDF, Markdown, texte, ZIP ou image, 20 Mo maximum.</p>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className={btn.primary} disabled={busy || !!uploading}>{busy ? 'Envoi…' : submitLabel}</button>
        {onCancel && <button type="button" className={btn.secondary} onClick={onCancel}>Annuler</button>}
      </div>
    </form>
  );
}
