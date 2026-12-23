// ---------- Toujours démarrer tout en haut de la page ----------
function scrollToTop() { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
scrollToTop();
window.addEventListener('load', scrollToTop);
window.addEventListener('pageshow', scrollToTop);

// ---------- Horloge en direct (colonne de gauche) ----------
const clock = document.getElementById('clock');

function updateClock() {
  const now = new Date();
  clock.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
}
updateClock();
setInterval(updateClock, 1000);

// ---------- Menu circulaire (bouton "+") ----------
const menu = document.getElementById('menu');
const toggle = menu.querySelector('.toggle');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

// Fermer avec la touche Echap ou en cliquant ailleurs
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });

// ---------- Apparition des projets quand on scrolle ----------
const projets = document.querySelectorAll('.works article');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');   // déclenche l'animation (voir style.css)
        observer.unobserve(entry.target);   // une seule fois par projet
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  projets.forEach(projet => observer.observe(projet));
} else {
  // Très vieux navigateur : on affiche tout directement
  projets.forEach(projet => projet.classList.add('in'));
}

// ---------- Titre : découpé en mots, puis en lettres ----------
// (chaque mot a son propre "cache" : un titre long peut passer sur plusieurs lignes)
const titre = document.querySelector('h1 .line');
if (titre) {
  const texte = titre.textContent.trim();
  titre.textContent = '';
  let n = 0;                                              // numéro de la lettre (sert au décalage)
  const mots = texte.split(/\s+/);
  mots.forEach((mot, m) => {
    const motEl = document.createElement('span');
    motEl.className = 'word';
    [...mot].forEach(lettre => {
      const span = document.createElement('span');
      span.className = 'char';
      span.style.setProperty('--i', n++);
      span.textContent = lettre;
      span.setAttribute('aria-hidden', 'true');
      motEl.appendChild(span);
    });
    titre.appendChild(motEl);
    if (m < mots.length - 1) titre.appendChild(document.createTextNode(' '));
  });
  const h1 = titre.closest('h1');
  h1.setAttribute('aria-label', texte);
  h1.classList.add('split');
}

// ---------- Titre qui monte depuis le bas (effet masque) ----------
// On attend 2 images d'écran pour que le navigateur ait dessiné l'état de départ
requestAnimationFrame(() => requestAnimationFrame(() => {
  document.documentElement.classList.add('ready');
}));

// ---------- Logo qui rétrécit quand on scrolle ----------
function updateLogo() {
  document.body.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', updateLogo, { passive: true });
updateLogo();

// ---------- Titre du projet qui suit la souris ----------
document.querySelectorAll('.media[data-title]').forEach(media => {
  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = media.dataset.title;
  media.appendChild(label);

  let x = 0, y = 0;     // position actuelle du titre
  let tx = 0, ty = 0;   // position visée (là où est la souris)
  let raf = null;

  function viser(e) {
    const rect = media.getBoundingClientRect();
    const zoom = rect.width / media.offsetWidth || 1;   // tient compte du léger zoom au survol
    const maxX = media.offsetWidth - label.offsetWidth - 12;
    const maxY = media.offsetHeight - label.offsetHeight - 12;
    tx = Math.max(12, Math.min((e.clientX - rect.left) / zoom + 16, maxX));
    ty = Math.max(12, Math.min((e.clientY - rect.top) / zoom + 16, maxY));
  }

  function bouger() {
    x += (tx - x) * 0.18;   // 0.18 = douceur du suivi (plus petit = plus de retard)
    y += (ty - y) * 0.18;
    label.style.transform = `translate(${x}px, ${y}px)`;
    raf = requestAnimationFrame(bouger);
  }

  media.addEventListener('mouseenter', e => {
    viser(e);
    x = tx; y = ty;
    label.style.transform = `translate(${x}px, ${y}px)`;
    raf = requestAnimationFrame(bouger);
  });
  media.addEventListener('mousemove', viser);
  media.addEventListener('mouseleave', () => cancelAnimationFrame(raf));
});

// ---------- Bouton "Back" : apparaît quand on arrive en bas de la page ----------
const backLink = document.querySelector('.back a');

function updateBack() {
  const enBas = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
  document.body.classList.toggle('at-end', enBas && window.scrollY > 0);
}
window.addEventListener('scroll', updateBack, { passive: true });
window.addEventListener('resize', updateBack);
updateBack();

backLink.addEventListener('click', e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });   // remonte tout en haut
});

// ---------- Page Contact (monte depuis le bas) ----------
const contact = document.getElementById('contact');
const contactClose = contact.querySelector('.contact-close');
let declencheur = null;   // le lien cliqué, pour lui rendre le focus à la fermeture

function setContact(open) {
  document.body.classList.toggle('contact-open', open);
  contact.setAttribute('aria-hidden', !open);
  if (open) {
    contactClose.focus({ preventScroll: true });
  } else if (declencheur) {
    declencheur.focus({ preventScroll: true });
  }
}

// tous les liens avec data-open="contact" ouvrent la page (menu du haut et menu circulaire)
document.querySelectorAll('[data-open="contact"]').forEach(lien => {
  lien.addEventListener('click', e => {
    e.preventDefault();
    declencheur = lien;
    setMenu(false);       // referme le menu circulaire s'il était ouvert
    setAbout(false);      // si About était ouverte, on la referme
    setContact(true);
  });
});

contactClose.addEventListener('click', () => setContact(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('contact-open')) setContact(false);
});

// ---------- Page About (arrive depuis la droite) ----------
const about = document.getElementById('about');

function setAbout(open) {
  document.body.classList.toggle('about-open', open);
  about.setAttribute('aria-hidden', !open);
}

// liens avec data-open="about" : ouvrent la page
document.querySelectorAll('[data-open="about"]').forEach(lien => {
  lien.addEventListener('click', e => {
    e.preventDefault();
    setMenu(false);
    setAbout(true);
  });
});

// liens avec data-close="about" (logo, Work, Projets) : referment About si elle est ouverte
document.querySelectorAll('[data-close="about"]').forEach(lien => {
  lien.addEventListener('click', e => {
    if (document.body.classList.contains('about-open')) {
      e.preventDefault();
      setMenu(false);
      setAbout(false);
    }
  });
});

// la croix referme About
document.querySelector('.about-close').addEventListener('click', () => setAbout(false));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('about-open')) setAbout(false);
});

// ---------- Liste des projets : un clic centre le slide correspondant ----------
// Règle : le 1er lien de la liste = le 1er <article>, le 2e lien = le 2e <article>, etc.
// (rien à régler dans ce fichier quand tu ajoutes un projet, il suffit de garder le même ordre)
const liensListe = document.querySelectorAll('.index a');
const articles = document.querySelectorAll('.works article');

liensListe.forEach((lien, i) => {
  lien.addEventListener('click', e => {
    e.preventDefault();
    const article = articles[i];
    if (!article) return;                                   // pas de slide de ce rang : on ne fait rien

    const media = article.querySelector('.media');
    // position du centre du slide dans la page (offsetTop ignore l'animation d'apparition)
    const centre = article.offsetTop + media.offsetTop + media.offsetHeight / 2;
    window.scrollTo({ top: Math.max(0, centre - window.innerHeight / 2), behavior: 'smooth' });
  });
});

// ---------- Clic sur un slide : transition vers la page du projet ----------
// 1) tout s'efface autour du slide choisi  2) le slide disparaît à son tour  3) la page du projet s'ouvre
let depart = false;

document.querySelectorAll('.works .media').forEach(media => {
  media.addEventListener('click', e => {
    const url = media.getAttribute('href');
    if (!url || url === '#') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;   // nouvel onglet : on laisse faire
    e.preventDefault();
    if (depart) return;
    depart = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      location.href = url;                                                // pas d'animation
      return;
    }
    media.closest('article').classList.add('chosen');
    document.documentElement.classList.add('leaving');                    // le reste s'efface (voir style.css)
    setTimeout(() => document.documentElement.classList.add('leaving-last'), 950);   // le slide disparaît
    setTimeout(() => { location.href = url; }, 1450);                     // on change de page
  });
});

// Retour arrière du navigateur : on remet la page d'accueil dans son état normal
window.addEventListener('pageshow', e => {
  if (e.persisted) {
    document.documentElement.classList.remove('leaving', 'leaving-last');
    document.querySelectorAll('.chosen').forEach(a => a.classList.remove('chosen'));
    depart = false;
  }
});

// ---------- Page About : le texte est découpé en lignes (effet de cache ligne par ligne) ----------
const texteAbout = document.querySelector('.about-text');

if (texteAbout) {
  const original = texteAbout.textContent.replace(/\s+/g, ' ').trim();
  texteAbout.setAttribute('aria-label', original);
  let largeurPrecedente = 0;

  function decouperTexteAbout() {
    // 1) chaque mot dans son <span> : le navigateur place lui-même les retours à la ligne
    texteAbout.textContent = '';
    const mots = original.split(' ').map(mot => {
      const span = document.createElement('span');
      span.textContent = mot;
      texteAbout.appendChild(span);
      texteAbout.appendChild(document.createTextNode(' '));
      return span;
    });

    // 2) on regroupe les mots qui sont à la même hauteur (= la même ligne)
    const lignes = [];
    let y = null;
    mots.forEach(span => {
      if (y === null || Math.abs(span.offsetTop - y) > 2) { lignes.push([]); y = span.offsetTop; }
      lignes[lignes.length - 1].push(span.textContent);
    });

    // 3) on reconstruit le texte : un "cache" par ligne
    texteAbout.textContent = '';
    lignes.forEach((motsDeLaLigne, n) => {
      const cache = document.createElement('span');
      cache.className = 'lm';
      cache.setAttribute('aria-hidden', 'true');
      const ligne = document.createElement('span');
      ligne.className = 'li';
      ligne.style.setProperty('--n', n);                   // numéro de la ligne (sert au décalage)
      ligne.textContent = motsDeLaLigne.join(' ');
      cache.appendChild(ligne);
      texteAbout.appendChild(cache);
    });
    largeurPrecedente = texteAbout.clientWidth;
  }

  decouperTexteAbout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(decouperTexteAbout);   // la police change la largeur des mots

  // si la fenêtre change de largeur, les lignes changent : on redécoupe
  let minuteur;
  window.addEventListener('resize', () => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => {
      if (texteAbout.clientWidth !== largeurPrecedente) decouperTexteAbout();
    }, 150);
  });
}

// ---------- Fond "télé" : grain très léger qui scintille, avec un soupçon de couleur (RVB) ----------
(function () {
  const REGLAGES = {
    intensite: 1,         // force du grain (0.5 = plus discret, 1.5 = plus marqué)
    couleur: 1,           // soupçon de rouge/vert/bleu (0 = grain gris, 2 = plus coloré)
    scintillement: 0.25,  // variation d'intensité d'une image à l'autre (0 = aucune, 0.5 = fort)
    images: 20            // nombre d'images par seconde
  };

  const canvas = document.createElement('canvas');
  canvas.id = 'grain';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  // On prépare une fois pour toutes un grand lot de bruit ; chaque image en pioche un morceau au hasard.
  const TAILLE = 256;
  const OCTETS = TAILLE * TAILLE * 4;
  const reserve = new Uint8ClampedArray(OCTETS * 4);
  for (let i = 0; i < reserve.length; i += 4) {
    const x = (Math.random() + Math.random() + Math.random()) / 3;                  // entre 0 et 1, le plus souvent proche de 0.5
    const clair = (4.6 + (x - 0.5) * 22.9) * REGLAGES.intensite;                       // luminosité du grain
    for (let c = 0; c < 3; c++) {
      reserve[i + c] = clair + (Math.random() * 2 - 1) * 0.9 * REGLAGES.couleur;    // petite variation par couleur
    }
    reserve[i + 3] = 255;
  }

  const tuile = document.createElement('canvas');
  tuile.width = tuile.height = TAILLE;
  const tctx = tuile.getContext('2d');
  const image = tctx.createImageData(TAILLE, TAILLE);

  function dimensionner() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function dessiner() {
    const depart = Math.floor(Math.random() * ((reserve.length - OCTETS) / 4)) * 4;
    image.data.set(reserve.subarray(depart, depart + OCTETS));
    tctx.putImageData(image, 0, 0);
    const motif = ctx.createPattern(tuile, 'repeat');
    const dx = Math.random() * TAILLE, dy = Math.random() * TAILLE;      // décalage au hasard à chaque image
    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = motif;
    ctx.fillRect(-dx, -dy, canvas.width, canvas.height);
    ctx.restore();
    canvas.style.opacity = 1 - Math.random() * REGLAGES.scintillement;   // petit scintillement
  }

  let dernier = 0;
  function boucle(t) {
    if (t - dernier >= 1000 / REGLAGES.images) { dernier = t; dessiner(); }
    requestAnimationFrame(boucle);
  }

  dimensionner();
  dessiner();
  window.addEventListener('resize', () => { dimensionner(); dessiner(); });
  // si la personne préfère moins de mouvement : un seul grain, fixe
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(boucle);
})();



// ---------- Page About claire : logo noir + grain qui assombrit légèrement ----------
(function () {
  const about = document.getElementById('about');
  const logo = document.querySelector('.name');
  if (!about || !logo) return;

  // 1) Copie noire du logo, placée DANS la page About : le rideau la découpe en même temps que le fond
  const logoNoir = logo.cloneNode(true);
  logoNoir.classList.add('name-n');
  logoNoir.setAttribute('aria-hidden', 'true');
  logoNoir.setAttribute('tabindex', '-1');
  logoNoir.querySelector('img').src = 'medias/Mon_Logo_N.svg';       // ton logo noir
  logoNoir.addEventListener('click', e => { e.preventDefault(); setMenu(false); setAbout(false); });
  about.insertBefore(logoNoir, about.firstChild);

  // 2) Le grain "télé", version claire : même principe que le fond sombre, mais il assombrit
  const REGLAGES = {
    intensite: 1,         // force du grain (0.5 = plus discret, 1.5 = plus marqué)
    scintillement: 0.25,  // variation d'intensité d'une image à l'autre
    images: 20            // nombre d'images par seconde
  };

  const canvas = document.createElement('canvas');
  canvas.id = 'grain-clair';
  canvas.setAttribute('aria-hidden', 'true');
  about.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const TAILLE = 256;
  const OCTETS = TAILLE * TAILLE * 4;
  const reserve = new Uint8ClampedArray(OCTETS * 4);
  for (let i = 0; i < reserve.length; i += 4) {
    const x = (Math.random() + Math.random() + Math.random()) / 3;
    const sombre = Math.max(0, (0.3 + (x - 0.5) * 39.6) * REGLAGES.intensite);   // de combien ce point assombrit le fond
    for (let c = 0; c < 3; c++) {
      reserve[i + c] = 255 - (sombre + (Math.random() * 2 - 1) * 0.6);          // 255 = ne change rien ; moins = plus sombre
    }
    reserve[i + 3] = 255;
  }

  const tuile = document.createElement('canvas');
  tuile.width = tuile.height = TAILLE;
  const tctx = tuile.getContext('2d');
  const image = tctx.createImageData(TAILLE, TAILLE);

  function dimensionner() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function dessiner() {
    const depart = Math.floor(Math.random() * ((reserve.length - OCTETS) / 4)) * 4;
    image.data.set(reserve.subarray(depart, depart + OCTETS));
    tctx.putImageData(image, 0, 0);
    const motif = ctx.createPattern(tuile, 'repeat');
    const dx = Math.random() * TAILLE, dy = Math.random() * TAILLE;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = motif;
    ctx.fillRect(-dx, -dy, canvas.width, canvas.height);
    ctx.restore();
    canvas.style.opacity = 1 - Math.random() * REGLAGES.scintillement;
  }

  let dernier = 0;
  function boucle(t) {
    // on ne dessine que quand la page About est visible (rien à faire quand elle est fermée)
    if (t - dernier >= 1000 / REGLAGES.images && getComputedStyle(about).visibility !== 'hidden') { dernier = t; dessiner(); }
    requestAnimationFrame(boucle);
  }

  dimensionner();
  dessiner();
  window.addEventListener('resize', () => { dimensionner(); dessiner(); });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(boucle);
})();


// ---------- Page Contact : titre "Get in touch", adresse mail et liens ----------
(function () {
  // ===== À MODIFIER : tes coordonnées =====
  const CONTACT = {
    titre: 'Get in touch',
    mail: 'xxxxx@studio.com',
    liens: [
      { texte: 'Mail',      url: 'mailto:xxxxx@studio.com' },
      { texte: 'Behance',   url: '#' },
      { texte: 'Instagram', url: '#' }
    ]
  };

  const section = document.getElementById('contact');
  if (!section) return;

  // un lien dans son "cache" (sert à l'effet de glissement)
  function lien(texte, url, i) {
    const cache = document.createElement('span');
    cache.className = 'm';
    const a = document.createElement('a');
    a.className = 'c-lien';
    a.href = url;
    a.textContent = texte;
    a.style.setProperty('--i', i);
    if (/^https?:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    cache.appendChild(a);
    return cache;
  }

  // ----- le titre, découpé en mots puis en lettres (comme "Selected Work") -----
  const hero = document.createElement('div');
  hero.className = 'contact-hero';
  const h1 = document.createElement('h1');
  const masque = document.createElement('span');
  masque.className = 'mask';
  const ligne = document.createElement('span');
  ligne.className = 'line';
  let n = 0;
  const mots = CONTACT.titre.trim().split(/\s+/);
  mots.forEach((mot, m) => {
    const motEl = document.createElement('span');
    motEl.className = 'word';
    [...mot].forEach(lettre => {
      const span = document.createElement('span');
      span.className = 'char';
      span.style.setProperty('--i', n++);
      span.textContent = lettre;
      span.setAttribute('aria-hidden', 'true');
      motEl.appendChild(span);
    });
    ligne.appendChild(motEl);
    if (m < mots.length - 1) ligne.appendChild(document.createTextNode(' '));
  });
  masque.appendChild(ligne);
  h1.appendChild(masque);
  h1.setAttribute('aria-label', CONTACT.titre);
  h1.classList.add('split');
  hero.appendChild(h1);

  // ----- l'adresse mail, sous le titre -----
  const mail = document.createElement('div');
  mail.className = 'contact-mail';
  mail.appendChild(lien(CONTACT.mail, 'mailto:' + CONTACT.mail, 0));
  hero.appendChild(mail);
  section.appendChild(hero);

  // ----- les liens, à droite -----
  const liste = document.createElement('ul');
  liste.className = 'contact-links';
  CONTACT.liens.forEach((l, i) => {
    const li = document.createElement('li');
    li.appendChild(lien(l.texte, l.url, i + 1));
    liste.appendChild(li);
  });
  section.appendChild(liste);
})();
