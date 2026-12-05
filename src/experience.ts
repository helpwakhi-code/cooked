import * as THREE from 'three';
import Lenis from 'lenis';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createCampusWorld, type CampusWorld, type Quality } from './three/world';
import { stations } from './content';

export interface ExperienceOptions {
  canvas: HTMLCanvasElement;
  quality?: Quality;
  onProgress: (label: string, fraction: number) => void;
  onReady: () => void;
  onStationChange: (stationId: string) => void;
  onProgressChange: (progress: number) => void;
  onFatal: (error: Error) => void;
  onPerformanceFallback: () => void;
}

export interface Experience {
  goToStation: (id: string) => void;
  goHome: () => void;
  setPaused: (paused: boolean) => void;
  releaseScroll: () => void;
  restoreScroll: () => void;
  destroy: () => void;
  getProgress: () => number;
}

interface CameraKey {
  t: number;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_KEYS: CameraKey[] = [
  { t: 0, position: [1.9, 1.74, 7.4], target: [0, 1.9, -8.35] },
  { t: 0.035, position: [1.15, 1.7, 5.1], target: [0, 1.82, -8.35] },
  { t: 0.085, position: [-0.3, 1.7, 2.6], target: [-3.2, 1.6, -4.0] },
  { t: 0.135, position: [-5.0, 1.66, -2.3], target: [-5.55, 1.6, -10.2] },
  { t: 0.165, position: [-5.55, 1.64, -10.6], target: [-5.55, 1.58, -16.0] },
  { t: 0.195, position: [-5.4, 1.66, -16.4], target: [-4.4, 1.65, -23.0] },
  { t: 0.225, position: [-4.4, 1.68, -21.0], target: [-3.2, 1.95, -31.2] },
  { t: 0.255, position: [-3.2, 1.71, -24.4], target: [-2.9, 2.05, -31.2] },
  { t: 0.285, position: [-0.7, 1.7, -27.1], target: [3.2, 1.7, -31.4] },
  { t: 0.32, position: [3.55, 1.66, -30.6], target: [3.72, 1.62, -35.3] },
  { t: 0.345, position: [3.72, 1.65, -33.4], target: [2.4, 1.25, -40.0] },
  { t: 0.38, position: [3.4, 1.75, -34.9], target: [1.6, 1.3, -42.0] },
  { t: 0.43, position: [2.7, 1.85, -34.6], target: [-0.4, 1.3, -43.0] },
  { t: 0.465, position: [0.4, 1.68, -41.7], target: [-4.7, 1.4, -46.8] },
  { t: 0.495, position: [-4.6, 1.65, -44.4], target: [-5.0, 1.6, -51.5] },
  { t: 0.52, position: [-5.0, 1.64, -48.0], target: [-5.0, 1.55, -54.0] },
  { t: 0.55, position: [-4.85, 1.66, -51.8], target: [-2.6, 1.45, -57.8] },
  { t: 0.6, position: [-5.6, 2.0, -52.6], target: [0.8, 1.3, -61.5] },
  { t: 0.645, position: [-1.5, 1.7, -58.6], target: [4.0, 1.35, -63.5] },
  { t: 0.68, position: [2.9, 1.66, -62.4], target: [6.15, 1.5, -65.2] },
  { t: 0.705, position: [6.15, 1.64, -66.6], target: [6.15, 1.55, -70.3] },
  { t: 0.73, position: [6.0, 1.66, -70.0], target: [3.4, 1.25, -74.0] },
  { t: 0.745, position: [5.9, 1.95, -71.5], target: [-1.4, 1.25, -77.4] },
  { t: 0.775, position: [1.0, 1.67, -74.6], target: [-3.0, 1.2, -79.5] },
  { t: 0.805, position: [-3.3, 1.68, -78.0], target: [-4.5, 1.5, -81.3] },
  { t: 0.825, position: [-4.5, 1.64, -81.6], target: [-4.5, 1.55, -85.0] },
  { t: 0.84, position: [-4.4, 1.67, -84.4], target: [-2.8, 1.2, -90.0] },
  { t: 0.855, position: [-4.3, 1.9, -85.2], target: [0.2, 1.25, -92.0] },
  { t: 0.885, position: [-1.3, 1.7, -90.4], target: [2.1, 1.3, -96.2] },
  { t: 0.915, position: [3.4, 1.67, -96.2], target: [4.5, 1.55, -98.4] },
  { t: 0.935, position: [4.5, 1.64, -99.0], target: [4.5, 1.55, -108.0] },
  { t: 0.947, position: [4.4, 1.67, -107.4], target: [1.8, 1.4, -113.0] },
  { t: 0.952, position: [3.9, 1.8, -110.5], target: [-0.5, 1.2, -116.3] },
  { t: 1, position: [0.55, 1.58, -114.3], target: [0.2, 1.08, -116.15] },
];

const keyPositions = CAMERA_KEYS.map((key) => new THREE.Vector3(...key.position));
const keyTargets = CAMERA_KEYS.map((key) => new THREE.Vector3(...key.target));
const projectedPosition = new THREE.Vector3();
const projectedTarget = new THREE.Vector3();
const currentLook = new THREE.Vector3();

function sampleCamera(progress: number, mobile: boolean) {
  let index = 0;
  for (let i = 0; i < CAMERA_KEYS.length - 1; i += 1) {
    if (progress >= CAMERA_KEYS[i].t && progress <= CAMERA_KEYS[i + 1].t) {
      index = i;
      break;
    }
  }
  const a = CAMERA_KEYS[index];
  const b = CAMERA_KEYS[index + 1];
  const span = Math.max(0.00001, b.t - a.t);
  const raw = THREE.MathUtils.clamp((progress - a.t) / span, 0, 1);
  const u = raw * raw * (3 - 2 * raw);
  projectedPosition.lerpVectors(keyPositions[index], keyPositions[index + 1], u);
  projectedTarget.lerpVectors(keyTargets[index], keyTargets[index + 1], u);
  if (mobile) {
    projectedPosition.z += 0.9;
    projectedPosition.y += 0.06;
    projectedTarget.y -= 2.2 * (1 - THREE.MathUtils.smoothstep(progress, 0.08, 0.2));
  }
  return { position: projectedPosition, target: projectedTarget };
}

function pickQuality(): Quality {
  let mobile = window.matchMedia('(max-width: 820px)').matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (mobile && (memory <= 3 || cores <= 4)) return 'low';
  if (mobile || memory <= 4 || cores <= 4) return 'medium';
  return 'high';
}

function readGpuName(): string {
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2') ??
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return '';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return name;
  } catch {
    return '';
  }
}

function stationIndexForProgress(progress: number) {
  let nearest = 0;
  let distance = Infinity;
  stations.forEach((station, index) => {
    const d = Math.abs(progress - station.progress);
    if (d < distance) {
      distance = d;
      nearest = index;
    }
  });
  return nearest;
}

export async function startExperience(options: ExperienceOptions): Promise<Experience> {
  const startedAt = performance.now();
  const canvas = options.canvas;
  const qualityParam = new URLSearchParams(window.location.search).get('quality');
  const requestedQuality =
    qualityParam === 'low' || qualityParam === 'medium' || qualityParam === 'high'
      ? (qualityParam as Quality)
      : null;
  const gpuName = readGpuName();
  const softwareRenderer = /swiftshader|llvmpipe|software|angle.*null/i.test(gpuName);
  const weakRenderer = /intel.*(hd|uhd) graphics (3|4|5)\d{3}/i.test(gpuName);
  let quality: Quality = options.quality ?? requestedQuality ?? pickQuality();
  if (!options.quality && !requestedQuality) {
    if (softwareRenderer) quality = 'low';
    else if (weakRenderer) quality = 'low';
  }
  let mobile = window.matchMedia('(max-width: 820px)').matches;
  const maxPixelRatio = quality === 'high' ? 1.75 : quality === 'medium' ? 1.25 : 1;

  let world: CampusWorld | null = null;
  let renderer: THREE.WebGLRenderer | null = null;
  let lenis: Lenis | null = null;
  let raf = 0;
  let destroyed = false;
  let paused = false;
  let lastTime = performance.now();
  let elapsed = 0;
  let scrollProgress = 0;
  let targetProgress = 0;
  let lastStation = -1;
  let lastEmit = -1;
  let frameCount = 0;
  let frameTimeTotal = 0;
  let qualityCheck = performance.now();
  let pixelRatioLevel = maxPixelRatio;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: quality !== 'low',
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = quality === 'low' ? 0.98 : 0.86;
    renderer.shadowMap.enabled = quality !== 'low';
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x140b24, 1);
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(mobile ? 55 : 42, 1, 0.08, 190);
    camera.position.set(1.9, 1.74, 7.4);

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    let envTexture: THREE.Texture | null = null;
    if (quality !== 'low') {
      const roomEnvironment = new RoomEnvironment();
      envTexture = pmrem.fromScene(roomEnvironment, 0.04).texture;
      scene.environment = envTexture;
      scene.environmentIntensity = quality === 'high' ? 0.5 : 0.4;
      roomEnvironment.dispose();
    }
    pmrem.dispose();

    const hemisphere = new THREE.HemisphereLight(0xf0e6d8, 0x403832, quality === 'low' ? 1.0 : 0.5);
    scene.add(hemisphere);
    const ambient = new THREE.AmbientLight(0xffe6c4, quality === 'low' ? 0.4 : 0.16);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffd2a0, quality === 'low' ? 1.1 : 1.6);
    sun.position.set(-30, 44, 26);
    sun.target.position.set(0, 0, -64);
    scene.add(sun);
    scene.add(sun.target);
    if (quality !== 'low') {
      sun.castShadow = true;
      sun.shadow.mapSize.set(quality === 'high' ? 2048 : 1024, quality === 'high' ? 2048 : 1024);
      sun.shadow.camera.left = -44;
      sun.shadow.camera.right = 44;
      sun.shadow.camera.top = 56;
      sun.shadow.camera.bottom = -56;
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 145;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.025;
      sun.shadow.radius = 3;
    }
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const warmLights: THREE.PointLight[] = [];
    if (quality !== 'low') {
      const positions: [number, number, number, number][] = [
        [0, 3.5, 0.4, 24],
        [-0.4, 3.4, -58.2, 20],
        [0.2, 2.9, -115.6, 18],
      ];
      const count = quality === 'high' ? positions.length : 1;
      positions.slice(0, count).forEach(([x, y, z, intensity]) => {
        const light = new THREE.PointLight(0xffcf9a, intensity, 14, 2);
        light.position.set(x, y, z);
        scene.add(light);
        warmLights.push(light);
      });
    }

    options.onProgress('Preparing the chambers', 0.03);
    const builtWorld = await createCampusWorld(quality, options.onProgress);
    const worldReadyAt = performance.now();
    world = builtWorld;
    scene.add(world.root);
    scene.background = world.sky;
    scene.fog = new THREE.Fog(0x120a1c, 34, 120);

    const navOffset = 0.0;
    void navOffset;

    const setSize = () => {
      if (!renderer) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      mobile = window.matchMedia('(max-width: 820px)').matches;
      const pixelRatioCap = mobile ? Math.min(1.5, maxPixelRatio) : maxPixelRatio;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, pixelRatioCap, pixelRatioLevel),
      );
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.fov = width < 820 ? 55 : width < 1180 ? 47 : 42;
      camera.updateProjectionMatrix();
    };
    setSize();
    window.addEventListener('resize', setSize);

    options.onProgress('The chambers are ready', 0.99);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const sample = sampleCamera(0, mobile);
    camera.position.copy(sample.position);
    currentLook.copy(sample.target);
    camera.lookAt(currentLook);

    // Cull distant rooms before compiling so startup only prepares the opening view.
    world.update(0, 0, 0, camera.position);
    renderer.compile(scene, camera);
    const compiledAt = performance.now();
    renderer.render(scene, camera);
    const renderedAt = performance.now();
    renderer.shadowMap.needsUpdate = false;
    const meshCount = (() => {
      let count = 0;
      scene.traverseVisible((object) => {
        if (object instanceof THREE.Mesh) count += 1;
      });
      return count;
    })();
    console.info(
      '[ARIS] campus ready',
      JSON.stringify({
        quality,
        gpu: gpuName,
        visibleMeshes: meshCount,
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        timing: {
          world: Math.round(worldReadyAt - startedAt),
          compile: Math.round(compiledAt - worldReadyAt),
          firstFrame: Math.round(renderedAt - compiledAt),
        },
      }),
    );

    options.onProgress('Ready', 1);
    options.onReady();

    lenis = new Lenis({
      duration: 2.2,
      smoothWheel: true,
      touchMultiplier: 1.1,
      wheelMultiplier: 0.65,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetProgress = THREE.MathUtils.clamp(scroll / max, 0, 1);
    });

    // In reading view the tour is paused and removed from the layout. Lenis
    // must stop swallowing wheel and touch events so the reading page can use
    // native scrolling.
    let scrollReleased = false;
    const releaseScroll = () => {
      if (!lenis || scrollReleased) return;
      scrollReleased = true;
      lenis.options.prevent = () => true;
      lenis.stop();
    };
    const restoreScroll = () => {
      if (!lenis || !scrollReleased) return;
      scrollReleased = false;
      lenis.options.prevent = () => false;
      lenis.resize();
      lenis.start();
    };

    const maxScroll = () =>
      Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const goToStation = (id: string) => {
      const station = stations.find((entry) => entry.id === id);
      if (!station || !lenis) return;
      const y = station.progress * maxScroll();
      lenis.scrollTo(y, {
        duration: 1.75,
        lock: true,
        easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    };

    const goHome = () => {
      if (!lenis) return;
      lenis.scrollTo(0, { duration: 1.5, lock: true });
    };

    const applyDegradedQuality = () => {
      if (!renderer) return;
      const nextPixelRatio = pixelRatioLevel > 1 ? pixelRatioLevel - 0.5 : pixelRatioLevel - 0.25;
      pixelRatioLevel = Math.max(0.65, nextPixelRatio);
      const pixelRatioCap = mobile ? Math.min(1.5, maxPixelRatio) : maxPixelRatio;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, pixelRatioCap, pixelRatioLevel),
      );
      if (pixelRatioLevel <= 1 && renderer.shadowMap.enabled) {
        renderer.shadowMap.enabled = false;
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = false;
          }
        });
      }
    };

    const frame = (time: number) => {
      raf = 0;
      if (destroyed) return;
      if (paused || document.hidden) {
        lastTime = time;
        return;
      }
      raf = requestAnimationFrame(frame);
      const rawDt = Math.min(0.06, Math.max(0.001, (time - lastTime) / 1000));
      lastTime = time;
      elapsed += rawDt;

      lenis?.raf(time);

      const damping = 1 - Math.exp(-rawDt * (4.6 + scrollProgress * 2.2));
      scrollProgress += (targetProgress - scrollProgress) * damping;
      if (Math.abs(targetProgress - scrollProgress) < 0.00004) {
        scrollProgress = targetProgress;
      }

      const sampled = sampleCamera(scrollProgress, mobile);
      const settle = Math.min(1, Math.max(0, (scrollProgress - 0.88) / 0.08));
      const idle = mobile ? 0.0025 : 0.005;
      camera.position.copy(sampled.position);
      camera.position.y += Math.sin(elapsed * 0.62) * idle;
      camera.position.x += Math.cos(elapsed * 0.44) * idle * 0.6;
      currentLook.copy(sampled.target);
      currentLook.y += Math.sin(elapsed * 0.5 + 1.4) * idle * 0.7;
      camera.lookAt(currentLook);

      if (world) {
        world.update(rawDt, elapsed, scrollProgress, camera.position);
        if (settle > 0) {
          world.contactFolder.scale.setScalar(1 + settle * 0.085);
        } else {
          world.contactFolder.scale.setScalar(1);
        }
      }

      const nearest = stationIndexForProgress(scrollProgress);
      if (nearest !== lastStation) {
        lastStation = nearest;
        options.onStationChange(stations[nearest].id);
      }
      if (Math.abs(scrollProgress - lastEmit) > 0.0012) {
        lastEmit = scrollProgress;
        options.onProgressChange(scrollProgress);
      }

      renderer?.render(scene, camera);

      // Adaptive resolution: pull back quality if frames are consistently slow.
      frameCount += 1;
      frameTimeTotal += rawDt;
      if (time - qualityCheck > 2400) {
        const fps = frameCount / Math.max(0.001, frameTimeTotal);
        let degradedThisWindow = false;
        if ((fps < 38 && pixelRatioLevel > 1) || (fps < 30 && pixelRatioLevel > 0.65)) {
          applyDegradedQuality();
          degradedThisWindow = true;
        }
        frameCount = 0;
        frameTimeTotal = 0;
        qualityCheck = time;
        if (!degradedThisWindow && fps < 30 && pixelRatioLevel <= 0.65) {
          options.onPerformanceFallback();
          return;
        }
      }
    };

    const scheduleFrame = () => {
      if (destroyed || paused || document.hidden || raf) return;
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      lastTime = performance.now();
      scheduleFrame();
    };
    document.addEventListener('visibilitychange', onVisibility);

    function onContextLost(event: Event) {
      event.preventDefault();
      destroyed = true;
      cancelAnimationFrame(raf);
      options.onFatal(new Error('The WebGL context was lost.'));
    }

    lastTime = performance.now();
    scheduleFrame();

    return {
      goToStation,
      goHome,
      setPaused: (next: boolean) => {
        paused = next;
        lastTime = performance.now();
        if (next) {
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
          lenis?.stop();
        } else {
          lenis?.start();
          scheduleFrame();
        }
      },
      releaseScroll,
      restoreScroll,
      destroy: () => {
        destroyed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', setSize);
        document.removeEventListener('visibilitychange', onVisibility);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        lenis?.destroy();
        world?.dispose();
        renderer?.dispose();
        scene.environment?.dispose();
        envTexture?.dispose();
        warmLights.forEach((light) => light.dispose());
      },
      getProgress: () => scrollProgress,
    };
  } catch (error) {
    renderer?.dispose();
    lenis?.destroy();
    world?.dispose();
    const fatal = error instanceof Error ? error : new Error('The 3D experience could not start.');
    options.onFatal(fatal);
    throw fatal;
  }
}
