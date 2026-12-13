// Gallery IV — Africa, 1100–1600 · "Journeys of the age" (D-020). Its own page, reached through Gallery III's far passage.
// The room is the museum's own module (gallery.js); the period map is inlaid in the terrazzo. Each journey draws a line
// of points between the places the book names, in order; points of light stand for the travellers (no figures); the
// camera rises and follows while the walls dissolve; the evidence lens dims every beat that does not rest on the chosen
// kind of evidence. Journeys are data (gates/gate-02-gha-iv/journeys.json); this file is the engine.
import * as THREE from 'three';
import { warmGPU, buildGallery, SKY_TINT, pic, DPR_TOP, cardFallbacks, daylitMaterial, muralMaterial, wallStrip, pictureCredits, roomGuide } from './gallery.js?v=202612132240';
import { loadGate, buildGate, sharpen } from './gate.js?v=202612132240';
import { createAtlas } from './atlas.js?v=202612132240';
import { planMarkup, planView, planMeIn, planMeOn } from './plan.js?v=202612132240';
import { loadCues, playClip } from './cues.js?v=202612132240';
import { warm, cacheFor, startIII } from './warm.js?v=202612132240';
import { walkCtl, walkToggle, walkRate, walkWheel, walkHold, walkDown, walkMove, walkUp, walkPauseUI } from './walkctl.js?v=202612132240';
import { symbolSVG } from './brand.js?v=202612132240';
import { mountPlayer } from './player.js?v=202612132240';
import { governor } from './governor.js?v=202612132240';
import { eraLight, floorDates } from './era.js?v=202612132240';
import { corridorPanels } from './corridors.js?v=202612132240';

const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const BUILD = '202612132240';   // tools/stamp_build.py: the same build on both pages
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('reduced'), MANUAL = Q.has('manual');
// D-087, step 1 of the continuous museum (founder, 13 Dec 2026): Gallery III's page builds this room in advance, hidden inside itself
// (embed), and shows it at the end of the walk, with no page to load. Hidden, this page draws once a second (so its pictures reach the
// graphics card) and greets no one; shown, it runs as ever. Its walk back tells Gallery III's page instead of opening it, and its links
// open in the museum's page (_parent, not _top: that page may itself sit in a frame, as in a preview). A walk back that is called off
// tells that page too (tf-iv-stay), which gives Gallery IV its address back. Opened on its own, nothing changes.
const EMBED = Q.has('embed') && window.parent !== window; let HIDDEN = EMBED, hiddenDraw = 0, readySent = false;
const toParent = m => { try { window.parent.postMessage(m, location.origin); } catch (e) {} };
const goTop = url => { if (EMBED) window.parent.location.href = url; else location.href = url; };   // the museum's page, which may itself sit in a frame
if (EMBED){ const bt = document.createElement('base'); bt.target = '_parent'; document.head.appendChild(bt); }
let awake = 3;   // seconds of drawing still owed (F-026, see drawIfNeeded); declared here because pictures can arrive before the loop is set up
const SMALL = Math.min(innerWidth, innerHeight) < 700 && Math.max(innerWidth, innerHeight) < 1100;   // F-009: a phone is small in both directions. A laptop browser window that is merely short (the founder's MacBook in the preview, 6 Dec: about 1290 × 610) is not a phone (js/gallery.js)
let LANG = (Q.get('lang') || navigator.language || 'en').slice(0, 2) === 'fr' ? 'fr' : 'en';
const UI = {
  en: { kick: 'Gallery IV · Africa, 1100–1600', room: 'Journeys of the age', lede: 'Between about 1100 and 1600, African kingdoms, empires and cities organised trade, faith and learning across the continent, and were linked to each other and to the world. Choose a journey: it is drawn on the floor beneath you.',
    walkBack: '← Go back', walkFree: 'Walk freely', walkSkip: 'Skip the walk →', walkHint: 'Scroll to hurry or to turn back · tap to pause', begin: 'Begin', next: 'Next', prev: 'Back', play: 'Play', pause: 'Pause', playW: 'Journey', playA: 'Play the journey: the stops follow one another by themselves', pauseA: 'Pause the journey', lens: 'Evidence lens', all: 'All', again: 'Start again', list: 'All journeys', back1: 'Gallery III', brand: 'Portraits of Africa', langL: 'Language',
    none: 'No beat in this journey rests on archaeology.', none_: k => `No beat in this journey rests on: ${k.toLowerCase()}.`, of: (n, N, k) => `${n} of ${N} beats rest on ${k.toLowerCase()}`, allN: N => `${N} beats · choose a kind of evidence to see what each part of the story rests on`,
    reduced: 'Reduced motion: the camera stays still and each stop appears in turn.', more: 'Read the story ▾', less: 'Hide the story ▴', listen: 'Listen', vnote: 'Read by a synthetic voice (Kokoro, af_heart), from the text of this stop.', vroom: 'Each journey can be heard, read by a synthetic voice.', shown: 'Shown', srcPage: 'source', close: 'Close', enlarge: 'Enlarge the image', step: (k, N) => `Stop ${k} of ${N}`, src: 'Source', stops: n => `${n} stops`,
    canvas: 'Gallery IV: a map of Africa inlaid in the floor; a journey is drawn across it, stop by stop',
    wT: 'On the walls', wI: 'Around the room: the gallery’s title, a wall map that opens the atlas, 20 numbered plates from the book and 11 written portraits.', wallGo: 'Walk the walls →', atlasGo: 'Open the atlas', wback: 'Back to the room', jroomS: 'The room', jcount: n => `${n} journeys · swipe for more`,
    no: 'No.', figure: 'In the book', credit: 'Credit', image: 'Image', noImage: 'Not shown until its rights are cleared; the wall carries its name.', recorded: 'What the sources record', tradition: 'Tradition and memory', view: 'Historians’ interpretation',
    uncertain: 'What remains uncertain', beyond: 'Beyond the book', source: 'Source', srcBook: 'UNESCO General History of Africa IV, ch.', likeness: 'Likeness', noLikeness: 'None shown: a written portrait, from the book.', places: 'Places on the map', of2: (k, N) => `${k} / ${N}`,
    enNote: '',
    choose: 'Choose a journey', rback: 'Back to', rGate1: 'Gallery III', rnext: 'Next', rGate5: 'Gallery V', soon: 'In preparation', here: 'You are here', dirB: 'Galleries', dirT: 'The Ribbon Loop', wvnote: 'Read by a synthetic voice (Kokoro, af_heart), from the text of this wall.', listenW: 'Listen',
    home: 'Gallery IV', homeL: 'Back to the Gallery IV room', help: 'How this gallery works', text: 'Text', hideText: 'Hide text', dockJ: 'Journeys', dockW: 'Walls', dockA: 'Atlas', dockP: 'Podcast', podK: 'Gallery IV · Podcast', podT: 'Journeys of the Age: Africa, 1100 to 1600', podAt: t => `Play resumes at ${t}.`, podS: m => `About ${m} minutes, two voices, the whole volume in eleven chapters.`, podN: 'Ama and Daniel are synthetic voices (Kokoro-82M). The background sounds and music were synthesised for this podcast in the manner of West African instruments (kora, balafon, hand drums), with desert, river, forest and ocean sounds; no recording is used. Every line rests on a chapter of UNESCO’s General History of Africa, volume IV.', podCh: 'Chapters', podTr: 'Transcript', close: 'Close', close: 'Close',
    passCap: 'The passage', passSub: 'From Gallery III into Gallery IV',
    wlK: 'Gallery IV · Africa, 1100–1600', wlT: 'Welcome to Gallery IV', wlP: 'Five centuries of African kingdoms, cities and roads, told from the UNESCO General History of Africa, vol. IV. Three ways to visit:',
    wlL: [['◎', 'Journeys on the floor', 'Choose one of 14 journeys: it is drawn stop by stop on the map of Africa inlaid in the floor. Each stop says what it rests on (a written source, tradition, archaeology or a debate); the evidence lens picks them out.'],
      ['▭', 'The walls', 'Around the room: 20 plates from the book, 11 written portraits, and a wall map that opens the atlas.'],
      ['♪', 'Listening', 'Every journey, plate and portrait can be read aloud by a synthetic voice, in English or French.'],
      ['✥', 'Moving', 'The pad at the bottom left walks; drag the view to look around. The bar at the bottom shows the plan of the museum and every stop of the room: touch or slide it to go there. Swipe sideways to move along the walls or a journey. On a keyboard: the arrow keys.'],
      ['⌂', 'Coming back', 'At any time, the Gallery IV button at the top brings you back to the room.']], wlGo: 'Enter the room', wlCr: 'Picture credits' },
  fr: { kick: 'Galerie IV · Afrique, 1100–1600', room: 'Voyages d’une époque', lede: 'Entre 1100 et 1600 environ, royaumes, empires et cités d’Afrique organisaient commerce, foi et savoir à travers le continent, reliés entre eux et au monde. Choisissez un voyage : il se dessine sur le sol, sous vos pieds.',
    walkBack: '← Revenir', walkFree: 'Marcher librement', walkSkip: 'Passer la marche →', walkHint: 'Défilez pour presser le pas ou revenir · touchez pour une pause', begin: 'Commencer', next: 'Suivant', prev: 'Retour', play: 'Lecture', pause: 'Pause', playW: 'Parcours', playA: 'Lire le parcours : les étapes se suivent seules', pauseA: 'Mettre le parcours en pause', lens: 'Loupe des sources', all: 'Tout', again: 'Recommencer', list: 'Tous les voyages', back1: 'Galerie III', brand: 'Portraits d’Afrique', langL: 'Langue',
    none: 'Aucune étape de ce voyage ne repose sur l’archéologie.', none_: k => `Aucune étape de ce voyage ne repose sur : ${k.toLowerCase()}.`, of: (n, N, k) => `${n} étapes sur ${N} reposent sur : ${k.toLowerCase()}`, allN: N => `${N} étapes · choisissez un type de source pour voir sur quoi repose chaque partie du récit`,
    reduced: 'Mouvement réduit : la caméra reste immobile et chaque étape apparaît à son tour.', more: 'Lire le récit ▾', less: 'Masquer le récit ▴', listen: 'Écouter', vnote: 'Lu par une voix de synthèse (Kokoro, ff_siwis), d’après le texte de cette étape.', vroom: 'Chaque voyage peut s’écouter, lu par une voix de synthèse.', shown: 'On voit', srcPage: 'source', close: 'Fermer', enlarge: 'Agrandir l’image', step: (k, N) => `Étape ${k} sur ${N}`, src: 'Source', stops: n => `${n} étapes`,
    canvas: 'Galerie IV : une carte de l’Afrique incrustée dans le sol ; un voyage s’y dessine, étape par étape',
    wT: 'Sur les murs', wI: 'Autour de la salle : le titre de la galerie, une carte murale qui ouvre l’atlas, 20 planches numérotées du livre et 11 portraits écrits.', wallGo: 'Longer les murs →', atlasGo: 'Ouvrir l’atlas', wback: 'Retour à la salle', jroomS: 'La salle', jcount: n => `${n} voyages · faites glisser`,
    no: 'N°', figure: 'Dans le livre', credit: 'Crédit', image: 'Image', noImage: 'Non montrée tant que ses droits ne sont pas acquis\u202f; le mur porte son nom.', recorded: 'Ce que disent les sources', tradition: 'Tradition et mémoire', view: 'Interprétation des historiens',
    uncertain: 'Ce qui reste incertain', beyond: 'Au-delà du livre', source: 'Source', srcBook: 'UNESCO, Histoire générale de l’Afrique IV, chap.', likeness: 'Visage', noLikeness: 'Aucun\u202f: un portrait écrit, d’après le livre.', places: 'Lieux de la carte', of2: (k, N) => `${k} / ${N}`,
    enNote: 'Traduction française assistée par IA, relecture humaine en attente.',
    choose: 'Choisir un voyage', rback: 'Retour', rGate1: 'Galerie III', rnext: 'Ensuite', rGate5: 'Galerie V', soon: 'En préparation', here: 'Vous êtes ici', dirB: 'Galeries', dirT: 'La boucle', wvnote: 'Lu par une voix de synthèse (Kokoro, ff_siwis), d’après le texte de ce mur.', listenW: 'Écouter',
    home: 'Galerie IV', homeL: 'Retour à la salle de la Galerie IV', help: 'Comment visiter cette galerie', text: 'Texte', hideText: 'Masquer', dockJ: 'Voyages', dockW: 'Murs', dockA: 'Atlas', dockP: 'Podcast', podK: 'Galerie IV · Podcast', podT: 'Voyages d’une époque : l’Afrique de 1100 à 1600', podAt: t => `La lecture reprend à ${t}.`, podS: m => `Environ ${m} minutes, deux voix, en anglais : tout le volume en onze chapitres.`, podN: 'Ama et Daniel sont des voix de synthèse (Kokoro-82M). Les sons et la musique de fond ont été synthétisés pour ce podcast à la manière d’instruments d’Afrique de l’Ouest (kora, balafon, tambours), avec des sons de désert, de fleuve, de forêt et d’océan ; aucun enregistrement n’est utilisé. Chaque phrase repose sur un chapitre du volume IV de l’Histoire générale de l’Afrique (UNESCO).', podCh: 'Chapitres', podTr: 'Transcription (en anglais)', close: 'Fermer', close: 'Fermer',
    passCap: 'Le passage', passSub: 'De la Galerie III à la Galerie IV',
    wlK: 'Galerie IV · Afrique, 1100–1600', wlT: 'Bienvenue dans la Galerie IV', wlP: 'Cinq siècles de royaumes, de cités et de routes africaines, racontés d’après l’Histoire générale de l’Afrique de l’UNESCO, vol. IV. Trois façons de visiter\u202f:',
    wlL: [['◎', 'Les voyages au sol', 'Choisissez l’un des 14 voyages\u202f: il se dessine étape par étape sur la carte de l’Afrique incrustée dans le sol. Chaque étape dit sur quoi elle repose (source écrite, tradition, archéologie ou débat)\u202f; la loupe des sources les fait ressortir.'],
      ['▭', 'Les murs', 'Autour de la salle\u202f: 20 planches du livre, 11 portraits écrits et une carte murale qui ouvre l’atlas.'],
      ['♪', 'L’écoute', 'Chaque voyage, chaque planche et chaque portrait peut être lu par une voix de synthèse, en français ou en anglais.'],
      ['✥', 'Se déplacer', 'Le pad en bas à gauche fait marcher\u202f; glisser la vue fait regarder autour. La barre du bas montre le plan du musée et toutes les étapes de la salle\u202f: touchez-la ou faites-la glisser pour y aller. Un glissement de côté passe d’une œuvre ou d’une étape à la suivante. Au clavier\u202f: les flèches.'],
      ['⌂', 'Revenir', 'À tout moment, le bouton Galerie IV en haut ramène à la salle.']], wlGo: 'Entrer dans la salle', wlCr: 'Crédits des images' } };
const ui = k => UI[LANG][k] ?? UI.en[k];
const lz = o => o ? (o[LANG] ?? o.en ?? o) : '';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- data ----------------
// F-025 ("a 4 s freeze from III to IV"): every file this page reads at start is asked for at once, not one after another (seven waits in a row
// before), and read from the browser's cache when Gallery III's page has just fetched it during the walk here (js/warm.js).
const gj = (u, bad) => fetch(u, { cache: cacheFor(u) }).then(r => r.ok ? r.json() : bad).catch(() => bad);
const STARTP = { cfg: gj('config/museum.json'), data: gj('gates/gate-02-gha-iv/journeys.json'), voice: gj('gates/gate-02-gha-iv/voice/voice.json', null),
  cues: loadCues('gates/gate-02-gha-iv/audio/cues.json', cacheFor('gates/gate-02-gha-iv/audio/cues.json')), notes: gj('gates/gate-02-gha-iv/notes/notes.json', null),
  imgs: gj('gates/gate-02-gha-iv/stop-images.json', {}), wd: loadGate('gates/gate-02-gha-iv/walls', { noPodcast: true, cacheFor }), pod: gj('gates/gate-02-gha-iv/podcast.json', null),
  font: document.fonts.load('400 64px "Playfair Display"').catch(() => {}) };
const [CFG, DATA] = await Promise.all([STARTP.cfg, STARTP.data]);
const MAP = DATA.map, KINDS = DATA.kinds;
// the spoken stops (tools/tts_journeys.py): a synthetic voice, always disclosed on screen
const VOICE = await STARTP.voice;
// rights-cleared images for the stops (verified by the council, prepared by the crew); a stop without one shows none
await STARTP.cues;   // journeys and wall notes, joined (js/cues.js)
const NOTES = await STARTP.notes;
const hasNote = (lang, key) => !!(NOTES && NOTES.durations[lang] && NOTES.durations[lang][key]);
const IMGS = await STARTP.imgs.then(d => (d && d.images) || {});
// the room: the entrance arch faces Gallery III and opens on the passage that leads back to it
const ROOM = { id: 'gate-2', module: CFG.galleries.find(g => g.id === 'gate-2').module };   // config/museum.json: Gallery III's page builds the same room at the end of corridor 2

// ---------------- renderer, sky, room ----------------
const canvas = $('#gl'), R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
const GOV = governor({ top: DPR_TOP, start: Q.get('q') === 'low' ? Math.min(DPR_TOP, 1) : DPR_TOP, apply: d => { R.setPixelRatio(d); resize(); wake(.2); } });   // F-009: lowers the sharpness when the device cannot keep up (js/governor.js)
R.setPixelRatio(GOV.dpr);   // F-026: the same top sharpness as Gallery III's page (js/gallery.js)
const SC = new THREE.Scene(), CAM = new THREE.PerspectiveCamera(60, 1, .05, 900);
const L = CFG.light, E = CFG.environment || {}, skyGain = { value: L.skyGain };
const sunDir = (() => { const uOff = -((E.seamAzimuthDeg ?? 0) * Math.PI / 180) / (2 * Math.PI), az = (E.sunU - uOff) * 2 * Math.PI, el = (E.sunElevationDeg ?? 40) * Math.PI / 180;
  return new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); })();
const TL = new THREE.TextureLoader(), skyTex = TL.load('assets/env/sky.jpg'), panoTex = TL.load(E.image || 'assets/env/panorama.webp');
panoTex.wrapS = THREE.RepeatWrapping;
SC.add(new THREE.Mesh(new THREE.SphereGeometry(600, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  uniforms: { tSky: { value: skyTex }, tPano: { value: panoTex }, uOff: { value: -((E.seamAzimuthDeg ?? 0) * Math.PI / 180) / (2 * Math.PI) }, uTop: { value: E.topDeg ?? 64.7 }, uSpan: { value: E.spanDeg ?? 120 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vDir; uniform sampler2D tSky; uniform sampler2D tPano; uniform float uOff; uniform float uTop; uniform float uSpan;
    void main(){ vec3 d = normalize(vDir); float el = degrees(asin(clamp(d.y, -1., 1.)));
      float a = atan(d.z, d.x) / 6.2831853 + uOff, u1 = fract(a), u2 = fract(a + .5) - .5, v = clamp((uTop - el) / uSpan, 0., 1.), u = fwidth(u1) <= fwidth(u2) + 1e-6 ? u1 : u2;
      vec3 pano = texture2D(tPano, vec2(u, 1. - v)).rgb; float e = min(fract(u), 1. - fract(u)); pano = mix(pano, texture2D(tPano, vec2(-u, 1. - v)).rgb, .5 * (1. - smoothstep(0., .06, e))); float r = clamp(1. - el / 90., 0., 1.); vec2 h = length(d.xz) > 1e-4 ? normalize(d.xz) : vec2(0.);
      gl_FragColor = vec4(mix(pano, texture2D(tSky, vec2(.5) + .5 * r * h).rgb, smoothstep(uTop - 44., uTop - 12., el)), 1.); }` })));
// the sky lid over the oculi (gallery.js lid; founder, 13 Dec 2026): the panorama's trees only within a few degrees of the horizon
const LIDS = [];
const lidMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tSky: { value: skyTex }, tPano: { value: panoTex }, uOff: { value: -((E.seamAzimuthDeg ?? 0) * Math.PI / 180) / (2 * Math.PI) }, uTop: { value: E.topDeg ?? 64.7 }, uSpan: { value: E.spanDeg ?? 120 } }, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW; uniform sampler2D tSky; uniform sampler2D tPano; uniform float uOff; uniform float uTop; uniform float uSpan;
    void main(){ vec3 d = normalize(vW - cameraPosition); float el = degrees(asin(clamp(d.y, -1., 1.)));
      float a = atan(d.z, d.x) / 6.2831853 + uOff, u1 = fract(a), u2 = fract(a + .5) - .5, v = clamp((uTop - el) / uSpan, 0., 1.), u = fwidth(u1) <= fwidth(u2) + 1e-6 ? u1 : u2;
      vec3 pano = texture2D(tPano, vec2(u, 1. - v)).rgb; float r = clamp(1. - el / 90., 0., 1.); vec2 h = length(d.xz) > 1e-4 ? normalize(d.xz) : vec2(0.);
      gl_FragColor = vec4(mix(pano, texture2D(tSky, vec2(.5) + .5 * r * h).rgb, smoothstep(2., 12., el)), 1.); }` });
const gal = buildGallery(ROOM, L), DAP = { sunDir, strength: .62 };
const shellMat = daylitMaterial({ color: 0xf7f6f3, roughness: .93 }, skyGain, DAP);
const floorMat = daylitMaterial({ color: 0xf6f5f2, roughness: .4 }, skyGain, DAP, { terrazzo: true });
const add = (geo, mat, cast = true, recv = true) => { const o = new THREE.Mesh(geo, mat); o.castShadow = cast; o.receiveShadow = recv; SC.add(o); return o; };
// the walls and roof dissolve as the camera rises above them (the room opens to the sky), and return when it comes down
const coveMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.06, 1.05, 1.03) }), endMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.36, 1.38) }), SHELL = [];
shellMat.transparent = coveMat.transparent = true;
SHELL.push(add(gal.inner, shellMat), add(gal.outer, shellMat, true, false), add(gal.rim, shellMat), LIDS[0] = add(gal.lid, lidMat, false, false)); gal.reveals.forEach(g => SHELL.push(add(g, shellMat)));
gal.coveGeo.forEach(g => SHELL.push(add(g, coveMat, false, false)));
gal.passages.forEach(p => { SHELL.push(add(p.vault, shellMat)); });   // no white end wall: Gallery III's flight fades at mid-corridor and this page starts there
const corridorFloor = gal.passages.map(p => p.floor);   // laid after the floor material exists (below)
function shellFade(y){ const o = 1 - ease((y - 2.6) / 2.2); LIDS.forEach(m => { if (m) m.visible = o > .5; }); if (G1 && G1.strip){ G1.strip.mat.opacity = o; G1.strip.mesh.visible = o > .01; } shellMat.opacity = coveMat.opacity = o; shellMat.depthWrite = coveMat.depthWrite = o > .98; SHELL.forEach(m => m.visible = o > .01); WALLS.forEach(m => { m.material.opacity = m.userData.op0 * o; m.visible = o > .01; }); }
add(gal.floor, floorMat, false, true);
// Gallery III's building at the far end of the corridor: the corridor opens on to the gate one came from, not on to the landscape.
// Architecture only (its exhibition lives on index.html); it dissolves with this room's shell when the camera rises.
const G1 = (() => { const g1 = CFG.galleries.find(g => g.id === 'history'); if (!g1) return null; const A2 = gal.arches.find(a => a.to === 'history');
  const gal1 = buildGallery({ ...g1, secondary: true }, L), A1 = gal1.arches.find(a => a.to === 'gate-2'); if (!A1 || !A2) return null;
  const no = gal.wallNormalOut(A2.t), endP = gal.pt(A2.t, 1, 0).addScaledVector(no, A2.length || 7.5), w1 = gal1.pt(A1.t, 1, 0), n1 = gal1.wallNormalOut(A1.t);
  const grp = new THREE.Group(); grp.rotation.y = Math.atan2(-no.x, -no.z) - Math.atan2(n1.x, n1.z); const w1r = w1.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), grp.rotation.y);
  grp.position.set(endP.x - w1r.x, 0.003, endP.z - w1r.z); SC.add(grp);
  const add1 = (geo, mat, cast = false, recv = true) => { const o = new THREE.Mesh(geo, mat); o.castShadow = cast; o.receiveShadow = recv; grp.add(o); return o; };
  SHELL.push(add1(gal1.inner, shellMat), add1(gal1.outer, shellMat), add1(gal1.rim, shellMat), LIDS[1] = add1(gal1.lid, lidMat)); gal1.reveals.forEach(x => SHELL.push(add1(x, shellMat))); gal1.coveGeo.forEach(x => SHELL.push(add1(x, coveMat, false, false)));
  SHELL.push(add1(gal1.floor, floorMat, false, true), add1(gal1.sill(A1), floorMat, false, true));
  const strip = CFG.wallStrips ? wallStrip(gal1.m, CFG.wallStrips, 'history', LANG) : null; if (strip){ strip.mesh = add1(strip.geo, strip.mat, false, false); strip.mesh.renderOrder = 2; }   // F-025: its walls, as a picture, until its own page takes over
  return { grp, gal: gal1, strip }; })();   // with the threshold where the corridor meets Gallery III's curved wall
// Beyond Gallery III's far arch: Galleries II and I, as architecture only, each hung on the room before it. Without them the arch opened on
// the trees, and the two rooms appeared only when Gallery III's own page took over (founder, 29 Nov). No paintings in their corridors and
// no signs: at 30 m and more they are a few pixels, and the paintings alone weigh 1.4 MB.
if (G1){ let prev = { grp: G1.grp, gal: G1.gal, id: 'history' }; const lineMat = new THREE.MeshBasicMaterial({ color: 0xa8854f });   // the brass lines of the corridor floors
  for (const id of ['gallery-2', 'gallery-1']){ const g = CFG.galleries.find(x => x.id === id && x.module), E = prev.gal.arches.find(a => a.role === 'entrance'); if (!g || !E) break;
    const gl = buildGallery({ ...g, secondary: true }, L), P = gl.arches.find(a => a.to === prev.id); if (!P) break;
    const n3 = prev.gal.wallNormalOut(E.t), w3 = prev.gal.pt(E.t, 1, 0), nP = gl.wallNormalOut(P.t), far = gl.pt(P.t, 1, 0).addScaledVector(nP, P.length || 7.5);
    const grp = new THREE.Group(); grp.rotation.y = Math.atan2(-n3.x, -n3.z) - Math.atan2(nP.x, nP.z); far.applyAxisAngle(new THREE.Vector3(0, 1, 0), grp.rotation.y); grp.position.set(w3.x - far.x, .002, w3.z - far.z); prev.grp.add(grp);
    const addN = (geo, mat) => { const o = new THREE.Mesh(geo, mat); o.receiveShadow = true; grp.add(o); SHELL.push(o); return o; };
    addN(gl.inner, shellMat); addN(gl.outer, shellMat); addN(gl.rim, shellMat); gl.reveals.forEach(x => addN(x, shellMat)); gl.coveGeo.forEach(x => addN(x, coveMat)); addN(gl.floor, floorMat); { const o = new THREE.Mesh(prev.gal.sill(E), floorMat); o.receiveShadow = true; prev.grp.add(o); SHELL.push(o); }   // the threshold where this corridor meets the curved wall of the room before
    gl.passages.forEach(p => { addN(p.vault, shellMat); if (p.arch.length && p.floor) addN(p.floor, floorMat); if (p.arch.length && p.lines) addN(p.lines, lineMat); });
    prev = { grp, gal: gl, id }; }
  // F-025: beyond Gallery I's entrance this page has no Pavilion, and a patch of trees showed at the far end of the line of arches. The opening
  // now ends in light, as the passages to the galleries in preparation do (about 40 × 22 px at 1280 px wide; the Pavilion stays on its own page).
  { const E1 = prev.gal.arches.find(a => a.role === 'entrance'); if (E1 && prev.id === 'gallery-1'){ const no = prev.gal.wallNormalOut(E1.t), c = prev.gal.pt(E1.t, 1, 0).addScaledVector(no, 6);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(E1.hw * 2 + 4, (E1.height || 4.4) + 3), endMat); o.position.set(c.x, ((E1.height || 4.4) + 3) / 2 - .2, c.z); o.lookAt(o.position.clone().sub(no)); prev.grp.add(o); SHELL.push(o); } } }
// F-030 (Compliance) and the founder's rule of 29 Nov: each gallery's "?" carries the credits of its own pictures; a line at the foot of
// the list leads to the gallery next door, whose walls can be seen from here
const SCR = CFG.wallStrips?.credits ? pictureCredits({ lang: LANG, own: { url: CFG.wallStrips.credits['gate-2'], room: CFG.galleries.find(g => g.id === 'gate-2').title }, others: G1 && G1.strip ? [{ url: CFG.wallStrips.credits.history, room: CFG.galleries.find(g => g.id === 'history').title }] : [] }) : null;
// The "?" card of the room is the one every gallery uses (roomGuide in js/gallery.js; founder, 30 Nov): same look, same keys, one place to restyle.
const guideT = l => ({ kick: UI[l].wlK, title: UI[l].wlT, lead: UI[l].wlP, items: UI[l].wlL, go: UI[l].wlGo, credits: UI[l].wlCr });
const GUIDE = roomGuide({ texts: { en: guideT('en'), fr: guideT('fr') }, lang: LANG, onCredits: SCR ? () => SCR.open() : null,
  onClose: () => { document.body.classList.remove('welcome'); try { localStorage.setItem('tf-g2-welcome', '1'); } catch (e) {} { const f = document.activeElement; if (!f || f === document.body || GUIDE.dlg.contains(f)) $('#dockJ')?.focus({ preventScroll: true }); } } });   // opened by itself on arrival: the focus goes to the first control of the room; opened by the "?": the browser gives it back to the "?"
const cardOpen = () => GUIDE.isOpen() || !!SCR?.isOpen();   // while a card is open the keys belong to it
if (SCR) addEventListener('keydown', e => { if (SCR.isOpen()) e.stopImmediatePropagation(); }, true);   // while the list is open the keys belong to it (Escape closes it and does nothing else)
corridorFloor.forEach(g => add(g, floorMat, false, true)); gal.passages.forEach(p => add(p.lines, new THREE.MeshBasicMaterial({ color: 0xa8854f }), false, false));
// the corridor's panels (D-084, js/corridors.js): a map that moves with the visitor and the words of a source; once paintings
const CORR = corridorPanels(CFG, { lang: LANG, dirty: () => wake(1) });
// D-085: the panel the walk back is stopped at (or passing), and opening a panel close up (the walk waits while it is open)
let CORR_ST = null, lensNow = 0, lensWas = false; const readPanel = P => CORR.read(P, () => wake(1));
gal.passages.forEach(p => Object.keys(p.murals).forEach(k => SHELL.push(CORR.register(add(p.murals[k], p.arch.panels ? CORR.material({ G: CFG.galleries.find(g => g.id === 'gate-2'), gal, grp: null }, p, k) : muralMaterial(p.arch.murals[k]), false, false)))));
// Gallery V's entrance (founder, 5 Dec: "Add an entrance for gallery 5 in gallery 4 as it is missing"): the far arch opens on a short
// passage that ends in light, as Galleries I and II did before their rooms were built. A sign in it says which gallery this will be.
// No exhibit, no picture: only the gallery's name, its period and "In preparation" (the closed-room signs of the index page).
const G5 = (() => { const p = gal.passages.find(x => x.arch.to === 'gallery-5'), g5 = CFG.galleries.find(g => g.id === 'gallery-5'); if (!p || !g5) return null;
  SHELL.push(add(p.end, endMat, false, false)); const c = document.createElement('canvas'); c.width = 1024; c.height = 352; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const draw = () => { const l = LANG; g.fillStyle = '#f7f3ec'; g.fillRect(0, 0, 1024, 352); g.strokeStyle = '#b08d57'; g.lineWidth = 3; g.strokeRect(14, 14, 996, 324); g.textAlign = 'center';
    g.fillStyle = '#9c7743'; g.font = '500 40px Outfit, -apple-system, Segoe UI, Helvetica, Arial, sans-serif'; g.fillText(lz(g5.title).toUpperCase(), 512, 92, 940);
    g.fillStyle = '#2b2219'; g.font = '400 86px "Playfair Display", Georgia, serif'; g.fillText(lz(g5.theme), 512, 208, 940);
    g.fillStyle = '#6a5c4c'; g.font = 'italic 400 42px "Playfair Display", Georgia, serif'; g.fillText(l === 'fr' ? 'En préparation' : 'In preparation', 512, 286); tex.needsUpdate = true; wake(); };
  draw(); const no = gal.wallNormalOut(p.arch.t), W = 3.4, m = new THREE.Mesh(new THREE.PlaneGeometry(W, W * 352 / 1024), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.position.copy(gal.pt(p.arch.t, 1, 0)).addScaledVector(no, (p.arch.length || 7.5) - .6).setY(2.05); m.lookAt(m.position.clone().sub(no)); SC.add(m); SHELL.push(m); return { draw, lang: LANG }; })();   // the corridor's paintings (same corridor as Gallery III's far passage: the walls continue)
const sun = new THREE.DirectionalLight(new THREE.Color(...L.sunColor), L.sunIntensity); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 20, far: 130 }); sun.position.copy(sunDir).multiplyScalar(60); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; SC.add(sun, sun.target);
// the museum's time (founder, 12 Dec 2026; js/era.js): dates in the floor of this room and of Gallery III's building, and the light that follows history
const G4C = CFG.galleries.find(g => g.id === 'gate-2'), G3C = CFG.galleries.find(g => g.id === 'history');
const DATES = [floorDates(CFG, G4C, gal, LANG)]; DATES[0].meshes.forEach(m => SC.add(m));
if (G1 && G3C){ const d = floorDates(CFG, G3C, G1.gal, LANG); d.meshes.forEach(m => { G1.grp.add(m); SHELL.push(m); }); DATES.push(d); }
const ERA = eraLight(CFG, [{ G: G4C, gal, grp: null }, G1 && G3C ? { G: G3C, gal: G1.gal, grp: G1.grp } : null], { tint: SKY_TINT, skyGain, sun, query: Q });

// ---------------- the walls: Gallery III's exhibition engine (gate.js) with this gate's plates, written portraits and atlas ----------------
// They hang on the inner wall, so they dissolve with the shell when the camera rises over a journey.
const WD = await STARTP.wd;   // this gallery's podcast is read from its own folder: no file to look for here (it was a 404 at every load)
const WT = {
  en: { kick: 'Terrafrika Museum · Gallery IV', t1: 'Africa, 1100–1600:', t2: 'Kingdoms, cities and roads', sub: 'Gold and salt, faith and learning, coast and ocean: a continent linked to itself and to the world',
    src: 'After UNESCO, General History of Africa, vol. IV (D. T. Niane, ed., 1984)', listen: 'Fourteen journeys are drawn on the floor of this room', enWall: '',
    mapT: 'Kingdoms, cities and routes', mapS: 'Places of this gallery, 1100–1600', mapP: 'Caravans crossed the Sahara between the Maghrib and the cities of Mali and Songhay; gold from the south reached the Swahili coast and the Indian Ocean; Ethiopia and Nubia kept their churches; from 1434 Portuguese ships sailed down the Atlantic coast.',
    open: '▶  Touch a number to read its piece · the map, to open the atlas', legend: 'Dashed: main routes, after the book’s maps · Names as in the UNESCO volume; positions approximate',
    leaders: 'Figures of the age', leadersS: 'Written portraits, from the book; a picture only where one was made in their time.', inBook: 'In the book,' },
  fr: { kick: 'Musée Terrafrika · Galerie IV', t1: 'Afrique, 1100–1600\u202f:', t2: 'royaumes, cités et routes', sub: 'L’or et le sel, la foi et le savoir, la côte et l’océan\u202f: un continent relié à lui-même et au monde',
    src: 'D’après l’UNESCO, Histoire générale de l’Afrique, vol. IV (D. T. Niane, dir., 1984)', listen: 'Quatorze voyages se dessinent sur le sol de cette salle', enWall: 'Traduction française assistée par IA, relecture humaine en attente.',
    mapT: 'Royaumes, cités et routes', mapS: 'Les lieux de cette galerie, 1100–1600', mapP: 'Les caravanes traversaient le Sahara entre le Maghreb et les villes du Mali et du Songhay\u202f; l’or du Sud gagnait la côte swahili et l’océan Indien\u202f; l’Éthiopie et la Nubie gardaient leurs églises\u202f; à partir de 1434, les navires portugais descendirent la côte atlantique.',
    open: '▶  Touchez un numéro pour lire sa pièce · la carte, pour ouvrir l’atlas', legend: 'Pointillés\u202f: grandes routes, d’après les cartes du livre · Noms tels que dans le volume de l’UNESCO\u202f; positions approximatives',
    leaders: 'Figures de l’époque', leadersS: 'Portraits écrits, d’après le livre\u202f; une image seulement quand elle date de leur temps.', inBook: 'Dans le livre,' } };
const WLEFT = ['Niani', 'Majorca', 'Tinmallal', 'Sierra Leone coast', 'Benin City', 'Sanga', 'Faras', 'Igbo-Ukwu'];
const WALLS = [], addW = (geo, mat) => { const o = add(geo, mat, false, false); mat.transparent = true; o.userData.op0 = mat.opacity; WALLS.push(o); return o; };
const wallTint = geo => { const sk = gal.daylight(geo.centre.clone().addScaledVector(geo.nIn, .05), geo.nIn, new THREE.Vector3()), lum = (sk.x + sk.y + sk.z) / 3; return clamp(.55 + lum * skyGain.value * .21, .8, 1.0); };
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++){ const dx = Math.max(0, Math.abs(x - 63.5) - 48) / 16, dy = Math.max(0, Math.abs(y - 63.5) - 48) / 16, d = Math.min(1, Math.hypot(dx, dy)), v = 255 * (1 - d) ** 2, k = (y * 128 + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }   // alphaMap reads the green channel: written in alpha only, the contact shadows never showed (founder, 8 Dec 2026; as council #205)
  g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); })();
const focusFor = (w, base) => { const asp = innerWidth / innerHeight, vf = (SMALL && innerHeight > innerWidth ? 68 : 58) - 3, hf = 2 * Math.atan(Math.tan(vf * Math.PI / 360) * asp), need = (w / 2) / Math.tan(hf / 2) * (asp < 1 ? 1.08 : 1.0); return Math.max(base, Math.min(need, 11.5)); };
const ATLAS_IMG = 'assets/gates/gate-01/atlas.jpg';   // the same relief and extent (20°W–60°E, 36°S–40°N) serve both gates
const GATE = buildGate(WD, gal, { room: 'gate-2', justify: true, add: addW, tint: wallTint, small: SMALL, lang: LANG, mapSrc: ATLAS_IMG, shadowTex, focusFor, dirty: () => wake(.4), wallPortraitImages: true, texts: WT, routes: WD.atlas.routes,
  mapLabels: { left: WLEFT, dy: { Kangaba: -16, Niani: 16, Owo: -18, 'Igbo-Ukwu': 20, Kilwa: -6, Majorca: 22, Palermo: 18, Fez: 6 }, fr: { Majorca: 'Majorque', Palermo: 'Palerme', Fez: 'Fès', 'Lake Chad': 'Lac Tchad', 'Sierra Leone coast': 'Côte de Sierra Leone', Cairo: 'Le Caire', 'Bay of Boina': 'Baie de Boina', 'Benin City': 'Bénin', 'Great Zimbabwe': 'Grand Zimbabwe' } } });
const WS = GATE.stations;

// ---------------- the inlaid map ----------------
const [MW, MH] = MAP.size, [LON0, LON1] = MAP.lon, [LAT0, LAT1] = MAP.lat;
const toW = (lon, lat, y = .03) => new THREE.Vector3(((lon - LON0) / (LON1 - LON0) - .5) * MW, y, (.5 - (lat - LAT0) / (LAT1 - LAT0)) * MH);
const mapTex = TL.load(MAP.image); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
const mapMat = new THREE.ShaderMaterial({ uniforms: { t: { value: mapTex } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D t; varying vec2 vUv;
    void main(){ vec2 q = (vUv - .5) * 2.; float r = length(q), w = fwidth(r);
      if (r > 1.) discard;
      vec3 c = texture2D(t, vUv).rgb * 1.08, bronze = vec3(.71, .54, .31);
      float ring = smoothstep(.972 - w, .972, r) * (1. - smoothstep(.986, .986 + w, r)) + smoothstep(.993 - w, .993, r);
      gl_FragColor = vec4(mix(c, bronze, clamp(ring, 0., 1.)), 1.);
      #include <colorspace_fragment>
    }` });
const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), mapMat); mapMesh.rotation.x = -Math.PI / 2; mapMesh.position.y = .012; SC.add(mapMesh);

// ---------------- shared pieces ----------------
const KCOL = { written: 0xf4ecdb, tradition: 0xe48a68, archaeology: 0x93c47d, debated: 0xc9c3b8 };
// F-032 phase 4: the four kinds of evidence drawn with the brand's shapes, the same on the floor, in the lens and on the card:
// written source = two lines of text · tradition = the open circle of a voice · archaeology = the gate on its ground · debated = the half-lit oculus
const ARCH = (() => { const o = new THREE.Shape(); o.moveTo(-.2, -.16); o.lineTo(-.2, .04); o.absarc(0, .04, .2, Math.PI, 0, true); o.lineTo(.2, -.16); o.lineTo(.135, -.16); o.lineTo(.135, .04); o.absarc(0, .04, .135, 0, Math.PI, false); o.lineTo(-.135, -.16); o.closePath(); return new THREE.ShapeGeometry(o, 24); })();
function markerObj(k, mat){ const g = new THREE.Group(), m = geo => { const x = new THREE.Mesh(geo, mat); g.add(x); return x; };
  if (k === 'written'){ m(new THREE.PlaneGeometry(.46, .1)).position.y = .09; m(new THREE.PlaneGeometry(.32, .1)).position.set(-.07, -.09, 0); }
  else if (k === 'tradition') m(new THREE.RingGeometry(.15, .25, 40));
  else if (k === 'archaeology'){ m(ARCH); m(new THREE.PlaneGeometry(.56, .07)).position.y = -.2; }
  else { m(new THREE.RingGeometry(.16, .25, 40)); m(new THREE.CircleGeometry(.16, 24, -Math.PI / 2, Math.PI)); }
  return g; }
function labelCanvas(text){ const c = document.createElement('canvas'), g = c.getContext('2d'), F = 64; g.font = `400 ${F}px "Playfair Display", Georgia, serif`; const w = Math.ceil(g.measureText(text).width) + 60;
  c.width = w; c.height = 104; g.font = `400 ${F}px "Playfair Display", Georgia, serif`; g.textBaseline = 'middle'; g.fillStyle = 'rgba(16,24,34,.72)'; g.beginPath(); g.roundRect(0, 8, w, 88, 44); g.fill();
  g.fillStyle = '#f6efe2'; g.fillText(text, 30, 54); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, w }; }
function labelSprite(text){ const { t, w } = labelCanvas(text), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(.0046 * w, .0046 * 104, 1); s.center.set(.5, -.35); s.renderOrder = 5; s.userData.base = s.scale.clone(); return s; }
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(.35, 'rgba(255,196,96,.55)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const NC = SMALL ? 40 : 64, cpos = new Float32Array(NC * 3), cara = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(cpos, 3)),
  new THREE.PointsMaterial({ map: glowTex, size: .2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc77a }));
const jit = Array.from({ length: NC }, (_, i) => [Math.sin(i * 12.9898) * .5, Math.cos(i * 78.233) * .5, (i * 0.6180339) % 1]);
cara.frustumCulled = false; cara.visible = false; SC.add(cara);
const fleetN = 9, fpos = new Float32Array(fleetN * 3), fcol = new Float32Array(fleetN * 3), fleet = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(fpos, 3)).setAttribute('color', new THREE.BufferAttribute(fcol, 3)),
  new THREE.PointsMaterial({ map: glowTex, size: .26, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true }));
fleet.frustumCulled = false; fleet.visible = false; SC.add(fleet);

// ---------------- full-scale pieces: plain volumes at true size, rising out of the map ----------------
// "Reconstruction of dimensions, not of appearance": only the measurements the book gives are drawn; surfaces stay plain.
function courseTex(chevron){ const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#a49a8b'; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 22){ g.fillStyle = 'rgba(60,50,40,.28)'; g.fillRect(0, y, 512, 2); for (let x = (y / 22 % 2) * 14; x < 512; x += 28){ g.fillStyle = 'rgba(60,50,40,.16)'; g.fillRect(x, y, 2, 22); } }
  if (chevron){ const y0 = 1024 * (1 - 6.9 / 7.3), y1 = 1024 * (1 - 6.1 / 7.3); g.strokeStyle = 'rgba(52,42,30,.9)'; g.lineWidth = 12; g.beginPath();
    for (let x = 0; x <= 512; x += 64){ g.moveTo(x, y1); g.lineTo(x + 32, y0); g.lineTo(x + 64, y1); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function dimLabel(text, at, group){ const s = labelSprite(text); s.position.copy(at); s.center.set(.5, .5); s.userData.dim = true; group.add(s); return s; }
const PIECES = {
  // a section of a curved free-standing wall: height, base and top thickness (top varies along the section), arc length, radius
  wall(prm, P){ const g = new THREE.Group(), H = prm.height, b = prm.base, [t0, t1] = prm.top, Lw = prm.length, Rr = prm.radius, N = 64, A = Lw / Rr;
    const C = new THREE.Vector3(P.x, 0, P.z - Rr), pos = [], uv = [], idx = [], face = (u, side, y) => { const th = -A / 2 + A * u, tt = lerp(t0, t1, u), half = lerp(b, tt, y / H) / 2, r = Rr + side * half;
      return [C.x + r * Math.sin(th), y, C.z + r * Math.cos(th)]; };
    const quad = (a, bb, c, d) => { const o = pos.length / 3; pos.push(...a, ...bb, ...c, ...d); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const U = (u, y) => [u * Lw / 6, y / H];
    for (let i = 0; i < N; i++){ const u0 = i / N, u1 = (i + 1) / N;
      for (const side of [1, -1]){ quad(face(u0, side, 0), face(u1, side, 0), face(u1, side, H), face(u0, side, H)); uv.push(...U(u0, 0), ...U(u1, 0), ...U(u1, H), ...U(u0, H)); }
      quad(face(u0, -1, H), face(u1, -1, H), face(u1, 1, H), face(u0, 1, H)); uv.push(0, 1, .1, 1, .1, 1, 0, 1); }
    for (const u of [0, 1]){ quad(face(u, -1, 0), face(u, 1, 0), face(u, 1, H), face(u, -1, H)); uv.push(0, 0, .1, 0, .1, 1, 0, 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    geo.setAttribute('sky', new THREE.Float32BufferAttribute(new Array(pos.length).fill(.17), 3));   // standing in the open: even sky light on every face, as the daylight model gives the room
    const mat = daylitMaterial({ map: courseTex(prm.chevron), roughness: .95, side: THREE.DoubleSide }, skyGain), m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
    // the measurements, in metres, at the near end of the section
    const e = face(1, 1, 0), e2 = face(1, -1, 0), top = face(1, 1, H);
    const dims = [dimLabel(`${H} m`, new THREE.Vector3(e[0] + .9, H / 2, e[2] + .6), g), dimLabel(`${b} m`, new THREE.Vector3((e[0] + e2[0]) / 2 + .6, .45, (e[2] + e2[2]) / 2 + 1.2), g), dimLabel(`${t0}–${t1} m`, new THREE.Vector3(top[0] + .6, H + .55, top[2] + .3), g)];
    return { group: g, dims, view: prm.view }; },
  lights(prm, P){ const g = new THREE.Group(), N = prm.count, pos = new Float32Array(N * 3), R = prm.radius || 1.4, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++){ const r = R * Math.sqrt((i + .5) / N), a = i * ga; pos.set([P.x + r * Math.cos(a), .06, P.z + r * Math.sin(a)], i * 3); }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex, size: prm.size || .16, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2a8 }));
    pts.frustumCulled = false; g.add(pts);
    const dims = prm.label ? [dimLabel(lz(prm.label), new THREE.Vector3(P.x, .5, P.z - R - .15), g)] : []; dims.forEach(d => d.scale.multiplyScalar(.42));
    return { group: g, dims, view: prm.view, flat: true, update: t => geo.setDrawRange(0, Math.round(ease(t) * N)) }; } };

// ---------------- a journey: its stops, its dotted line, its markers ----------------
// a journey's line, markers, labels and pieces are freed on the GPU when it is left (phones keep few resources)
function dropJourney(){ if (!JR) return; SC.remove(JR.group); JR.group.traverse(o => { o.geometry?.dispose(); const ms = [].concat(o.material || []); ms.forEach(m => { m.map?.dispose(); m.dispose?.(); }); }); JR = null; }
let JR = null;
function buildJourney(J){
  dropJourney();
  const group = new THREE.Group(), STOPS = J.stops.map(s => ({ ...s, P: toW(...s.ll), img: s.img || IMGS[`${J.id}--${s.id}`] })), offLine = st => st.offroute || st.overview || st.nomark;
  const first = Math.max(0, STOPS.findIndex(st => !offLine(st))), PATH = [{ p: STOPS[first].P.clone(), s: 0 }], AT = [0];   // the line starts at the first place on the road
  let acc = 0;   // gentle arcs between successive distinct places, sampled every 4 cm; s = arc length
  let lastOn = first;
  for (let k = 1; k < STOPS.length; k++){ const A = STOPS[lastOn].P, B = STOPS[k].P, d = A.distanceTo(B);
    if (offLine(STOPS[k]) || k <= first){ AT[k] = acc; continue; } lastOn = k;
    if (d > .05){ const n = new THREE.Vector3(-(B.z - A.z), 0, B.x - A.x).normalize().multiplyScalar(d * .12 * (STOPS[k].bend ?? 1)), M = A.clone().add(B).multiplyScalar(.5).add(n), N = Math.ceil(d / .04);
      for (let i = 1; i <= N; i++){ const u = i / N, p = A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(M, 2 * u * (1 - u)).addScaledVector(B, u * u); acc += p.distanceTo(PATH[PATH.length - 1].p); PATH.push({ p, s: acc }); } }
    AT[k] = acc; }
  const TOTAL = AT[AT.length - 1];
  const pathAt = s => { s = clamp(s, 0, TOTAL); let lo = 0, hi = PATH.length - 1; while (hi - lo > 1){ const m = (lo + hi) >> 1; if (PATH[m].s < s) lo = m; else hi = m; }
    const a = PATH[lo], b = PATH[hi], u = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0; return a.p.clone().lerp(b.p, u); };
  const Z = J.zoom || 1, DOT = .22 * Z, NDOT = Math.floor(TOTAL / DOT) + 1;   // a journey inside one region draws everything finer
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(.07 * Z, 16), new THREE.MeshBasicMaterial({ color: 0xffd27a }), NDOT);
  const dotsU = new THREE.InstancedMesh(new THREE.CircleGeometry(.1 * Z, 16), new THREE.MeshBasicMaterial({ color: 0x24180a, transparent: true, opacity: .55, depthWrite: false }), NDOT);
  { const m = new THREE.Matrix4(), r = new THREE.Matrix4().makeRotationX(-Math.PI / 2); for (let i = 0; i < NDOT; i++){ const p = pathAt(i * DOT); m.makeTranslation(p.x, .024, p.z).multiply(r); dots.setMatrixAt(i, m); m.makeTranslation(p.x, .02, p.z).multiply(r); dotsU.setMatrixAt(i, m); } }
  dots.count = dotsU.count = 0; dots.frustumCulled = dotsU.frustumCulled = false; group.add(dotsU, dots);   // instanced: the bounds of one dot would cull the line
  // markers: shape (the brand's, F-032) and colour both carry the kind of evidence
  const MARKERS = [];
  for (const [k, st] of STOPS.entries()){ if (st.overview || st.nomark) continue;
    const dup = MARKERS.find(m => m.P.distanceTo(st.P) < .05 && m.kind === st.kind); if (dup){ dup.ks.push(k); continue; }
    const mat = new THREE.MeshBasicMaterial({ color: KCOL[st.kind], transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const o = markerObj(st.kind, mat);
    o.rotation.x = -Math.PI / 2; o.scale.setScalar(st.zoom || Z); o.position.set(st.P.x, .03 + MARKERS.length * .0005, st.P.z); o.visible = false; group.add(o);
    const same = MARKERS.find(m => m.P.distanceTo(st.P) < .05), lab = same ? null : labelSprite(lz(st.label || st.place));
    if (lab){ lab.position.set(st.P.x, .08, st.P.z); lab.center.x = st.side === 'right' ? -.08 : st.side === 'left' ? 1.08 : .5; lab.visible = false; group.add(lab); }
    MARKERS.push({ P: st.P, kind: st.kind, ks: [k], o, mat, lab }); }
  const PCS = {}; for (const st of STOPS) if (st.piece && !PCS[st.piece.id]){ const pc = PIECES[st.piece.kind](st.piece, st.P); pc.group.scale.y = .001; pc.group.visible = false; pc.t = 0; group.add(pc.group); PCS[st.piece.id] = pc; }
  cara.material.size = .2 * Z;
  SC.add(group);
  JR = { J, STOPS, PATH, AT, TOTAL, pathAt, DOT, NDOT, dots, dotsU, MARKERS, group, PCS }; }

// ---------------- state and camera ----------------
let lens = 'all', cur = -1, head = 0, from = 0, to = 0, travelT = 1, travelD = 0, playing = false, dwellT = 0, phase = REDUCED ? 'room' : 'arrive', clock = 0, arriveT = 0;   // reduced motion: no walk in through the passage
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
const portrait = () => innerHeight > innerWidth;
const OVER = () => ({ pos: new THREE.Vector3(0, portrait() ? 27 : 17.5, portrait() ? 6 : 9.5), look: new THREE.Vector3(0, 0, portrait() ? -.6 : -1.2) });
const ENTRY = { pos: new THREE.Vector3(0, 1.62, 15.2), look: new THREE.Vector3(0, .2, 2) }, DOOR = { pos: new THREE.Vector3(0, 1.62, 20), look: new THREE.Vector3(0, 1.0, 8) };
function shotAt(p, lift){ const z = Math.max(ZMIN, (JR && cur >= 0 && JR.STOPS[cur].zoom) || JR?.J.zoom || 1), H = ((portrait() ? 8.6 : 6.8) + lift) * z, D = ((portrait() ? 3.4 : 4.8) + lift * .45) * z, sx = portrait() ? 0 : -H * .22, sz = portrait() ? H * .2 : 0;   // the stop sits right of the card, or above it on a phone
  return { pos: new THREE.Vector3(p.x + sx, H, p.z + D + sz), look: new THREE.Vector3(p.x + sx, 0, p.z - .3 + sz) }; }
const matches = k => lens === 'all' || JR.STOPS[k].kind === lens;
const ZMIN = .8;   // F-027 (founder: yes, 5 Dec): close views (zoom .42 to .7) showed a blurred patch of the floor map, 93 px to the metre; the camera now stays at .8 of its height or more
camPos.copy(REDUCED ? ENTRY.pos : DOOR.pos); camLook.copy(REDUCED ? ENTRY.look : DOOR.look);

function go(k){ if (!JR || k < 0 || k >= JR.STOPS.length) return; const was = cur; cur = k; phase = 'stop'; syncInert(); dwellT = 0; stopVoice(); wantSpeak = voiceOn;
  from = head; to = JR.AT[k]; travelD = Math.abs(to - from); travelT = (REDUCED || (was < 0 && head === to)) ? 1 : 0; if (REDUCED) head = to;
  JR.MARKERS.forEach(m => { if (m.ks.some(i => i <= k)){ m.o.visible = true; if (m.lab) m.lab.visible = true; } });
  render(); }
function next(){ for (let k = cur + 1; k < JR.STOPS.length; k++) if (matches(k)) return go(k); end(); }
function prev(){ for (let k = cur - 1; k >= 0; k--) if (matches(k)) return go(k); }
function end(){ playing = false; uiPlay(); }
function lensText(){ const N = JR.STOPS.length, n = JR.STOPS.filter(s => lens === 'all' || s.kind === lens).length;
  return lens === 'all' ? ui('allN')(N) : n ? ui('of')(n, N, lz(KINDS[lens])) : (lens === 'archaeology' ? ui('none') : ui('none_')(lz(KINDS[lens]))); }
function setLens(k){ lens = k; document.querySelectorAll('#lens button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  JR.MARKERS.forEach(m => m.mat.opacity = lens === 'all' || m.kind === lens ? 1 : .22); $('#lensSum').textContent = lensText(); lensLabel();
  if (cur >= 0 && !matches(cur)){ const k2 = JR.STOPS.findIndex((s, i) => i > cur && matches(i)); if (k2 >= 0) go(k2); else { const b = [...JR.STOPS.keys()].reverse().find(i => i < cur && matches(i)); if (b != null) go(b); } } else render(); }
function endArrival(){ if (phase !== 'arrive') return; arriveT = 1; ARR.t = 1e9; fovNow = null; document.body.classList.remove('arriving'); $('#cap').classList.remove('on'); }   // a deep link (?j=) or a shortcut cuts the corridor walk short
function begin(id){ endArrival(); if (phase === 'wall'){ wk = -1; document.body.classList.remove('walls'); wallCards(false); } const J = DATA.journeys.find(j => j.id === id) || DATA.journeys[0]; buildJourney(J); head = 0; cur = -1; lens = 'all';
  document.body.classList.add('on'); cards(true); shellUI(); go(JR.STOPS.findIndex((s, i) => matches(i))); $('#next').focus({ preventScroll: true }); }
function toList(){ stripShow(false); stopVoice(); playing = false; cur = -1; phase = 'room'; WK.moved = false; setSheet(false); shellUI(); document.body.classList.remove('on'); cards(false); dropJourney(); render(); $('#dockJ')?.focus({ preventScroll: true }); }
function restart(){ head = 0; cur = -1; JR.dots.count = JR.dotsU.count = 0; JR.MARKERS.forEach(m => { m.o.visible = false; if (m.lab) m.lab.visible = false; }); go(JR.STOPS.findIndex((s, i) => matches(i))); }
// back to Gallery III: walk out through the corridor (a look at the paintings, left then right), into Gallery III's room (built here),
// a look up at its ceiling and down to its walls; then index.html opens under a picture of that view and carries on from it
// arriving: (a walk out of the corridor when one comes straight to this page) in the corridors' wide shot, which then closes
// back to the normal view inside the room (founder: a wide shot, not a 360° turn)
const WIDE = () => portrait() ? 100 : 84, NORMAL = () => portrait() ? 68 : 58; let fovNow = null;
const ARR = { t: 0, walk: true };
function arriveStep(dt){ ARR.t += dt; const W = ARR.walk ? 3.4 : 0, S = 3.2, t = ARR.t; arriveT = clamp(t / (W + S), 0, 1);
  if (t < W){ const k = ease(t / W); wantPos.copy(DOOR.pos).lerp(ENTRY.pos, k); wantLook.copy(DOOR.look).lerp(ENTRY.look, k); fovNow = WIDE(); return; }
  const v = clamp((t - W) / S, 0, 1), k = ease(v), z0 = ARR.walk ? ENTRY.pos.z : 10.5, z = z0 - 1.5 * k, ps = ARR.walk ? -.107 : 0, pitch = ps + (-.1 - ps) * k;
  wantPos.set(0, 1.62, z); wantLook.set(0, 1.62 + Math.sin(pitch) * 5, z - Math.cos(pitch) * 5); fovNow = WIDE() + (NORMAL() - WIDE()) * k;
  if (v >= 1){ fovNow = null; Object.assign(WK, { x: 0, z, yaw: 0, pitch: -.1 }); phase = 'room'; arrived(); syncInert(); } }
let LV = null;
const warmIII = () => { const X = CFG.galleries.find(g => g.id === 'history')?.exhibit; return warm('index.html?v=' + BUILD + '&lang=' + LANG, X ? startIII(X) : []); };
function toGate1(){ if (phase === 'leave' || PREVIEW) return; endArrival(); stopVoice(); playing = false; const url = 'index.html?v=' + BUILD + '&lang=' + LANG + '#from-gate-2';   // F-025: the language always goes with the visitor
  warmIII();   // F-025: Gallery III's page and its data are fetched during the walk back
 
  if (!G1){ podKeep(); if (EMBED){ LEAVING = true; toParent({ type: 'tf-iv-return', url, lang: LANG }); return; } location.href = url; return; }   // F-018: with reduced motion the walk is kept too, gently (no widening of the view)
  stripShow(false); dropJourney(); cur = -1; wk = -1; document.body.classList.remove('on', 'walls'); welcome(false); setSheet(false); phase = 'leave'; document.body.classList.add('arriving'); syncInert();
  // Where Gallery III's page comes to rest (it left this when the visitor walked here; same window size only): the walk then ends there, at
  // rest, with the wide shot closed, and nothing moves after the page has changed. Without it, the walk ends in the wide shot as before.
  let RET = null; try { const r = JSON.parse(sessionStorage.getItem('tf-return') || 'null'); if (r && r.w === innerWidth && r.h === innerHeight && [r.x, r.z, r.yaw, r.pitch, r.fov].every(Number.isFinite))
    RET = { pos: new THREE.Vector3(r.x, 0, r.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), G1.grp.rotation.y).add(G1.grp.position).setY(1.62), yaw: r.yaw + G1.grp.rotation.y, pitch: r.pitch, fov: r.fov }; } catch (e) {}
  // The second point is always ahead of the visitor. From the entrance, at z 13.7, it lay behind, and the walk began with a hook.
  // D-088: begun from inside the corridor, the walk keeps only the points still ahead of the visitor
  const V = z => new THREE.Vector3(0, 1.62, z), pts = [camPos.clone().setY(1.62), ...(camPos.z < 14 ? [V(Math.min(14.8, camPos.z + 1))] : []), ...[15.5, 18.5, 23, 27, 29.5, 32.5].filter(z => z > camPos.z + 1).map(V)];
  if (pts.length < 2) pts.push(V(Math.max(32.5, camPos.z + 1.5))); if (RET){ if (pts.length > 2 && pts[pts.length - 1].z < RET.pos.z) pts.pop(); pts.push(RET.pos); }
  const C = new THREE.CatmullRomCurve3(pts); C.arcLengthDivisions = 2400; const len = C.getLength();   // a fine table of lengths: with the default 200 the pace jumped by 1 m/s for a frame at each point of the path
  let sweepAt = 0; { let bd = 1e9; for (let i = 0; i <= 400; i++){ const q = C.getPointAt(i / 400); if (Math.abs(q.z - 21.5) < bd){ bd = Math.abs(q.z - 21.5); sweepAt = i / 400; } } }
  // D-085: the walk stops abreast of the corridor's panels and turns to each (js/corridors.js); with reduced motion it does not, and the
  // panels are offered to read close up all along the corridor
  const ST = CORR.stopOn({ at: d => C.getPointAt(Math.min(1, d / len)), len }), look = !!ST && !REDUCED && ST.d >= 1 && ST.d <= len - 1.5; if (look) sweepAt = ST.d / len;
  const f0 = CAM.getWorldDirection(new THREE.Vector3()), H = look ? ST.H : 0, T1 = Math.max(2, sweepAt * len / 1.6), T2 = Math.max(3.5, (1 - sweepAt) * len / 1.6);
  // F-023: the first turn takes the time its angle needs (at most the glide's own 55 degrees a second; before, a half turn in 1.2 s), and the walk waits for most of it
  const y0 = Math.atan2(-f0.x, -f0.z), tg0 = C.getTangentAt(.02), dY = Math.abs(((Math.atan2(-tg0.x, -tg0.z) - y0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI), TT = Math.max(1.2, dY * 1.5 / TURN), W0 = Math.max(0, TT - 1.2) * .6;
  LV = { C, t: 0, H, T1, T2, T: W0 + T1 + H + T2, W0, TT, sweepAt, y0, p0: Math.atan2(f0.y, Math.hypot(f0.x, f0.z)), url: RET ? url + '-settled' : url, RET, done: false, W: walkCtl(), st: ST, look, len }; pauseUI(); }
// D-088: the pad turned takes the lead
function leaveStep(dt){ const F = LV; if (!F) return; if (Math.abs(WK.turn) > .3 && walkHere()) return; const vR = F.done || F.skip ? 1 : walkRate(F.W, dt, walkHold(k => WK.keys.has(k) || WK.keys.has({ arrowup: 'ArrowUp', arrowdown: 'ArrowDown' }[k]))); F.t += dt * vR;   // F-022: the visitor sets the pace, and can walk it back
  if (F.t <= 0 && vR < 0){ walkedBack(); return; } if (F.T - F.t < 2.5 && !F.done && vR > 0) soundOut(2.4); const t = Math.max(0, F.t - F.W0), e = x => x * x * (3 - 2 * x);
  const u = t < F.T1 ? F.sweepAt * e(t / F.T1) : t < F.T1 + F.H ? F.sweepAt : F.sweepAt + (1 - F.sweepAt) * e(clamp((t - F.T1 - F.H) / F.T2, 0, 1));
  const p = F.C.getPointAt(clamp(u, 0, 1)), tg = F.C.getTangentAt(clamp(u, 0, .999));
  let yaw = Math.atan2(-tg.x, -tg.z), pitch = -.08; const k = clamp(F.t / F.TT, 0, 1); yaw = F.y0 + (((yaw - F.y0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * e(k); pitch = F.p0 + (pitch - F.p0) * e(k);
  const b = clamp((t - F.T1 + .6) / .9, 0, 1) * (1 - clamp((t - F.T1 - F.H + .6) / .9, 0, 1)); void b; fovNow = REDUCED ? NORMAL() : NORMAL() + (WIDE() - NORMAL()) * ease(clamp(t / 1.6, 0, 1));   // the wide shot of the corridors (F-018: none with reduced motion)
  const v = clamp((t - F.T1 - F.H) / F.T2, 0, 1), R = F.RET, kE = ease(clamp((v - .6) / .4, 0, 1)); pitch += ((R ? R.pitch : 0) - pitch) * kE;
  if (R){ yaw += (((R.yaw - yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * kE; fovNow += (R.fov - fovNow) * ease(clamp((v - .7) / .3, 0, 1)); }   // turning to the view Gallery III's page rests in, the wide shot closing
  let at = p; lensNow = 0;
  if (F.st){ const d = clamp(u, 0, 1) * F.len, tau = F.look ? t - F.T1 : (d < F.st.d ? -1 : F.st.H); CORR_ST = F.st; if (CORR.drive(F.st, d, tau, F.look)) wake(1);
    if (F.look && tau > 0 && tau < F.H){ const o = CORR.pose(F.st, tau, F.C.getPointAt(F.sweepAt).setY(p.y), { yaw, pitch, fov: fovNow ?? NORMAL() }, innerWidth / innerHeight); at = o.pos; yaw = o.yaw; pitch = o.pitch; fovNow = o.fov; lensNow = o.shift; CORR.prompt(o.look ? [o.look] : [], readPanel); }
    else CORR.prompt(!F.look && d >= F.st.dA && d <= F.st.dB ? F.st.looks.map(l => l.P) : [], readPanel); }
  wantPos.copy(at); wantLook.set(at.x - Math.sin(yaw) * Math.cos(pitch) * 5, at.y + Math.sin(pitch) * 5, at.z - Math.cos(yaw) * Math.cos(pitch) * 5);
  if (F.t >= F.T && !F.done){ F.done = true; walkOn(false); if (!R) wantLook.set(p.x, p.y, p.z + 5); handoffNext = F.url; } }
// F-022: during the walk out the visitor can go back into the room or skip to the arrival in Gallery III
let walkShown = false; function walkOn(on){ if (on === walkShown) return; walkShown = on; $('#walkbar').classList.toggle('on', on); }
// D-088: during the guided walk, "Walk freely" (or turning with the keys, the pad or the trackpad) stops it where the visitor stands, in the
// room or the corridor, facing the way they look; from there they walk on themselves. Beyond the corridor, in Gallery III, the guided walk goes on.
function walkHere(){ const at = phase === 'leave' && LV && !LV.done && !LV.skip ? toWalk(camPos.x, camPos.z) : null; if (!at) return false;
  if (EMBED) toParent({ type: 'tf-iv-stay' }); LV = null; fovNow = null; walkOn(false); soundBack(); document.body.classList.remove('arriving');
  const d = camLook.clone().sub(camPos); Object.assign(WK, { x: at.x, z: at.z, yaw: Math.atan2(-d.x, -d.z), pitch: clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.75, .35), moved: true, wf: 0, wt: 0 });
  phase = 'room'; setSheet(false); shellUI(); render(); syncInert(); greeted = true; G1?.strip?.load(); return true; }
// skipping: a short fade to paper, then Gallery III's page, which opens from paper on the arrival (no hand-over picture: it would cut in under the fade)
let noPicture = false;
function skipLeave(){ if (phase !== 'leave' || !LV || LV.done || LV.skip) return; const F = LV; F.skip = true; walkOn(false); soundOut(.22); const w = $('#whiteout'); w.style.background = ''; w.classList.add('quick', 'on');
  setTimeout(() => { if (LV === F && !F.done){ noPicture = true; F.t = F.T; } }, 250); }
// walked back to where the walk out began: the view is the one the visitor left, so the room simply resumes (F-022)
function walkedBack(){ if (EMBED) toParent({ type: 'tf-iv-stay' }); const F = LV; LV = null; fovNow = null; walkOn(false); soundBack(); document.body.classList.remove('arriving');
  Object.assign(WK, { x: F.C.getPointAt(0).x, z: F.C.getPointAt(0).z, yaw: F.y0, pitch: F.p0, moved: false }); phase = 'room'; setSheet(false); shellUI(); render(); syncInert(); if (!greeted) arrived(); }
const pauseUI = () => walkPauseUI(LV && LV.W, { pause: '❚❚', go: '▶' });
function walkPause(){ if (phase !== 'leave' || !LV || LV.done || LV.skip) return; walkToggle(LV.W); pauseUI(); $('#wkPause').setAttribute('aria-label', LV.W.paused ? (LANG === 'fr' ? 'Reprendre la marche' : 'Continue the walk') : (LANG === 'fr' ? 'Mettre la marche en pause' : 'Pause the walk')); }
function cancelLeave(){ if (phase !== 'leave' || !LV || LV.done || LV.skip) return; if (EMBED) toParent({ type: 'tf-iv-stay' }); LV = null; fovNow = null; walkOn(false); soundBack(); document.body.classList.remove('arriving');
  // turned round on the spot, in the room or (D-088) in the corridor, which is now walked freely too; beyond it, a short fade back to its far end
  const inside = inWalk(camPos.x, camPos.z), back = CO.clone().addScaledVector(CN, CL - .5);
  Object.assign(WK, { x: inside ? camPos.x : back.x, z: inside ? camPos.z : back.z, yaw: 0, pitch: -.1, moved: false }); phase = 'room'; if (!inside) dipTo(); setSheet(false); shellUI(); render(); syncInert(); if (!greeted) arrived(); }   // a visitor who turned back during the arrival still gets the welcome
let handoffNext = null, LEAVING = false;   // once the next page is on its way nothing more is drawn

// ---------------- interface ----------------
const shape = k => `<span class="mk ${k}" aria-hidden="true"></span>`;
const au = new Audio(); au.preload = 'auto';
let voiceOn = false, vq = [], speaking = false, spokeAt = 0, wantSpeak = false;
const hasClip = k => !!(VOICE && VOICE.durations[LANG] && VOICE.durations[LANG][k]);
function clipsFor(k){ if (!JR || k < 0) return []; const first = JR.STOPS.findIndex((s, i) => matches(i)), L = [];
  if (k === first) L.push(`${JR.J.id}--intro`); L.push(`${JR.J.id}--${JR.STOPS[k].id}`); return L.filter(hasClip); }
function stopVoice(){ vq = []; speaking = false; au.pause(); }
// ---------------- the gate's podcast: two synthetic voices through the whole volume, with chapters and a transcript ----------------
const POD = await STARTP.pod;
const podA = document.getElementById('podA'); let podBack = null;
const PLAYER = mountPlayer(podA, { lang: LANG, duration: () => (POD || {}).duration || 0, ensure: () => podSrc() });   // F-032 phase 5: the brand's player (js/player.js)
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function podUI(){ const b = $('#dockP'); b.hidden = !POD; if (!POD) return; PLAYER.setLang(LANG); b.textContent = (podA.paused ? '🎧 ' : '❚❚ ') + ui('dockP'); b.setAttribute('aria-pressed', String(!podA.paused));
  $('#podK').textContent = ui('podK'); $('#podT').textContent = ui('podT'); { const at = podA.paused && podA.currentTime < 1 ? podKept(PODSRC, POD.duration) : 0; $('#podS').textContent = ui('podS')(Math.round(POD.duration / 60)) + (at ? ' ' + ui('podAt')(mmss(at)) : ''); } $('#podN').textContent = ui('podN');
  $('#podCh').textContent = ui('podCh'); $('#podX').textContent = '×'; $('#podX').setAttribute('aria-label', ui('close')); $('#podTr summary').textContent = ui('podTr');
  if (!$('#podL').children.length){ $('#podL').innerHTML = POD.chapters.map((c, i) => `<li><button data-time="${c.t}" data-i="${i}"><span>${mmss(c.t)}</span>${esc(c.title)}</button></li>`).join('');
    $('#podL').querySelectorAll('button').forEach(b => b.onclick = () => podSeek(+b.dataset.time));
    $('#podTr div').innerHTML = POD.transcript.map(s => `<h4>${esc(s.title)}</h4>` + s.lines.map(l => `<p><b>${esc(l[0])}:</b> ${esc(l[1])}</p>`).join('')).join(''); } }
// a chapter: wait for the file's length to be known before moving in it (a jump made earlier is ignored)
function podSeek(t){ podSrc(); const go = () => { podA.currentTime = t; podA.play().catch(() => {}); }; if (podA.readyState >= 1) go(); else { podA.addEventListener('loadedmetadata', go, { once: true }); podA.load(); } }
const PODSRC = 'gates/gate-02-gha-iv/podcast.mp3';
function podSrc(){ if (podA.getAttribute('src')) return; podA.src = `${PODSRC}?d=${POD.duration}`; const t = podKept(PODSRC, POD.duration); if (t) podA.addEventListener('loadedmetadata', () => { if (podA.currentTime < 1) podA.currentTime = t; }, { once: true }); }
// F-025: the sound leaves with the visitor. Before the page changes the podcast fades out (2.4 s; 0.22 s when the walk is skipped) and
// pauses, and its place is kept for this visit: on coming back, Play resumes there. (On iOS a page cannot set the volume: there the sound stops without a fade.)
const podKey = () => 'tf-pod:' + (podA.getAttribute('src') || '').split('?')[0];
function podKeep(){ try { if (podA.getAttribute('src') && podA.currentTime > 0) sessionStorage.setItem(podKey(), podA.ended ? 0 : podA.currentTime); } catch (e) {} }
function podKept(src, dur){ try { const t = +sessionStorage.getItem('tf-pod:' + src.split('?')[0]) || 0; return t > 3 && t < dur - 5 ? t : 0; } catch (e) { return 0; } }
let sndRamp = null;
function soundOut(sec){ if (sndRamp) return; const list = [podA, au].filter(a => !a.paused); if (!list.length) return; const t0 = performance.now(), R = sndRamp = { list, v0: list.map(a => a.volume), done: false, id: 0 };
  R.id = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (sec * 1000)); list.forEach((a, i) => { try { a.volume = R.v0[i] * (1 - k); } catch (e) {} });
    if (k >= 1){ clearInterval(R.id); R.done = true; R.pod = list.includes(podA); list.forEach(a => a.pause()); list.forEach((a, i) => { try { a.volume = R.v0[i]; } catch (e) {} }); } }, 30); }
function soundBack(){ const R = sndRamp; if (!R) return; sndRamp = null; clearInterval(R.id); R.list.forEach((a, i) => { try { a.volume = R.v0[i]; } catch (e) {} }); if (R.done && R.pod) podA.play().catch(() => {}); }

function openPod(){ if (!POD) return; podBack = document.activeElement; stopVoice(); podSrc(); podUI(); $('#pod').hidden = false; bgInert(true, 'pod'); $('#podX').focus({ preventScroll: true }); }
function closePod(){ if ($('#pod').hidden) return; $('#pod').hidden = true; bgInert(false); (podBack && podBack.isConnected ? podBack : $('#dockP')).focus({ preventScroll: true }); }   // the podcast keeps playing while the visitor walks; any other voice pauses it
podA.onplay = () => { stopVoice(); podUI(); }; podA.onpause = () => { podKeep(); podUI(); }; podA.onended = () => { podKeep(); podUI(); };
podA.ontimeupdate = () => { if (!POD) return; podKeep(); let cur = 0; POD.chapters.forEach((c, i) => { if (podA.currentTime >= c.t) cur = i; }); $('#podL').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.i === cur))); };
function playNext(){ if (!podA.paused) podA.pause(); const k = vq.shift(); if (!k){ speaking = false; spokeAt = clock; noteEnded(); return; } speaking = true; playClip(au, k.includes('/') ? k : `gates/gate-02-gha-iv/voice/${LANG}/${k}.mp3`).catch(() => { speaking = false; spokeAt = clock; }); }
au.onended = playNext;
function speak(){ stopVoice(); vq = clipsFor(cur); wantSpeak = false; playNext(); }
function voiceUI(){ const b = $('#voiceBtn'), any = JR && clipsFor(Math.max(0, cur)).length; b.hidden = !any; lab('#voiceBtn', voiceOn ? '♪ ❚❚' : '♪', ui('listen'), (voiceOn ? '❚❚ ' : '♪ ') + ui('listen')); b.setAttribute('aria-pressed', String(voiceOn));
  $('#vnote').textContent = voiceOn && any ? ui('vnote') : ''; }
$('#voiceBtn').onclick = () => { voiceOn = !voiceOn; if (voiceOn && travelT >= 1) speak(); else if (voiceOn) wantSpeak = true; else { wantSpeak = false; stopVoice(); } voiceUI(); };   // the first play happens in the click, so phones allow it
// phones (and phones held sideways): the story card opens as one line with small controls; "Text" opens the full text over the map
const COMPACT = () => matchMedia('(max-width:640px), (max-height:520px)').matches;
let collapsed = COMPACT(), wcollapsed = COMPACT();
function setCollapsed(c){ collapsed = c; const narrow = COMPACT(); $('#beat').classList.toggle('collapsed', narrow && c);
  $('#more').hidden = !narrow; $('#more').textContent = c ? ui('text') : ui('hideText'); $('#more').setAttribute('aria-expanded', String(!(narrow && c))); }
function setWCollapsed(c){ wcollapsed = c; const narrow = COMPACT(); $('#wall').classList.toggle('collapsed', narrow && c);
  $('#wmore').hidden = !narrow; $('#wmore').textContent = c ? ui('text') : ui('hideText'); $('#wmore').setAttribute('aria-expanded', String(!(narrow && c))); }
$('#wmore').onclick = () => setWCollapsed(!wcollapsed);
// F-032 phase 5: the lens is a pill under the top bar at every width (it was a floating panel on wide screens); closed, it names the
// kind of evidence chosen, so the state stays in view. Escape closes it.
const lensOpen = o => { $('#lensBox').classList.toggle('open', o); $('#lensT').setAttribute('aria-expanded', String(o)); };
$('#lensT').onclick = () => lensOpen(!$('#lensBox').classList.contains('open'));
$('#lensBox').addEventListener('keydown', e => { if (e.key === 'Escape' && $('#lensBox').classList.contains('open')){ e.stopPropagation(); lensOpen(false); $('#lensT').focus({ preventScroll: true }); } });
function lensLabel(){ $('#lensT').textContent = ui('lens') + (lens !== 'all' && KINDS[lens] ? ' · ' + lz(KINDS[lens]) : ''); }
// small, quiet controls: icons on a phone, words on a wider screen (the words stay in aria-label)
function lab(id, icon, word, wide){ const b = $(id); b.textContent = COMPACT() ? icon : wide; b.setAttribute('aria-label', word); }
$('#more').onclick = () => setCollapsed(!collapsed);
// an image for the stop, when one is cleared: a thumbnail in the card, full size on demand
// what a picture shows, then its credit, licence (linked, as CC BY and BY-SA ask) and source page
const imgLine = im => `${esc(ui('shown'))}${LANG === 'fr' ? '\u202f:' : ':'} ${esc(lz(im.shown))}. ${esc(im.credit)} · ${im.licenceUrl ? `<a href="${esc(im.licenceUrl)}" target="_blank" rel="noopener">${esc(im.licence)}</a>` : esc(im.licence)}${im.sourcePage ? ` · <a href="${esc(im.sourcePage)}" target="_blank" rel="noopener">${esc(ui('srcPage'))}</a>` : ''}`;
function openImg(st){ const im = st.img; if (!im) return; const lb = $('#lightbox'); lb.querySelector('img').src = im.file; lb.querySelector('img').alt = lz(im.shown);
  lb.querySelector('figcaption').innerHTML = imgLine(im); $('#lbClose').textContent = '×'; $('#lbClose').setAttribute('aria-label', ui('close'));
  lb.hidden = false; bgInert(true, 'lightbox'); $('#lbClose').focus(); }   // a modal: the page behind can't be reached by Tab or keys while it is open
let lbBack = null;
$('#lbClose').onclick = () => { $('#lightbox').hidden = true; bgInert(false); (lbBack || $('#bthumb')).focus(); lbBack = null; };
$('#lightbox').onclick = e => { if (e.target.id === 'lightbox') $('#lbClose').click(); };
// only the visible cards can be reached by keyboard or screen reader
// one place decides what keyboard and screen readers can reach: the room's sheet and dock, the journey card, the wall card.
// While a modal (welcome, atlas) owns the page, bgInert holds everything else and syncInert waits for it to close.
let bgSaved = null;
function syncInert(){ if (bgSaved) return; const room = phase === 'room';
  const set = (id, on) => { const el = $(id); el.inert = !on; if (id === '#intro' || id === '#dock') el.setAttribute('aria-hidden', String(!on)); };
  set('#intro', room && sheet); set('#dock', room); set('#beat', phase === 'stop'); set('#lensBox', phase === 'stop'); set('#wall', phase === 'wall'); set('#rail', room || phase === 'wall' || phase === 'stop'); }
function cards(){ syncInert(); }
function render(){ document.documentElement.lang = LANG; if (G5 && G5.lang !== LANG){ G5.lang = LANG; G5.draw(); } buildDir(); document.title = LANG === 'fr' ? 'Galerie IV · Afrique, 1100–1600 — Terrafrika' : 'Gallery IV · Africa, 1100–1600 — Terrafrika';   // F-028
  canvas.setAttribute('aria-label', ui('canvas'));
  $('#kick').textContent = ui('kick'); $('#jt').textContent = ui('room'); $('#ji').textContent = ui('lede'); $('#back1').textContent = ui('back1'); $('#back1').setAttribute('aria-label', LANG === 'fr' ? 'Retour à la Galerie III' : 'Back to Gallery III'); document.querySelector('#top .langs').setAttribute('aria-label', ui('langL')); $('#wkBack').textContent = ui('walkBack'); $('#wkSkip').textContent = ui('walkSkip'); $('#wkHint').textContent = ui('walkHint'); $('#wkFree').textContent = ui('walkFree');
  $('#list').innerHTML = DATA.journeys.map(j => `<li><button data-j="${esc(j.id)}"><span class="t">${esc(lz(j.title))}</span><span class="d">${esc(lz(j.dates))} · ${esc(ui('stops')(j.stops.length))}</span><span class="g">${esc(ui('begin'))} →</span></button></li>`).join('');
  document.querySelectorAll('#list button').forEach(b => b.onclick = () => begin(b.dataset.j));
  $('#brandHome').setAttribute('aria-label', LANG === 'fr' ? 'Terrafrika — revenir au jardin' : 'Terrafrika — back to the garden');   // F-032 phase 5: the logo leads to the garden
  $('#credit').textContent = lz(MAP.credit); $('#vroom').textContent = VOICE ? ui('vroom') : ''; $('#rm').textContent = REDUCED ? ui('reduced') : ''; lensLabel();
  lab('#prev', '‹', ui('prev'), '← ' + ui('prev')); lab('#jpick', '☰', ui('choose'), '☰'); lab('#jback', '↩', ui('list'), '↩ ' + ui('list')); { const b = $('#jclose'); b.textContent = '↩ ' + (COMPACT() ? ui('jroomS') : ui('wback')); b.setAttribute('aria-label', ui('wback')); } $('#toList').textContent = ui('list'); uiPlay(); shellUI();
  $('#wT').textContent = ui('wT'); $('#wI').textContent = ui('wI'); $('#wallGo').textContent = ui('wallGo'); $('#atlasGo').textContent = ui('atlasGo'); renderWall();
  if (!JR || cur < 0) return; const STOPS = JR.STOPS, st = STOPS[cur];
  $('#lens').innerHTML = ['all', 'written', 'tradition', 'archaeology', 'debated'].map(k => { const n = STOPS.filter(s => s.kind === k).length;
    return `<button data-k="${k}" aria-pressed="${lens === k}" ${k !== 'all' && !n ? 'aria-disabled="true"' : ''}>${k === 'all' ? esc(ui('all')) : shape(k) + esc(lz(KINDS[k])) + ` <i>${n}</i>`}</button>`; }).join('');
  document.querySelectorAll('#lens button').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled') === 'true'){ $('#lensSum').textContent = ui('none_')(lz(KINDS[b.dataset.k])); if (b.dataset.k === 'archaeology') $('#lensSum').textContent = ui('none'); return; } setLens(b.dataset.k); });
  $('#lensSum').textContent = lensText();
  $('#jn').textContent = `${lz(JR.J.title)} · ${lz(JR.J.dates)}`; $('#bi').textContent = cur === STOPS.findIndex((s, i) => matches(i)) ? `${lz(JR.J.intro)} ${lz(JR.J.route)}` : '';
  const fg = $('#bfig'); fg.hidden = !st.img; fg.innerHTML = st.img ? `<img src="${esc(pic(st.img.file))}" data-full="${esc(st.img.file)}" alt="${esc(lz(st.img.shown))}"><span aria-hidden="true">⤢ ${LANG === 'fr' ? 'Agrandir' : 'Enlarge'}</span>` : ''; fg.setAttribute('aria-label', ui('enlarge')); fg.onclick = () => { lbBack = fg; openImg(st); };   // F-032: the picture first and large
  const th = $('#bthumb'); th.hidden = true; th.innerHTML = st.img ? `<img src="${esc(st.img.thumb || pic(st.img.file))}" data-full="${esc(st.img.thumb || st.img.file)}" alt="">` : ''; th.setAttribute('aria-label', ui('enlarge')); th.onclick = () => openImg(st);
  $('#bshown').innerHTML = st.img ? imgLine(st.img) : '';
  setCollapsed(collapsed); document.body.classList.toggle('lensOn', lens !== 'all'); voiceUI();
  $('#bp').textContent = lz(st.place); $('#bh').textContent = lz(st.head); $('#bt').textContent = lz(st.text);
  $('#bnote').textContent = lz(st.note) || ''; $('#bc').innerHTML = st.counter ? `<span>${esc(lz(st.counter.label))}</span><b>${esc(lz(st.counter.value))}</b>` : ''; $('#bk').innerHTML = `${shape(st.kind)}${esc(lz(KINDS[st.kind]))}`; $('#bk').className = 'kind ' + st.kind; $('#bs').textContent = `${ui('src')}${LANG === 'fr' ? ' :' : ':'} ${lz(st.src)}`; $('#bn').textContent = COMPACT() ? `${cur + 1}/${STOPS.length}` : ui('step')(cur + 1, STOPS.length);
  $('#prev').disabled = ![...STOPS.keys()].some(i => i < cur && matches(i)); const more = [...STOPS.keys()].some(i => i > cur && matches(i)); lab('#next', more ? '›' : '↺', more ? ui('next') : ui('again'), more ? ui('next') + ' →' : ui('again') + ' ↺'); $('#next').dataset.again = more ? '' : '1'; }
// the button names what it plays, the journey, in the same small size: ▶ Journey / ❚❚ Journey; the full sentence for screen readers and on hover
function uiPlay(){ const b = $('#play'); lab('#play', playing ? '❚❚' : '▶', playing ? ui('pauseA') : ui('playA'), (playing ? '❚❚ ' : '▶ ') + ui('playW')); b.title = playing ? ui('pauseA') : ui('playA'); b.setAttribute('aria-pressed', String(playing)); b.hidden = REDUCED; }
$('#next').onclick = () => { if ($('#next').dataset.again){ restart(); return; } next(); };
$('#prev').onclick = prev; $('#toList').onclick = toList; $('#back1').onclick = e => { e.preventDefault(); toGate1(); };
$('#play').onclick = () => { playing = !playing; dwellT = 0; uiPlay(); };
// F-025: the same language switch as on Gallery III's page (EN | FR; on a narrow screen only the other language shows)
const langUI = () => document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
const setLang = l => { LANG = l; DATES.forEach(d => d.relabel(LANG)); CORR.relabel(LANG); langUI(); G1?.strip?.setRow(LANG); SCR?.setLang(LANG);
  if (JR) JR.MARKERS.forEach(m => { if (m.lab){ const st0 = JR.STOPS[m.ks[0]], { t, w } = labelCanvas(lz(st0.label || st0.place)); m.lab.material.map.dispose(); m.lab.material.map = t; m.lab.userData.base.set(.0046 * w, .0046 * 104, 1); } }); GATE.setLang(LANG); ATLAS.setLang(LANG); render(); if (voiceOn) speak(); };
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { if (b.dataset.lang === LANG) return; const had = document.activeElement === b; setLang(b.dataset.lang);
  if (had && getComputedStyle(b).display === 'none') document.querySelector(`[data-lang]:not([data-lang="${LANG}"])`)?.focus({ preventScroll: true }); });   // the pressed button hides on a narrow screen: the focus goes to the one that remains
langUI();
addEventListener('keydown', e => { if (!$('#lightbox').hidden){ if (e.key === 'Escape') $('#lbClose').click(); return; }   // nothing else moves while a picture is enlarged
  if (phase === 'leave'){ if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(e.key)){ e.preventDefault(); WK.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); return; }   // F-022: the arrows hurry the walk or walk it back
    // D-088: turning takes the lead from the guided walk
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key) && walkHere()){ e.preventDefault(); WK.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); return; }
    if (!e.repeat && LV && (LV.t > .6 || LV.W?.paused)){   // a walk paused in its first moments still answers the keys (Codex, #159)
      if (e.key === 'Escape') cancelLeave(); else if (e.key === ' ' && !(e.target.closest && e.target.closest('button, a'))){ e.preventDefault(); walkPause(); } else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button, a'))){ e.preventDefault(); skipLeave(); } } return; }   // during the walk out: Escape goes back, Space pauses, Enter skips
  if (ATLAS.isOpen()) return; if (!$('#pod').hidden){ if (e.key === 'Escape') closePod(); return; } if (cardOpen()) return;
  if (phase === 'wall'){ if (e.key === 'ArrowRight') wallGo(wk + 1); else if (e.key === 'ArrowLeft') wallGo(wk - 1); else if (e.key === 'Escape') wallExit(); return; } if (!document.body.classList.contains('on')) return; if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'Escape') toList(); });
let sheet = false;   // the old vertical journeys sheet never opens by itself: journeys are chosen on the sideways strip at every size (declared before the first syncInert)
cards(false);
// the room: a dock (journeys, walls, atlas), the journeys sheet, the welcome card, and a way back from anywhere
function setSheet(on){ sheet = on; document.body.classList.toggle('sheetOff', !on); $('#dockJ').setAttribute('aria-pressed', String(on)); syncInert(); }
function shellUI(){ const inside = phase === 'stop' || phase === 'wall'; $('#homeBtn').hidden = !inside; $('#homeBtn').textContent = ui('home'); $('#homeBtn').setAttribute('aria-label', ui('homeL'));
  $('#helpBtn').setAttribute('aria-label', ui('help')); $('#helpBtn').title = ui('help'); $('#introX').textContent = '×'; $('#introX').setAttribute('aria-label', ui('close'));
  $('#dockJ').textContent = ui('dockJ'); $('#dockW').textContent = ui('dockW'); $('#dockA').textContent = ui('dockA'); podUI();
  $('#cap .nm').textContent = ui('passCap'); $('#cap .rl').textContent = ui('passSub');
  if (!GUIDE.isOpen()) GUIDE.setLang(LANG); }
$('#homeBtn').onclick = () => { if (phase === 'wall') wallExit(); else if (JR) toList(); };
$('#introX').onclick = () => setSheet(false);
$('#dockJ').onclick = () => { if (phase !== 'room') return; setSheet(false); stripShow($('#jstrip').hidden); };   // the sideways strip of journeys, on every screen
$('#dockW').onclick = () => { if (phase !== 'room') return; setSheet(false); wallGo(0); };
$('#dockA').onclick = () => { if (phase === 'room') openAtlas(); };
$('#dockP').onclick = () => { if (phase === 'room') openPod(); }; $('#podX').onclick = closePod;
function welcome(on){ if (on === GUIDE.isOpen()) return; if (on){ stopVoice(); document.body.classList.add('welcome'); GUIDE.open(); } else GUIDE.close(); }   // F-030: the picture credits are on this card
$('#helpBtn').onclick = () => { if (phase === 'stop') toList(); if (phase === 'wall') wallExit(); welcome(true); };
// on arrival: the welcome card the first time, then the room
let greeted = false;
function arrived(){ greeted = true; G1?.strip?.load(); $('#cap').classList.remove('on'); document.body.classList.remove('arriving'); syncInert(); let seen = false; try { seen = !!localStorage.getItem('tf-g2-welcome'); } catch (e) {}
  if (!seen && !Q.has('j')) welcome(true); }
setSheet(sheet);

// ---------------- walking in the room: a pad (touch or mouse), a drag to look around, the arrow keys ----------------
// The walker stays inside the room (an ellipse 1.2 m in from the wall) or in the mouth of the passage.
const WK = { x: ENTRY.pos.x, z: ENTRY.pos.z, yaw: 0, pitch: Math.atan2(ENTRY.look.y - 1.62, ENTRY.pos.z - ENTRY.look.z), fwd: 0, turn: 0, wf: 0, wt: 0, moved: false, keys: new Set() };
const inRoom = (x, z) => (x / (ROOM.module.a - 1.2)) ** 2 + (z / (ROOM.module.b - 1.2)) ** 2 <= 1 || (Math.abs(x) < 2.6 && z > 10 && z < 16);
// D-088 (founder, 13 Dec 2026: "think like someone who is inside a museum and just wants to walk in the corridor, take his/her time there
// to read ... and pursue his/her walk"): the corridor to Gallery III is walked like the room, with the same pad, keys, wheel and drag; past
// its far end, in Gallery III, Gallery III's page takes over from the same place and the walk goes on. The guided walk stays (Back to Gallery III).
const CA = gal.arches.find(a => a.role === 'passage' && a.to === 'history'), CO = gal.pt(CA.t, 1, 0), CN = gal.wallNormalOut(CA.t), CL = CA.length || 15, CW = CA.hw - 1.2;
// D-091: on the public preview only the door and Gallery IV are published (its gate2.html carries <meta name="tf-preview">): the corridor is
// walked to its panels and ends 2 m before Gallery III, and no walk leads to a page that is not published
const PREVIEW = !!document.querySelector('meta[name="tf-preview"]');
const corrS = (x, z) => (x - CO.x) * CN.x + (z - CO.z) * CN.z, inCorr = (x, z) => { const s = corrS(x, z); return s >= -1 && s <= (PREVIEW ? CL - 2 : CL + 1.2) && Math.abs((x - CO.x) * -CN.z + (z - CO.z) * CN.x) <= CW; };
const inWalk = (x, z) => inRoom(x, z) || inCorr(x, z);
// a guided view can stand further out than the walk does (stepped back from a panel on a phone): taking the lead brings it in across the corridor (Codex on #262)
function toWalk(x, z){ if (inWalk(x, z)) return { x, z }; const s = corrS(x, z), lat = (x - CO.x) * -CN.z + (z - CO.z) * CN.x; if (s < -1 || s > CL + 1.2 || Math.abs(lat) > CA.hw + .5) return null;
  const k = Math.sign(lat) * CW - lat; return { x: x - CN.z * k, z: z + CN.x * k }; }
const shPad = v => { const a = Math.abs(v); return a < .12 ? 0 : Math.sign(v) * ((a - .12) / .88) ** 1.35; };
// the arrows and letters held, the pad's raw position and the wheel's push go with the visitor from one page to the other
const heldKeys = () => [...WK.keys].filter(k => /^(Arrow(Up|Down|Left|Right)|[wasd])$/.test(k)), padRaw = { f: 0, t: 0, own: false };
function walkInto3(){ if (LEAVING) return; if (!G1){ toGate1(); return; }
  G1.grp.updateMatrixWorld(true); const q = G1.grp.worldToLocal(new THREE.Vector3(WK.x, 0, WK.z)), pose = { x: q.x, z: q.z, yaw: WK.yaw - G1.grp.rotation.y, pitch: WK.pitch, fov: CAM.fov };
  const hand = { f: padRaw.f, t: padRaw.t, wf: WK.wf, wt: WK.wt, keys: heldKeys() }, url = 'index.html?v=' + BUILD + '&lang=' + LANG + '#from-gate-2-walk';
  podKeep(); soundOut(.6); stopVoice(); playing = false; walkOn(false); LEAVING = true; CORR.prompt([]);
  if (EMBED){ toParent({ type: 'tf-iv-return', url, lang: LANG, pose, hand }); return; }
  try { sessionStorage.setItem('tf-pose', JSON.stringify({ ...pose, at: Date.now() })); } catch (e) {} location.href = url; }
// D-088: no step while a corridor panel is open to read (Codex on #262)
function walkStep(dt){ if (phase !== 'room' || CORR.reading){ WK.wf = WK.wt = 0; return; } const k = WK.keys, dec = Math.exp(-2.5 * dt); WK.wf = Math.abs(WK.wf) < .02 ? 0 : WK.wf * dec; WK.wt = Math.abs(WK.wt) < .02 ? 0 : WK.wt * dec;   // the wheel's push dies away in about a second
  const f = clamp(WK.fwd + WK.wf + (k.has('ArrowUp') || k.has('w') ? 1 : 0) - (k.has('ArrowDown') || k.has('s') ? 1 : 0), -1, 1), t = clamp(WK.turn + WK.wt + (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0), -1, 1);
  if (!f && !t) return; WK.moved = true; WK.yaw -= t * 2.0 * (1 - .45 * Math.abs(f)) * dt;
  const nx = WK.x - Math.sin(WK.yaw) * f * 3.4 * dt, nz = WK.z - Math.cos(WK.yaw) * f * 3.4 * dt;
  if (inWalk(nx, nz)){ WK.x = nx; WK.z = nz; } else if (inWalk(nx, WK.z)) WK.x = nx; else if (inWalk(WK.x, nz)) WK.z = nz;
  if (f && corrS(WK.x, WK.z) > CL + .8) walkInto3(); }   // forwards or backing in (Codex on #262)
{ const pad = $('#pad'), knob = pad.querySelector('i'); let id = null;
  const move = e => { const r = pad.getBoundingClientRect(), R0 = r.width / 2; let dx = e.clientX - r.left - R0, dy = e.clientY - r.top - R0; const d = Math.hypot(dx, dy), m = R0 * .7;
    if (d > m){ dx *= m / d; dy *= m / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; padRaw.f = -dy / m; padRaw.t = dx / m; WK.fwd = shPad(padRaw.f); WK.turn = shPad(padRaw.t);
    // D-088: once the visitor has walked on into Gallery III, the finger still on this pad keeps walking there
    if (EMBED && HIDDEN) toParent({ type: 'tf-iv-pad', f: padRaw.f, t: padRaw.t }); };
  pad.addEventListener('pointerdown', e => { id = e.pointerId; padRaw.own = true; pad.setPointerCapture(id); move(e); e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; padRaw.own = false; knob.style.transform = ''; padRaw.f = padRaw.t = 0; WK.fwd = WK.turn = 0; if (EMBED && HIDDEN) toParent({ type: 'tf-iv-pad', f: 0, t: 0 }); };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); }
addEventListener('keydown', e => { if (phase !== 'room' || !$('#lightbox').hidden || !$('#pod').hidden || ATLAS.isOpen() || cardOpen() || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)){ WK.keys.add(k); if (k.startsWith('Arrow')) e.preventDefault(); } });
addEventListener('keyup', e => WK.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener('blur', () => WK.keys.clear());

// ---------------- the walls: walk from station to station, read each in the wall card, open the atlas from the map ----------------
let wk = -1;
const lzf = o => (LANG === 'fr' && o && o.fr) ? { ...o, ...o.fr } : o;   // wall texts keep their French in each entry's "fr" object
const sec = (h, t, c = '') => t ? `<div class="sec ${c}"><h4>${esc(h)}</h4><p>${esc(t)}</p></div>` : '';
const pad2 = n => String(n).padStart(2, '0');
// a picture listed in walls/images.json (rights checked by the council): what it shows, its credit and licence always beside it
// a picture on a sheet is shown as its own region of the sheet
const wpic = m => { const r = m.sheet; if (!r) return `<img src="${esc(pic(m.file))}" data-full="${esc(m.file)}" alt="${esc(lz(m.shown))}" loading="lazy">`;
  return `<span class="wsheet" role="img" aria-label="${esc(lz(m.shown))}" data-bgfull="${esc(m.file)}" style="aspect-ratio:${r.w}/${r.h};width:min(100%, calc(34vh * ${(r.w / r.h).toFixed(4)}));background-image:url('${esc(pic(m.file))}');background-size:${(r.W / r.w * 100).toFixed(3)}% ${(r.H / r.h * 100).toFixed(3)}%;background-position:${(r.W > r.w ? r.x / (r.W - r.w) * 100 : 0).toFixed(3)}% ${(r.H > r.h ? r.y / (r.H - r.h) * 100 : 0).toFixed(3)}%"></span>`; };
const wfig = m => m ? `<figure class="wfig">${wpic(m)}<figcaption>${esc(ui('shown'))}${LANG === 'fr' ? '\u202f:' : ':'} ${esc(lz(m.shown))} · ${esc(m.credit)} · <a href="${esc(m.licenceUrl || '#')}" target="_blank" rel="noopener">${esc(m.licence || '')}</a></figcaption></figure>` : '';
function wallCards(){ syncInert(); }
function wallGo(k, keepFocus = false){ endArrival(); stripShow(false); if (phase === 'stop'){ stopVoice(); playing = false; cur = -1; document.body.classList.remove('on'); cards(false); dropJourney(); }   // from a journey (the atlas or a link): the journey closes first
  const N = WS.length; k = ((k % N) + N) % N; const first = phase !== 'wall'; wk = k; phase = 'wall'; jumpCheck = true; stopVoice(); playing = false;
  document.body.classList.add('walls'); wallCards(true); renderWall(); shellUI(); if (wvOn) wallSpeak();
  const st = WS[k]; WS.forEach(w => { if (w.tex) sharpen(w.tex, w === st ? 2.2 : 1); }); sharpen(GATE.titleTex, st.kind === 'title' ? 1.7 : 1); sharpen(GATE.rowTex, st.kind === 'portrait' ? 1.6 : 1);
  if (first && !keepFocus) $('#wnext').focus({ preventScroll: true }); }
const plateK = n => WS.findIndex(w => w.kind === 'plate' && w.d.n === n);
// a piece picked by its number or by touching it: go there with its text open, on phones too
function wallShow(k){ if (k < 0) return; wallGo(k); setWCollapsed(false); }
function wallExit(){ if (wvOn){ wvOn = false; stopVoice(); } wk = -1; phase = 'room'; WK.moved = false; jumpCheck = true; setSheet(false); shellUI(); document.body.classList.remove('walls'); wallCards(false); render(); $('#dockW').focus({ preventScroll: true }); }
function renderWall(){ if (wk < 0) return; const st = WS[wk], g = GATE.tx, colon = LANG === 'fr' ? ' :' : ':'; let k = '', h = '', sub = '', b = '';
  if (st.kind === 'title'){ k = g('kick'); h = `${g('t1')} ${g('t2')}`; sub = g('sub'); b = `<p>${esc(g('src'))}</p><p>${esc(ui('lede'))}</p><button class="cta" data-room>${esc(ui('list'))} →</button>${POD ? ` <button class="cta" data-pod>🎧 ${esc(ui('dockP'))}</button>` : ''}`; }
  else if (st.kind === 'map'){ k = g('mapS'); h = g('mapT'); b = `<p>${esc(g('mapP'))}</p><button class="cta" data-atlas>▶ ${esc(ui('atlasGo'))}</button>
      <div class="sec"><h4>${esc(ui('places'))}</h4><div class="places">${WD.plates.map(p0 => { const p = lzf(p0); return `<button data-plate="${p.n}"><b>${pad2(p.n)}</b>${esc(p.title)} <span>· ${esc(p.place)}</span></button>`; }).join('')}</div></div>
      <p class="note">${esc(g('legend'))}</p>`; }
  else if (st.kind === 'plate'){ const d = lzf(st.d); k = `${ui('no')} ${pad2(d.n)} · ${d.place}`; h = d.title; sub = `${g('inBook')} ${d.fig}${colon} ${d.caption}`;
    b = `${wfig((WD.images?.plates || {})[d.n])}<p>${esc(d.note)}</p>${sec(ui('beyond'), d.beyond, 'beyond')}<dl><dt>${esc(ui('figure'))}</dt><dd>${esc(d.fig)} (ch. ${d.ch})</dd><dt>${esc(ui('credit'))}</dt><dd>${esc(d.credit)}</dd><dt>${esc(ui('image'))}</dt><dd>${(WD.images?.plates || {})[d.n] ? esc(WD.images.plates[d.n].credit) : esc(ui('noImage'))}</dd></dl>`; }
  else { const d = lzf(st.d); k = d.dates; h = d.name; sub = `${d.role} · ${d.place}`;
    b = `${wfig((WD.images?.portraits || {})[st.d.id])}<p><b>${esc(d.lead)}</b></p>${sec(ui('recorded'), d.recorded)}${sec(ui('tradition'), d.tradition)}${sec(ui('view'), d.view)}${sec(ui('uncertain'), d.uncertain)}${sec(ui('beyond'), d.beyond, 'beyond')}
      <dl><dt>${esc(ui('source'))}</dt><dd>${esc(ui('srcBook'))} ${[].concat(d.ch).join(', ')}</dd><dt>${esc(ui('likeness'))}</dt><dd>${(WD.images?.portraits || {})[st.d.id] ? esc(lz(WD.images.portraits[st.d.id].shown)) : esc(ui('noLikeness'))}</dd></dl>`; }
  if (ui('enNote') && st.d && !st.d.fr) b = `<p class="note">Texte en anglais\u202f: traduction française en préparation.</p>` + b;
  else if (ui('enNote') && st.d) b += `<p class="note">${esc(ui('enNote'))}</p>`;
  $('#wk').textContent = k; $('#wk').style.textTransform = st.kind === 'portrait' ? 'none' : ''; $('#wh').textContent = h; $('#wsub').textContent = sub; $('#wbody').innerHTML = b; cardFallbacks($('#wbody')); $('#wall').scrollTop = 0;
  lab('#wprev', '‹', ui('prev'), '← ' + ui('prev')); lab('#wret', '↩', ui('wback'), '↩ ' + ui('wback')); wallVoiceUI(); lab('#wnext', '›', ui('next'), ui('next') + ' →'); setWCollapsed(wcollapsed); $('#wn').textContent = ui('of2')(wk + 1, WS.length); $('#wback').textContent = ui('wback');
  $('#wbody').querySelectorAll('[data-plate]').forEach(x => x.onclick = () => wallShow(plateK(+x.dataset.plate)));
  $('#wbody').querySelector('[data-atlas]')?.addEventListener('click', () => openAtlas());
  $('#wbody').querySelector('[data-room]')?.addEventListener('click', wallExit); $('#wbody').querySelector('[data-pod]')?.addEventListener('click', openPod); }
$('#wprev').onclick = () => wallGo(wk - 1); $('#wnext').onclick = () => wallGo(wk + 1); $('#wback').onclick = wallExit;
$('#wallGo').onclick = () => wallGo(0); $('#atlasGo').onclick = () => openAtlas();
const ATLAS = createAtlas($('#atlas'), { atlas: WD.atlas, plates: WD.plates, portraits: WD.portraits, notesDir: l => 'gates/gate-02-gha-iv/notes/' + l, img: ATLAS_IMG },
  { lang: LANG, left: WLEFT, strings: { en: { fig: 'In the book,', sv: 'Read by a synthetic voice (Kokoro, af_heart).' }, fr: { fig: 'Dans le livre,', sv: 'Lu par une voix de synthèse (Kokoro, ff_siwis).', en: 'Traduction française assistée par IA, relecture humaine en attente.' } },
    hasNote: src => { const m = src.match(/notes\/(\w+)\/(.+)\.mp3$/); return !!m && hasNote(m[1], m[2]); },
    listen: (src, b) => { const on = b.getAttribute('aria-pressed') === 'true'; stopVoice(); noteEnded(); if (on) return; vq = [src]; playNext(); b.setAttribute('aria-pressed', 'true'); b.querySelector('.ic').textContent = '❚❚'; }, stopVoice,
    onOpen: () => { stopVoice(); document.body.classList.add('atlasOpen'); bgInert(true); }, onClose: () => { document.body.classList.remove('atlasOpen'); bgInert(false); },
    toWall: f => { const k = f.plate ? plateK(f.plate) : WS.findIndex(w => w.kind === 'portrait' && w.d.id === f.person); wallShow(k); } });
function openAtlas(f){ ATLAS.setLang(LANG); ATLAS.open(f); }
// the atlas is a modal dialog: while it is open everything behind it is inert (no focus, no pointer), then each part gets back its own state
// a <dialog> opened as a modal looks after itself: it is left out, or one opened from a card (the picture credits from the "?" card)
// would be inert with the rest and could be neither read by a screen reader nor clicked (council, 29 Nov)
function bgInert(on, keep = 'atlas'){ const els = [...document.body.children].filter(el => el.id !== keep && el.tagName !== 'SCRIPT' && el.tagName !== 'DIALOG');
  if (on){ if (!bgSaved) bgSaved = els.map(el => [el, el.inert]); els.forEach(el => { el.inert = true; }); }
  else if (bgSaved){ bgSaved.forEach(([el, v]) => { el.inert = v; }); bgSaved = null; syncInert(); } }
// touching a piece on the wall goes to it; touching the wall map once it is in front of you opens the atlas at that place
const RC = new THREE.Raycaster(), NDC = new THREE.Vector2(); let downAt = null;
let lookFrom = null;
canvas.addEventListener('pointerdown', e => { if (phase === 'leave'){ if (LV && !LV.done && !LV.skip){ walkDown(LV.W, e); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} } return; }   // F-022: a tap pauses the walk out, a drag hurries it or walks it back
  downAt = [e.clientX, e.clientY]; lookFrom = phase === 'room' ? [e.clientX, e.clientY, WK.yaw, WK.pitch] : null; });
canvas.addEventListener('pointermove', e => { if (phase === 'leave'){ if (LV && LV.W) walkMove(LV.W, e); return; } if (!lookFrom || !(e.buttons & 1) && e.pointerType === 'mouse') return; if (!lookFrom) return;
  const k = 1.6 / Math.min(innerWidth, innerHeight); WK.yaw = lookFrom[2] + (e.clientX - lookFrom[0]) * k; WK.pitch = clamp(lookFrom[3] + (e.clientY - lookFrom[1]) * k * .8, -.75, .35); WK.moved = true; });
addEventListener('pointerup', () => { lookFrom = null; });
// F-025: the wheel and the trackpad mean something in Gallery IV too (they glide in Gallery III and did nothing here). In the room they walk:
// forward and back, and sideways to turn. On a journey or at the walls one gesture goes to the next or the previous stop or piece, like a swipe;
// a gesture counts once, and the next one starts after a fifth of a second of quiet (a trackpad goes on sending its coasting).
let whAcc = 0, whLock = false, whLast = 0;
canvas.addEventListener('wheel', e => { e.preventDefault(); if (phase === 'leave'){ if (Math.abs(e.deltaX) > 24 && Math.abs(e.deltaX) > 1.5 * Math.abs(e.deltaY) && !e.ctrlKey && walkHere()) return;   // D-088: a sideways swipe takes the lead
    if (LV && !LV.done && !LV.skip && !e.ctrlKey) walkWheel(LV.W, e.deltaY * (e.deltaMode === 1 ? 16 : 1)); return; }   // F-022: scrolling hurries the walk out or walks it back
  if (e.ctrlKey || phase === 'arrive' || document.body.classList.contains('welcome')) return;
  const u = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1, dx = clamp(e.deltaX * u, -240, 240), dy = clamp(e.deltaY * u, -240, 240), side = Math.abs(dx) > Math.abs(dy);
  if (phase === 'room'){ if (side) WK.wt = clamp(WK.wt + dx / 400, -.6, .6); else WK.wf = clamp(WK.wf + dy / 200, -1, 1); return; }
  const now = performance.now(); if (now - whLast > 220){ whAcc = 0; whLock = false; } whLast = now; if (whLock) return; whAcc += side ? dx : dy;
  if (Math.abs(whAcc) > 50){ const fwd = whAcc > 0; whLock = true; whAcc = 0; if (phase === 'wall') wallGo(wk + (fwd ? 1 : -1), true); else if (fwd) next(); else prev(); } }, { passive: false });
canvas.addEventListener('pointerup', e => { if (phase === 'leave'){ if (LV && LV.W && walkUp(LV.W)){ const cp = CORR.hit(e, CAM, canvas); if (cp) readPanel(cp); else walkPause(); } return; }   // D-085: a tap on a corridor panel opens it
  if (downAt && (phase === 'wall' || phase === 'stop')){ const dx = e.clientX - downAt[0], dy = e.clientY - downAt[1];   // a quick sideways swipe: next or previous piece / stop
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)){ downAt = null; if (phase === 'wall') wallGo(wk + (dx < 0 ? 1 : -1)); else if (dx < 0) next(); else prev(); return; } }
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8 || !(phase === 'room' || phase === 'wall')) return; downAt = null;
  NDC.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); RC.setFromCamera(NDC, CAM); const hit = RC.intersectObjects(GATE.pick, false)[0];
  if (!hit || hit.distance > 30){ const cp = CORR.hit(e, CAM, canvas); if (cp) readPanel(cp); return; }   // D-085: from the room too, a tap on a corridor panel opens it (Codex on #258)
  const r = hit.object.userData.pick(hit.uv); if (typeof r === 'number' && r >= 0) wallShow(r);
  else if (r && typeof r === 'object'){ if (r.plate) wallShow(plateK(r.plate));   // a number on the wall map: that plate, with its text open
    else if (phase === 'wall' && wk === r.map) openAtlas(); else wallGo(r.map); } });
$('#wall').inert = true;

// ---------------- listening to the walls: each plate and portrait has a spoken note (tools/tts_walls.py), also played from the atlas ----------------
let wvOn = false;
const noteKey = st => !st ? null : st.kind === 'plate' ? `plate-${st.d.n}` : st.kind === 'portrait' ? `portrait-${st.d.id}` : null;
function noteEnded(){ document.querySelectorAll('#atlas .listen[aria-pressed=true]').forEach(b => { b.setAttribute('aria-pressed', 'false'); b.querySelector('.ic').textContent = '▶'; }); }
function wallSpeak(){ stopVoice(); const k = noteKey(WS[wk]); if (k && hasNote(LANG, k)){ vq = [`gates/gate-02-gha-iv/notes/${LANG}/${k}.mp3`]; playNext(); } wallVoiceUI(); }
function wallVoiceUI(){ const b = $('#wvoice'), any = wk >= 0 && WS.some(w => hasNote(LANG, noteKey(w) || '-')); b.hidden = !any; if (!any) return;
  lab('#wvoice', wvOn ? '♪ ❚❚' : '♪', ui('listenW'), (wvOn ? '❚❚ ' : '♪ ') + ui('listenW')); b.setAttribute('aria-pressed', String(wvOn)); $('#wvnote').textContent = wvOn ? ui('wvnote') : ''; }
$('#wvoice').onclick = () => { wvOn = !wvOn; if (wvOn) wallSpeak(); else { stopVoice(); wallVoiceUI(); } };
$('#wret').onclick = () => wallExit();

// ---------------- the journeys strip: every journey on one sideways line, from the room or from inside a journey ----------------
function stripBuild(){ const sc = $('#jstrip .sc');
  sc.innerHTML = DATA.journeys.map(j => `<button role="listitem" data-j="${esc(j.id)}" aria-current="${!!(JR && JR.J.id === j.id)}"><span class="t">${esc(lz(j.title))}</span><span class="d">${esc(lz(j.dates))} · ${esc(ui('stops')(j.stops.length))}</span></button>`).join('');
  sc.querySelectorAll('button').forEach(b => b.onclick = () => { stripShow(false); begin(b.dataset.j); });
  $('#jstrip').setAttribute('aria-label', ui('choose')); $('#jstrip').dataset.count = ui('jcount')(DATA.journeys.length); }
function stripShow(on){ const st = $('#jstrip'); st.hidden = !on; $('#jpick').setAttribute('aria-expanded', String(on)); $('#dockJ').setAttribute('aria-pressed', String(on || (sheet && !COMPACT())));
  if (on){ stripBuild(); const c = st.querySelector('[aria-current=true]') || st.querySelector('.sc button'); c?.scrollIntoView({ inline: 'center', block: 'nearest' }); c?.focus({ preventScroll: true }); } }
$('#jstrip').querySelectorAll('.sx').forEach(b => b.onclick = () => { const sc = $('#jstrip .sc'); sc.scrollBy({ left: +b.dataset.d * sc.clientWidth * .8, behavior: REDUCED ? 'auto' : 'smooth' }); });
$('#jstrip').addEventListener('keydown', e => { const bs = [...$('#jstrip').querySelectorAll('.sc button')], i = bs.indexOf(document.activeElement);   // the strip keeps its own arrow keys
  if (e.key === 'Escape'){ e.stopPropagation(); stripShow(false); (phase === 'stop' ? $('#jpick') : $('#dockJ')).focus({ preventScroll: true }); return; }
  const j = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : null;
  if (j === null) return; e.preventDefault(); e.stopPropagation(); const b = bs[clamp(j, 0, bs.length - 1)]; b?.focus(); b?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
$('#jpick').onclick = () => stripShow($('#jstrip').hidden);
$('#jback').onclick = () => { stripShow(false); toList(); stripShow(true); };
$('#jclose').onclick = () => toList();   // back to the room, as Gallery III's card does

// ---------------- the rail: a plan of the museum (sliding with the visitor) and every stop of the room on one track ----------------
// In the room and on the walls, the stops are the 33 wall stations; in a journey, they are its stops. Touch or drag to go.
const railSvg = $('#rPlan svg'); railSvg.innerHTML = planMarkup('C'); planView(railSvg, 'C');
let railMode = null, railK = -2, rScrub = null;
const railItems = () => phase === 'stop' && JR ? JR.STOPS.map((st, i) => ({ kind: st.kind, label: `${i + 1} · ${lz(st.place)} — ${lz(st.head)}` })) : WS.map(w => ({ kind: w.kind, label: w.label() }));
function railBuild(){ const it = railItems(), N = it.length; railMode = phase === 'stop' && JR ? 'j:' + JR.J.id : 'w'; railK = -2;
  $('#rTrack .ticks').innerHTML = it.map((x, i) => `<i class="k-${x.kind}" style="left:${(N > 1 ? i / (N - 1) * 100 : 50).toFixed(2)}%"></i>`).join(''); $('#rTrack').setAttribute('aria-valuemax', N);
  $('#rTrack').setAttribute('aria-label', phase === 'stop' && JR ? lz(JR.J.title) : ui('wT'));
  $('#rNext small').textContent = ui('rnext'); $('#rNext b').textContent = ui('rGate5'); $('#rNext').setAttribute('aria-disabled', 'true'); $('#rNext').setAttribute('aria-label', `${ui('rnext')}: ${ui('rGate5')}, ${ui('soon')}`); $('#rNext').title = ui('soon');
  $('#rPrev small').textContent = ui('rback'); $('#rPrev b').textContent = ui('rGate1'); $('#rPrev').setAttribute('aria-label', `${ui('rback')} ${ui('rGate1')}`); $('#rPlan').setAttribute('aria-label', `${ui('rback')} ${ui('rGate1')}`); }
function railNow(){ if (phase === 'stop') return cur; if (phase === 'wall') return wk; let k = 0, bd = 1e9; WS.forEach((w, i) => { const d = Math.hypot(w.centre.x - camPos.x, w.centre.z - camPos.z); if (d < bd){ bd = d; k = i; } }); return k; }
function railUpdate(){ if ((phase === 'stop' && JR ? 'j:' + JR.J.id : 'w') !== railMode) railBuild(); const it = railItems(), N = it.length, k = railNow();
  if (!rScrub && k >= 0) $('#rTrack .puck').style.left = `calc(10px + (100% - 20px) * ${(N > 1 ? k / (N - 1) : .5).toFixed(4)})`;
  if (k !== railK && k >= 0){ railK = k; $('#rTrack .ticks').querySelectorAll('i').forEach((t, i) => t.classList.toggle('on', i === k)); if (!rScrub){ $('#rTrack .tip').textContent = it[k].label; $('#rTrack').setAttribute('aria-valuenow', k + 1); $('#rTrack').setAttribute('aria-valuetext', it[k].label); } }
  if (phase === 'arrive'){ planView(railSvg, 'B', 'C', arriveT); planMeOn(railSvg, 'B', 'C', arriveT); }
  else if (phase === 'leave'){ const u = LV ? clamp(LV.t / LV.T, 0, 1) : 0; planView(railSvg, 'C', 'B', u); planMeOn(railSvg, 'C', 'B', u); }
  else { planView(railSvg, 'C'); const f = camLook.clone().sub(camPos); planMeIn(railSvg, 'C', camPos.x, camPos.z, ROOM.module.a, ROOM.module.b, f.x, f.z); } }
function railPulse(){ $('#rail').classList.add('pulse'); clearTimeout(railPulse.t); railPulse.t = setTimeout(() => $('#rail').classList.remove('pulse'), 1200); }
function railTo(x){ const r = $('#rTrack .ticks').getBoundingClientRect(), it = railItems(), N = it.length, f = clamp((x - r.left) / r.width, 0, 1), k = Math.round(f * (N - 1));
  $('#rTrack .puck').style.left = `calc(10px + (100% - 20px) * ${f})`; $('#rTrack .tip').textContent = it[k].label; railPulse();
  if (k !== rScrub.k){ rScrub.k = k; if (phase === 'stop') go(k); else wallGo(k, true); } }
$('#rTrack').addEventListener('pointerdown', e => { if (!(phase === 'room' || phase === 'wall' || phase === 'stop')) return; $('#rTrack').setPointerCapture(e.pointerId); rScrub = { k: railNow() }; if (phase === 'room') setSheet(false); railTo(e.clientX); });
$('#rTrack').addEventListener('pointermove', e => { if (rScrub) railTo(e.clientX); });
const rEnd = () => { rScrub = null; }; $('#rTrack').addEventListener('pointerup', rEnd); $('#rTrack').addEventListener('pointercancel', rEnd);
$('#rTrack').addEventListener('keydown', e => { if (!(phase === 'room' || phase === 'wall' || phase === 'stop')) return; const d = ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); railPulse();
  if (phase === 'stop'){ if (d > 0) next(); else prev(); } else wallGo(phase === 'wall' ? wk + d : railNow(), true); });
$('#rPrev').onclick = $('#rPlan').onclick = () => { if (phase === 'leave') return; toGate1(); };
// F-025: Gallery V is not open yet: its rail button says so (a short note under the rail) and goes nowhere
$('#rNext').onclick = () => { const n = $('#rNext'); n.classList.add('said'); n.querySelector('small').textContent = ui('soon'); clearTimeout(n._t); n._t = setTimeout(() => { n.classList.remove('said'); n.querySelector('small').textContent = ui('rnext'); }, 2200); };
// F-025: the Galleries menu, as on Gallery III's page: the open rooms take the visitor there, the others say they are in preparation
function buildDir(){ const d = $('#dir'), openIds = { people: 1, history: 1, 'gate-2': 1 }, galleryList = CFG.galleries;   // D-058 (founder, 7 Dec): Exhibitions II–IV listed here too, as in the Main Pavilion's menu
  d.innerHTML = `<h3>${esc(ui('dirT'))}</h3>` + galleryList.map(g => { const live = !!(openIds[g.id] || g.link), here = g.id === 'gate-2';
    return `<button data-g="${g.id}" ${live ? '' : 'disabled'}><span class="sym">${symbolSVG(g.symbol || g.id, null, 22)}</span><span class="l">${esc(lz(g.link ? g.link.kind : g.title))}</span><span class="t">${esc(lz(g.link ? g.link.title : g.theme))}</span><span class="s">${here ? esc(ui('here')) : live ? '→' : esc(ui('soon'))}</span></button>`; }).join('');
  d.querySelectorAll('button[data-g]').forEach(b => b.onclick = () => { dirOn(false); const id = b.dataset.g, L = '?v=' + BUILD + '&lang=' + LANG;
    if (id === 'history') toGate1(); else if (id === 'people'){ podKeep(); goTop('index.html' + L + '#from-themes'); } else { const g = CFG.galleries.find(x => x.id === id); if (g && g.link){ podKeep(); goTop(g.link.page + L); } } });
  $('#dirBtn').innerHTML = `<span class="dsym" aria-hidden="true">${symbolSVG('gate-2', null, 16)}</span><span class="dl">${esc(ui('dirB'))}</span> ▾`; $('#dirBtn').setAttribute('aria-label', ui('dirB')); }
function dirOn(on){ const d = $('#dir'); d.inert = !on; d.classList.toggle('on', on); $('#dirBtn').setAttribute('aria-expanded', String(on)); }
$('#dirBtn').onclick = e => { e.stopPropagation(); dirOn(!$('#dir').classList.contains('on')); };
addEventListener('pointerdown', e => { if ($('#dir').classList.contains('on') && !e.target.closest('#dir, #dirBtn')) dirOn(false); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#dir').classList.contains('on')){ e.stopImmediatePropagation(); dirOn(false); $('#dirBtn').focus(); } }, true);   // also during the arrival: a visitor who came in by mistake can turn round at once (F-022)
$('#wkBack').onclick = cancelLeave; $('#wkSkip').onclick = skipLeave; $('#wkPause').onclick = walkPause; $('#wkFree').onclick = () => { walkHere(); canvas.focus({ preventScroll: true }); };

// ---------------- frame ----------------
const smooth = (v, want, dt, w) => v.lerp(want, 1 - Math.exp(-w * dt));
// F-023: every change of view eases in and out. Before, the first frame was the fastest: 23.5 m/s down to the full-scale wall, up to
// 43 m/s across the room. Now position and gaze follow their goal by a critically damped spring that starts from rest, gains speed
// no faster than ACC and never exceeds a top speed; the direction of view turns at the glide's own rate at most, with a level horizon.
const camVel = new THREE.Vector3(), lookVel = new THREE.Vector3(), ACC = 9, FAR = 14, _d = new THREE.Vector3(), _t = new THREE.Vector3(), _v = new THREE.Vector3();
function spring(v, vel, want, dt, om, cap, acc, brake = 40){ const e = Math.exp(-om * dt), s0 = vel.length(); _v.copy(vel); _d.copy(v).sub(want); _t.copy(vel).addScaledVector(_d, om).multiplyScalar(dt);
  vel.addScaledVector(_t, -om).multiplyScalar(e); let held = false;
  const dv = _v.sub(vel).negate(), A = (vel.length() > s0 ? acc : brake) * dt;   // gaining speed is gentle; braking and changes of direction may be firmer
  if (dv.length() > A){ vel.sub(dv).add(dv.setLength(A)); held = true; }
  if (vel.length() > cap){ vel.setLength(cap); held = true; }
  if (held) v.addScaledVector(vel, dt); else v.copy(want).add(_d.add(_t).multiplyScalar(e)); }
// the direction of view, as a heading and a tilt (never a roll). eased: at most TURN, gathering speed gently; otherwise it follows at once
const TURN = 55 * Math.PI / 180, TAU = Math.PI * 2; let camYaw = 0, camPit = 0, turnV = 0, aimSet = false;
function aim(dt, eased){ _d.copy(camLook).sub(camPos); const y = Math.atan2(-_d.x, -_d.z), p = Math.atan2(_d.y, Math.hypot(_d.x, _d.z));
  let dy = y - camYaw; dy -= Math.round(dy / TAU) * TAU; const dp = p - camPit, a = Math.hypot(dy, dp);   // heading counted in full: looking steeply down, a change of heading spins the whole picture
  if (!aimSet || REDUCED || a < (eased ? 1e-5 : .009)){ camYaw = y; camPit = p; turnV = 0; aimSet = true; }
  else { turnV = eased ? Math.min(a * 4, TURN, turnV + 2.4 * dt) : Math.min(a * 12, 2.5); const k = Math.min(1, turnV * dt / a); camYaw += dy * k; camPit += dp * k; }
  CAM.rotation.set(camPit, camYaw, 0, 'YXZ'); }
// a view more than FAR metres away is reached through a short fade, not by a flight across the room
let jumpCheck = false, hold = false, snap = false, dipN = 0;
function dipTo(){ const w = $('#whiteout'), n = ++dipN; hold = true; w.style.background = ''; w.classList.add('quick', 'on');
  setTimeout(() => { if (n !== dipN) return; hold = false; snap = true; setTimeout(() => { if (n !== dipN) return; w.classList.remove('on'); setTimeout(() => { if (n === dipN) w.classList.remove('quick'); }, 400); }, 130); }, 250); }
// F-026: Gallery IV drew every frame, also while a card was being read. A frame is now drawn only when the picture can have changed:
// the camera moved, a walk or a piece is in motion, a picture has just arrived, or the visitor has just done something. While only the
// travellers' lights move, every other frame is drawn. One frame a second is kept as a safety net. (Stepped by hand for tests, every frame, unless ?lazy asks for the real rule.)
let lastDraw = -9, pcBusy = false; const DRAWN = { frames: 0, ticks: 0 }, _lp = new THREE.Vector3(), _lq = new THREE.Quaternion(); let _lf = 0, _lo = -1;
function wake(s = .6){ if (s > awake) awake = s; }
['pointerdown', 'pointermove', 'pointerup', 'keydown', 'keyup', 'wheel', 'click', 'resize', 'focus'].forEach(t => addEventListener(t, () => wake(), { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => wake(1));
{ const M = THREE.DefaultLoadingManager, end = M.itemEnd.bind(M); M.itemEnd = u => { end(u); wake(1); }; }   // a picture has arrived
function drawIfNeeded(dt){ awake -= dt; DRAWN.ticks++;
  const moved = CAM.position.distanceToSquared(_lp) > 1e-10 || 1 - Math.abs(CAM.quaternion.dot(_lq)) > 1e-12 || CAM.fov !== _lf || shellMat.opacity !== _lo;
  const motion = phase === 'arrive' || phase === 'leave' || hold || snap || pcBusy || (phase === 'stop' && travelT < 1);
  const lights = phase === 'stop' && !REDUCED && ((cara.visible && cara.material.opacity > 0) || fleet.visible);
  if (!((MANUAL && !Q.has('lazy')) || moved || motion || awake > 0 || (lights && clock - lastDraw > 1 / 31) || clock - lastDraw >= 1)) return;
  ERA.update(CAM.position); CORR.update(CAM.position); R.render(SC, CAM); lastDraw = clock; DRAWN.frames++; pcBusy = false; _lp.copy(CAM.position); _lq.copy(CAM.quaternion); _lf = CAM.fov; _lo = shellMat.opacity; }
function tick(dt, draw = true){ clock += dt;
  if (phase === 'stop' && JR && cur >= 0){ const st = JR.STOPS[cur];
    // F-023: a stop at the same place as the one before does not wait 1.6 s for a journey of no length
    if (travelT < 1){ const T = travelD < .05 ? .3 : clamp(travelD / 2.4, 1.6, 6.5); travelT = Math.min(1, travelT + dt / T); head = lerp(from, to, ease(travelT)); }
    const hp = JR.pathAt(head), lift = travelT < 1 ? Math.min(7, travelD * .35) * Math.sin(Math.PI * travelT) : 0;
    let open = false;
    for (const [id, pc] of Object.entries(JR.PCS)){ const want = st.piece && st.piece.id === id && travelT >= 1 ? 1 : 0; const t0 = pc.t; pc.t = REDUCED ? want : clamp(pc.t + (want ? dt / 2.6 : -dt / 1.2), 0, 1); if (pc.t !== t0) pcBusy = true;
      pc.group.visible = pc.t > .002; pc.group.scale.y = pc.flat ? 1 : Math.max(.001, ease(pc.t)); pc.update?.(pc.t); pc.dims.forEach(d => d.visible = pc.t > .98); if (pc.group.visible && !pc.flat) open = true; }
    JR.open = open;
    const pv = st.piece && JR.PCS[st.piece.id].view, ground = pv && travelT >= 1 && !REDUCED;
    const shot = ground ? { pos: st.P.clone().add(new THREE.Vector3(pv.at[0], pv.at[1], pv.at[2])), look: st.P.clone().add(new THREE.Vector3(pv.look[0], pv.look[1], pv.look[2])) }
      : REDUCED ? OVER() : st.overview && travelT >= 1 ? OVER() : shotAt(st.overview ? hp : (travelT < 1 && !st.offroute ? hp : st.P), lift);
    wantPos.copy(shot.pos); wantLook.copy(shot.look);
    if (st.overview && !REDUCED){ const o = OVER(); wantPos.lerp(o.pos, ease(travelT)); wantLook.lerp(o.look, ease(travelT)); }
    for (const m of JR.MARKERS) if (m.lab){ m.lab.visible = m.o.visible && !open; const here = m.P.distanceTo(st.P) < .05 || (st.overview && travelT >= 1), zz = st.overview ? (JR.J.zoom || 1) : (st.zoom || JR.J.zoom || 1), k = (here && !st.overview ? 1 : .62) * zz * clamp(camPos.distanceTo(m.P) / (8.5 * zz), 1, st.overview || REDUCED ? 1.9 / zz : 2.6);
      m.lab.scale.set(m.lab.userData.base.x * k, m.lab.userData.base.y * k, 1); m.lab.material.opacity = here ? 1 : .72 * (lens === 'all' || m.kind === lens ? 1 : .4); }
    JR.dots.count = JR.dotsU.count = Math.min(JR.NDOT, Math.floor(head / JR.DOT) + 1);
    // travellers: a column of light trailing behind the head, longest while moving
    cara.visible = !st.overview || travelT < 1; const Z = JR.J.zoom || 1, len = (travelT < 1 ? 3.6 : 1.4) * Z;
    for (let i = 0; i < NC; i++){ const [a, b, c] = jit[i], s = head - c * len, p = JR.pathAt(s), q = JR.pathAt(s + .05), t = new THREE.Vector3(q.x - p.x, 0, q.z - p.z).normalize();
      const wob = REDUCED ? 0 : Math.sin(clock * 1.7 + i) * .03; cpos.set([p.x - t.z * (a * .22 * Z + wob * Z), .1 + b * .05 + .05, p.z + t.x * (a * .22 * Z + wob * Z)], i * 3); }
    cara.geometry.attributes.position.needsUpdate = true; cara.material.opacity = st.overview && travelT >= 1 ? 0 : .8;
    // the fleet that never came back: a few lights leave the coast, cross the edge of the map and go out
    fleet.visible = !!st.fleet && travelT >= 1;
    if (fleet.visible){ const A = toW(...st.fleet[0]), B = toW(...(st.fleet[1] || [st.fleet[0][0] - 3, st.fleet[0][1]])), dir = B.sub(A).setY(0).normalize(), reach = 6.5;
      for (let i = 0; i < fleetN; i++){ const u = REDUCED ? i / fleetN * .7 : ((clock * .12 + i / fleetN) % 1); fpos.set([A.x + dir.x * reach * u + (i % 2 ? .12 : -.12), .12, A.z + dir.z * reach * u + ((i * 37) % 5 - 2) * .1], i * 3);
        const f = Math.min(1, u * 8) * (1 - ease(clamp((u - .25) / .55, 0, 1))); fcol.set([.82 * f, .9 * f, 1 * f], i * 3); }
      fleet.geometry.attributes.position.needsUpdate = fleet.geometry.attributes.color.needsUpdate = true; }
    if (wantSpeak && travelT >= 1){ if (voiceOn) speak(); else wantSpeak = false; }
    if (playing && travelT >= 1 && (dwellT += dt) > (voiceOn && clipsFor(cur).length ? 1e9 : Math.max(7, lz(st.text).split(' ').length / 3.1))){ dwellT = 0; next(); }
    if (playing && voiceOn && clipsFor(cur).length && travelT >= 1 && !speaking && !wantSpeak && clock - spokeAt > 1.4){ dwellT = 0; next(); }   // with the voice on, Play waits for it
  } else { cara.visible = fleet.visible = false;
    if ((!LV || LV.done) && CORR_ST){ CORR.release(CORR_ST); CORR.prompt([]); CORR_ST = null; lensNow = 0; }   // D-085: the walk back has ended
    // D-088: walking freely in the corridor, the panels in front of the visitor are offered to read close up
    if (!LV) CORR.prompt(phase === 'room' && !HIDDEN && !LEAVING ? CORR.near(CAM) : [], readPanel);
    if (phase === 'arrive') arriveStep(dt);
    else if (phase === 'leave'){ if (!SCR?.isOpen() && !CORR.reading) leaveStep(dt); if (LV) walkOn((LV.t > .6 || LV.W?.paused || LV.W?.push < -.05) && !LV.done && !LV.skip); }   // paused early: the bar shows, so its buttons can resume, go back or skip (Codex, #159)   // the walk waits while the credits are being read
    else if (phase === 'wall'){ const st = WS[wk], right = new THREE.Vector3(st.nIn.z, 0, -st.nIn.x);   // facing the wall (along −nIn): screen right
      // the piece is framed in the part of the screen the wall card leaves free: left of it, or above it on a phone
      const r = $('#wall').getBoundingClientRect(), side = !portrait(), cf = side ? clamp((innerWidth - r.left) / innerWidth, 0, .45) : clamp((innerHeight - r.top) / innerHeight, 0, .55);
      const f = st.focusPos.distanceTo(st.centre) / (side ? 1 - cf : 1), tv = Math.tan(CAM.fov * Math.PI / 360), th = tv * CAM.aspect;
      wantPos.copy(st.centre).addScaledVector(st.nIn, f).setY(lerp(1.62, st.centre.y, .55)); wantLook.copy(st.centre);
      if (side) wantLook.addScaledVector(right, f * th * cf); else wantLook.y -= f * tv * cf; }   // the piece clears the wall card: above it on a phone, left of it otherwise
    else { walkStep(dt); wantPos.set(WK.x, 1.62, WK.z); wantLook.set(WK.x - Math.sin(WK.yaw) * 5, 1.62 + Math.tan(WK.pitch) * 5, WK.z - Math.cos(WK.yaw) * 5); } }
  if (jumpCheck){ jumpCheck = false; if (!REDUCED && !hold && camPos.distanceTo(wantPos) > FAR) dipTo(); }
  const walking = phase === 'room' && WK.moved, eased = !(REDUCED || phase === 'leave' || phase === 'arrive' || walking);
  if (snap || REDUCED || phase === 'leave' || phase === 'arrive'){ camPos.copy(wantPos); camLook.copy(wantLook); camVel.set(0, 0, 0); lookVel.set(0, 0, 0); if (snap){ snap = false; aimSet = false; } }
  else if (hold){ camVel.set(0, 0, 0); lookVel.set(0, 0, 0); }   // the view waits under the short fade
  // the walking pad keeps its direct hold (and catches up at 8 m/s at most if it is taken during a change of view)
  else if (walking){ _d.copy(wantPos).sub(camPos); const L = _d.length(), st = Math.min(L * (1 - Math.exp(-16 * dt)), 8 * dt); if (L > 1e-6) camPos.addScaledVector(_d, st / L); camVel.copy(_d).multiplyScalar(st / Math.max(L, 1e-6) / Math.max(dt, 1e-4)); smooth(camLook, wantLook, dt, 18); lookVel.set(0, 0, 0); }
  // top speed: 5 m/s at eye height (the walks peak at 4.9), more when high above the map, where the same pace looks slow
  else { const om = phase === 'room' ? 3.2 : phase === 'wall' ? 4 : 4.4; spring(camPos, camVel, wantPos, dt, om, clamp(5 + (camPos.y - 1.62) * .4, 5, 10), ACC); spring(camLook, lookVel, wantLook, dt, om * 1.2, 1e9, 1e9, 1e9); }
  { const f = fovNow ?? NORMAL(); if (Math.abs(CAM.fov - f) > 1e-3 || lensNow || lensWas){ CAM.fov = f; CORR.lens(CAM, lensNow); lensWas = !!lensNow; } }   // D-086: the lens shift of a stop
  CAM.position.copy(camPos); aim(dt, eased); railUpdate(); shellFade(JR && JR.open && phase === 'stop' ? 99 : camPos.y);
  if (draw) drawIfNeeded(dt);
  if (handoffNext && EMBED){ const url = handoffNext; handoffNext = null; LEAVING = true; toParent({ type: 'tf-iv-return', url, lang: LANG }); return; }   // D-087: Gallery III's page takes over
  if (handoffNext){ const url = handoffNext; handoffNext = null; LEAVING = true; podKeep(); try { if (noPicture) sessionStorage.removeItem('tf-handoff'); else { R.render(SC, CAM); sessionStorage.setItem('tf-handoff', JSON.stringify({ img: canvas.toDataURL('image/jpeg', .72), t: Date.now() })); } } catch (e) {} noPicture = false; location.href = url; } }
function resize(){ const W = innerWidth, H = innerHeight; R.setSize(W, H, false); CAM.aspect = W / H; CAM.fov = portrait() ? 68 : 58; CAM.updateProjectionMatrix(); }
addEventListener('resize', () => { resize(); render(); setSheet(sheet); }); resize();
await STARTP.font;
render(); R.shadowMap.needsUpdate = true;
let last = performance.now();
function frame(now){ const dt = Math.min(1 / 20, (now - last) / 1000), f0 = DRAWN.frames; last = now;
  // D-087: waiting, hidden: the room's own step, once a second, which draws the scene (so shaders compile and pictures reach the graphics
  // card) and redraws when a picture arrives; ready is told after the first drawing of the scene (Codex on #260)
  // D-088: once ready it draws nothing more while hidden: this frame shares Gallery III's thread, and a drawing a second held Gallery III up each time
  // D-089: once ready it also sends every picture to the graphics card, then again in idle time when the late pictures have arrived
  if (HIDDEN){ if (!readySent && now - hiddenDraw > 1000){ hiddenDraw = now; tick(1 / 60); if (DRAWN.frames > 0){ readySent = true; warmGPU(R, SC, CAM); toParent({ type: 'tf-iv-ready' }); setTimeout(() => (window.requestIdleCallback || (f => f()))(() => warmGPU(R, SC, CAM), { timeout: 4000 }), 6000); } } requestAnimationFrame(frame); return; }
  if (!LEAVING) tick(dt); GOV.frame(now, DRAWN.frames !== f0); requestAnimationFrame(frame); }
if (Q.has('qa')) window.__j = { CORR, GOV, warm3: warmIII, leave: () => toGate1(), get LV(){ return LV; }, get phase(){ return phase; }, cam: () => [camPos.x, camPos.z], WALLM: WALLS, ERA, gal, DRAWN, wake, SCR, GUIDE, three: { R, SC, CAM, gal, G1 }, pickAt: (x, y) => { NDC.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); RC.setFromCamera(NDC, CAM); const h = RC.intersectObjects(GATE.pick, false)[0]; return h ? h.object.userData.pick(h.uv) : null; }, wk: () => wk, wcollapsed: () => wcollapsed, tick: (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) tick(dt, i === n - 1); }, go, next, prev, setLens, begin, toList, journeys: () => DATA.journeys.map(j => j.id), wall: k => wallGo(k), wallExit, walk: () => ({ ...WK, keys: [...WK.keys] }), setWalk: (x, z, yaw, pitch = 0) => Object.assign(WK, { x, z, yaw, pitch, moved: true }), welcome, atlas: f => openAtlas(f), walls: () => WS.map(w => ({ kind: w.kind, label: w.label() })), voice: () => ({ on: voiceOn, src: au.src, paused: au.paused, t: au.currentTime, speaking, queue: vq.slice() }), state: () => ({ cur, head, lens, travelT, phase, j: JR?.J.id }) };
if (MANUAL) tick(1 / 60); else requestAnimationFrame(frame);
// Gallery III's page walks all the way to this room's first view (5 m inside, eyes a little down, the wide shot closed): nothing moves after
// the page has changed. Before, its walk stopped in the wide shot and this page moved on for 3.2 s more (founder, 29 Nov).
if (location.hash === '#from-gate-1' && !REDUCED){ Object.assign(WK, { x: 0, z: 9, yaw: 0, pitch: -.1 }); camPos.set(0, 1.62, 9); camLook.set(0, 1.62 + Math.tan(-.1) * 5, 4); fovNow = null; aimSet = false; phase = 'room'; }
// D-088: walked in from the corridor on Gallery III's page, the visitor goes on from exactly where they were, walking, with no welcome card
// in the way (the "?" button opens it); the pad, keys and wheel they were using carry on
function walkedIn(p, h = {}){ if (![p.x, p.z, p.yaw, p.pitch].every(Number.isFinite)) { arrived(); return; } endArrival();
  Object.assign(WK, { x: p.x, z: p.z, yaw: p.yaw, pitch: clamp(p.pitch, -.75, .35), moved: true, wf: +h.wf || 0, wt: +h.wt || 0 }); WK.keys.clear(); (h.keys || []).forEach(k => WK.keys.add(k));
  if (!padRaw.own){ WK.fwd = shPad(+h.f || 0); WK.turn = shPad(+h.t || 0); }
  camPos.set(p.x, 1.62, p.z); camLook.set(p.x - Math.sin(p.yaw) * Math.cos(p.pitch) * 5, 1.62 + Math.sin(p.pitch) * 5, p.z - Math.cos(p.yaw) * Math.cos(p.pitch) * 5); camVel.set(0, 0, 0); lookVel.set(0, 0, 0);
  aimSet = false; fovNow = null; phase = 'room'; greeted = true; G1?.strip?.load(); document.body.classList.remove('arriving'); setSheet(false); shellUI(); syncInert(); }
if (location.hash === '#from-gate-1-walk'){ let p = null; try { p = JSON.parse(sessionStorage.getItem('tf-pose') || 'null'); sessionStorage.removeItem('tf-pose'); } catch (e) {} if (p && Date.now() - p.at < 30000) walkedIn(p); }
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
if (phase === 'arrive') document.body.classList.add('arriving'); else if (!EMBED && !greeted) arrived();
// D-087: shown by Gallery III's page at the end of its walk (the language follows the visitor); Back in the browser walks back to it
if (EMBED){ addEventListener('message', e => { if (e.origin !== location.origin || e.source !== window.parent) return; const d = e.data || {};
    if (d.type === 'tf-iv-show'){ HIDDEN = false; if (d.lang && d.lang !== LANG) setLang(d.lang); last = performance.now(); if (d.pose) walkedIn(d.pose, d.hand); else arrived(); wake(2); canvas.focus(); }
    else if (d.type === 'tf-iv-pad' && !HIDDEN && !padRaw.own){ WK.fwd = shPad(+d.f || 0); WK.turn = shPad(+d.t || 0); }
    else if (d.type === 'tf-iv-back' && !HIDDEN && phase !== 'leave'){ closeModals(); toGate1(); }
    else if (d.type === 'tf-iv-reset') embedReset(); });
  // after the walk back, hidden again: the room returns to its first view, ready for the next visit, without being built again (a new
  // page built in the background held up Gallery III for a moment; founder, 13 Dec 2026: "a waiting time")
  // Back in the browser, or the reset after the visit, closes whatever is open (atlas, podcast, enlarged picture, cards) and gives each part back its own state
  function closeModals(){ CORR?.closeRead?.(); if (ATLAS.isOpen()) ATLAS.close(); $('#pod').hidden = true; if (!$('#lightbox').hidden){ $('#lightbox').hidden = true; lbBack = null; }
    welcome(false); document.querySelectorAll('dialog[open]').forEach(dl => dl.close()); bgInert(false); }
  function embedReset(){ HIDDEN = true; LEAVING = false; handoffNext = null; LV = null; fovNow = null; stopVoice(); playing = false; cur = -1; wk = -1; dropJourney(); walkOn(false); closeModals();
    // the departure overlay and the finished audio fade of the last visit are cleared, so the next visit opens on the room and fades out again
    dipN++; hold = false; { const w = $('#whiteout'); w.classList.remove('on', 'quick'); w.style.background = ''; }
    if (sndRamp){ const R = sndRamp; sndRamp = null; clearInterval(R.id); R.list.forEach((a, i) => { a.pause(); try { a.volume = R.v0[i]; } catch (e) {} }); }
    document.body.classList.remove('on', 'walls', 'arriving'); welcome(false); Object.assign(WK, { x: 0, z: 9, yaw: 0, pitch: -.1, moved: false, wf: 0, wt: 0 }); WK.keys?.clear?.();
    // nothing is drawn now (the reset comes as Gallery III takes over, on the same thread); the scene was drawn before, so ready is told at once
    camPos.set(0, 1.62, 9); camLook.set(0, 1.62 + Math.tan(-.1) * 5, 4); aimSet = false; phase = 'room'; WK.fwd = WK.turn = 0; setSheet(false); shellUI(); syncInert(); readySent = true; toParent({ type: 'tf-iv-ready' }); }
  if (MANUAL){ tick(1 / 60); readySent = true; toParent({ type: 'tf-iv-ready' }); } }   // stepped by hand (QA): ready once drawn
requestAnimationFrame(() => { $('#whiteout').classList.remove('on'); document.body.classList.remove('booting'); });   // nothing of the interface shows before the first frame
// back or forward from the browser's history: a page kept in memory comes back as it was left, so lift the fade
// back from Gallery III through the browser's history: the visitor comes back to the room, whatever they were doing when they left
addEventListener('pageshow', e => { if (!e.persisted) return; LEAVING = false; fovNow = null; $('#whiteout').classList.remove('on', 'quick'); walkOn(false); if (phase !== 'leave') return;
  stopVoice(); playing = false; cur = -1; wk = -1; LV = null; handoffNext = null; dropJourney(); document.body.classList.remove('on', 'walls', 'arriving');
  phase = 'room'; setSheet(false); shellUI(); render(); syncInert(); });
if (Q.get('j')) begin(Q.get('j'));
