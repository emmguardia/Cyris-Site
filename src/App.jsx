import { lazy, Suspense } from 'react';

const Home    = lazy(() => import('./pages/Home'));
const Projets = lazy(() => import('./pages/Projets'));
const Equipe  = lazy(() => import('./pages/Equipe'));
const Contact = lazy(() => import('./pages/Contact'));
const FAQ     = lazy(() => import('./pages/FAQ'));
const Login   = lazy(() => import('./pages/Login'));
const Detail  = lazy(() => import('./pages/Detail'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Admin   = lazy(() => import('./pages/Admin'));
const Confidentialite = lazy(() => import('./pages/Confidentialite'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center" role="status" aria-label="Chargement">
      <span className="label text-ink-muted">Chargement…</span>
    </div>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  let Page;
  let props = {};
  if      (path === '/cours-projets' || path === '/projets') Page = Projets;
  else if (path === '/projet')  { Page = Detail; props = { type: 'projet' }; }
  else if (path === '/cours')   { Page = Detail; props = { type: 'cours' }; }
  else if (path === '/equipe')  Page = Equipe;
  else if (path === '/contact') Page = Contact;
  else if (path === '/faq')     Page = FAQ;
  else if (path === '/login')   Page = Login;
  else if (path === '/mon-espace') Page = Dashboard;
  else if (path === '/confidentialite') Page = Confidentialite;
  else if (path === '/admin' || path.startsWith('/admin/')) Page = Admin;
  else                          Page = Home;

  return (
    <Suspense fallback={<PageLoader />}>
      <Page {...props} />
    </Suspense>
  );
}
