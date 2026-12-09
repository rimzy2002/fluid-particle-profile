import { useEffect, useRef } from "react";
import * as THREE from "three";

// Plain three.js (no react-three-fiber): the dev tooling injects data-* props into JSX,
// which r3f resolves as nested object paths and crashes ("reading 'tsd'").
const ThreeBackground = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9);

    const count = 1800;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const starMat = new THREE.PointsMaterial({ color: "#a78bfa", size: 0.035, transparent: true, opacity: 0.7, depthWrite: false });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const defs: { pos: [number, number, number]; color: string; speed: number; scale: number; geo: THREE.BufferGeometry }[] = [
      { pos: [-4.5, 1.5, -2], color: "#8B5CF6", speed: 0.5, scale: 1.5, geo: new THREE.IcosahedronGeometry(1, 0) },
      { pos: [4.6, -1.2, -3], color: "#06B6D4", speed: 0.35, scale: 1.6, geo: new THREE.TorusGeometry(1, 0.32, 16, 60) },
      { pos: [2.6, 2.6, -4], color: "#F472B6", speed: 0.45, scale: 1.5, geo: new THREE.OctahedronGeometry(1, 0) },
      { pos: [-3.2, -2.4, -3.5], color: "#22D3EE", speed: 0.3, scale: 1.4, geo: new THREE.IcosahedronGeometry(1, 0) },
      { pos: [0, -3.4, -5], color: "#A855F7", speed: 0.4, scale: 1.5, geo: new THREE.OctahedronGeometry(1, 0) },
    ];
    const meshes = defs.map((d) => {
      const m = new THREE.Mesh(d.geo, new THREE.MeshBasicMaterial({ color: d.color, wireframe: true, transparent: true, opacity: 0.55 }));
      m.position.set(...d.pos);
      m.scale.setScalar(d.scale);
      scene.add(m);
      return m;
    });

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      const delta = clock.getDelta();
      const t = clock.elapsedTime;
      stars.rotation.y += delta * 0.02;
      stars.rotation.x += delta * 0.008;
      meshes.forEach((m, i) => {
        const d = defs[i];
        m.rotation.x = t * d.speed * 0.4;
        m.rotation.y = t * d.speed * 0.6;
        m.position.y = d.pos[1] + Math.sin(t * d.speed) * 0.6;
      });
      camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.03;
      camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <div ref={mountRef} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900/30 via-transparent to-gray-900/60" />
    </div>
  );
};

export default ThreeBackground;
