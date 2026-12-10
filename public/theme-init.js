/* Applique le thème choisi avant l'affichage (fichier séparé : la CSP interdit les scripts en ligne). */
try { var t = localStorage.getItem('cyris-theme'); if (t === 'clair' || t === 'sombre') document.documentElement.setAttribute('data-theme', t); } catch (e) {}
