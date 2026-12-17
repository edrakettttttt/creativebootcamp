/* Zet vóór het tekenen de juiste startklasse: intro afspelen of (bij 'minder beweging') overslaan. */
(function(d){d.classList.add('js');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches&&location.hash!=='#beweging';d.classList.add(rm?'rm':'lock')})(document.documentElement);
