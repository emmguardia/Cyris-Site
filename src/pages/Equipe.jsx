import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../lib/api';
import { initiales } from '../data/catalogue';

const bureau = [
  {
    nom: 'Enzo',
    role: 'Président',
    photo: '/photos-equipe/enzo.webp?v=2',
    desc: "Enzo représente l'association et coordonne ses activités, des projets aux relations avec l'école. Il a aussi conçu l'identité visuelle et le site de Cyris.",
  },
  {
    nom: 'Alexandre',
    role: 'Trésorier',
    photo: null,
    desc: "Alexandre tient la comptabilité de Cyris : les cotisations, les achats de matériel et les comptes présentés chaque année à l'assemblée générale.",
  },
  {
    nom: 'Raphaël',
    role: 'Secrétaire',
    photo: '/photos-equipe/raphael.webp',
    desc: "Raphaël s'occupe des démarches officielles, des procès-verbaux et du registre des membres. Il est déjà secrétaire de deux autres associations.",
  },
  {
    nom: 'Kylian',
    role: 'Communication',
    photo: null,
    desc: "Kylian gère la communication de Cyris et fait connaître ses cours et ses projets auprès des étudiants.",
  },
];

// DÉMONSTRATION (développement seulement, si l'API ne répond pas) : membres fictifs.
const DEMO_MEMBRES = [
  'Lucas Martin', 'Inès Bernard', 'Hugo Petit', 'Léa Moreau',
  'Nathan Roux', 'Camille Girard', 'Yanis Fournier', 'Sarah Lambert',
];

function BureauMembre({ m, index }) {
  const inverse = index % 2 === 1;
  return (
    <div className={`flex flex-col items-center gap-10 border-b border-line py-16 last:border-none lg:gap-16 ${inverse ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
      <div className="w-full shrink-0 lg:w-[340px]">
        <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-line bg-relief">
          {m.photo ? (
            <img src={m.photo} alt={m.nom} className="h-full w-full object-cover" loading={index === 0 ? 'eager' : 'lazy'} />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-marine">
              <span className="font-serif text-[120px] font-medium leading-none text-craie">{m.nom[0]}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-marine px-6 py-4">
            <span className="label text-ambre">{m.role}</span>
          </div>
        </div>
      </div>
      <div className="flex-1">
        <h2 className="font-serif text-[44px] font-medium leading-[48px] md:text-[56px] md:leading-[60px]">{m.nom}</h2>
        <div className="mb-6 mt-6 h-[2px] w-12 bg-accent" aria-hidden="true" />
        <p className="max-w-xl text-[20px] leading-[31px] text-ink-2">{m.desc}</p>
      </div>
    </div>
  );
}

export default function Equipe() {
  const [membres, setMembres] = useState([]);
  useEffect(() => {
    const bureau_ = new Set(bureau.map(b => b.nom));
    api.team.list()
      .then(d => setMembres(d.members.map(m => m.name).filter(n => !bureau_.has(n.split(' ')[0]))))
      .catch(() => setMembres(import.meta.env.DEV ? DEMO_MEMBRES : []));
  }, []);

  return (
    <Layout>
      <section className="bg-marine">
        <div className="wrap py-20 text-center">
          <p className="label text-ambre">Le bureau</p>
          <h1 className="mt-5 font-serif text-[52px] font-medium italic leading-[56px] text-craie md:text-[64px] md:leading-[68px]">Notre équipe</h1>
          <p className="mx-auto mt-6 max-w-xl text-[20px] leading-[31px] text-lin">
            Des étudiants de Guardia Cybersecurity School qui font tourner Cyris, sur le campus de Lyon.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-8">
        <section aria-label="Le bureau">
          {bureau.map((m, i) => <BureauMembre key={m.nom} m={m} index={i} />)}
        </section>

        {membres.length > 0 && <section className="py-16">
          <div className="mb-10 flex items-center gap-4">
            <div className="h-px flex-1 bg-line" />
            <h2 className="font-serif text-[28px] font-medium italic">Nos membres</h2>
            <div className="h-px flex-1 bg-line" />
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {membres.map((nom) => (
              <li key={nom} className="flex flex-col items-center rounded-md border border-line p-5 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-relief font-serif text-[24px] font-medium text-ink" aria-hidden="true">
                  {initiales(nom)}
                </span>
                <p className="mt-4 text-[17px] font-semibold leading-6">{nom}</p>
                <p className="label mt-1 text-accent-ink">Membre</p>
              </li>
            ))}
          </ul>
        </section>}

        <section className="mb-16 mt-16 border border-line bg-surface-alt p-10 text-center md:p-12">
          <h2 className="font-serif text-[32px] font-medium italic leading-[38px]">Envie de nous rejoindre ?</h2>
          <p className="mx-auto mt-4 max-w-lg text-ink-2">
            L'adhésion est ouverte à tous les étudiants des écoles de Quest Education Group : 20 € par an.
          </p>
          <a href="/contact" className="btn btn-primary mt-8">Nous contacter</a>
        </section>
      </div>
    </Layout>
  );
}
