import { useEffect } from 'react';
import Layout from '../components/Layout';
import { initiales } from '../data/catalogue';
import { useFiche } from '../lib/catalogue';

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}

/** Page entière d'un projet ou d'un cours : /projet?id=… ou /cours?id=… */
export default function Detail({ type }) {
  const id = new URLSearchParams(window.location.search).get('id');
  const { loading, item } = useFiche(type, id);

  useEffect(() => {
    if (item?.titre) document.title = `${item.titre} · Cyris`;
  }, [item]);

  if (loading) return <Layout><div className="wrap py-24 text-ink-muted">Chargement…</div></Layout>;

  if (!item) {
    return (
      <Layout>
        <div className="wrap py-24">
          <p className="h2">{type === 'cours' ? 'Cours introuvable' : 'Projet introuvable'}</p>
          <a href="/cours-projets" className="btn mt-8">Retour aux cours et projets</a>
        </div>
      </Layout>
    );
  }

  const stats = [
    { label: type === 'cours' ? 'Durée' : 'Temps passé', valeur: item.stats.duree },
    { label: 'RAM', valeur: item.stats.ram },
    { label: 'Stockage', valeur: item.stats.stockage },
    { label: 'Processeur', valeur: item.stats.cpu },
  ].filter((s) => s.valeur);
  const n = item.equipe.length;

  return (
    <Layout>
      <article>
        <div className="wrap pt-10">
          <a href="/cours-projets" className="label inline-flex items-center gap-2 no-underline text-ink-muted hover:text-ink">
            <span aria-hidden="true">←</span> Cours & Projets
          </a>
        </div>

        <header className="wrap pb-10 pt-8">
          <p className="kicker">{type === 'cours' ? `Cours${item.niveau ? ` · ${item.niveau}` : ''}` : 'Projet'}</p>
          <h1 className="h1 mt-4 max-w-4xl">{item.titre}</h1>
          <p className="mt-4 max-w-2xl text-[21px] leading-[31px] text-ink-2">{item.resume}</p>
        </header>

        {item.image && <figure className="wrap">
          <div className="overflow-hidden rounded-md border border-line">
            <img src={item.image} alt={`Schéma : ${item.titre}`} className="aspect-[16/10] w-full object-cover" />
          </div>
          <figcaption className="label mt-3 text-ink-muted">Schéma</figcaption>
        </figure>}

        {stats.length > 0 && <section className="wrap mt-12" aria-label="Ressources">
          <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`py-6 ${i % 2 ? 'pl-6' : 'pr-6'} md:px-6 ${i ? 'md:border-l md:border-line' : 'md:pl-0'} ${i > 1 ? 'border-t border-line md:border-t-0' : ''}`}>
                <dt className="label text-ink-muted">{s.label}</dt>
                <dd className="mt-2 font-serif text-[32px] font-medium leading-9 text-ink">{s.valeur}</dd>
              </div>
            ))}
          </dl>
        </section>}

        <div className="wrap grid gap-12 py-16 lg:grid-cols-[7fr_4fr] lg:gap-16">
          <section className="max-w-2xl space-y-5">
            <h2 className="h2">{type === 'cours' ? 'Le cours' : 'Le projet'}</h2>
            {item.texte.map((p, i) => <p key={i} className="text-ink-2">{p}</p>)}
          </section>

          <aside className="space-y-12">
            <section>
              <h2 className="label text-ink-muted">
                {type === 'cours' ? 'Intervenants' : 'Équipe'} · {n} personne{n > 1 ? 's' : ''}
              </h2>
              <ul className="mt-4 border-t border-line">
                {item.equipe.map((p) => (
                  <li key={p.nom} className="flex items-center gap-4 border-b border-line py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-relief font-mono text-[12px] font-semibold text-ink" aria-hidden="true">
                      {initiales(p.nom)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[18px] leading-6 text-ink">{p.nom}</p>
                      <p className="label mt-1 text-ink-muted">{p.role}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {item.docs.length > 0 && <section>
              <h2 className="label text-ink-muted">Documents</h2>
              <ul className="mt-4 border-t border-line">
                {item.docs.map((d) => (
                  <li key={d.nom} className="border-b border-line">
                    <a href={d.fichier} download className="flex items-center justify-between gap-4 py-4 no-underline text-ink hover:text-accent-ink">
                      <span className="min-w-0">
                        <span className="block truncate text-[18px] leading-6">{d.nom}</span>
                        <span className="label mt-1 block text-ink-muted">{d.type} · {d.taille}</span>
                      </span>
                      <DownloadIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </section>}
          </aside>
        </div>
      </article>
    </Layout>
  );
}
