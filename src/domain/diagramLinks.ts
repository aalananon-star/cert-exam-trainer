import type { DiagramPayload } from './pbq';

/** Radius, in picture units, of the number that links a field to its place on the picture. */
export const MARKER_R = 15;
/** How far a number sits from the picture edge and from its field's anchor (the circle plus a 2 unit margin). */
const INSET = MARKER_R + 2;

type Box = DiagramPayload['nodes'][number];
type Field = DiagramPayload['zones'][number];
type Point = { x: number; y: number };

/** Where a field's number sits on the picture: at the field's anchor, kept inside the picture. */
export function fieldMarker(d: Pick<DiagramPayload, 'width' | 'height'>, z: Point): Point {
  return {
    x: Math.min(Math.max(z.x + INSET, INSET), d.width - INSET),
    y: Math.min(Math.max(z.y + INSET, INSET), d.height - INSET),
  };
}

const gapTo = (p: Point, n: Box) => Math.hypot(Math.max(n.x - p.x, 0, p.x - (n.x + n.w)), Math.max(n.y - p.y, 0, p.y - (n.y + n.h)));
const inColumn = (p: Point, n: Box) => p.x >= n.x && p.x <= n.x + n.w;
const inRow = (p: Point, n: Box) => p.y >= n.y && p.y <= n.y + n.h;

/** The box a field belongs to, how far its number is from that box, and by how much the next candidate is farther. */
export interface FieldBox {
  box: Box;
  gap: number;
  /** Distance to the runner-up minus distance to the box: how clearly the number points at this box alone. */
  margin: number;
}

/**
 * The one box a field's number belongs to. A number inside a box belongs to that box. Otherwise it belongs to the nearest
 * box whose column it sits in (the usual layout: a row of boxes with their numbers below or above them), else the nearest
 * box whose row it sits in, else the nearest box. A number inside two boxes at once has no clear owner (margin 0).
 */
export function fieldBox(d: Pick<DiagramPayload, 'width' | 'height' | 'nodes'>, z: Point): FieldBox | undefined {
  const p = fieldMarker(d, z);
  const inside = d.nodes.filter((n) => inColumn(p, n) && inRow(p, n));
  if (inside.length === 1) return { box: inside[0], gap: 0, margin: Infinity };
  if (inside.length > 1) return { box: inside[0], gap: 0, margin: 0 };
  let pool = d.nodes.filter((n) => inColumn(p, n));
  if (!pool.length) pool = d.nodes.filter((n) => inRow(p, n));
  if (!pool.length) pool = d.nodes;
  const ranked = pool.map((box) => ({ box, gap: gapTo(p, box) })).sort((a, b) => a.gap - b.gap);
  if (!ranked.length) return undefined;
  return { box: ranked[0].box, gap: ranked[0].gap, margin: ranked[1] ? ranked[1].gap - ranked[0].gap : Infinity };
}

/** The fields whose numbers belong to a box, in field order. */
export function fieldsOfBox(d: Pick<DiagramPayload, 'width' | 'height' | 'nodes' | 'zones'>, nodeId: string): Field[] {
  return d.zones.filter((z) => fieldBox(d, z)?.box.id === nodeId);
}
