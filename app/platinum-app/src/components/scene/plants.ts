// Procedural plant generator. Each seat gets a deterministic plant from its index,
// so the layout is stable across renders. Growth stage (0..1) scales the whole plant.
export type Leaf = { x: number; y: number; len: number; angle: number; side: -1 | 1 };
export type Plant = { x: number; baseY: number; height: number; leaves: Leaf[]; stemTilt: number };

function seeded(n: number) {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

export function makePlant(seatIndex: number, _cols: number, x: number, baseY: number, maxHeight: number, growth: number): Plant {
  const r = (k: number) => seeded(seatIndex * 7.1 + k);
  const height = maxHeight * (0.35 + 0.65 * growth) * (0.85 + 0.3 * r(1));
  const stemTilt = (r(2) - 0.5) * 3;
  const leafCount = 2 + Math.floor(r(3) * 3) + (growth > 0.6 ? 1 : 0);
  const leaves: Leaf[] = [];
  for (let i = 0; i < leafCount; i++) {
    const t = 0.35 + (i / Math.max(1, leafCount - 1)) * 0.6;
    leaves.push({
      x: x + stemTilt * t,
      y: baseY - height * t,
      len: (5 + r(4 + i) * 3) * (0.55 + 0.45 * growth),
      // Angle from vertical, 0..1 mapped later to 30..60 degrees outward.
      angle: r(10 + i),
      side: i % 2 === 0 ? -1 : 1,
    });
  }
  return { x: x + stemTilt, baseY, height, leaves, stemTilt };
}

// Leaf as a filled almond shape: base at (leaf.x, leaf.y), tip along an outward axis.
// Two cubic curves share the same axis and are offset symmetrically by the leaf half-width.
export function leafPath(leaf: Leaf): string {
  const deg = leaf.side * (30 + leaf.angle * 30);
  const th = (deg * Math.PI) / 180;
  const ux = Math.sin(th);
  const uy = -Math.cos(th);
  const nx = Math.cos(th);
  const ny = Math.sin(th);
  const L = leaf.len;
  const hw = L * 0.3;

  const bx = leaf.x;
  const by = leaf.y;
  const tx = bx + ux * L;
  const ty = by + uy * L;
  const p = (along: number, across: number) => [bx + ux * L * along + nx * hw * across, by + uy * L * along + ny * hw * across] as const;

  const [c1x, c1y] = p(0.35, 1);
  const [c2x, c2y] = p(0.8, 1);
  const [c3x, c3y] = p(0.8, -1);
  const [c4x, c4y] = p(0.35, -1);

  return (
    `M${bx.toFixed(2)} ${by.toFixed(2)}` +
    ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)}` +
    ` C${c3x.toFixed(2)} ${c3y.toFixed(2)} ${c4x.toFixed(2)} ${c4y.toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)} Z`
  );
}
