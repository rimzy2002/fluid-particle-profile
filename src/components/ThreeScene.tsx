import { useEffect, useRef } from "react";
import * as THREE from "three";

// Plain three.js for the same reason as ThreeBackground (r3f crashes on injected data-* props).
const ThreeScene = () => {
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
    const size = () => ({ w: mount.clientWidth || 1, h: mount.clientHeight || 1 });
    let { w, h } = size();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 100);
    camera.position.set(0, 0, 8);
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const l1 = new THREE.PointLight(0xffffff, 1, 0, 0);
    l1.position.set(10, 10, 10);
    const l2 = new THREE.PointLight("#8B5CF6", 0.5, 0, 0);
    l2.position.set(-10, -10, -10);
    scene.add(l1, l2);

    const items: [number, number, number, string][] = [
      [-3, 2, 0, "#8B5CF6"], [3, -1, 0, "#06B6D4"], [0, 1, -2, "#F59E0B"], [-2, -2, 1, "#EF4444"], [2, 2.2, -1, "#22D3EE"],
    ];
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const cubes = items.map(([x, y, z, c]) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, metalness: 0.8, roughness: 0.2 }));
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    });

    const onResize = () => {
      ({ w, h } = size());
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      const t = clock.getElapsedTime();
      cubes.forEach((m, i) => {
        m.rotation.x = Math.sin(t + i) * 0.6;
        m.rotation.y = Math.sin(t * 0.8 + i) * 0.6;
        m.position.y = items[i][1] + Math.sin(t * 1.5 + i) * 0.3;
      });
      scene.rotation.y = Math.sin(t * 0.2) * 0.3;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      geo.dispose();
      cubes.forEach((m) => (m.material as THREE.Material).dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="h-96 w-full" />;
};

export default ThreeScene;
