import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const modes = [
  ['> LOAD PROJECTS', '> READY.', 'PYTHON / REACT'],
  ['GURU.DEV', 'OPEN SOURCE / WEB', 'SYSTEM 02'],
  ['> TRAIN MODEL', '> ANALYZE DATA', 'PYTHON / ML'],
  ['> BUILD COMPLETE', '> READY TO SHIP', 'GIT / VITE'],
];
const keys = [
  [-0.78, 0.16, 0, 0.94],
  [-0.55, 0.2, 0, 1],
  [0.38, 0.12, 0, 1],
  [-0.22, 0.42, -0.02, 1],
  [-1.05, 0.18, 0.2, 0.96],
];
export default function CRTComputer({
  progress,
  active,
  reduced,
}: {
  progress: number;
  active: number;
  reduced: boolean;
}) {
  const host = useRef<HTMLDivElement>(null),
    state = useRef({ progress, active, reduced });
  state.current = { progress, active, reduced };
  const [loaded, setLoaded] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    node.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(26, 1, 0.01, 30);
    const pmrem = new THREE.PMREMGenerator(renderer),
      room = new RoomEnvironment(),
      env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.55;
    room.dispose();
    pmrem.dispose();
    function light(
      color: number,
      intensity: number,
      x: number,
      y: number,
      z: number,
    ) {
      const l = new THREE.DirectionalLight(color, intensity);
      l.position.set(x, y, z);
      scene.add(l);
    }
    light(0xffe1c4, 2.4, -1.6, 2.4, 2.2);
    light(0xff8a3d, 2.2, 2.2, 1.2, -1.8);
    light(0xff9d5c, 0.6, 1.5, -0.4, 2);
    scene.add(new THREE.AmbientLight(0x6b3a20, 0.6));
    const pc = new THREE.Group(),
      raw = new THREE.Group();
    pc.rotation.order = 'YXZ';
    raw.position.set(0.0039, -0.2985, -0.0455);
    pc.add(raw);
    scene.add(pc);
    const cvs = document.createElement('canvas');
    cvs.width = 640;
    cvs.height = 400;
    const ctx = cvs.getContext('2d')!;
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const screenMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const point = new THREE.PointLight(0xff6a1a, 0.45, 1.4, 1.6);
    point.position.set(0, 0.36, 0.35);
    raw.add(point);
    const floppy = new THREE.Group();
    const disk = new THREE.Mesh(
      new THREE.BoxGeometry(0.112, 0.006, 0.116),
      new THREE.MeshStandardMaterial({ color: 0x201b18, roughness: 0.55 }),
    );
    floppy.add(disk);
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.084, 0.057),
      new THREE.MeshBasicMaterial({ color: 0xff8a3d }),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(0, 0.0035, 0.016);
    floppy.add(label);
    raw.add(floppy);
    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.008, 32),
      new THREE.MeshStandardMaterial({
        color: 0xc78b39,
        metalness: 1,
        roughness: 0.28,
      }),
    );
    coin.rotation.x = Math.PI / 2;
    raw.add(coin);
    coin.visible = false;
    let disposed = false,
      model: THREE.Object3D | null = null,
      screen: THREE.Mesh | null = null;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      '/crt/pc.glb',
      (g) => {
        if (disposed) {
          g.scene.traverse((o) => {
            if (o instanceof THREE.Mesh) o.geometry.dispose();
          });
          return;
        }
        model = g.scene;
        raw.add(model);
        scene.updateMatrixWorld(true);
        // Project a curved canvas onto the monitor face by raycasting in model coordinates.
        const geom = new THREE.PlaneGeometry(0.4, 0.227, 24, 16);
        const pos = geom.attributes.position;
        const ray = new THREE.Raycaster();
        let hits = 0;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            y = 0.398 + pos.getY(i);
          const origin = raw.localToWorld(new THREE.Vector3(x, y, 1.1));
          const dir = new THREE.Vector3(0, 0, -1).transformDirection(
            raw.matrixWorld,
          );
          ray.set(origin, dir);
          const result = ray.intersectObject(model, true)[0];
          const z = result
            ? raw.worldToLocal(result.point.clone()).z + 0.0038
            : 0.1;
          if (result) hits++;
          pos.setXYZ(i, x, y, z);
        }
        geom.computeVertexNormals();
        if (hits > pos.count * 0.8) {
          screen = new THREE.Mesh(geom, screenMat);
          screen.renderOrder = 3;
          raw.add(screen);
        }
        setLoaded(true);
      },
      undefined,
      () => setFailed(true),
    );
    function resize() {
      const w = Math.max(1, node!.clientWidth),
        h = Math.max(1, node!.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const dist = w / h < 0.75 ? 3.45 : 3.05;
      camera.position.set(0, 0.34 * dist, dist);
      camera.lookAt(0, -0.03, 0);
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(node);
    resize();
    let onScreen = true;
    const io = new IntersectionObserver(
      (e) => {
        onScreen = e.some((x) => x.isIntersecting);
      },
      { rootMargin: '60px' },
    );
    io.observe(node);
    let frame = 0,
      last = 0,
      lastPaint = 0,
      mode = -1,
      glitch = 0;
    const smooth = (a: number, b: number, k: number) => a + (b - a) * k;
    const draw = (t: number, n: number) => {
      const g = ctx.createRadialGradient(320, 200, 10, 320, 200, 360);
      g.addColorStop(0, '#4a1a06');
      g.addColorStop(1, '#120400');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 640, 400);
      ctx.fillStyle = '#ffb36b';
      ctx.shadowColor = '#ff5a10';
      ctx.shadowBlur = 14;
      ctx.font = '700 42px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(modes[n][0], 320, 156);
      ctx.fillText(modes[n][1], 320, 214);
      ctx.font = '500 22px monospace';
      ctx.fillText(modes[n][2], 320, 310);
      if (Math.floor(t * 2) % 2 === 0 && !state.current.reduced)
        ctx.fillRect(115, 244, 24, 8);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      for (let y = 0; y < 400; y += 4) ctx.fillRect(0, y, 640, 1.5);
      if (glitch > 0.1 && !state.current.reduced) {
        ctx.fillStyle = 'rgba(255,105,35,' + glitch * 0.2 + ')';
        for (let i = 0; i < 7; i++)
          ctx.fillRect(
            Math.random() * 320,
            Math.random() * 400,
            200 + Math.random() * 300,
            2 + Math.random() * 7,
          );
        glitch *= 0.83;
      }
      tex.needsUpdate = true;
    };
    function tick(ms: number) {
      frame = requestAnimationFrame(tick);
      const t = ms / 1000,
        dt = Math.min(50, ms - last || 16.7);
      last = ms;
      if (!onScreen || document.hidden) return;
      const { progress: p, active: n, reduced: r } = state.current;
      const f = Math.max(0, Math.min(3.999, p)),
        i = Math.floor(f),
        u = f - i,
        e = u * u * (3 - 2 * u),
        k = r ? 1 : 1 - Math.pow(0.915, dt / 16.7);
      const a = keys[i],
        b = keys[i + 1],
        lerp = (j: number) => a[j] + (b[j] - a[j]) * e;
      pc.rotation.y = smooth(pc.rotation.y, lerp(0), k);
      pc.rotation.x = smooth(pc.rotation.x, lerp(1), k);
      pc.position.y = smooth(
        pc.position.y,
        lerp(2) + (r ? 0 : 0.012 * Math.sin(t * 1.4)),
        k,
      );
      pc.scale.setScalar(smooth(pc.scale.x, lerp(3), k));
      const ins = THREE.MathUtils.clamp((p - 0.5) / 1.1, 0, 1);
      floppy.visible = ins < 0.99;
      floppy.position.set(
        0.205,
        0.054 +
          0.14 * (1 - ins) +
          (r ? 0 : 0.008 * Math.sin(t * 2) * (1 - ins)),
        0.49 + 0.13 * (1 - ins) - 0.14 * ins,
      );
      floppy.rotation.set(0.4 * (1 - ins), -0.25 * (1 - ins), 0.1 * (1 - ins));
      const c = THREE.MathUtils.clamp((p - 2.3) / 0.7, 0, 1);
      coin.visible = p > 1.9 && c < 0.99;
      coin.position.set(-0.02, 0.6 + 0.31 * (1 - c * c), -0.12);
      coin.rotation.z = r ? 0 : 6 * (1 - c);
      if (mode !== n) {
        mode = n;
        glitch = 1;
        lastPaint = 0;
      }
      if (ms - lastPaint > 42) {
        draw(t, n);
        lastPaint = ms;
      }
      point.intensity = 0.45 + (r ? 0 : 0.08 * Math.sin(t * 7));
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => m.dispose());
        }
      });
      tex.dispose();
      env.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return (
    <div className="computer-view">
      <div
        ref={host}
        className={'computer-canvas ' + (loaded ? 'loaded' : '')}
      />
      {(!loaded || failed) && (
        <div className="computer-placeholder">
          <img src="/crt/poster.webp" alt="Retro computer workshop" />
          <span>
            {failed ? 'SYSTEM IMAGE / 3D UNAVAILABLE' : 'LOADING 3D SYSTEM ...'}
          </span>
        </div>
      )}
    </div>
  );
}
