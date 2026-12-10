import { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { authClient } from '../lib/auth-client';
import { api, uploadToR2 } from '../lib/api';
import { usePathname, onLinkClick } from '../lib/router';
import { RoleBadge, TableSkeleton, Empty, Notice, PageTitle, RequestDialog, btn, input } from './admin/ui';
import Overview from './admin/Overview';
import Requests from './admin/Requests';
import Audit from './admin/Audit';
import Operations from './admin/compta/Operations';
import OperationForm from './admin/compta/OperationForm';
import OperationDetail from './admin/compta/OperationDetail';
import Caisse from './admin/compta/Caisse';
import Import from './admin/compta/Import';
import { Remboursements, NoteDeFrais } from './admin/compta/Remboursements';
import { todayIso } from './admin/compta/money';
import Members from './admin/Members';
import AdminProjects from './admin/Projects';
import { EquipmentList, EquipmentDetail, InventoryCheck } from './admin/Equipment';
import { EventsList, EventDetail } from './admin/Events';
import { navigate } from '../lib/router';

const REQUEST_SENT = 'Demande envoyée. Elle sera appliquée après validation par un autre membre du bureau.';

/* ─── Onglet Équipe (membres affichés sur /equipe) ──────────────────── */
function AdminTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ name: '', role: '', bio: '', photo_url: '' });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState(null);

  const load = () => {
    setLoading(true);
    api.team.list()
      .then(d => setMembers(d.members || []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const [adherents, setAdherents] = useState([]);
  useEffect(() => {
    api.membres.list().then(d => setAdherents(d.members)).catch(() => setAdherents([]));
  }, [members]);
  const available = adherents
    .filter(a => !a.team_id)
    .sort((a, b) => `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`, 'fr'));

  const resetForm = () => { setForm({ name: '', role: '', bio: '', photo_url: '' }); setEditing(null); setError(null); };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setError(null);
    try {
      const url = await uploadToR2(file, 'membres');
      setForm(f => ({ ...f, photo_url: url }));
    } catch (err) {
      setError('Upload impossible : ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Le nom est requis'); return; }
    setSaving(true); setError(null);
    try {
      if (editing) await api.team.update(editing, form);
      else         await api.team.create(form);
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (m) => {
    setEditing(m.id);
    setForm({ name: m.name, role: m.role || '', bio: m.bio || '', photo_url: m.photo_url || '' });
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (m) => {
    if (!confirm(`Supprimer ${m.name} ? La photo sera aussi retirée du bucket.`)) return;
    await api.team.delete(m.id);
    setMembers(ms => ms.filter(x => x.id !== m.id));
    if (editing === m.id) resetForm();
  };

  return (
    <div className="space-y-8">
      {/* Formulaire ajout / édition */}
      <div className="bg-surface rounded-md border border-line p-6">
        <h3 className="font-serif text-lg font-semibold text-ink mb-4">
          {editing ? 'Modifier le membre' : 'Ajouter un membre'}
        </h3>
        {error && (
          <div className="mb-4 px-4 py-2.5 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4 items-start">
            <div className="flex-shrink-0">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-surface-alt flex items-center justify-center ring-2 ring-line">
                {form.photo_url
                  ? <img src={form.photo_url} alt="" className="w-full h-full object-cover" />
                  : <svg className="w-8 h-8 text-accent-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM5 20a7 7 0 0114 0H5z" />
                    </svg>}
              </div>
              <label className="mt-2 block">
                <span className="sr-only">Photo</span>
                <input type="file" accept="image/*" onChange={handleImage}
                  className="block w-full text-xs text-ink-muted file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-surface-alt file:text-accent-ink hover:file:bg-surface-alt cursor-pointer" />
              </label>
              {uploading && <p className="text-xs text-accent-ink mt-1">Upload…</p>}
            </div>

            <div className="flex-1 space-y-3">
              {!editing && available.length > 0 && (
                <div>
                  <label htmlFor="team-adherent" className="block text-sm font-semibold text-ink-2 mb-1.5">Adhérent</label>
                  <select id="team-adherent" value={form.member_id ?? ''} className={input}
                    onChange={e => {
                      const a = available.find(x => x.id === e.target.value);
                      setForm(f => a ? { ...f, member_id: a.id, name: `${a.first_name} ${a.last_name}` } : { ...f, member_id: undefined });
                    }}>
                    <option value="">Personne hors adhérents…</option>
                    {available.map(a => <option key={a.id} value={a.id}>{a.first_name} {a.last_name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-ink-2 mb-1.5">Nom *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                  placeholder="Prénom Nom"
                  className="w-full px-4 py-2.5 border-2 border-line rounded-md focus:outline-none focus:border-line-strong text-ink" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-2 mb-1.5">Rôle (optionnel)</label>
                <input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  placeholder="Président, Trésorier, Membre…"
                  className="w-full px-4 py-2.5 border-2 border-line rounded-md focus:outline-none focus:border-line-strong text-ink" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-2 mb-1.5">Présentation (page « Notre équipe »)</label>
                <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={3} maxLength={1500}
                  placeholder="Ce que fait cette personne dans l'asso…"
                  className="w-full px-4 py-2.5 border-2 border-line rounded-md focus:outline-none focus:border-line-strong text-ink" />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving || uploading}
              className="px-6 py-2.5 bg-accent text-on-accent font-semibold rounded-md hover:bg-ink hover:text-surface transition-all disabled:opacity-60 whitespace-nowrap">
              {saving ? 'Enregistrement…' : editing ? 'Mettre à jour' : 'Ajouter'}
            </button>
            {editing && (
              <button type="button" onClick={resetForm}
                className="px-6 py-2.5 border-2 border-line text-ink-2 font-semibold rounded-md hover:bg-surface-alt transition-colors">
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Liste */}
      {loading ? <TableSkeleton cols={3} /> : members.length === 0 ? (
        <Empty message="Aucun membre pour l'instant. Ajoutez-en un ci-dessus." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {members.map(m => (
            <div key={m.id} className="bg-surface rounded-md border border-line p-5 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-surface-alt flex items-center justify-center ring-2 ring-line mb-3">
                {m.photo_url
                  ? <img src={m.photo_url} alt={m.name} className="w-full h-full object-cover" />
                  : <span className="font-serif text-lg font-semibold text-accent-ink">
                      {(m.name || '?').trim().split(/\s+/).map(w => w[0]).slice(0,2).join('').toUpperCase()}
                    </span>}
              </div>
              <p className="font-semibold text-ink text-sm leading-tight">{m.name}</p>
              <p className="text-xs text-accent-ink font-bold uppercase tracking-wide mt-0.5">{m.role || 'Membre'}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => handleEdit(m)}
                  className="px-3 py-1.5 text-xs font-semibold text-accent-ink border border-line rounded-md hover:bg-surface-alt transition-colors">
                  Modifier
                </button>
                <button onClick={() => handleDelete(m)}
                  className="px-3 py-1.5 text-xs font-semibold text-red-500 border border-red-100 rounded-md hover:bg-red-50 transition-colors">
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Page principale Admin ──────────────────────────────────────────── */
const ICONS = {
  home:     'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  requests: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  history:  'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  compta:   'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z',
  events:   'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  members:  'M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  materiel: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  sync:     'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  caisse:   'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  recipes:  'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  team:     'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  users:    'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  emails:   'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
};

const NAV = [
  { group: 'Bureau', items: [
    { path: '/admin',            label: 'Tableau de bord',    icon: 'home' },
    { path: '/admin/demandes',   label: 'Demandes à valider', icon: 'requests', badge: true },
    { path: '/admin/historique', label: 'Historique',         icon: 'history' },
  ]},
  { group: 'Gestion', items: [
    { path: '/admin/compta',     label: 'Comptabilité',       icon: 'compta', prefix: true },
    { path: '/admin/caisse',     label: 'Caisse',             icon: 'caisse' },
    { path: '/admin/evenements', label: 'Événements',         icon: 'events', prefix: true },
    { path: '/admin/materiel',   label: 'Matériel',           icon: 'materiel', prefix: true },
    { path: '/admin/adherents',  label: 'Adhérents',          icon: 'members' },
  ]},
  { group: 'Site', items: [
    { path: '/admin/projets',    label: 'Cours & Projets',    icon: 'recipes' },
    { path: '/admin/equipe',     label: 'Équipe',             icon: 'team' },
    { path: '/admin/comptes',    label: 'Comptes',            icon: 'users' },
    { path: '/admin/acces',      label: 'Emails autorisés',   icon: 'emails' },
  ]},
];

function NavLink({ item, active, badge }) {
  return (
    <a href={item.path} onClick={(e) => onLinkClick(e, item.path)} aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-semibold whitespace-nowrap transition-colors ${
        active ? 'bg-surface-alt text-accent-ink' : 'text-ink-2 hover:bg-surface-alt hover:text-ink'
      }`}>
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[item.icon]} />
      </svg>
      <span className="flex-1">{item.label}</span>
      {badge > 0 && (
        <span className="min-w-[1.25rem] px-1.5 py-0.5 rounded-full bg-accent text-on-accent text-xs font-bold text-center"
          aria-label={`${badge} en attente`}>{badge}</span>
      )}
    </a>
  );
}

/** Menu de l'admin sur téléphone : la page en cours, et toutes les sections d'un geste. */
function MobileNav({ current, summary, isActive }) {
  const [open, setOpen] = useState(false);
  const pending = summary?.to_review ?? 0;
  return (
    <div className="lg:hidden -mt-2">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="admin-mobile-nav"
        className="w-full flex items-center gap-3 px-4 py-3 bg-surface border border-line rounded-md text-sm font-semibold text-ink">
        <svg className="w-5 h-5 text-accent-ink flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[current.icon]} />
        </svg>
        <span className="flex-1 text-left">{current.label}</span>
        {pending > 0 && !open && (
          <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent text-xs font-bold">{pending} à valider</span>
        )}
        <span className="text-xs font-semibold text-accent-ink">{open ? 'Fermer' : 'Menu'}</span>
      </button>
      {open && (
        <div id="admin-mobile-nav" className="mt-2 bg-surface border border-line rounded-md p-3 space-y-3">
          {NAV.map(section => (
            <div key={section.group}>
              <p className="px-2 mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">{section.group}</p>
              <div className="grid grid-cols-2 gap-1">
                {section.items.map(item => (
                  <a key={item.path} href={item.path}
                    onClick={(e) => { setOpen(false); onLinkClick(e, item.path); }}
                    aria-current={isActive(item) ? 'page' : undefined}
                    className={`flex items-center gap-2 px-2.5 py-2.5 rounded-md text-sm font-semibold ${
                      isActive(item) ? 'bg-surface-alt text-accent-ink' : 'text-ink-2 active:bg-surface-alt'}`}>
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[item.icon]} />
                    </svg>
                    <span className="flex-1 leading-tight">{item.label}</span>
                    {item.badge && pending > 0 && (
                      <span className="px-1.5 rounded-full bg-accent text-on-accent text-xs font-bold">{pending}</span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { data: session, isPending } = authClient.useSession();
  const path = usePathname().replace(/\/+$/, '') || '/admin';
  const [summary, setSummary] = useState(null);

  const isAdmin = !isPending && session?.user.role === 'admin';

  useEffect(() => {
    if (!isPending && !isAdmin) window.location.href = '/login';
  }, [isPending, isAdmin]);

  const refreshSummary = useCallback(() => {
    api.requests.summary().then(setSummary).catch(() => {});
  }, []);
  useEffect(() => { if (isAdmin) refreshSummary(); }, [isAdmin, path, refreshSummary]);

  if (!isAdmin) return <div className="min-h-screen bg-surface-alt" />;

  // Document à imprimer : sans en-tête ni menu autour.
  if (path === '/admin/compta/note-de-frais') return <NoteDeFrais />;

  const user = session.user;

  const isActive = (item) => path === item.path || (item.prefix && path.startsWith(item.path + '/'));
  const current = NAV.flatMap(g => g.items).filter(isActive).sort((a, b) => b.path.length - a.path.length)[0] ?? NAV[0].items[0];

  const operationMatch = path.match(/^\/admin\/compta\/operations\/([0-9a-f-]{36})$/);
  const eventMatch = path.match(/^\/admin\/evenements\/([0-9a-f-]{36})$/);
  const equipmentMatch = path.match(/^\/admin\/materiel\/([0-9a-f-]{36})$/);
  const checkMatch = path.match(/^\/admin\/materiel\/inventaire\/([0-9a-f-]{36})$/);

  let content;
  if (operationMatch) {
    content = <OperationDetail key={operationMatch[1]} id={operationMatch[1]} currentUserId={user.id} />;
  } else if (equipmentMatch) {
    content = <EquipmentDetail key={equipmentMatch[1]} id={equipmentMatch[1]} />;
  } else if (checkMatch) {
    content = <InventoryCheck key={checkMatch[1]} id={checkMatch[1]} />;
  } else if (eventMatch) {
    content = <EventDetail key={eventMatch[1]} id={eventMatch[1]} />;
  } else switch (path) {
    case '/admin/evenements':      content = <EventsList />; break;
    case '/admin/adherents':       content = <Members />; break;
    case '/admin/materiel':        content = <EquipmentList />; break;
    case '/admin/compta':          content = <Operations />; break;
    case '/admin/compta/nouvelle': {
      // Remboursement d'un membre pré-rempli depuis la page Remboursements.
      const q = new URLSearchParams(window.location.search);
      const membre = q.get('remboursement');
      const initial = membre ? {
        kind: 'virement', date: todayIso(), label: `Remboursement note de frais ${membre}`,
        from: 'banque', to: 'membre', third_party: membre, amount: Number(q.get('montant')) || null,
      } : null;
      content = <><PageTitle title={membre ? `Rembourser ${membre}` : 'Nouvelle opération'} />
        <OperationForm key={window.location.search} initial={initial} onCancel={() => navigate(membre ? '/admin/compta/remboursements' : '/admin/compta')} /></>;
      break;
    }
    case '/admin/compta/remboursements': content = <Remboursements />; break;
    case '/admin/compta/import':   content = <Import />; break;
    case '/admin/caisse':          content = <Caisse />; break;
    case '/admin/demandes':   content = <Requests currentUserId={user.id} onChange={refreshSummary} />; break;
    case '/admin/historique': content = <Audit />; break;
    case '/admin/projets':    content = <><PageTitle title="Cours & Projets" /><AdminProjects /></>; break;
    case '/admin/equipe':     content = <><PageTitle title="Équipe" subtitle="Membres affichés sur la page publique Notre équipe." /><AdminTeam /></>; break;
    case '/admin/comptes':    content = <AdminUsers currentUserId={user.id} onRequestCreated={refreshSummary} />; break;
    case '/admin/acces':      content = <AdminEmails currentEmail={user.email} onRequestCreated={refreshSummary} />; break;
    default:                  content = <Overview summary={summary} />;
  }

  return (
    <div className="w-full min-h-screen bg-surface-alt">
      <Header solid />

      <main className="pt-[90px] pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 flex flex-col lg:flex-row gap-5 lg:gap-8">
          <nav aria-label="Administration" className="hidden lg:block lg:w-60 flex-shrink-0">
            <div className="sticky top-[110px] flex flex-col gap-6">
              {NAV.map(section => (
                <div key={section.group} className="flex flex-col gap-1">
                  <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    {section.group}
                  </p>
                  {section.items.map(item => (
                    <NavLink key={item.path} item={item}
                      active={isActive(item)}
                      badge={item.badge ? summary?.to_review : 0} />
                  ))}
                </div>
              ))}
            </div>
          </nav>

          <MobileNav current={current} summary={summary} isActive={isActive} />

          <div className="flex-1 min-w-0">{content}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
