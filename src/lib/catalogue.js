import { useEffect, useState } from 'react';
import { api } from './api';
import { cours as demoCours, projets as demoProjets } from '../data/catalogue';

/*
 * Cours & Projets depuis l'API. En développement, si le backend ne répond pas,
 * on affiche les fiches de démonstration (src/data/catalogue.js) pour voir le rendu.
 * En production, jamais de démo : une liste vide reste vide.
 */
const DEMO_ALLOWED = import.meta.env.DEV;

/* Forme commune aux cartes et à la fiche, que la donnée vienne de l'API ou de la démo. */
function fromApi(p) {
  return {
    id: p.slug,
    titre: p.title,
    image: p.image_url,
    resume: p.summary,
    niveau: p.level,
    formateur: p.people?.[0]?.name,
    equipe: (p.people || []).map(x => ({ nom: x.name, role: x.role || '' })),
    stats: { duree: p.duration, ram: p.ram, stockage: p.storage, cpu: p.cpu },
    texte: Array.isArray(p.body) ? p.body : [],
    docs: (p.documents || []).map(d => ({
      nom: d.name, fichier: d.file_url, type: d.file_type,
      taille: d.size_bytes ? `${Math.max(1, Math.round(d.size_bytes / 1024))} Ko` : '',
    })),
  };
}

export function useCatalogue() {
  const [state, setState] = useState({ loading: true, projets: [], cours: [], demo: false });
  useEffect(() => {
    api.projets.list()
      .then(d => {
        const items = d.items.map(p => ({ ...fromApi(p), kind: p.kind }));
        setState({ loading: false, demo: false,
          projets: items.filter(i => i.kind === 'projet'), cours: items.filter(i => i.kind === 'cours') });
      })
      .catch(() => setState(DEMO_ALLOWED
        ? { loading: false, demo: true, projets: demoProjets, cours: demoCours }
        : { loading: false, demo: false, projets: [], cours: [] }));
  }, []);
  return state;
}

export function useFiche(type, id) {
  const [state, setState] = useState({ loading: true, item: null, demo: false });
  useEffect(() => {
    if (!id) { setState({ loading: false, item: null, demo: false }); return; }
    api.projets.get(id)
      .then(p => setState({ loading: false, demo: false, item: p.kind === type ? fromApi(p) : null }))
      .catch(() => {
        const demo = DEMO_ALLOWED && (type === 'cours' ? demoCours : demoProjets).find(x => x.id === id);
        setState({ loading: false, demo: !!demo, item: demo || null });
      });
  }, [type, id]);
  return state;
}
