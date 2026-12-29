/**
 * Vandanath Studio — Interactive 3D WebGL Darkroom & Aperture Stage
 * Built with self-hosted Three.js r170. Renders a sculpted golden lens aperture,
 * floating volumetric bokeh orbs, and mouse/scroll-reactive studio lighting.
 */

const MOOD_PRESETS = {
  golden: {
    keyColor: 0xf4c97a,
    rimColor: 0xc98a42,
    fillColor: 0x3b2a1e,
    ambientColor: 0x2a1f18,
    ringColor: 0xe6b566,
    bladeColor: 0x2b2019,
    bokehColors: [0xf7d794, 0xe8b86d, 0xc88a4b, 0xfff1d6],
    fogColor: 0x0d0a09,
    lightIntensity: 1.8,
  },
  candle: {
    keyColor: 0xff9b54,
    rimColor: 0xb84a27,
    fillColor: 0x2a1410,
    ambientColor: 0x22100b,
    ringColor: 0xe38446,
    bladeColor: 0x24130f,
    bokehColors: [0xffb070, 0xe0703a, 0xa83c20, 0xffd5ad],
    fogColor: 0x0c0706,
    lightIntensity: 2.05,
  },
  daylight: {
    keyColor: 0xfff5e4,
    rimColor: 0xc99c5b,
    fillColor: 0xe8dfd3,
    ambientColor: 0xd9cfc2,
    ringColor: 0xb38440,
    bladeColor: 0xd8cec0,
    bokehColors: [0xfff8eb, 0xead6b6, 0xc9a063, 0xf2e4ce],
    fogColor: 0xf5efe6,
    lightIntensity: 1.35,
  },
};

function createGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 250, 236, 1)');
  grad.addColorStop(0.28, 'rgba(248, 218, 160, 0.72)');
  grad.addColorStop(0.62, 'rgba(232, 184, 109, 0.18)');
  grad.addColorStop(1, 'rgba(232, 184, 109, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export class StudioScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.running = true;
    this.pausedByUser = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.mood = 'golden';
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.THREE = null;
    this.disposed = false;
    this.rafId = null;

    this._init();
  }

  async _init() {
    if (!this.canvas) return;
    try {
      const THREE = await import('../vendor/three.module.min.js');
      if (this.disposed) return;
      this.THREE = THREE;
      this._setupScene(THREE);
    } catch (err) {
      // Graceful fallback: CSS atmospheric lights remain active
      this.canvas.style.display = 'none';
      console.warn('3D scene fallback engaged:', err);
    }
  }

  _setupScene(THREE) {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0, 10.5);

    const preset = MOOD_PRESETS[this.mood];

    // Studio three-point lighting
    const ambient = new THREE.AmbientLight(preset.ambientColor, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(preset.keyColor, preset.lightIntensity * 32, 36, 1.5);
    keyLight.position.set(4.5, 3.8, 7.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(preset.rimColor, 24, 30, 1.6);
    rimLight.position.set(-5.8, -3.2, 4.5);
    scene.add(rimLight);

    const cursorLight = new THREE.PointLight(preset.keyColor, 18, 22, 1.8);
    cursorLight.position.set(0, 0, 6);
    scene.add(cursorLight);

    // Master assembly: Sculpted 3D Studio Lens & Golden Aperture Iris
    const heroGroup = new THREE.Group();
    const initialX = window.innerWidth > 900 ? 0.35 : 0;
    heroGroup.position.set(initialX, 0.15, -1.8);
    scene.add(heroGroup);

    const ringMat = new THREE.MeshStandardMaterial({
      color: preset.ringColor,
      metalness: 0.92,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
    });

    const thinRingMat = new THREE.MeshStandardMaterial({
      color: preset.ringColor,
      metalness: 0.85,
      roughness: 0.3,
      transparent: true,
      opacity: 0.45,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: preset.bladeColor,
      metalness: 0.78,
      roughness: 0.36,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    });

    // Outer precision lens barrel rings
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.055, 24, 128), ringMat);
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.025, 16, 112), thinRingMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.04, 20, 96), ringMat);
    const tiltRing = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.014, 12, 128), thinRingMat);
    tiltRing.rotation.set(0.68, 0.42, 0);

    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.012, 12, 128), thinRingMat);
    orbitRing.rotation.set(-0.52, -0.35, 0.25);

    heroGroup.add(outerRing, midRing, innerRing, tiltRing, orbitRing);

    // 9-blade mechanical camera aperture iris
    const bladeGroup = new THREE.Group();
    const bladeCount = 9;
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.85, 0.25, 1.48, 1.15);
    bladeShape.quadraticCurveTo(0.92, 1.48, 0.12, 0.95);
    bladeShape.closePath();

    const bladeGeo = new THREE.ShapeGeometry(bladeShape, 12);
    for (let i = 0; i < bladeCount; i++) {
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      const angle = (i / bladeCount) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 1.45, Math.sin(angle) * 1.45, (i % 2) * 0.04 - 0.02);
      blade.rotation.z = angle + 0.55;
      bladeGroup.add(blade);
    }
    heroGroup.add(bladeGroup);

    // Focus tick marks around the outer bezel (like a vintage Leica/Hasselblad lens)
    const tickGroup = new THREE.Group();
    const tickGeo = new THREE.BoxGeometry(0.024, 0.16, 0.02);
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const tick = new THREE.Mesh(tickGeo, i % 3 === 0 ? ringMat : thinRingMat);
      const r = 3.16;
      tick.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.04);
      tick.rotation.z = angle - Math.PI / 2;
      if (i % 3 === 0) tick.scale.set(1.4, 1.45, 1);
      tickGroup.add(tick);
    }
    heroGroup.add(tickGroup);

    // Floating warm bokeh light orbs & fine darkroom dust
    const glowTexture = new THREE.CanvasTexture(createGlowTexture());
    const bokehGroup = new THREE.Group();
    const bokehSprites = [];
    const bokehCount = window.innerWidth < 640 ? 22 : 38;

    for (let i = 0; i < bokehCount; i++) {
      const color = preset.bokehColors[i % preset.bokehColors.length];
      const mat = new THREE.SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        opacity: 0.14 + Math.random() * 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scale = 0.25 + Math.random() * (i < 10 ? 1.85 : 0.75);
      sprite.scale.set(scale, scale, 1);
      sprite.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 12,
        -6 + Math.random() * 9.5
      );
      sprite.userData = {
        baseX: sprite.position.x,
        baseY: sprite.position.y,
        speed: 0.18 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
        drift: 0.28 + Math.random() * 0.55,
        depthFactor: 0.35 + Math.random() * 0.85,
        baseOpacity: mat.opacity,
      };
      bokehGroup.add(sprite);
      bokehSprites.push(sprite);
    }
    scene.add(bokehGroup);

    // Save references
    this.refs = {
      renderer, scene, camera, ambient, keyLight, rimLight, cursorLight,
      heroGroup, outerRing, midRing, innerRing, tiltRing, orbitRing,
      bladeGroup, tickGroup, ringMat, thinRingMat, bladeMat,
      bokehSprites, glowTexture,
    };

    // Listeners
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this._renderOnce();
    };

    this._onPointerMove = (e) => {
      this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    this._onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      this.scrollProgress = window.scrollY / maxScroll;
    };

    this._onMotionChange = (e) => {
      this.reducedMotion = e.matches;
      this._syncLoop();
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', this._onMotionChange);

    this.applyMood(this.mood);
    this._syncLoop();
  }

  applyMood(mood) {
    if (!MOOD_PRESETS[mood]) return;
    this.mood = mood;
    if (!this.refs) return;
    const p = MOOD_PRESETS[mood];
    const THREE = this.THREE;
    const {
      ambient, keyLight, rimLight, cursorLight,
      ringMat, thinRingMat, bladeMat, bokehSprites,
    } = this.refs;

    ambient.color.setHex(p.ambientColor);
    keyLight.color.setHex(p.keyColor);
    keyLight.intensity = p.lightIntensity * 32;
    rimLight.color.setHex(p.rimColor);
    cursorLight.color.setHex(p.keyColor);

    ringMat.color.setHex(p.ringColor);
    thinRingMat.color.setHex(p.ringColor);
    bladeMat.color.setHex(p.bladeColor);
    bladeMat.opacity = mood === 'daylight' ? 0.32 : 0.54;

    const isLight = mood === 'daylight';
    bokehSprites.forEach((sprite, idx) => {
      sprite.material.color.setHex(p.bokehColors[idx % p.bokehColors.length]);
      sprite.material.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      sprite.material.opacity = isLight
        ? Math.min(sprite.userData.baseOpacity * 0.65, 0.24)
        : sprite.userData.baseOpacity;
      sprite.material.needsUpdate = true;
    });

    this._renderOnce();
  }

  setPaused(paused) {
    this.pausedByUser = Boolean(paused);
    this._syncLoop();
  }

  _syncLoop() {
    if (!this.refs) return;
    const shouldAnimate = !this.pausedByUser && !this.reducedMotion && !this.disposed;
    this.running = shouldAnimate;
    if (shouldAnimate && !this.rafId) {
      const start = performance.now();
      const tick = (now) => {
        if (!this.running || this.disposed) {
          this.rafId = null;
          return;
        }
        const t = (now - start) * 0.001;
        this._update(t);
        this.refs.renderer.render(this.refs.scene, this.refs.camera);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    } else if (!shouldAnimate) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this._renderOnce();
    }
  }

  _update(t) {
    const { heroGroup, outerRing, midRing, innerRing, tiltRing, orbitRing, bladeGroup, tickGroup, cursorLight, bokehSprites } = this.refs;

    // Smooth pointer inertia
    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.055;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.055;

    const px = this.pointer.x;
    const py = this.pointer.y;
    const sp = this.scrollProgress;

    // Gentle scroll choreography: aperture drifts deeper and widens slightly
    heroGroup.rotation.y = px * 0.28 + Math.sin(t * 0.18) * 0.09 + sp * 0.65;
    heroGroup.rotation.x = -py * 0.2 + Math.cos(t * 0.14) * 0.06 + sp * 0.3;
    heroGroup.position.y = 0.15 - sp * 1.45;
    heroGroup.position.z = -1.8 - sp * 2.2;
    const scaleBoost = 1 + sp * 0.28;
    heroGroup.scale.setScalar(scaleBoost);

    // Individual ring counter-rotation
    outerRing.rotation.z = t * 0.04;
    midRing.rotation.z = -t * 0.07;
    innerRing.rotation.z = t * 0.09;
    tickGroup.rotation.z = t * 0.028;
    tiltRing.rotation.z = t * 0.11;
    orbitRing.rotation.z = -t * 0.085;

    // Subtle iris breathing
    bladeGroup.rotation.z = Math.sin(t * 0.28) * 0.12;

    // Pointer-following warm studio spotlight
    cursorLight.position.x = px * 6.5;
    cursorLight.position.y = py * 4.5;

    // Ambient floating bokeh
    for (let i = 0; i < bokehSprites.length; i++) {
      const s = bokehSprites[i];
      const d = s.userData;
      s.position.x = d.baseX + Math.sin(t * d.speed + d.phase) * d.drift + px * d.depthFactor * 0.45;
      s.position.y = d.baseY + Math.cos(t * d.speed * 0.8 + d.phase) * d.drift + py * d.depthFactor * 0.35 + sp * d.depthFactor * 2.0;
    }
  }

  _renderOnce() {
    if (!this.refs) return;
    this._update(0.8);
    this.refs.renderer.render(this.refs.scene, this.refs.camera);
  }

  dispose() {
    this.disposed = true;
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('scroll', this._onScroll);
    if (this.refs) this.refs.renderer.dispose();
  }
}
