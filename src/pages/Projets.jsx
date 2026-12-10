import Layout, { PageHead } from '../components/Layout';
import { PlusIcon } from '../components/Icons';
import { CoursCard, ProjetCard } from '../components/Cards';
import { useCatalogue } from '../lib/catalogue';

export default function Projets() {
  const { loading, projets, cours, demo } = useCatalogue();
  return (
    <Layout>
      <PageHead kicker="Cours & Projets" title="Ce qu'on apprend, ce qu'on construit">
        <p>Les cours donnés entre étudiants et les projets montés sur l'infrastructure de Cyris, avec leurs schémas et leur documentation.</p>
      </PageHead>

      <section>
        <div className="wrap py-16 md:py-20">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="kicker">Projets</p>
              <h2 className="h2 mt-2">Construits par les membres</h2>
            </div>
            <a href="/mon-espace" className="btn btn-primary">
              <PlusIcon width={16} height={16} />
              Proposer un projet
            </a>
          </div>
          {demo && <p className="label mt-6 text-ink-muted">Aperçu avec des fiches de démonstration</p>}
          {!loading && projets.length === 0 && <p className="mt-10 text-ink-muted">Les premiers projets arrivent bientôt.</p>}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {projets.map((p) => <ProjetCard key={p.id} projet={p} />)}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface-alt">
        <div className="wrap py-16 md:py-20">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="kicker">Cours</p>
              <h2 className="h2 mt-2">Donnés entre étudiants</h2>
            </div>
            <a href="/mon-espace" className="btn">
              <PlusIcon width={16} height={16} />
              Proposer un cours
            </a>
          </div>
          {!loading && cours.length === 0 && <p className="mt-10 text-ink-muted">Les premiers cours arrivent bientôt.</p>}
          <div className="mt-10 border-b border-line">
            {cours.map((c) => <CoursCard key={c.id} cours={c} />)}
          </div>
        </div>
      </section>
    </Layout>
  );
}
