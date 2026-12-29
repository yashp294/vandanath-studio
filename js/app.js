/**
 * Vandanath Studio — Interactive 3D Portfolio Controller
 * Connects Three.js light stage, synthesized Web Audio cues, 3D tilt cards,
 * hero carousel, filterable gallery, MP4 reel theater, Google reviews,
 * native accessible <dialog> lightboxes, and WhatsApp booking engine.
 */

import { studioAudio } from './audio.js';
import { StudioScene3D } from './scene3d.js';

const WHATSAPP_NUMBER = '919096122494';

/* ==========================================================================
   Real Curated Portfolio Data (100% Verified Against Contact Sheets)
   ========================================================================== */
const PORTFOLIO = [
  { id: '0008', cat: 'prewedding', label: 'Pre-Wedding', title: 'Palatial Archway Romance', desc: 'Intimate royal pre-wedding embrace framed beneath carved sandstone arches in golden afternoon light.', service: 'Pre-Wedding Shoot' },
  { id: '0016', cat: 'newborn', label: 'Newborn', title: 'Golden Amber Slumber', desc: 'Fine-art sleeping newborn portrait nestled in a handwoven basket layered with warm saffron textures.', service: 'Newborn Shoot' },
  { id: '0031', cat: 'maternity', label: 'Maternity', title: 'Crimson Velvet Bloom', desc: 'Dramatic overhead editorial maternity portrait framed by sculptural deep-crimson velvet petals.', service: 'Maternity Shoot' },
  { id: '0018', cat: 'traditional', label: 'Traditional', title: 'Little Warkari Blessing', desc: 'Signature Maharashtrian newborn setup inspired by Vitthal devotion with sacred props and soft warm lighting.', service: 'Traditional / Theme Shoot' },
  { id: '0011', cat: 'traditional', label: 'Traditional', title: 'Divine Devi Darshan', desc: 'Rich golden temple-carved backdrop celebrating Maharashtrian tradition with handcrafted ceremonial styling.', service: 'Traditional / Theme Shoot' },
  { id: '0014', cat: 'newborn', label: 'Newborn', title: 'Velvet Slate Dreams', desc: 'Serene, minimalist fine-art newborn portrait wrapped in cool slate-blue textures for timeless wall art.', service: 'Newborn Shoot' },
  { id: '0015', cat: 'newborn', label: 'Newborn', title: 'Warm Woven Cradle', desc: 'Cozy chin-on-hands studio newborn portrait styled with warm amber fur and earthen shadows.', service: 'Newborn Shoot' },
  { id: '0022', cat: 'maternity', label: 'Maternity', title: 'Radiance Before Arrival', desc: 'Soft joyful overhead maternity portrait celebrating anticipation amidst flowing crimson ruffles.', service: 'Maternity Shoot' },
  { id: '0002', cat: 'traditional', label: 'Traditional', title: 'Dhol & Veena Virtuoso', desc: 'Playful Warkari milestone portrait with traditional dholki, veena, sacred book, and bright smile.', service: 'Traditional / Theme Shoot' },
  { id: '0032', cat: 'family', label: 'Kids & Family', title: "Father's Gentle Hold", desc: 'High-key fine-art monochrome portrait capturing quiet warmth and unbreakable bond between father and daughter.', service: 'Kids / Family Portrait' },
  { id: '0033', cat: 'family', label: 'Kids & Family', title: 'Mother & Child Silhouette', desc: 'Timeless black-and-white studio silhouette honoring gentle motherhood and tender closeness.', service: 'Kids / Family Portrait' },
  { id: '0013', cat: 'traditional', label: 'Traditional', title: 'Little Krishna on Banana Leaf', desc: 'Vibrant festive Janmashtami portrait styled on fresh banana leaves with marigolds and traditional warmth.', service: 'Traditional / Theme Shoot' },
  { id: '0021', cat: 'maternity', label: 'Maternity', title: 'Royal Wine Silk', desc: 'Rich editorial maternity session framed in deep wine satin drapery with glowing studio highlights.', service: 'Maternity Shoot' },
  { id: '0003', cat: 'newborn', label: 'Newborn', title: 'Sibling Embrace', desc: 'Heartwarming first portrait together—proud big sister gently cradling her brand-new sibling.', service: 'Newborn Shoot' },
  { id: '0017', cat: 'newborn', label: 'Newborn', title: 'Heirloom Milestone Swaddle', desc: 'Crisp overhead newborn portrait styled with birth date blocks, woven cane bed, and cozy autumn accents.', service: 'Newborn Shoot' },
  { id: '0019', cat: 'newborn', label: 'Newborn', title: 'Window Light Daybed', desc: 'Airy backlit newborn silhouette nestled peacefully on a miniature wooden daybed.', service: 'Newborn Shoot' },
  { id: '0024', cat: 'traditional', label: 'Traditional', title: 'Sacred Navratri Portrait', desc: 'Regal emerald and crimson silk traditional styling with brass lamps and marigold offerings.', service: 'Traditional / Theme Shoot' },
  { id: '0025', cat: 'traditional', label: 'Traditional', title: "Grandfather's Blessing", desc: 'Heartfelt multi-generational Warkari portrait uniting grandfather and grandson over sacred verses.', service: 'Traditional / Theme Shoot' },
  { id: '0001', cat: 'traditional', label: 'Traditional', title: 'Ekadashi Paithani Joy', desc: 'Bright festive baby portrait dressed in purple Nauvari Paithani beside Vitthal-Rakhumai idols.', service: 'Traditional / Theme Shoot' },
  { id: '0004', cat: 'traditional', label: 'Traditional', title: 'Purple Nauvari Grace', desc: 'Joyful studio capture of a little girl radiating innocence in traditional Maharashtrian silk.', service: 'Traditional / Theme Shoot' },
  { id: '0026', cat: 'newborn', label: 'Newborn', title: 'Cloud Nine Radiance', desc: 'Dreamy backlit golden-hour newborn portrait floating on soft ivory cloud textures.', service: 'Newborn Shoot' },
  { id: '0028', cat: 'newborn', label: 'Newborn', title: 'Morning Lace Lullaby', desc: 'Delicate ivory lace newborn wrap bathed in soft window light inside our Kalyan studio.', service: 'Newborn Shoot' },
  { id: '0035', cat: 'newborn', label: 'Newborn', title: 'First Smile in Blush', desc: 'Candid sleeping newborn smile captured softly against blush-pink knit textures.', service: 'Newborn Shoot' },
  { id: '0036', cat: 'newborn', label: 'Newborn', title: 'Tender Innocence', desc: 'Intimate macro close-up preserving delicate eyelashes, tiny cheeks, and soft heirloom lace.', service: 'Newborn Shoot' },
  { id: '0012', cat: 'traditional', label: 'Traditional', title: 'Pure Devotion', desc: 'Minimalist warm-toned studio portrait of a child counting sacred beads in crisp traditional white.', service: 'Traditional / Theme Shoot' },
  { id: '0027', cat: 'traditional', label: 'Traditional', title: 'Mauli Celebration', desc: 'High-energy festive jump capturing pure childhood joy in traditional Warkari attire.', service: 'Traditional / Theme Shoot' },
  { id: '0029', cat: 'traditional', label: 'Traditional', title: 'Sacred Rudraksha Smiles', desc: 'Overhead candid portrait full of sparkle, color, and playful wonder.', service: 'Traditional / Theme Shoot' },
  { id: '0010', cat: 'family', label: 'Kids & Family', title: 'Riverside Innocence', desc: 'Calm outdoor portrait styled by serene water reflecting soft natural monsoon light.', service: 'Kids / Family Portrait' },
  { id: '0020', cat: 'family', label: 'Kids & Family', title: 'Monsoon Heritage Steps', desc: 'Candid outdoor childhood storytelling on lush green heritage stone steps.', service: 'Kids / Family Portrait' },
  { id: '0023', cat: 'family', label: 'Kids & Family', title: 'Quiet Horizon', desc: 'Poetic back-facing outdoor portrait capturing quiet curiosity beside the riverbank.', service: 'Kids / Family Portrait' },
  { id: '0006', cat: 'prewedding', label: 'Pre-Wedding', title: 'Garden Promise', desc: 'Natural candid couple portrait dressed in festive silk surrounded by serene greenery.', service: 'Pre-Wedding Shoot' },
  { id: '0007', cat: 'family', label: 'Kids & Family', title: 'Festive Sisters Trio', desc: 'Warm celebration portrait full of color, sparkle, and joyful family laughter.', service: 'Kids / Family Portrait' },
  { id: '0005', cat: 'prewedding', label: 'Behind The Lens', title: 'On The Gimbal', desc: 'Live cinema capture—stabilized gimbal filmmaking powering our smooth reels and event films.', service: 'Reels & Videography' },
];

const REELS = [
  { file: 'Video-22773.mp4', poster: 'assets/thumbs/vs-0018.jpg', tag: 'Reel 01', title: 'Signature Studio Story', desc: 'Vertical cinema highlight filmed & color-graded by Vandanath Studio.' },
  { file: 'Video-36874.mp4', poster: 'assets/thumbs/vs-0016.jpg', tag: 'Reel 02', title: 'Tender Moments in Motion', desc: 'Smooth gimbal framing capturing authentic smiles and studio warmth.' },
  { file: 'Video-60422.mp4', poster: 'assets/thumbs/vs-0031.jpg', tag: 'Reel 03', title: 'Cinematic Portrait Reel', desc: 'Crafted transitions and warm lighting designed for Instagram Reels.' },
  { file: 'Video-64677.mp4', poster: 'assets/thumbs/vs-0008.jpg', tag: 'Reel 04', title: 'Golden Light Showcase', desc: 'Rich storytelling pacing showcasing Vandanath Studio aesthetics.' },
  { file: 'Video-69026.mp4', poster: 'assets/thumbs/vs-0011.jpg', tag: 'Reel 05', title: 'Heritage & Joy Film', desc: 'Emotion-first cinematography preserving family memories forever.' },
];

const REVIEWS = [
  {
    name: 'Bhagyashri Chavan',
    meta: 'Local Guide · 21 reviews · 2 months ago',
    tag: 'Traditional Baby Shoot',
    initials: 'BC',
    shot: 'assets/reviews/capture1.png',
    quote: 'We had an absolutely wonderful experience with Vandanath Studio for our 4-month-old daughter’s traditional photoshoot. Special thanks to Shubham and Shashank, who never rushed and waited patiently until she was calm. The traditional Maharashtrian styling, rich setting, and expressions captured are stunning.',
  },
  {
    name: 'Omkar Awhale',
    meta: '10 reviews · 4 months ago',
    tag: 'Newborn Shoot',
    initials: 'OA',
    shot: 'assets/reviews/capture4.png',
    quote: 'We did our newborn photoshoot with VANDANATH STUDIO and it was the best decision. Shubham is so patient, professional, and makes babies feel comfortable. He guided us with poses and lighting, and captured the tiniest details so beautifully—we are crying happy tears looking at them.',
  },
  {
    name: 'Sanjivani Abhang',
    meta: '4 reviews · 4 months ago',
    tag: 'Newborn Shoot',
    initials: 'SA',
    shot: 'assets/reviews/capture.png',
    quote: 'Amazing experience with our newborn photoshoot. The photographer was extremely patient, professional, and handled our baby with great care. Every photo turned out beautifully with outstanding attention to detail. We will treasure these memories forever and highly recommend them.',
  },
  {
    name: 'Girish Chavan',
    meta: '5 reviews · 2 months ago · Reasonable price',
    tag: 'Newborn & Kids',
    initials: 'GC',
    shot: 'assets/reviews/capture2.png',
    quote: 'Don’t let the home-studio setup fool you—this place is top-notch! The space is cozy and well-equipped, and the staff is gentle and highly skilled. They knew exactly how to keep my little ones smiling and delivered stunning photos without any stress.',
  },
  {
    name: 'Tejaswi Sable',
    meta: '7 reviews · 3 months ago',
    tag: 'Maternity Shoot',
    initials: 'TS',
    shot: 'assets/reviews/capture3.png',
    quote: 'Capturing moments before our world changes forever. So grateful for these beautiful maternity shoot frames. Special thanks to the team for making this shoot so magical!',
  },
  {
    name: 'Pooja Abhang',
    meta: '1 review · 4 months ago',
    tag: 'Kids & Video',
    initials: 'PA',
    shot: 'assets/reviews/capture5.png',
    quote: 'Booked a photoshoot session for my daughter on Ekadashi to shoot photos and a short video—the result is just mind blowing.',
  },
  {
    name: 'Ankita Soshte',
    meta: '5 reviews · Edited 3 months ago',
    tag: 'Studio Session',
    initials: 'AS',
    shot: 'assets/reviews/capture6.png',
    quote: 'Had a great experience with Vandanath Studio and the staff are so gentle and skilled.',
  },
];

const GOOGLE_G_SVG = `<svg class="review-g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>`;
const STAR_SVG = `<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

/* ==========================================================================
   State
   ========================================================================== */
const state = {
  filter: 'all',
  showAllPhotos: false,
  heroIndex: 0,
  motionPaused: false,
  lightboxIndex: 0,
  filteredList: [...PORTFOLIO],
  selectedReference: '',
};

const INITIAL_GALLERY_CAP = 12;

/* ==========================================================================
   3D Light Stage & Mood Controller
   ========================================================================== */
const canvas = document.getElementById('studio-canvas');
const scene3d = new StudioScene3D(canvas);

function triggerShutterFlash() {
  const el = document.getElementById('shutter-flash');
  if (!el) return;
  el.classList.remove('is-flashing');
  void el.offsetWidth;
  el.classList.add('is-flashing');
}

function setMood(mood) {
  document.documentElement.setAttribute('data-mood', mood);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', mood === 'daylight' ? '#f5efe6' : mood === 'candle' ? '#0b0706' : '#0d0a09');
  }
  document.querySelectorAll('[data-mood-set]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.moodSet === mood));
  });
  scene3d.applyMood(mood);
  studioAudio.playLightSwitch();
  try { localStorage.setItem('vs_mood', mood); } catch (_) {}
}

document.querySelectorAll('[data-mood-set]').forEach((btn) => {
  btn.addEventListener('click', () => setMood(btn.dataset.moodSet));
});

try {
  const savedMood = localStorage.getItem('vs_mood');
  if (savedMood && ['golden', 'candle', 'daylight'].includes(savedMood)) {
    document.documentElement.setAttribute('data-mood', savedMood);
    document.querySelectorAll('[data-mood-set]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.moodSet === savedMood));
    });
    scene3d.applyMood(savedMood);
  }
} catch (_) {}

/* Ambient cursor spotlight */
let spotRaf = null;
window.addEventListener('pointermove', (e) => {
  if (spotRaf) return;
  spotRaf = requestAnimationFrame(() => {
    document.documentElement.style.setProperty('--spot-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--spot-y', `${e.clientY}px`);
    spotRaf = null;
  });
}, { passive: true });

/* Scroll header shadow */
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 18);
}, { passive: true });

/* ==========================================================================
   Sound & Motion Controls
   ========================================================================== */
const soundToggle = document.getElementById('sound-toggle');
const soundIconOff = document.getElementById('sound-icon-off');
const soundIconOn = document.getElementById('sound-icon-on');
const soundLabel = document.getElementById('sound-label');

soundToggle.addEventListener('click', () => {
  const active = studioAudio.toggle();
  soundToggle.setAttribute('aria-pressed', String(active));
  soundToggle.setAttribute('aria-label', active ? 'Mute studio sound effects' : 'Enable studio sound effects');
  soundIconOff.hidden = active;
  soundIconOn.hidden = !active;
  soundLabel.textContent = active ? 'Sound On' : 'Sound';
});

const motionToggle = document.getElementById('motion-toggle');
const motionIconPause = document.getElementById('motion-icon-pause');
const motionIconPlay = document.getElementById('motion-icon-play');
const motionLabel = document.getElementById('motion-label');
let heroTimer = null;

function syncHeroTimer() {
  if (heroTimer) {
    clearInterval(heroTimer);
    heroTimer = null;
  }
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!state.motionPaused && !prefersReduced) {
    heroTimer = setInterval(() => advanceHero(1), 5200);
  }
}

motionToggle.addEventListener('click', () => {
  state.motionPaused = !state.motionPaused;
  scene3d.setPaused(state.motionPaused);
  motionToggle.setAttribute('aria-label', state.motionPaused ? 'Play background motion' : 'Pause background motion');
  motionIconPause.hidden = state.motionPaused;
  motionIconPlay.hidden = !state.motionPaused;
  motionLabel.textContent = state.motionPaused ? 'Play' : 'Pause';
  syncHeroTimer();
  studioAudio.playTick();
});

/* Sound triggers on static buttons */
document.querySelectorAll('[data-sound]').forEach((el) => {
  el.addEventListener('click', () => {
    const kind = el.dataset.sound;
    if (kind === 'shutter') studioAudio.playShutter();
    else if (kind === 'chime') studioAudio.playChime(587.33);
  });
});

/* ==========================================================================
   3D Tilt Physics Helper
   ========================================================================== */
function bind3DTilt(el, maxTilt = 9) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  el.addEventListener('pointermove', (e) => {
    if (prefersReduced.matches || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const ry = (x - 0.5) * maxTilt * 2;
    const rx = (0.5 - y) * maxTilt * 2;
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  });
  el.addEventListener('pointerenter', () => studioAudio.playTick());
  el.addEventListener('pointerleave', () => {
    el.style.transform = '';
  });
}

document.querySelectorAll('.tilt-card').forEach((card) => bind3DTilt(card, 6));

/* ==========================================================================
   Mobile Navigation Drawer
   ========================================================================== */
const navDrawer = document.getElementById('nav-drawer');
document.getElementById('mobile-menu-open').addEventListener('click', () => {
  navDrawer.showModal();
  studioAudio.playTick();
});
document.getElementById('mobile-menu-close').addEventListener('click', () => navDrawer.close());
navDrawer.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => navDrawer.close());
});

/* Light-dismiss fallback for browsers without <dialog closedby="any"> */
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  });
}

/* ==========================================================================
   Hero 3D Orbiting Stage
   ========================================================================== */
const heroStage = document.getElementById('hero-stage');
const heroInner = document.getElementById('hero-stage-inner');
const heroCards = [...document.querySelectorAll('.hero-card')];
const heroDots = [...document.querySelectorAll('.hero-dot')];

function renderHeroSlots() {
  const total = heroCards.length;
  heroCards.forEach((card, i) => {
    const slot = (i - state.heroIndex + total) % total;
    card.dataset.slot = String(slot);
  });
  heroDots.forEach((dot, i) => {
    const active = i === state.heroIndex;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-selected', String(active));
  });
}

function advanceHero(delta) {
  state.heroIndex = (state.heroIndex + delta + heroCards.length) % heroCards.length;
  renderHeroSlots();
}

document.getElementById('hero-prev').addEventListener('click', () => {
  advanceHero(-1);
  studioAudio.playChime(440);
  syncHeroTimer();
});

document.getElementById('hero-next').addEventListener('click', () => {
  advanceHero(1);
  studioAudio.playChime(554.37);
  syncHeroTimer();
});

heroDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    state.heroIndex = Number(dot.dataset.goto);
    renderHeroSlots();
    studioAudio.playChime(523.25);
    syncHeroTimer();
  });
});

/* Subtle pointer tilt + drag swipe on Hero 3D stage */
let dragStartX = null;
heroStage.addEventListener('pointerdown', (e) => {
  dragStartX = e.clientX;
});
heroStage.addEventListener('pointerup', (e) => {
  if (dragStartX === null) return;
  const dx = e.clientX - dragStartX;
  if (Math.abs(dx) > 45) {
    advanceHero(dx < 0 ? 1 : -1);
    studioAudio.playChime(dx < 0 ? 554.37 : 440);
    syncHeroTimer();
  }
  dragStartX = null;
});
heroStage.addEventListener('pointermove', (e) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || e.pointerType === 'touch') return;
  const r = heroStage.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  heroInner.style.transform = `rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 9).toFixed(2)}deg)`;
});
heroStage.addEventListener('pointerleave', () => {
  heroInner.style.transform = '';
  dragStartX = null;
});

heroStage.addEventListener('mouseenter', () => { if (heroTimer) clearInterval(heroTimer); });
heroStage.addEventListener('mouseleave', () => syncHeroTimer());
syncHeroTimer();

/* Clicking front hero card opens it in the lightbox */
heroCards.forEach((card) => {
  card.addEventListener('click', () => {
    if (card.dataset.slot !== '0') {
      state.heroIndex = Number(card.dataset.heroIndex);
      renderHeroSlots();
      studioAudio.playChime(523.25);
      return;
    }
    const ids = ['0008', '0016', '0031', '0018'];
    const targetId = ids[Number(card.dataset.heroIndex)];
    let idx = state.filteredList.findIndex((p) => p.id === targetId);
    if (idx < 0) {
      state.filter = 'all';
      document.querySelectorAll('#gallery-filters .filter-tab').forEach((t) => {
        t.setAttribute('aria-pressed', String(t.dataset.filter === 'all'));
      });
      renderGallery();
      idx = state.filteredList.findIndex((p) => p.id === targetId);
    }
    if (idx >= 0) openLightbox(idx);
  });
});

/* ==========================================================================
   Filterable 3D Portfolio Gallery
   ========================================================================== */
const galleryGrid = document.getElementById('gallery-grid');
const galleryCount = document.getElementById('gallery-count');
const galleryToggleAll = document.getElementById('gallery-toggle-all');

function renderGallery() {
  state.filteredList = state.filter === 'all'
    ? [...PORTFOLIO]
    : PORTFOLIO.filter((p) => p.cat === state.filter);

  const visibleItems = state.showAllPhotos || state.filter !== 'all'
    ? state.filteredList
    : state.filteredList.slice(0, INITIAL_GALLERY_CAP);

  galleryGrid.innerHTML = '';
  visibleItems.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'photo-card';
    btn.setAttribute('aria-label', `View ${item.title} (${item.label})`);
    btn.innerHTML = `
      <img src="assets/thumbs/vs-${item.id}.jpg" alt="${item.title} — ${item.label} photography by Vandanath Studio" loading="lazy" decoding="async" width="576" height="720">
      <span class="photo-card-sheen" aria-hidden="true"></span>
      <span class="photo-card-expand" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
      </span>
      <div class="photo-card-overlay">
        <div class="photo-card-meta">
          <span class="photo-card-cat">${item.label}</span>
          <h3 class="photo-card-title">${item.title}</h3>
        </div>
      </div>
    `;
    btn.addEventListener('click', () => openLightbox(idx));
    bind3DTilt(btn, 8);
    galleryGrid.appendChild(btn);
  });

  galleryCount.textContent = `${state.filteredList.length} ${state.filteredList.length === 1 ? 'photograph' : 'photographs'}`;

  if (state.filter === 'all' && state.filteredList.length > INITIAL_GALLERY_CAP) {
    galleryToggleAll.hidden = false;
    galleryToggleAll.textContent = state.showAllPhotos
      ? 'Show Featured Selection'
      : `View All ${state.filteredList.length} Photographs`;
  } else {
    galleryToggleAll.hidden = true;
  }
}

document.querySelectorAll('#gallery-filters .filter-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    state.filter = tab.dataset.filter;
    document.querySelectorAll('#gallery-filters .filter-tab').forEach((t) => {
      t.setAttribute('aria-pressed', String(t === tab));
    });
    studioAudio.playChime(587.33);
    renderGallery();
  });
});

galleryToggleAll.addEventListener('click', () => {
  state.showAllPhotos = !state.showAllPhotos;
  studioAudio.playChime(state.showAllPhotos ? 659.25 : 493.88);
  renderGallery();
});

renderGallery();

/* ==========================================================================
   Photo Lightbox (<dialog>)
   ========================================================================== */
const photoLightbox = document.getElementById('photo-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCat = document.getElementById('lightbox-cat');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxDesc = document.getElementById('lightbox-desc');
const lightboxCounter = document.getElementById('lightbox-counter');

function updateLightboxSlide() {
  const item = state.filteredList[state.lightboxIndex];
  if (!item) return;
  lightboxImg.src = `assets/images/vs-${item.id}.jpg`;
  lightboxImg.alt = `${item.title} — ${item.label} photography by Vandanath Studio`;
  lightboxCat.textContent = item.label;
  lightboxTitle.textContent = item.title;
  lightboxDesc.textContent = item.desc;
  lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${state.filteredList.length}`;
}

function openLightbox(idx) {
  state.lightboxIndex = idx;
  updateLightboxSlide();
  studioAudio.playShutter();
  triggerShutterFlash();
  photoLightbox.showModal();
}

document.getElementById('lightbox-close').addEventListener('click', () => photoLightbox.close());
document.getElementById('lightbox-prev').addEventListener('click', () => {
  state.lightboxIndex = (state.lightboxIndex - 1 + state.filteredList.length) % state.filteredList.length;
  updateLightboxSlide();
  studioAudio.playTick();
});
document.getElementById('lightbox-next').addEventListener('click', () => {
  state.lightboxIndex = (state.lightboxIndex + 1) % state.filteredList.length;
  updateLightboxSlide();
  studioAudio.playTick();
});

photoLightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') {
    state.lightboxIndex = (state.lightboxIndex + 1) % state.filteredList.length;
    updateLightboxSlide();
    studioAudio.playTick();
  } else if (e.key === 'ArrowLeft') {
    state.lightboxIndex = (state.lightboxIndex - 1 + state.filteredList.length) % state.filteredList.length;
    updateLightboxSlide();
    studioAudio.playTick();
  }
});

document.getElementById('lightbox-enquire').addEventListener('click', () => {
  const item = state.filteredList[state.lightboxIndex];
  photoLightbox.close();
  if (item) prefillBooking(item.service, `${item.title} (${item.label})`);
});

/* ==========================================================================
   3D Cinema Reels Deck & Theater Modal
   ========================================================================== */
const reelsTrack = document.getElementById('reels-track');
const reelLightbox = document.getElementById('reel-lightbox');
const reelModalVideo = document.getElementById('reel-modal-video');
const reelModalTitle = document.getElementById('reel-modal-title');
const reelModalDesc = document.getElementById('reel-modal-desc');
let activeModalReel = null;
const reelVideos = [];

function pauseAllInlineReels(exceptVideo = null) {
  reelVideos.forEach((v) => {
    if (v !== exceptVideo && !v.paused) {
      v.pause();
    }
  });
}

REELS.forEach((reel) => {
  const card = document.createElement('article');
  card.className = 'reel-card';
  card.innerHTML = `
    <video src="assets/reels/${reel.file}" poster="${reel.poster}" playsinline loop muted preload="none" aria-label="${reel.title}"></video>
    <div class="reel-overlay" aria-hidden="true"></div>
    <div class="reel-top">
      <span class="reel-badge">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
        ${reel.tag}
      </span>
      <div class="reel-icon-actions">
        <button type="button" class="reel-mini-btn reel-mute-btn" aria-label="Unmute reel" title="Mute / Unmute">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
        </button>
        <button type="button" class="reel-mini-btn reel-expand-btn" aria-label="Open ${reel.title} in theater view" title="Fullscreen theater">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
        </button>
      </div>
    </div>
    <button type="button" class="reel-play-center" aria-label="Play ${reel.title}">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
    </button>
    <div class="reel-bottom">
      <h3>${reel.title}</h3>
      <p>${reel.desc}</p>
      <div class="reel-progress" aria-hidden="true"><span></span></div>
    </div>
  `;

  const video = card.querySelector('video');
  const playBtn = card.querySelector('.reel-play-center');
  const muteBtn = card.querySelector('.reel-mute-btn');
  const expandBtn = card.querySelector('.reel-expand-btn');
  const progressBar = card.querySelector('.reel-progress > span');
  reelVideos.push(video);

  const togglePlay = () => {
    if (video.paused) {
      pauseAllInlineReels(video);
      video.play().catch(() => {});
      studioAudio.playChime(659.25);
    } else {
      video.pause();
      studioAudio.playTick();
    }
  };

  video.addEventListener('click', togglePlay);
  playBtn.addEventListener('click', togglePlay);
  video.addEventListener('play', () => card.classList.add('is-playing'));
  video.addEventListener('pause', () => card.classList.remove('is-playing'));
  video.addEventListener('timeupdate', () => {
    if (video.duration) {
      progressBar.style.width = `${(video.currentTime / video.duration) * 100}%`;
    }
  });

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    video.muted = !video.muted;
    muteBtn.setAttribute('aria-label', video.muted ? 'Unmute reel' : 'Mute reel');
    muteBtn.innerHTML = video.muted
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  });

  expandBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    pauseAllInlineReels();
    activeModalReel = reel;
    reelModalVideo.src = `assets/reels/${reel.file}`;
    reelModalVideo.poster = reel.poster;
    reelModalTitle.textContent = reel.title;
    reelModalDesc.textContent = reel.desc;
    studioAudio.playShutter();
    reelLightbox.showModal();
    reelModalVideo.play().catch(() => {});
  });

  bind3DTilt(card, 5);
  reelsTrack.appendChild(card);
});

reelLightbox.addEventListener('close', () => {
  reelModalVideo.pause();
  reelModalVideo.removeAttribute('src');
  reelModalVideo.load();
});
document.getElementById('reel-modal-close').addEventListener('click', () => reelLightbox.close());
document.getElementById('reel-modal-enquire').addEventListener('click', () => {
  reelLightbox.close();
  if (activeModalReel) prefillBooking('Reels & Videography', `Reel style: ${activeModalReel.title}`);
});

/* ==========================================================================
   Google Reviews + Proof Screenshot Viewer
   ========================================================================== */
const reviewsGrid = document.getElementById('reviews-grid');
const reviewShotsGrid = document.getElementById('review-shots-grid');
const proofDialog = document.getElementById('proof-dialog');
const proofImg = document.getElementById('proof-img');
const proofTitle = document.getElementById('proof-title');

function openProof(rev) {
  proofImg.src = rev.shot;
  proofImg.alt = `Original Google review screenshot from ${rev.name}`;
  proofTitle.textContent = `${rev.name} — Google Review`;
  studioAudio.playTick();
  proofDialog.showModal();
}

REVIEWS.forEach((rev) => {
  const card = document.createElement('article');
  card.className = 'review-card tilt-card';
  card.innerHTML = `
    <div class="review-head">
      <span class="review-avatar" aria-hidden="true">${rev.initials}</span>
      <div class="review-author">
        <strong>${rev.name}</strong>
        <span>${rev.meta}</span>
      </div>
      ${GOOGLE_G_SVG}
    </div>
    <span class="stars" aria-label="5 out of 5 stars">${STAR_SVG.repeat(5)}</span>
    <p class="review-quote">&ldquo;${rev.quote}&rdquo;</p>
    <div class="review-foot">
      <span>${rev.tag}</span>
      <button type="button" class="review-proof-btn">
        View Screenshot
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13px;height:13px;" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
      </button>
    </div>
  `;
  card.querySelector('.review-proof-btn').addEventListener('click', () => openProof(rev));
  bind3DTilt(card, 5);
  reviewsGrid.appendChild(card);

  const shotCard = document.createElement('button');
  shotCard.type = 'button';
  shotCard.className = 'review-shot-card';
  shotCard.setAttribute('aria-label', `Enlarge Google review screenshot from ${rev.name}`);
  shotCard.innerHTML = `<img src="${rev.shot}" alt="Google review by ${rev.name}" loading="lazy">`;
  shotCard.addEventListener('click', () => openProof(rev));
  reviewShotsGrid.appendChild(shotCard);
});

document.getElementById('proof-close').addEventListener('click', () => proofDialog.close());

const revCardsBtn = document.getElementById('rev-view-cards');
const revShotsBtn = document.getElementById('rev-view-shots');
revCardsBtn.addEventListener('click', () => {
  revCardsBtn.setAttribute('aria-pressed', 'true');
  revShotsBtn.setAttribute('aria-pressed', 'false');
  reviewsGrid.hidden = false;
  reviewShotsGrid.hidden = true;
  studioAudio.playChime(523.25);
});
revShotsBtn.addEventListener('click', () => {
  revShotsBtn.setAttribute('aria-pressed', 'true');
  revCardsBtn.setAttribute('aria-pressed', 'false');
  reviewsGrid.hidden = true;
  reviewShotsGrid.hidden = false;
  studioAudio.playChime(659.25);
});

/* ==========================================================================
   WhatsApp Order / Enquiry Form + Delayed ARIA Validation
   ========================================================================== */
const waForm = document.getElementById('whatsapp-form');
const nameInput = document.getElementById('client-name');
const phoneInput = document.getElementById('client-phone');
const serviceInput = document.getElementById('shoot-service');
const dateInput = document.getElementById('shoot-date');
const locationInput = document.getElementById('shoot-location');
const budgetInput = document.getElementById('shoot-budget');
const notesInput = document.getElementById('shoot-notes');
const waPreviewText = document.getElementById('wa-preview-text');
const formStatus = document.getElementById('form-status');
const refChip = document.getElementById('selected-ref-chip');
const refText = document.getElementById('selected-ref-text');

// Prevent selecting past dates
dateInput.min = new Date().toISOString().split('T')[0];

function buildWhatsAppMessage() {
  const lines = [
    'Hello Vandanath Studio! ✨',
    'I would like to enquire about booking a shoot:',
    '',
  ];
  if (nameInput.value.trim()) lines.push(`• Name: ${nameInput.value.trim()}`);
  if (phoneInput.value.trim()) lines.push(`• Phone: ${phoneInput.value.trim()}`);
  if (serviceInput.value) lines.push(`• Service: ${serviceInput.value}`);
  if (state.selectedReference) lines.push(`• Reference Style: ${state.selectedReference}`);
  if (dateInput.value) lines.push(`• Preferred Date: ${dateInput.value}`);
  if (locationInput.value.trim()) lines.push(`• Location: ${locationInput.value.trim()}`);
  if (budgetInput.value) lines.push(`• Package Interest: ${budgetInput.value}`);
  if (notesInput.value.trim()) lines.push(`• Notes: ${notesInput.value.trim()}`);
  lines.push('', 'Sent via Vandanath Studio Portfolio Website');
  return lines.join('\n');
}

function updatePreview() {
  waPreviewText.textContent = buildWhatsAppMessage();
}

[nameInput, phoneInput, serviceInput, dateInput, locationInput, budgetInput, notesInput].forEach((el) => {
  el.addEventListener('input', updatePreview);
  el.addEventListener('change', updatePreview);
});
updatePreview();

function prefillBooking(service, reference = '') {
  if (service) serviceInput.value = service;
  state.selectedReference = reference;
  if (reference) {
    refText.textContent = `Reference: ${reference}`;
    refChip.hidden = false;
  } else {
    refChip.hidden = true;
  }
  updatePreview();
  studioAudio.playChime(587.33);
  document.getElementById('book').scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
}

document.querySelectorAll('[data-prefill-service]').forEach((btn) => {
  btn.addEventListener('click', () => prefillBooking(btn.dataset.prefillService));
});

document.getElementById('clear-ref-btn').addEventListener('click', () => {
  state.selectedReference = '';
  refChip.hidden = true;
  updatePreview();
  studioAudio.playTick();
});

/* Accessible :user-invalid ARIA sync & polite live region (Modern Web Guidance) */
const linkError = (el, shown) => {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
};

const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.classList.add('visually-hidden');
document.body.append(announcer);
let announceTimer;

const flagged = new WeakSet();
const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
const dirtyFallback = new WeakMap();

const syncAria = (el, announce = false) => {
  if (!el.matches?.('input, select, textarea')) return;
  const invalid = supportsUserInvalid
    ? el.matches(':user-invalid')
    : el.classList.contains('user-invalid-fallback');
  if (invalid) {
    if (announce && el.dataset.error) {
      const msg = document.getElementById(el.dataset.error)?.textContent?.trim() || '';
      clearTimeout(announceTimer);
      announceTimer = setTimeout(() => { announcer.textContent = msg; }, 450);
    }
    el.setAttribute('aria-invalid', 'true');
    linkError(el, true);
    flagged.add(el);
  } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
    el.setAttribute('aria-invalid', 'false');
    linkError(el, false);
    flagged.delete(el);
  }
};

waForm.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

if (!supportsUserInvalid) {
  waForm.addEventListener('blur', (e) => {
    const el = e.target;
    if (!el.checkValidity) return;
    const st = dirtyFallback.get(el) || { interacted: false, blurred: false };
    st.blurred = true;
    dirtyFallback.set(el, st);
    if (st.interacted) {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
      syncAria(el, true);
    }
  }, true);
  waForm.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.checkValidity) return;
    const st = dirtyFallback.get(el) || { interacted: false, blurred: false };
    st.interacted = true;
    dirtyFallback.set(el, st);
    if (st.blurred) {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
      syncAria(el);
    }
  });
}

waForm.addEventListener('blur', (e) => syncAria(e.target, true), true);
waForm.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) syncAria(e.target); });
waForm.addEventListener('change', (e) => syncAria(e.target, true), true);
waForm.addEventListener('invalid', (e) => {
  if (!supportsUserInvalid) {
    dirtyFallback.set(e.target, { interacted: true, blurred: true });
    e.target.classList.add('user-invalid-fallback');
  }
  syncAria(e.target);
}, true);

waForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!waForm.checkValidity()) {
    const firstInvalid = waForm.querySelector(':invalid');
    if (firstInvalid) firstInvalid.focus();
    formStatus.style.color = 'var(--error)';
    formStatus.textContent = 'Please complete the highlighted required fields to send your WhatsApp enquiry.';
    studioAudio.playTick();
    return;
  }

  const msg = buildWhatsAppMessage();
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  studioAudio.playShutter();
  studioAudio.playSuccess();
  triggerShutterFlash();
  formStatus.style.color = 'var(--valid)';
  formStatus.textContent = 'Opening WhatsApp with your shoot enquiry… If it did not open, click Copy Message or call +91 90961 22494.';
  window.open(url, '_blank', 'noopener,noreferrer');
});

document.getElementById('copy-wa-btn').addEventListener('click', async () => {
  const msg = buildWhatsAppMessage();
  try {
    await navigator.clipboard.writeText(msg);
    formStatus.style.color = 'var(--valid)';
    formStatus.textContent = 'Enquiry message copied! Paste it directly in WhatsApp (+91 90961 22494).';
    studioAudio.playChime(783.99);
  } catch (_) {
    formStatus.style.color = 'var(--accent)';
    formStatus.textContent = 'Please select and copy the message preview above.';
  }
});

/* ==========================================================================
   Scroll Reveal Fallback for Browsers Without CSS View Timelines
   ========================================================================== */
if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  revealEls.forEach((el) => el.classList.add('js-reveal'));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => observer.observe(el));
}

/* Footer year */
document.getElementById('footer-year').textContent = String(new Date().getFullYear());
