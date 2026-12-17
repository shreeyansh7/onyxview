import { TEXTURES } from './textures.js';

// A box drawn in oblique projection: length across, height up, width as depth.
export default function Preview({ length, width, height, texture }) {
  const l = Number(length) || 0, w = Number(width) || 0, h = Number(height) || 0;
  const d = w * 0.5;
  const color = TEXTURES[texture].color;
  return (
    <svg className="preview" role="img" aria-label="Size preview"
      viewBox={`-20 ${-d - 20} ${l + d + 40} ${h + d + 40}`}>
      <g fill={color} stroke="#222" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <rect width={l} height={h} />
        <polygon points={`0,0 ${d},${-d} ${l + d},${-d} ${l},0`} style={{ filter: 'brightness(1.15)' }} />
        <polygon points={`${l},0 ${l + d},${-d} ${l + d},${h - d} ${l},${h}`} style={{ filter: 'brightness(0.8)' }} />
      </g>
    </svg>
  );
}
