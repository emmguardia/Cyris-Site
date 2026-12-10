import Layout from '../components/Layout';

const activites = [
  { n: '01 · Infra',       img: 'reseau',     t: 'Serveurs et réseau', d: 'Acheter, héberger et administrer nos propres serveurs, réseaux et services, sur le campus.' },
  { n: '02 · Ateliers',    img: 'ateliers',   t: 'Formations',         d: 'Des ateliers entre étudiants et de la préparation aux certifications.' },
  { n: '03 · CTF',         img: 'ctf',        t: 'Compétitions',       d: 'Organiser des CTF de cybersécurité et y participer, en équipe.' },
  { n: '04 · Événements',  img: 'conference', t: 'Conférences',        d: 'Des conférences, des rencontres et des partenariats avec des entreprises et des associations.' },
];

function OrbitArt() {
  return (
    <svg viewBox="0 0 440 400" className="ml-auto w-full max-w-[440px]" aria-hidden="true">
      <path d="M365.5 70.7 A210 210 0 0 1 365.5 329.3" fill="none" stroke="var(--line-strong)" strokeWidth="2" />
      <path d="M316.6 105.6 A150 150 0 1 0 316.6 294.4" fill="none" stroke="var(--ink)" strokeWidth="40" />
      {[[324.8, 87.6, 20], [322.6, 302.8, 13], [410, 200, 9]].map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill="var(--accent)" stroke="var(--surface)" strokeWidth="7" paintOrder="stroke" />
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <Layout>
      <section className="overflow-hidden">
        <div className="wrap grid items-center gap-8 py-16 md:grid-cols-[7fr_5fr] md:py-24">
          <div>
            <p className="kicker">Association étudiante · Campus de Lyon</p>
            <h1 className="display mt-6">On monte,<br />on casse,<br /><em className="font-normal text-accent-ink">on répare.</em></h1>
            <p className="mt-8 max-w-xl text-[22px] leading-8 text-ink-2">
              Cyris est l'association des étudiants des écoles de Quest Education Group qui montent, administrent et défendent leur propre infrastructure.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/cours-projets" className="btn btn-primary">Voir les cours et projets</a>
              <a href="/faq" className="btn">Comment adhérer</a>
            </div>
          </div>
          <div className="hidden md:block"><OrbitArt /></div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap grid gap-6 py-16 md:grid-cols-[4fr_7fr] md:gap-12 md:py-20">
          <div>
            <p className="kicker">L'asso</p>
            <h2 className="h2 mt-2">Un nom, deux idées</h2>
          </div>
          <div className="max-w-xl space-y-4">
            <p><strong className="font-semibold">Cyris</strong>, c'est <span className="font-mono text-[0.8em] font-medium">CY</span> de <em>cyber</em> et les lettres d'<span className="font-mono text-[0.8em] font-medium">ISR</span> : infra, sécurité, réseau.</p>
            <p>L'idée est simple : apprendre en pratiquant, sur une vraie infrastructure hébergée sur le campus, et se transmettre ce qu'on sait entre étudiants.</p>
            <p className="pt-2 text-[24px] italic leading-8 text-ink-2">On apprend en cassant, on transmet en réparant.</p>
          </div>
        </div>
      </section>

      <figure className="border-t border-line">
        <div className="wrap py-12 md:py-16">
          <div className="aspect-[16/9] overflow-hidden rounded-md border border-line md:aspect-[21/9]">
            <img src="/images/serveurs-1600.webp" srcSet="/images/serveurs-800.webp 800w, /images/serveurs-1600.webp 1600w" sizes="(max-width: 1120px) 100vw, 1120px"
              alt="Baie de serveurs aux voyants allumés" loading="lazy" className="h-full w-full object-cover" />
          </div>
          <figcaption className="label mt-3 text-ink-muted">Serveurs, réseau, services : on monte tout nous-mêmes.</figcaption>
        </div>
      </figure>

      <section className="border-t border-line bg-surface-alt">
        <div className="wrap py-16 md:py-20">
          <p className="kicker">Ce qu'on fait</p>
          <h2 className="h2 mt-2">Quatre façons de mettre les mains dedans</h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {activites.map((a) => (
              <li key={a.n}>
                <div className="aspect-[4/3] overflow-hidden rounded-sm border border-line">
                  <img src={`/images/${a.img}-800.webp`} alt="" loading="lazy" width="800" height="600" className="h-full w-full object-cover" />
                </div>
                <p className="label mt-5 border-t-2 border-ink pt-4 text-accent-ink">{a.n}</p>
                <h3 className="h3 mt-3">{a.t}</h3>
                <p className="mt-3 text-[17px] leading-[26px] text-ink-2">{a.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-end md:py-20">
          <div>
            <p className="kicker">Adhérer</p>
            <h2 className="h2 mt-2 max-w-xl">Ouvert à tous les étudiants des écoles du groupe</h2>
            <p className="mt-4 text-ink-2"><span className="font-serif text-[32px] font-medium">20 €</span> par an, moitié prix à partir du 1<sup>er</sup> janvier.</p>
          </div>
          <a href="/faq" className="btn">Toutes les réponses</a>
        </div>
      </section>
    </Layout>
  );
}
