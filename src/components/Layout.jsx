import Header from './Header';
import Footer from './Footer';

/** En-tête de page commun : surtitre + titre + chapô. */
export function PageHead({ kicker, title, children }) {
  return (
    <section className="border-b border-line">
      <div className="wrap py-16 md:py-20">
        <p className="kicker">{kicker}</p>
        <h1 className="h1 mt-4 max-w-3xl">{title}</h1>
        {children && <div className="mt-6 max-w-2xl text-[21px] leading-[31px] text-ink-2">{children}</div>}
      </div>
    </section>
  );
}

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <a href="#contenu" className="label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
