import Layout, { PageHead } from '../components/Layout';

const sections = [
  {
    titre: 'Qui est responsable',
    texte: ["Cyris, association loi 1901, dont le siège est au campus de Guardia Cybersecurity School, 50 rue de Marseille, 69007 Lyon. Pour toute question sur tes données, écris-nous depuis la page Contact."],
  },
  {
    titre: 'Ce qu\'on collecte',
    texte: [
      "Connexion avec Google : ton nom, ton adresse e-mail et ta photo de profil Google, pour créer ton compte et savoir si tu es membre ou administrateur. On ne reçoit jamais ton mot de passe.",
      "Propositions de cours et de projets : ce que tu y écris et les fichiers que tu y joins, publiés sur le site après validation par le bureau.",
      "Formulaire de contact : ton nom, ton e-mail et ton message, transmis par e-mail au bureau. Le site ne les enregistre pas.",
      "Adhérents : nom, e-mail, cotisation, tenus par le bureau pour la gestion de l'association et sa comptabilité.",
    ],
  },
  {
    titre: 'Cookies',
    texte: ["Un seul cookie de session, indispensable pour rester connecté. Ton choix de thème clair ou sombre est gardé dans ton navigateur. Aucun cookie publicitaire, aucun traceur."],
  },
  {
    titre: 'Où et combien de temps',
    texte: [
      "Les données sont hébergées en France, sur l'infrastructure de l'association et de ses membres. Les fichiers joints peuvent être stockés chez Cloudflare R2.",
      "Ton compte est gardé tant que tu es membre ; tu peux demander sa suppression à tout moment. Les données comptables sont conservées le temps imposé par la loi.",
    ],
  },
  {
    titre: 'Tes droits',
    texte: ["Tu peux demander à consulter, corriger ou supprimer tes données, ou t'opposer à leur utilisation, depuis la page Contact. Tu peux aussi saisir la CNIL (cnil.fr)."],
  },
];

export default function Confidentialite() {
  return (
    <Layout>
      <PageHead kicker="Confidentialité" title="Tes données sur le site de Cyris" />
      <section>
        <div className="wrap max-w-3xl space-y-12 py-16">
          {sections.map((s) => (
            <div key={s.titre}>
              <h2 className="h3">{s.titre}</h2>
              <div className="mt-4 space-y-3 text-ink-2">
                {s.texte.map((t) => <p key={t}>{t}</p>)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
