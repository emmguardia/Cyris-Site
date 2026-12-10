/*
 * DONNÉES DE DÉMONSTRATION — tout est fictif (projets, cours, personnes, chiffres, documents).
 * Elles servent à voir le rendu des pages Cours & Projets en attendant l'API.
 * À supprimer quand les vrais contenus arriveront du backend.
 */

const lorem = (sujet) => [
  `Ce ${sujet} est un exemple de démonstration : le texte sert à voir comment une longue description s'affiche sur la page.`,
  "On y raconte le point de départ, les choix techniques et pourquoi on les a faits. Chaque étape est documentée pour qu'un autre étudiant puisse reprendre le travail sans tout redécouvrir.",
  "Viennent ensuite les problèmes rencontrés, ce qui a cassé, comment on l'a réparé, et ce qu'on ferait autrement la prochaine fois. C'est souvent la partie la plus utile pour ceux qui arrivent après.",
  "Pour finir : l'état actuel, ce qui reste à faire, et comment rejoindre l'équipe si le sujet t'intéresse.",
];

export const projets = [
  {
    id: 'cluster-k3s',
    titre: 'Cluster Kubernetes à trois nœuds',
    image: '/demo/img/projet-cluster-k3s.svg',
    resume: "Un cluster K3s haute disponibilité pour héberger les services des étudiants.",
    equipe: [
      { nom: 'Lucas Martin', role: 'Chef de projet' },
      { nom: 'Inès Bernard', role: 'Réseau' },
      { nom: 'Hugo Petit', role: 'Stockage' },
      { nom: 'Léa Moreau', role: 'Supervision' },
      { nom: 'Nathan Roux', role: 'Documentation' },
    ],
    stats: { duree: '6 semaines', ram: '24 Go', stockage: '300 Go', cpu: '12 vCPU' },
    texte: lorem('projet'),
    docs: [
      { nom: "Guide d'installation", fichier: '/demo/docs/guide-installation.md', type: 'MD', taille: '1 Ko' },
      { nom: 'Architecture', fichier: '/demo/docs/architecture.md', type: 'MD', taille: '1 Ko' },
    ],
  },
  {
    id: 'mini-soc',
    titre: 'Mini SOC avec Wazuh',
    image: '/demo/img/projet-soc-wazuh.svg',
    resume: "Collecter les journaux des machines du lab et lever des alertes en temps réel.",
    equipe: [
      { nom: 'Camille Girard', role: 'Cheffe de projet' },
      { nom: 'Yanis Fournier', role: 'Règles de détection' },
      { nom: 'Lucas Martin', role: 'Tableaux de bord' },
    ],
    stats: { duree: '4 semaines', ram: '16 Go', stockage: '200 Go', cpu: '8 vCPU' },
    texte: lorem('projet'),
    docs: [
      { nom: 'Architecture', fichier: '/demo/docs/architecture.md', type: 'MD', taille: '1 Ko' },
    ],
  },
  {
    id: 'plateforme-ctf',
    titre: 'Plateforme CTF interne',
    image: '/demo/img/projet-ctf.svg',
    resume: "Une plateforme pour organiser nos propres CTF, avec des défis web, pwn et forensic.",
    equipe: [
      { nom: 'Hugo Petit', role: 'Chef de projet' },
      { nom: 'Inès Bernard', role: 'Défis web' },
      { nom: 'Nathan Roux', role: 'Défis forensic' },
      { nom: 'Camille Girard', role: 'Infrastructure' },
    ],
    stats: { duree: '8 semaines', ram: '12 Go', stockage: '80 Go', cpu: '6 vCPU' },
    texte: lorem('projet'),
    docs: [
      { nom: "Guide d'installation", fichier: '/demo/docs/guide-installation.md', type: 'MD', taille: '1 Ko' },
      { nom: 'Architecture', fichier: '/demo/docs/architecture.md', type: 'MD', taille: '1 Ko' },
    ],
  },
  {
    id: 'acces-vpn',
    titre: 'Accès VPN aux labs',
    image: '/demo/img/projet-vpn.svg',
    resume: "Rejoindre les labs depuis chez soi, en toute sécurité, avec WireGuard.",
    equipe: [
      { nom: 'Yanis Fournier', role: 'Chef de projet' },
      { nom: 'Léa Moreau', role: 'Sécurité' },
    ],
    stats: { duree: '2 semaines', ram: '2 Go', stockage: '20 Go', cpu: '2 vCPU' },
    texte: lorem('projet'),
    docs: [
      { nom: "Guide d'installation", fichier: '/demo/docs/guide-installation.md', type: 'MD', taille: '1 Ko' },
    ],
  },
];

export const cours = [
  {
    id: 'proxmox-debutant',
    titre: 'Prendre en main Proxmox',
    image: '/demo/img/cours-proxmox.svg',
    formateur: 'Inès Bernard',
    niveau: 'Débutant',
    resume: "Créer ses premières VM et ses conteneurs, et les sauvegarder.",
    equipe: [{ nom: 'Inès Bernard', role: 'Formatrice' }],
    stats: { duree: '2 h', ram: '4 Go', stockage: '40 Go', cpu: '2 vCPU' },
    texte: lorem('cours'),
    docs: [{ nom: 'Support de cours', fichier: '/demo/docs/support-cours.md', type: 'MD', taille: '1 Ko' }],
  },
  {
    id: 'pare-feu',
    titre: 'Monter un pare-feu et une DMZ',
    image: '/demo/img/cours-pare-feu.svg',
    formateur: 'Lucas Martin',
    niveau: 'Intermédiaire',
    resume: "Séparer un réseau en zones et filtrer ce qui passe entre elles.",
    equipe: [
      { nom: 'Lucas Martin', role: 'Formateur' },
      { nom: 'Léa Moreau', role: 'Assistante' },
    ],
    stats: { duree: '3 h', ram: '6 Go', stockage: '30 Go', cpu: '4 vCPU' },
    texte: lorem('cours'),
    docs: [{ nom: 'Support de cours', fichier: '/demo/docs/support-cours.md', type: 'MD', taille: '1 Ko' }],
  },
  {
    id: 'linux-bases',
    titre: 'Les bases de Linux en ligne de commande',
    image: '/demo/img/cours-linux.svg',
    formateur: 'Nathan Roux',
    niveau: 'Débutant',
    resume: "Se déplacer, gérer les fichiers et les droits, lancer des services.",
    equipe: [{ nom: 'Nathan Roux', role: 'Formateur' }],
    stats: { duree: '2 h', ram: '1 Go', stockage: '10 Go', cpu: '1 vCPU' },
    texte: lorem('cours'),
    docs: [{ nom: 'Support de cours', fichier: '/demo/docs/support-cours.md', type: 'MD', taille: '1 Ko' }],
  },
];

export const initiales = (nom) => nom.split(/\s+/).map((m) => m[0]).slice(0, 2).join('').toUpperCase();
