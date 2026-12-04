/**
 * Lazy-loaded Three.js hero showcase (index.html ONLY).
 * Defers Three.js ES module loading until the hero container is visible and idle,
 * with static fallback when WebGL is unavailable or reduced motion is enabled.
 */
async function mountScene(container) {
  const canvas = container.querySelector('#hero-canvas');
  const fallback = container.querySelector('#hero-fallback');
  if (!canvas) return;

  try {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return;
  } catch {
    return;
  }

  try {
    const THREE = await import('../assets/vendor/three.module.min.js');

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 6.2;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    // Lighting aligned with workspace palette (#8B72F8 primary, #53D6C5 accent)
    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x8b72f8, 2.3);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x53d6c5, 1.9);
    rimLight.position.set(-4, -3, 4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    const coreGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x8b72f8,
      metalness: 0.35,
      roughness: 0.24,
      flatShading: true
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x53d6c5,
      wireframe: true,
      transparent: true,
      opacity: 0.32
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    group.add(wireMesh);

    const ringGeo = new THREE.TorusGeometry(1.96, 0.05, 16, 72);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x53d6c5,
      metalness: 0.4,
      roughness: 0.28
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 3;
    ringMesh.rotation.y = Math.PI / 6;
    group.add(ringMesh);

    const satellites = [];
    const satGeo = new THREE.OctahedronGeometry(0.22, 0);
    const satColors = [0x53d6c5, 0x8b72f8, 0xf5b95f, 0xf16f88];
    for (let i = 0; i < 4; i++) {
      const satMat = new THREE.MeshStandardMaterial({
        color: satColors[i],
        metalness: 0.3,
        roughness: 0.25
      });
      const sat = new THREE.Mesh(satGeo, satMat);
      const angle = (i / 4) * Math.PI * 2;
      sat.position.set(Math.cos(angle) * 2.2, Math.sin(angle) * 1.35, i % 2 === 0 ? 0.5 : -0.5);
      group.add(sat);
      satellites.push({ mesh: sat, baseAngle: angle });
    }

    if (fallback) fallback.hidden = true;

    let pointerX = 0;
    let pointerY = 0;
    container.addEventListener('pointermove', (e) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.55;
    });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      coreMesh.rotation.y = t * 0.32;
      coreMesh.rotation.x = t * 0.16;
      wireMesh.rotation.y = -t * 0.2;
      ringMesh.rotation.z = t * 0.24;

      satellites.forEach((item, idx) => {
        const a = item.baseAngle + t * 0.42;
        item.mesh.position.x = Math.cos(a) * 2.15;
        item.mesh.position.y = Math.sin(a * 1.2) * 1.1;
        item.mesh.position.z = Math.sin(a + idx) * 0.8;
        item.mesh.rotation.x += 0.015;
        item.mesh.rotation.y += 0.02;
      });

      group.rotation.y += (pointerX - group.rotation.y) * 0.05;
      group.rotation.x += (-pointerY - group.rotation.x) * 0.05;

      renderer.render(scene, camera);
    }

    animate();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !rafId) {
        clock.getDelta();
        animate();
      }
    });
  } catch {
    if (fallback) fallback.hidden = false;
  }
}

export function initHero3D(container) {
  if (!container) return;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) return;

  let loaded = false;
  const startLazy = () => {
    if (loaded) return;
    loaded = true;
    const schedule = window.requestIdleCallback || ((fn) => setTimeout(fn, 120));
    schedule(() => { mountScene(container); }, { timeout: 500 });
  };

  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        startLazy();
      }
    }, { threshold: 0.05 });
    observer.observe(container);
  } else {
    startLazy();
  }
}
