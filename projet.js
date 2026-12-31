// ============================================================
//  Page projet : construit le titre et les slides à partir de projets-data.js
//  (l'adresse de la page indique le projet : projet.html?p=arma-ludis)
// ============================================================
(function () {
  // ----- Les sous-titres dépliables (Context, Challenge...) -----
  // Tant qu'un projet n'a pas ses propres textes (voir projets-data.js), ces textes de test s'affichent.
  const SECTIONS_PAR_DEFAUT = [
    { titre: 'Context',
      texte: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam.' },
    { titre: 'Challenge',
      texte: 'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.' },
    { titre: 'Approach',
      texte: 'Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula, donec lobortis risus a elit.' },
    { titre: 'Process',
      texte: 'Donec fermentum, pellentesque malesuada nulla a mi. Duis sapien sem, aliquet nec, commodo eget, consequat quis neque.' },
    { titre: 'Result',
      texte: 'Nullam arcu, aliquam consequat. Curabitur augue lorem, dapibus quis, laoreet et, pretium ac, nisi.' }
  ];
  const DOSSIER_LOGOS = 'medias/Logiciels/';   // dossier où sont tes petits logos (svg) pour la rubrique « Logiciels »
  const OUVRIR_PAR_DEFAUT = 0;   // numéro de la section ouverte au chargement (0 = la première ; -1 = tout fermé)

  const slug = new URLSearchParams(location.search).get('p');
  const projet = window.PROJETS && window.PROJETS[slug];

  // projet inconnu : retour à l'accueil
  if (!projet) { location.replace('index.html'); return; }

  document.title = projet.titre + ' • Nori - T';
  document.querySelector('h1 .line').textContent = projet.titre;   // script.js le découpera en lettres

  // ----- les sous-titres dépliables, sous le titre (un seul ouvert à la fois) -----
  const sections = projet.sections || SECTIONS_PAR_DEFAUT;
  const hero = document.querySelector('.hero');
  if (hero && sections.length) {
    const liste = document.createElement('div');
    liste.className = 'sections';
    const blocs = [];

    sections.forEach((s, i) => {
      const bloc = document.createElement('div');
      bloc.className = 'sec';
      bloc.style.setProperty('--k', i);                       // ordre d'apparition

      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'sec-head';
      bouton.id = 'sec-bouton-' + i;
      bouton.setAttribute('aria-expanded', 'false');
      bouton.setAttribute('aria-controls', 'sec-panneau-' + i);
      const titre = document.createElement('span');
      titre.textContent = s.titre;
      const icone = document.createElement('span');
      icone.className = 'sec-icone';
      icone.setAttribute('aria-hidden', 'true');
      bouton.append(titre, icone);

      const panneau = document.createElement('div');
      panneau.className = 'sec-panel';
      panneau.id = 'sec-panneau-' + i;
      panneau.setAttribute('role', 'region');
      panneau.setAttribute('aria-labelledby', bouton.id);
      const interieur = document.createElement('div');
      (s.texte || '').split(/\n\s*\n/).filter(t => t.trim()).forEach(paragraphe => {   // une ligne vide dans le texte = un nouveau paragraphe
        const para = document.createElement('p');
        para.className = 'sec-texte';
        para.textContent = paragraphe.trim();
        interieur.appendChild(para);
      });

      // petits logos (par exemple les logiciels) : logos: ['Blender_fin.svg', ...]
      if (s.logos && s.logos.length) {
        const rangee = document.createElement('div');
        rangee.className = 'sec-logos';
        s.logos.forEach((fichier, j) => {
          const chemin = fichier.includes('/') ? fichier : DOSSIER_LOGOS + fichier;     // un simple nom de fichier = on le cherche dans medias/Logiciels/
          const img = document.createElement('img');
          img.src = chemin;
          const nom = fichier.split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/_fin$/i, '').replace(/[_-]+/g, ' ');   // Blender_fin.svg -> "Blender"
          img.alt = nom;
          img.title = nom;
          img.style.setProperty('--j', j);                  // ordre d'apparition
          rangee.appendChild(img);
        });
        interieur.appendChild(rangee);
      }
      panneau.appendChild(interieur);

      bloc.append(bouton, panneau);
      liste.appendChild(bloc);
      blocs.push(bloc);
      bouton.addEventListener('click', () => basculer(i));
    });

    function ouvrir(bloc, oui) {
      bloc.classList.toggle('is-open', oui);
      bloc.querySelector('.sec-head').setAttribute('aria-expanded', oui);
    }
    function basculer(i) {
      const etaitOuvert = blocs[i].classList.contains('is-open');
      blocs.forEach((b, j) => ouvrir(b, j === i && !etaitOuvert));   // on referme les autres
    }
    if (OUVRIR_PAR_DEFAUT >= 0 && blocs[OUVRIR_PAR_DEFAUT]) ouvrir(blocs[OUVRIR_PAR_DEFAUT], true);

    hero.appendChild(liste);

    // sur ordinateur, la liste ne descend jamais sur le footer : elle défile toute seule s'il manque de la place
    function ajusterHauteur() {
      const foot = document.querySelector('.foot');
      if (!foot || !window.matchMedia('(min-width: 801px)').matches) { liste.style.maxHeight = ''; return; }
      const place = foot.getBoundingClientRect().top - 24 - liste.getBoundingClientRect().top;
      liste.style.maxHeight = Math.max(80, place) + 'px';
    }
    ajusterHauteur();
    window.addEventListener('resize', ajusterHauteur);
    window.addEventListener('load', ajusterHauteur);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusterHauteur);   // la police peut changer la hauteur du titre
  }

  // ----- les slides -----
  const conteneur = document.getElementById('shots');

    // fabrique un slide : bloc de couleur, vidéo Vimeo, vidéo ou image
  function creerShot(entree) {
    const o = (typeof entree === 'string') ? { src: entree } : entree;   // un slide = un chemin (texte), ou un bloc { vimeo: ... }
    const src = o.src || '';
    const shot = document.createElement('div');
    shot.className = 'shot';

    if (o.vimeo) {                                            // vidéo Vimeo, avec son lecteur et ses boutons
      let url = String(o.vimeo).replace(/&amp;/g, '&');
      if (!/player\.vimeo\.com\/video\//.test(url)) {         // un numéro ou un lien vimeo.com/123... : on fabrique l'adresse du lecteur
        const id = (url.match(/(\d{6,})/) || [])[1];
        const code = (url.match(/[?&]h=([a-z0-9]+)/i) || url.match(/\/\d{6,}\/([a-z0-9]+)/i) || [])[1];   // code des vidéos non listées
        url = 'https://player.vimeo.com/video/' + id + '?autopause=0' + (code ? '&h=' + code : '');
      }
      const iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.title = o.titre || projet.titre;
      iframe.loading = 'lazy';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share';
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      shot.style.cssText = 'aspect-ratio:auto;height:0;background:#000;padding-top:' + (o.ratio || 56.25) + '%';   // ratio = hauteur en % de la largeur (le padding de ton code d'intégration)
      shot.appendChild(iframe);
    } else if (src.startsWith('#')) {                         // bloc de couleur
      shot.style.setProperty('--bg', src);
    } else if (/\.(mp4|webm|mov)$/i.test(src)) {              // vidéo
      const video = document.createElement('video');
      video.src = src;
      video.muted = true; video.loop = true; video.autoplay = true; video.playsInline = true;
      shot.classList.add('is-media');
      shot.appendChild(video);
    } else {                                                  // image
      const img = document.createElement('img');
      img.src = src;
      img.alt = projet.titre;
      shot.classList.add('is-media');
      shot.appendChild(img);
    }
    return shot;
  }

  projet.medias.forEach(entree => {
    if (Array.isArray(entree)) {                              // [ 'a.jpg', 'b.jpg' ] = ces slides sont côte à côte, sur une même ligne
      const rangee = document.createElement('div');
      rangee.className = 'shot-row';
      rangee.style.setProperty('--n', entree.length);         // nombre de colonnes
      entree.forEach(m => rangee.appendChild(creerShot(m)));
      conteneur.appendChild(rangee);
    } else {                                                  // un slide seul, pleine largeur
      conteneur.appendChild(creerShot(entree));
    }
  });

  // ----- apparition des slides (fondu), les premiers arrivent juste après le titre -----
  const shots = conteneur.querySelectorAll('.shot');
  if ('IntersectionObserver' in window) {
    let premiere = true;
    const observer = new IntersectionObserver(entries => {
      entries.forEach((entry, i) => {
        if (!entry.isIntersecting) return;
        if (premiere) entry.target.style.transitionDelay = (0.8 + i * 0.12) + 's';   // arrivée échelonnée
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
      premiere = false;
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    shots.forEach(s => observer.observe(s));
  } else {
    shots.forEach(s => s.classList.add('in'));
  }
})();
