/**
 * Vandanath Studio — Quiet-Luxury 3D WebGL Aperture & Atmosphere Stage
 * Supports both Day Edition (Ivory Cream) and Night Edition (Warm Espresso-Charcoal)
 * using self-hosted Three.js r170.
 */

const THEME_PRESETS = {
  light: {
    ambient: 0xe6dacb,
    ambientIntensity: 1.55,
    keyLight: 0xfff8ef,
    keyIntensity: 26,
    rimLight: 0x7c7267,
    cursorLight: 0xa8895c,
    ringDark: 0x241f1b,
    ringDarkOpacity: 0.12,
    ringGold: 0xa8895c,
    ringGoldOpacity: 0.34,
    ringStone: 0x7c7267,
    ringStoneOpacity: 0.14,
    bladeColor: 0xccbfb0,
    bladeOpacity: 0.14,
    bokehColors: [0xccbfb0, 0xb8a895, 0xa8895c, 0x7c7267],
    bokehOpacityScale: 1,
    useAdditive: false,
  },
  dark: {
    ambient: 0x2a221c,
    ambientIntensity: 1.4,
    keyLight: 0xe8cfa2,
    keyIntensity: 38,
    rimLight: 0xa8895c,
    cursorLight: 0xc8a46c,
    ringDark: 0x6b5d50,
    ringDarkOpacity: 0.28,
    ringGold: 0xc4a270,
    ringGoldOpacity: 0.56,
    ringStone: 0x9b8e7f,
    ringStoneOpacity: 0.24,
    bladeColor: 0x2a231d,
    bladeOpacity: 0.34,
    bokehColors: [0xd9bc8a, 0xa8895c, 0x8f7c68, 0xf2eae1],
    bokehOpacityScale: 1.15,
    useAdditive: true,
  },
};

function createSoftBokehTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(242, 234, 225, 0.78)');
  grad.addColorStop(0.35, 'rgba(168, 137, 92, 0.28)');
  grad.addColorStop(0.7, 'rgba(124, 114, 103, 0.08)');
  grad.addColorStop(1, 'rgba(124, 114, 103, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export class StudioScene3D {
  constructor(canvas, initialTheme = 'light') {
    this.canvas = canvas;
    this.theme = THEME_PRESETS[initialTheme] ? initialTheme : 'light';
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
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
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0, 10.6);

    const p = THEME_PRESETS[this.theme];

    const ambient = new THREE.AmbientLight(p.ambient, p.ambientIntensity);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(p.keyLight, p.keyIntensity, 36, 1.4);
    keyLight.position.set(4.8, 4.2, 7.6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(p.rimLight, 18, 28, 1.5);
    rimLight.position.set(-5.6, -3.0, 4.2);
    scene.add(rimLight);

    const cursorLight = new THREE.PointLight(p.cursorLight, 14, 20, 1.6);
    cursorLight.position.set(0, 0, 6);
    scene.add(cursorLight);

    const heroGroup = new THREE.Group();
    const initialX = window.innerWidth > 960 ? 0.55 : 0;
    heroGroup.position.set(initialX, 0.15, -2.0);
    scene.add(heroGroup);

    const darkRingMat = new THREE.MeshStandardMaterial({
      color: p.ringDark,
      metalness: 0.55,
      roughness: 0.5,
      transparent: true,
      opacity: p.ringDarkOpacity,
    });

    const goldRingMat = new THREE.MeshStandardMaterial({
      color: p.ringGold,
      metalness: 0.72,
      roughness: 0.36,
      transparent: true,
      opacity: p.ringGoldOpacity,
    });

    const stoneRingMat = new THREE.MeshStandardMaterial({
      color: p.ringStone,
      metalness: 0.35,
      roughness: 0.65,
      transparent: true,
      opacity: p.ringStoneOpacity,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: p.bladeColor,
      metalness: 0.15,
      roughness: 0.78,
      transparent: true,
      opacity: p.bladeOpacity,
      side: THREE.DoubleSide,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.038, 22, 128), darkRingMat);
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(2.92, 0.018, 16, 112), goldRingMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.026, 18, 96), stoneRingMat);
    const tiltRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.011, 12, 128), stoneRingMat);
    tiltRing.rotation.set(0.68, 0.42, 0);

    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.009, 12, 128), goldRingMat);
    orbitRing.rotation.set(-0.52, -0.35, 0.25);

    heroGroup.add(outerRing, midRing, innerRing, tiltRing, orbitRing);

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

    const tickGroup = new THREE.Group();
    const tickGeo = new THREE.BoxGeometry(0.022, 0.15, 0.018);
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const isMajor = i % 3 === 0;
      const tick = new THREE.Mesh(tickGeo, isMajor ? goldRingMat : stoneRingMat);
      const r = 3.22;
      tick.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.04);
      tick.rotation.z = angle - Math.PI / 2;
      if (isMajor) tick.scale.set(1.25, 1.35, 1);
      tickGroup.add(tick);
    }
    heroGroup.add(tickGroup);

    const glowTexture = new THREE.CanvasTexture(createSoftBokehTexture());
    const bokehGroup = new THREE.Group();
    const bokehSprites = [];
    const bokehCount = window.innerWidth < 640 ? 18 : 30;

    for (let i = 0; i < bokehCount; i++) {
      const color = p.bokehColors[i % p.bokehColors.length];
      const baseOpacity = 0.16 + Math.random() * 0.22;
      const mat = new THREE.SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        opacity: baseOpacity,
        blending: p.useAdditive ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scale = 0.35 + Math.random() * (i < 8 ? 1.85 : 0.72);
      sprite.scale.set(scale, scale, 1);
      sprite.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 12,
        -6 + Math.random() * 9.5
      );
      sprite.userData = {
        baseX: sprite.position.x,
        baseY: sprite.position.y,
        speed: 0.18 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        drift: 0.3 + Math.random() * 0.5,
        depthFactor: 0.35 + Math.random() * 0.85,
        baseOpacity,
      };
      bokehGroup.add(sprite);
      bokehSprites.push(sprite);
    }
    scene.add(bokehGroup);

    this.refs = {
      renderer, scene, camera, ambient, keyLight, rimLight, cursorLight,
      heroGroup, outerRing, midRing, innerRing, tiltRing, orbitRing,
      bladeGroup, tickGroup, darkRingMat, goldRingMat, stoneRingMat, bladeMat,
      bokehSprites,
    };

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

    this.setTheme(this.theme);
    this._syncLoop();
  }

  setTheme(nextTheme) {
    if (!THEME_PRESETS[nextTheme]) return;
    this.theme = nextTheme;
    if (!this.refs) return;
    const THREE = this.THREE;
    const p = THEME_PRESETS[nextTheme];
    const {
      ambient, keyLight, rimLight, cursorLight,
      darkRingMat, goldRingMat, stoneRingMat, bladeMat, bokehSprites,
    } = this.refs;

    ambient.color.setHex(p.ambient);
    ambient.intensity = p.ambientIntensity;
    keyLight.color.setHex(p.keyLight);
    keyLight.intensity = p.keyIntensity;
    rimLight.color.setHex(p.rimLight);
    cursorLight.color.setHex(p.cursorLight);

    darkRingMat.color.setHex(p.ringDark);
    darkRingMat.opacity = p.ringDarkOpacity;
    goldRingMat.color.setHex(p.ringGold);
    goldRingMat.opacity = p.ringGoldOpacity;
    stoneRingMat.color.setHex(p.ringStone);
    stoneRingMat.opacity = p.ringStoneOpacity;
    bladeMat.color.setHex(p.bladeColor);
    bladeMat.opacity = p.bladeOpacity;

    bokehSprites.forEach((sprite, i) => {
      sprite.material.color.setHex(p.bokehColors[i % p.bokehColors.length]);
      sprite.material.opacity = Math.min(sprite.userData.baseOpacity * p.bokehOpacityScale, 0.42);
      sprite.material.blending = p.useAdditive ? THREE.AdditiveBlending : THREE.NormalBlending;
      sprite.material.needsUpdate = true;
    });

    this._renderOnce();
  }

  _syncLoop() {
    if (!this.refs) return;
    if (!this.reducedMotion && !this.disposed && !this.rafId) {
      const start = performance.now();
      const tick = (now) => {
        if (this.reducedMotion || this.disposed) {
          this.rafId = null;
          return;
        }
        const t = (now - start) * 0.001;
        this._update(t);
        this.refs.renderer.render(this.refs.scene, this.refs.camera);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    } else if (this.reducedMotion) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this._renderOnce();
    }
  }

  _update(t) {
    const { heroGroup, outerRing, midRing, innerRing, tiltRing, orbitRing, bladeGroup, tickGroup, cursorLight, bokehSprites } = this.refs;

    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.055;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.055;

    const px = this.pointer.x;
    const py = this.pointer.y;
    const sp = this.scrollProgress;

    heroGroup.rotation.y = px * 0.28 + Math.sin(t * 0.18) * 0.09 + sp * 0.65;
    heroGroup.rotation.x = -py * 0.2 + Math.cos(t * 0.14) * 0.06 + sp * 0.3;
    heroGroup.position.y = 0.15 - sp * 1.4;
    heroGroup.position.z = -2.0 - sp * 2.0;
    heroGroup.scale.setScalar(1 + sp * 0.26);

    outerRing.rotation.z = t * 0.04;
    midRing.rotation.z = -t * 0.07;
    innerRing.rotation.z = t * 0.09;
    tickGroup.rotation.z = t * 0.028;
    tiltRing.rotation.z = t * 0.11;
    orbitRing.rotation.z = -t * 0.085;
    bladeGroup.rotation.z = Math.sin(t * 0.28) * 0.12;

    cursorLight.position.x = px * 6.5;
    cursorLight.position.y = py * 4.5;

    for (let i = 0; i < bokehSprites.length; i++) {
      const s = bokehSprites[i];
      const d = s.userData;
      s.position.x = d.baseX + Math.sin(t * d.speed + d.phase) * d.drift + px * d.depthFactor * 0.42;
      s.position.y = d.baseY + Math.cos(t * d.speed * 0.8 + d.phase) * d.drift + py * d.depthFactor * 0.32 + sp * d.depthFactor * 1.8;
    }
  }

  _renderOnce() {
    if (!this.refs) return;
    this._update(0.8);
    this.refs.renderer.render(this.refs.scene, this.refs.camera);
  }
}
