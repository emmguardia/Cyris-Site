import { initiales } from '../data/catalogue';

/** Pastille d'initiales, empilées pour une équipe. */
export function Avatars({ equipe, max = 3 }) {
  const shown = equipe.slice(0, max);
  const rest = equipe.length - shown.length;
  return (
    <div className="flex -space-x-2" aria-hidden="true">
      {shown.map((p) => (
        <span key={p.nom} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-relief font-mono text-[11px] font-semibold text-ink">
          {initiales(p.nom)}
        </span>
      ))}
      {rest > 0 && (
        <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-accent font-mono text-[11px] font-semibold text-on-accent">
          +{rest}
        </span>
      )}
    </div>
  );
}

/** Card PROJET : verticale, grande image, titre, équipe. */
export function ProjetCard({ projet }) {
  const noms = projet.equipe.map((p) => p.nom);
  return (
    <a href={`/projet?id=${projet.id}`} className="group flex flex-col overflow-hidden rounded-md border border-line bg-surface no-underline transition-colors hover:border-ink">
      <div className="aspect-[16/10] overflow-hidden border-b border-line bg-surface-alt">
        {projet.image && <img src={projet.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="label text-accent-ink">Projet{projet.stats.duree ? ` · ${projet.stats.duree}` : ''}</p>
        <h3 className="h3 mt-3 text-ink">{projet.titre}</h3>
        <p className="mt-2 text-[17px] leading-[26px] text-ink-2">{projet.resume}</p>
        <div className="mt-auto flex items-center gap-3 pt-6">
          <Avatars equipe={projet.equipe} />
          <p className="min-w-0 truncate text-[15px] text-ink-muted">
            {noms[0]}{noms.length > 1 && ` et ${noms.length - 1} autre${noms.length > 2 ? 's' : ''}`}
          </p>
        </div>
      </div>
    </a>
  );
}

/** Card COURS : horizontale, vignette carrée, fiche technique en mono. */
export function CoursCard({ cours }) {
  return (
    <a href={`/cours?id=${cours.id}`} className="group grid grid-cols-[96px_1fr] gap-5 border-t border-line py-6 no-underline sm:grid-cols-[160px_1fr] sm:gap-8">
      <div className="aspect-square overflow-hidden rounded-sm border border-line bg-surface-alt">
        {cours.image && <img src={cours.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" />}
      </div>
      <div className="min-w-0">
        <p className="label flex flex-wrap gap-x-3 gap-y-1 text-ink-muted">
          <span className="text-accent-ink">Cours</span>
          {cours.stats.duree && <span>{cours.stats.duree}</span>}
          {cours.niveau && <span>{cours.niveau}</span>}
        </p>
        <h3 className="h3 mt-2 text-ink transition-colors group-hover:text-accent-ink">{cours.titre}</h3>
        <p className="mt-2 hidden text-[17px] leading-[26px] text-ink-2 sm:block">{cours.resume}</p>
        {cours.formateur && <p className="mt-3 text-[15px] text-ink-muted">par <span className="text-ink">{cours.formateur}</span></p>}
      </div>
    </a>
  );
}
