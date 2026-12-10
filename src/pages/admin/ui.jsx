import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/* ─── Composants communs de l'espace admin ───────────────────────────── */

export const btn = {
  primary:   'whitespace-nowrap px-5 py-2.5 bg-accent text-on-accent font-mono text-xs font-medium uppercase tracking-wider rounded-sm hover:bg-ink hover:text-surface transition-colors disabled:opacity-60',
  secondary: 'whitespace-nowrap px-5 py-2.5 border border-line-strong text-ink font-mono text-xs font-medium uppercase tracking-wider rounded-sm hover:border-ink transition-colors disabled:opacity-60',
  small:     'px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-ink border border-line-strong rounded-sm hover:border-ink transition-colors disabled:opacity-60',
  danger:    'px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-red-500 border border-red-400/60 rounded-sm hover:border-red-500 transition-colors disabled:opacity-60',
};

export const input =
  'w-full px-4 py-2.5 border border-line-strong rounded-sm bg-surface focus:outline-none focus:border-accent text-[16px] text-ink';

export const ROLE_LABELS = { admin: 'Administrateur', membre: 'Membre' };

export function RoleBadge({ role }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
      role === 'admin' ? 'bg-surface-alt text-accent-ink' : 'bg-surface-alt text-ink-2'
    }`}>{ROLE_LABELS[role] ?? role}</span>
  );
}

export function TableSkeleton({ cols }) {
  return (
    <div className="bg-surface rounded-md border border-line p-6 animate-pulse space-y-4" aria-hidden="true">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex gap-4">
          {[...Array(cols)].map((_, j) => (
            <div key={j} className="h-4 bg-surface-alt rounded-full flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function Empty({ message }) {
  return (
    <div className="text-center py-14 bg-surface rounded-md border border-dashed border-line">
      <p className="text-sm text-ink-muted">{message}</p>
    </div>
  );
}

/** Bandeau d'information ou d'erreur. */
export function Notice({ tone = 'info', children, onClose }) {
  const tones = {
    info:    'bg-surface-alt border-line text-ink',
    success: 'bg-green-50 border-green-200 text-green-800',
    error:   'bg-red-50 border-red-200 text-red-700',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 px-4 py-3 border rounded-md text-sm ${tones[tone]}`}>
      <div className="flex-1">{children}</div>
      {onClose && (
        <button onClick={onClose} className="text-xs font-semibold opacity-70 hover:opacity-100" aria-label="Fermer">
          Fermer
        </button>
      )}
    </div>
  );
}

export function PageTitle({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
      <div>
        <h1 className="font-serif text-2xl md:text-3xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-ink-muted mt-1">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

/* ─── Fenêtre modale accessible ──────────────────────────────────────── */
/**
 * Fenêtre modale. Rendue dans <body> (portail) : une fenêtre ouverte depuis un
 * formulaire ne doit jamais se retrouver imbriquée dedans, sinon son bouton
 * d'envoi soumettrait le formulaire de la page.
 */
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeRef.current(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Focus sur le premier champ à l'ouverture seulement (pas à chaque frappe).
  useEffect(() => {
    ref.current?.querySelector('textarea, input, select, button')?.focus();
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-encre/40"
      onMouseDown={(e) => { if (e.target === e.currentTarget) closeRef.current(); }}
      // Les événements React remontent l'arbre des composants, portail compris :
      // l'envoi d'un formulaire de la fenêtre ne doit pas atteindre celui de la page.
      onSubmit={(e) => e.stopPropagation()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="modal-title"
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-surface rounded-md  p-6">
        <h2 id="modal-title" className="font-serif text-xl font-semibold text-ink mb-4">{title}</h2>
        {children}
      </div>
    </div>,
    document.body
  );
}

/**
 * Demande à double validation : récapitule le changement, exige un motif,
 * puis appelle onSubmit(reason). Rien n'est appliqué tant qu'un autre membre
 * du bureau n'a pas validé.
 */
export function RequestDialog({ title, summary, onSubmit, onClose }) {
  const [reason, setReason] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (reason.trim().length < 5) { setError('Indiquez un motif (5 caractères minimum).'); return; }
    setSending(true); setError(null);
    try {
      await onSubmit(reason.trim());
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="px-4 py-3 bg-surface-alt rounded-md text-sm text-ink">{summary}</div>
        <p className="text-sm text-ink-2">
          Cette action sera appliquée après validation par un autre membre du bureau.
        </p>
        <div>
          <label htmlFor="request-reason" className="block text-sm font-semibold text-ink-2 mb-1.5">Motif</label>
          <textarea id="request-reason" value={reason} onChange={e => setReason(e.target.value)}
            rows={3} maxLength={1000} className={input} />
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btn.secondary}>Annuler</button>
          <button type="submit" disabled={sending} className={btn.primary}>
            {sending ? 'Envoi…' : 'Envoyer la demande'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
