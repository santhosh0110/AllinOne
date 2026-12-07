import { resolvePath } from '../router.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import {
  GUIDE_CHARACTER_PROFILES,
  GuideStateMachine,
  getGuidePreferences,
  saveGuidePreferences,
  getIntensityMultiplier
} from './guide-state.js';

let activeController = null;

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function buildFallbackPortraitSvg(characterId) {
  const isNila = characterId === 'nila' || characterId === 'ava';
  const svgNs = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', '0 0 80 80');
  svg.setAttribute('width', '52');
  svg.setAttribute('height', '52');
  svg.setAttribute('aria-hidden', 'true');

  const node = (tag, attrs) => {
    const n = document.createElementNS(svgNs, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  };

  svg.append(
    node('circle', { cx: 40, cy: 40, r: 36, fill: '#242731', stroke: '#8B72F8', 'stroke-width': 2 }),
    node('path', { d: 'M18 68 C20 52 60 52 62 68 Z', fill: '#F5F5F7' }),
    node('path', { d: 'M26 54 Q40 62 54 54 L52 68 L28 68 Z', fill: '#8B72F8' }),
    // Headphones arc
    node('path', { d: 'M21 36 A19 19 0 0 1 59 36', fill: 'none', stroke: '#7C3AED', 'stroke-width': 4 }),
    node('rect', { x: 17, y: 31, width: 6, height: 12, rx: 3, fill: '#8B72F8' }),
    node('rect', { x: 57, y: 31, width: 6, height: 12, rx: 3, fill: '#8B72F8' }),
    // Hair & face
    node('circle', { cx: 40, cy: 34, r: 15, fill: isNila ? '#F2C2A2' : '#E5B391' }),
    node('path', {
      d: isNila ? 'M23 36 Q24 16 40 16 Q56 16 57 36 Q52 24 40 24 Q28 24 23 36 Z' : 'M25 30 Q28 16 42 16 Q54 16 55 28 Q45 21 25 30 Z',
      fill: isNila ? '#5C3A21' : '#1E1C24'
    }),
    // Glasses (Round for Nila, Rectangular for Santo)
    isNila
      ? node('circle', { cx: 34, cy: 35, r: 4.5, fill: 'none', stroke: '#111318', 'stroke-width': 1.6 })
      : node('rect', { x: 29, y: 31, width: 9, height: 6, rx: 1.5, fill: 'none', stroke: '#111318', 'stroke-width': 1.6 }),
    isNila
      ? node('circle', { cx: 46, cy: 35, r: 4.5, fill: 'none', stroke: '#111318', 'stroke-width': 1.6 })
      : node('rect', { x: 42, y: 31, width: 9, height: 6, rx: 1.5, fill: 'none', stroke: '#111318', 'stroke-width': 1.6 }),
    node('line', { x1: 38.5, y1: 35, x2: 41.5, y2: 35, stroke: '#111318', 'stroke-width': 1.5 })
  );
  return svg;
}

export function initGuideStage({ onOpenAssistant, onStateChange } = {}) {
  if (typeof document === 'undefined') return null;
  if (activeController) return activeController;

  let prefs = getGuidePreferences();
  const machine = new GuideStateMachine(prefs);

  const root = el('div', { class: 'guide-dock-root', id: 'guide-dock-root' });
  const stageWrap = el('div', {
    class: 'guide-stage-wrap',
    'aria-hidden': 'true'
  });
  const canvasEl = el('canvas', { class: 'guide-stage-canvas', width: '148', height: '188' });
  const fallbackBadge = el('div', { class: 'guide-fallback-avatar', hidden: true });
  const bubbleEl = el('div', { class: 'guide-speech-bubble card', hidden: true });
  const targetRing = el('div', { class: 'guide-target-ring', hidden: true, 'aria-hidden': 'true' });

  stageWrap.append(canvasEl, fallbackBadge);

  const launcherBtn = el('button', {
    id: 'guide-launcher-btn',
    type: 'button',
    class: 'guide-launcher-btn btn btn-primary btn-sm',
    'aria-label': 'Open AI Guide Assistant',
    onClick: () => {
      if (typeof onOpenAssistant === 'function') onOpenAssistant();
    }
  });

  const restoreBtn = el('button', {
    id: 'guide-restore-btn',
    type: 'button',
    class: 'guide-restore-pill btn btn-secondary btn-sm',
    hidden: true,
    onClick: () => {
      prefs = saveGuidePreferences({ enabled: true });
      syncVisibility();
      playState('greet', 'Hi! Ready to help whenever you need.');
    }
  }, [icon('Bot', { size: 15 }), el('span', { textContent: 'Enable AI Guide' })]);

  root.append(bubbleEl, stageWrap, launcherBtn, restoreBtn);
  document.body.appendChild(root);
  document.body.appendChild(targetRing);

  // WebGL & GLB Runtime state (lazy-loaded)
  let threeRuntime = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let mixer = null;
  let actions = {};
  let currentModel = null;
  let loadedCharacterId = '';
  let rafId = 0;
  let isRenderPaused = true;
  let idleTimeout = null;
  let speechTimeout = null;
  let lastFrameTime = 0;

  function showBubble(text, ms = 5500) {
    if (!text || !prefs.enabled) return;
    clearTimeout(speechTimeout);
    bubbleEl.textContent = text;
    bubbleEl.hidden = false;
    speechTimeout = setTimeout(() => {
      bubbleEl.hidden = true;
    }, ms);
  }

  function syncLauncher() {
    clearEl(launcherBtn);
    const prof = GUIDE_CHARACTER_PROFILES[prefs.character] || GUIDE_CHARACTER_PROFILES.nila;
    launcherBtn.append(
      icon('Bot', { size: 16 }),
      el('span', { textContent: `Ask ${prof.name}` })
    );
    clearEl(fallbackBadge);
    fallbackBadge.appendChild(buildFallbackPortraitSvg(prefs.character));
  }

  function pauseRendering() {
    isRenderPaused = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function resumeRendering() {
    if (!renderer || !prefs.enabled || !prefs.animationsEnabled || prefersReducedMotion()) return;
    if (!isRenderPaused) return;
    isRenderPaused = false;
    lastFrameTime = performance.now();
    const tick = (now) => {
      if (isRenderPaused || !renderer) return;
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;
      if (mixer) mixer.update(dt * getIntensityMultiplier(prefs.intensity));
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function scheduleRest() {
    clearTimeout(idleTimeout);
    idleTimeout = setTimeout(() => {
      playState('rest');
      setTimeout(() => {
        if (machine.state === 'rest') pauseRendering();
      }, 1500);
    }, 16000);
  }

  function playAnimationClip(name) {
    if (!actions || !Object.keys(actions).length) return;
    const nextAction = actions[name] || actions.idle;
    if (!nextAction) return;
    for (const [key, act] of Object.entries(actions)) {
      if (key !== name && act.isRunning()) act.fadeOut(0.22);
    }
    nextAction.reset().fadeIn(0.22).play();
  }

  async function ensureThreeLoaded() {
    if (threeRuntime === 'unavailable') return false;
    if (threeRuntime) return true;
    try {
      const gl = canvasEl.getContext('webgl2') || canvasEl.getContext('webgl');
      if (!gl) {
        threeRuntime = 'unavailable';
        return false;
      }
      const [THREE, { GLTFLoader }] = await Promise.all([
        import('../../assets/vendor/three.module.min.js'),
        import('../../assets/vendor/gltf-loader.esm.js')
      ]);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(36, 148 / 188, 0.1, 20);
      camera.position.set(0, 1.12, 3.25);
      camera.lookAt(0, 0.92, 0);

      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(148, 188, false);

      scene.add(new THREE.AmbientLight(0xffffff, 1.3));
      const key = new THREE.DirectionalLight(0xffffff, 1.8);
      key.position.set(2, 4, 3);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x8b72f8, 1.1);
      rim.position.set(-2, 2, -2);
      scene.add(rim);

      threeRuntime = { THREE, loader: new GLTFLoader() };
      return true;
    } catch {
      threeRuntime = 'unavailable';
      return false;
    }
  }

  async function loadCharacterModel(characterId) {
    if (!prefs.enabled || !prefs.animationsEnabled || prefersReducedMotion()) {
      canvasEl.hidden = true;
      fallbackBadge.hidden = false;
      return;
    }
    const ok = await ensureThreeLoaded();
    if (!ok) {
      canvasEl.hidden = true;
      fallbackBadge.hidden = false;
      return;
    }
    if (loadedCharacterId === characterId && currentModel) {
      canvasEl.hidden = false;
      fallbackBadge.hidden = true;
      return;
    }

    const prof = GUIDE_CHARACTER_PROFILES[characterId] || GUIDE_CHARACTER_PROFILES.nila;
    const url = resolvePath(prof.modelPath);
    try {
      const gltf = await threeRuntime.loader.loadAsync(url);
      if (currentModel) scene.remove(currentModel);
      currentModel = gltf.scene;
      currentModel.position.set(0, 0, 0);
      scene.add(currentModel);

      mixer = new threeRuntime.THREE.AnimationMixer(currentModel);
      actions = {};
      for (const clip of gltf.animations || []) {
        actions[clip.name] = mixer.clipAction(clip);
      }
      loadedCharacterId = characterId;
      canvasEl.hidden = false;
      fallbackBadge.hidden = true;
      playAnimationClip(machine.state);
      renderer.render(scene, camera);
      resumeRendering();
    } catch {
      canvasEl.hidden = true;
      fallbackBadge.hidden = false;
    }
  }

  function playState(nextState, message = '') {
    machine.transition(nextState);
    root.classList.toggle('is-resting', nextState === 'rest');
    root.classList.toggle('is-active-stage', nextState === 'greet' || nextState === 'point' || nextState === 'walk' || nextState === 'celebrate' || nextState === 'talk');
    if (message) showBubble(message);
    if (typeof onStateChange === 'function') onStateChange(nextState, prefs.character);
    if (prefs.enabled && prefs.animationsEnabled && !prefersReducedMotion()) {
      resumeRendering();
      playAnimationClip(nextState);
      scheduleRest();
    }
  }

  async function walkToSelector(selector, message = '') {
    if (!prefs.enabled) return false;
    const target = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!target) {
      playState('point', message);
      return false;
    }
    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    }
    const rect = target.getBoundingClientRect();
    targetRing.style.left = `${Math.max(4, Math.round(rect.left - 4))}px`;
    targetRing.style.top = `${Math.max(4, Math.round(rect.top - 4))}px`;
    targetRing.style.width = `${Math.round(rect.width + 8)}px`;
    targetRing.style.height = `${Math.round(rect.height + 8)}px`;
    targetRing.hidden = false;

    const dest = machine.computeSafeViewportPoint(rect, { width: window.innerWidth, height: window.innerHeight });
    playState('walk', message);

    if (!prefersReducedMotion() && prefs.animationsEnabled) {
      try {
        const { gsap } = await import('../../assets/vendor/gsap.esm.js');
        const homeLeft = window.innerWidth - 16 - 96;
        const homeTop = window.innerHeight - 16 - 160;
        gsap.to(root, {
          duration: 0.75,
          x: dest.left - homeLeft,
          y: dest.top - homeTop,
          ease: 'power2.out',
          onComplete: () => {
            playState('point', message);
            setTimeout(() => {
              targetRing.hidden = true;
              playState('walk');
              gsap.to(root, {
                duration: 0.7,
                x: 0,
                y: 0,
                ease: 'power2.inOut',
                onComplete: () => playState('idle')
              });
            }, 3400);
          }
        });
        return true;
      } catch {
        // Fallback below
      }
    }

    playState('point', message);
    setTimeout(() => {
      targetRing.hidden = true;
      playState('idle');
    }, 3200);
    return true;
  }

  function syncVisibility() {
    prefs = getGuidePreferences();
    machine.setCharacter(prefs.character);
    syncLauncher();
    if (!prefs.enabled) {
      pauseRendering();
      stageWrap.hidden = true;
      launcherBtn.hidden = true;
      bubbleEl.hidden = true;
      restoreBtn.hidden = false;
      return;
    }
    restoreBtn.hidden = true;
    launcherBtn.hidden = false;
    stageWrap.hidden = false;

    if (!prefs.animationsEnabled || prefersReducedMotion()) {
      pauseRendering();
      canvasEl.hidden = true;
      fallbackBadge.hidden = false;
    } else {
      loadCharacterModel(prefs.character);
    }
  }

  window.addEventListener('everydaykit:guide-prefs-changed', syncVisibility);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseRendering();
    else if (prefs.enabled && prefs.animationsEnabled && machine.state !== 'rest') resumeRendering();
  });

  // React to tool completions with celebratory state!
  window.addEventListener('everydaykit:analytics-event', (e) => {
    if (e && e.detail && (e.detail.name === 'tool_completed' || e.detail.name === 'conversion_completed')) {
      if (prefs.enabled) {
        playState('celebrate', 'Nice work! Your operation completed cleanly.');
      }
    }
  });

  // Defer 3D loading until browser is idle so initial LCP stays instantaneous
  const boot = () => {
    syncVisibility();
    if (document.body && document.body.dataset.page === 'tool') {
      playState('rest');
    }
    try {
      const greeted = sessionStorage.getItem('everydaykit_guide_greeted');
      if (!greeted && prefs.enabled) {
        sessionStorage.setItem('everydaykit_guide_greeted', '1');
        const prof = GUIDE_CHARACTER_PROFILES[prefs.character] || GUIDE_CHARACTER_PROFILES.nila;
        setTimeout(() => {
          playState('greet', `Hi! I'm ${prof.name}. Ask me to find a tool, fill a form, or guide PDFs!`);
        }, 1200);
      }
    } catch {}
  };

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(boot, { timeout: 1600 });
  } else {
    setTimeout(boot, 500);
  }

  activeController = {
    playState,
    showBubble,
    walkToSelector,
    setCharacter: (id) => saveGuidePreferences({ character: id }),
    getPrefs: () => getGuidePreferences(),
    setPrefs: (p) => saveGuidePreferences(p)
  };
  return activeController;
}
