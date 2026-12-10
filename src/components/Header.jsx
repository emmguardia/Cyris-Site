import { useState } from 'react';
import { useTheme } from '../lib/theme';
import { authClient } from '../lib/auth-client';
import { MoonIcon, SunIcon, UserIcon } from './Icons';

const navLinks = [
  { href: '/cours-projets', label: 'Cours & Projets' },
  { href: '/equipe',  label: 'Notre équipe' },
  { href: '/contact', label: 'Contact' },
  { href: '/faq',     label: 'FAQ' },
];

function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const toLight = theme === 'sombre';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={toLight ? 'Passer en thème clair' : 'Passer en thème sombre'}
      title={toLight ? 'Thème clair' : 'Thème sombre'}
      className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-line text-ink transition-colors hover:border-ink"
    >
      {toLight ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const account = session ? { href: '/mon-espace', label: 'Mon espace' } : { href: '/login', label: 'Connexion' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const isActive = (href) => path === href || (href === '/cours-projets' && ['/projets', '/projet', '/cours'].includes(path));

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface">
      <div className="wrap flex h-[72px] items-center justify-between gap-6 md:h-[84px]">

        <a href="/" className="shrink-0" aria-label="Cyris, accueil">
          <img src="/logos/cyris-logo-horizontal-sombre.svg" alt="Cyris" width="152" height="48" className="logo-sombre h-10 w-auto md:h-12" />
          <img src="/logos/cyris-logo-horizontal-clair.svg" alt="Cyris" width="152" height="48" className="logo-clair h-10 w-auto md:h-12" />
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigation principale">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`label border-b-2 py-2 no-underline transition-colors ${
                isActive(l.href) ? 'border-accent text-ink' : 'border-transparent text-ink-2 hover:text-ink'
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <a href={account.href} className="btn">
            <UserIcon width={16} height={16} />
            {account.label}
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-sm border border-line text-ink"
          >
            <span className={`block h-[2px] w-5 bg-current transition-transform ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
            <span className={`block h-[2px] w-5 bg-current transition-opacity ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block h-[2px] w-5 bg-current transition-transform ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="menu-mobile" className="border-t border-line bg-surface lg:hidden" aria-label="Navigation mobile">
          <div className="wrap flex flex-col pb-6">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={`label border-b border-line py-4 no-underline ${isActive(l.href) ? 'text-accent-ink' : 'text-ink'}`}
              >
                {l.label}
              </a>
            ))}
            <a href={account.href} className="btn mt-6 w-full">
              <UserIcon width={16} height={16} />
              {account.label}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
