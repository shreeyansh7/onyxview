import * as THREE from 'three';

// Each product is built from boxes, so parts keep sensible thickness at any size.
// Units are metres. L = x, H = y, W = z. The floor is y = 0.
export function buildModel(name, L, W, H, material) {
  const group = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: '#23262b', roughness: 0.4 });
  const linen = new THREE.MeshStandardMaterial({ color: '#f4f2ee', roughness: 0.9 });
  // x, y, z mark the centre in x/z and the bottom in y.
  function box(w, h, d, x, y, z, m = material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  const legs = (h, size, m) => [-1, 1].forEach((sx) => [-1, 1].forEach((sz) =>
    box(size, h, size, sx * (L / 2 - size), 0, sz * (W / 2 - size), m)));

  if (name === 'Sofa') {
    const arm = Math.min(0.18, L * 0.12), seat = (L - 2 * arm) / 3;
    legs(H * 0.1, 0.05, dark);
    box(L, H * 0.25, W, 0, H * 0.1, 0);
    box(L - 2 * arm, H * 0.65, W * 0.22, 0, H * 0.35, -W * 0.39);
    [-1, 1].forEach((s) => box(arm, H * 0.4, W, s * (L - arm) / 2, H * 0.35, 0));
    [-1, 0, 1].forEach((i) => box(seat - 0.015, H * 0.15, W * 0.76, i * seat, H * 0.35, W * 0.11));
  } else if (name === 'Wardrobe') {
    box(L, H, W - 0.03, 0, 0, -0.015);
    [-1, 1].forEach((s) => {
      box(L / 2 - 0.01, H - 0.1, 0.025, s * L / 4, 0.08, W / 2 - 0.012);
      box(0.02, Math.min(0.3, H * 0.2), 0.02, s * 0.05, H * 0.45, W / 2 + 0.01, dark);
    });
  } else if (name === 'Study Table') {
    box(L, 0.04, W, 0, H - 0.04, 0);
    legs(H - 0.04, 0.05, dark);
    box(L * 0.3, H * 0.2, W * 0.9, L * 0.28, H * 0.8 - 0.04, 0);
  } else {
    legs(H * 0.12, 0.08, dark);
    box(L, H * 0.23, W, 0, H * 0.12, 0);
    box(0.07, H * 0.88, W, -L / 2 + 0.035, H * 0.12, 0);
    box(L - 0.12, H * 0.2, W - 0.06, 0.03, H * 0.35, 0, linen);
    [-1, 1].forEach((s) => box(L * 0.16, H * 0.09, W * 0.38, -L * 0.36, H * 0.55, s * W * 0.23, linen));
  }
  return group;
}
