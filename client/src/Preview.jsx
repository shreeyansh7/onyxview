import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildModel } from './models.js';
import { makeMaterial } from './textures.js';

const metres = (mm) => Math.min(5000, Math.max(100, Number(mm) || 100)) / 1000;

function dispose(object) {
  object.traverse((o) => {
    o.geometry?.dispose();
    o.material?.map?.dispose();
    o.material?.dispose();
  });
}

export default function Preview({ name, length, width, height, texture }) {
  const mount = useRef(null);
  const stage = useRef(null);

  // Set up the scene once.
  useEffect(() => {
    const el = mount.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);

    const sun = new THREE.DirectionalLight('#fff', 2);
    sun.position.set(3, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.18 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(new THREE.HemisphereLight('#fff', '#667', 1.6), sun, floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.maxPolarAngle = Math.PI / 2.1;

    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    });
    resize.observe(el);
    renderer.setAnimationLoop(() => renderer.render(scene, camera));
    stage.current = { scene, camera, controls };

    return () => {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      controls.dispose();
      dispose(scene);
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  // Rebuild the model whenever the configuration changes.
  useEffect(() => {
    const { scene, camera, controls } = stage.current;
    const [L, W, H] = [length, width, height].map(metres);
    const model = buildModel(name, L, W, H, makeMaterial(texture));
    scene.add(model);

    // Keep the viewing angle, but move back far enough to fit the piece.
    const distance = Math.hypot(L, W, H) * 1.9;
    const direction = camera.position.lengthSq()
      ? camera.position.clone().sub(controls.target)
      : new THREE.Vector3(1, 0.6, 1.4);
    controls.target.set(0, H / 2, 0);
    camera.position.copy(direction.setLength(distance).add(controls.target));
    controls.update();

    return () => { scene.remove(model); dispose(model); };
  }, [name, length, width, height, texture]);

  return <div ref={mount} className="preview" aria-label={`3D preview of ${name}, drag to rotate`} />;
}
