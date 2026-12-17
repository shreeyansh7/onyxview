import * as THREE from 'three';

export const TEXTURES = {
  oak:    { label: 'Oak',         color: '#c39a63', grain: true },
  walnut: { label: 'Walnut',      color: '#6b4a32', grain: true },
  white:  { label: 'White',       color: '#e8e8e4' },
  grey:   { label: 'Grey fabric', color: '#8b9096', weave: true },
};

// Draws the skin on a canvas, so no image files are needed.
export function makeMaterial(key) {
  const { color, grain, weave } = TEXTURES[key];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d');
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 256);
  if (grain) {
    g.strokeStyle = 'rgba(50,25,5,0.25)';
    for (let y = 0; y < 256; y += 5) {
      g.lineWidth = 0.5 + Math.random() * 2;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(80, y + Math.random() * 10, 170, y - Math.random() * 10, 256, y);
      g.stroke();
    }
  }
  if (weave) {
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: weave ? 1 : 0.55 });
}
