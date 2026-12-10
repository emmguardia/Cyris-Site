import { useState } from 'react';
import Layout, { PageHead } from '../components/Layout';

const faqs = [
  {
    q: "C'est quoi Cyris ?",
    a: "Cyris est l'association des étudiants des écoles de Quest Education Group qui montent, administrent et défendent leur propre infrastructure. On y fait de l'infra, des ateliers, des CTF et des conférences.",
  },
  {
    q: 'Pourquoi ce nom ?',
    a: "CY de cyber, et les lettres d'ISR : infra, sécurité, réseau.",
  },
  {
    q: 'Qui peut adhérer ?',
    a: "Tous les étudiants inscrits dans une école de Quest Education Group, comme Guardia Cybersecurity School.",
  },
  {
    q: 'Combien coûte l’adhésion ?',
    a: "20 € par an. L'adhésion vaut du 1er septembre au 31 août. Si tu adhères à partir du 1er janvier, c'est moitié prix.",
  },
  {
    q: 'Comment adhérer ?',
    a: "Les inscriptions en ligne ouvrent bientôt. En attendant, écris-nous depuis la page Contact.",
  },
  {
    q: 'Faut-il déjà être bon en infra ou en cyber ?',
    a: "Non. Le principe de Cyris, c'est d'apprendre en pratiquant et de se transmettre ce qu'on sait entre étudiants, grâce aux ateliers.",
  },
  {
    q: 'Où se trouve Cyris ?',
    a: "Sur le campus de Guardia Cybersecurity School, au 50 rue de Marseille, 69007 Lyon.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <Layout>
      <PageHead kicker="FAQ" title="Les questions qu'on nous pose" />

      <section>
        <div className="wrap max-w-3xl py-12 md:py-16">
          <ul className="border-t border-line">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} className="border-b border-line">
                  <h2>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-${i}`}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left font-serif text-[22px] font-medium leading-7 text-ink"
                    >
                      {f.q}
                      <span className={`font-mono text-[20px] text-accent-ink transition-transform ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
                    </button>
                  </h2>
                  {isOpen && (
                    <p id={`faq-${i}`} className="max-w-2xl pb-6 text-ink-2">{f.a}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </Layout>
  );
}
