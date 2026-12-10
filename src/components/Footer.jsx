const links = [
  { href: '/cours-projets', label: 'Cours & Projets' },
  { href: '/equipe',  label: 'Notre équipe' },
  { href: '/contact', label: 'Contact' },
  { href: '/faq',     label: 'FAQ' },
  { href: '/confidentialite', label: 'Confidentialité' },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface py-12 text-[16px] leading-6">
      <div className="wrap grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <img src="/logos/cyris-marque-sombre.svg" alt="" width="60" height="48" className="logo-sombre" />
          <img src="/logos/cyris-marque-clair.svg" alt="" width="60" height="48" className="logo-clair" />
          <p className="mt-3 font-serif text-[28px] font-medium leading-8">Cyris</p>
          <p className="mt-2 max-w-sm text-ink-muted">Association loi 1901 des étudiants des écoles de Quest Education Group.</p>
        </div>
        <div>
          <p className="label text-ink-muted">Le site</p>
          <ul className="mt-3 space-y-2">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} className="text-ink-2 no-underline hover:text-ink">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label text-ink-muted">Siège</p>
          <p className="mt-3 text-ink-2">
            Campus <a href="https://guardia.school/campus/lyon.html" target="_blank" rel="noopener">Guardia Cybersecurity School</a><br />
            50 rue de Marseille, 69007 Lyon
          </p>
        </div>
      </div>
    </footer>
  );
}
