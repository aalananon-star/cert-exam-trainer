import { describe, expect, it } from 'vitest';
import { fieldBox, fieldMarker, fieldsOfBox } from './diagramLinks';

const box = (id: string, x: number, y: number, w = 100, h = 50) => ({ id, x, y, w, h });
const field = (id: string, x: number, y: number) => ({ id, x, y, name: id });
const picture = (nodes: ReturnType<typeof box>[], zones: ReturnType<typeof field>[]) => ({ width: 600, height: 300, nodes, zones });

describe('fieldMarker', () => {
  it('sits 17 units from the anchor, and stays inside the picture', () => {
    expect(fieldMarker({ width: 600, height: 300 }, { x: 100, y: 100 })).toEqual({ x: 117, y: 117 });
    expect(fieldMarker({ width: 600, height: 300 }, { x: -50, y: 900 })).toEqual({ x: 17, y: 283 });
  });
});

describe('fieldBox', () => {
  it('gives a number inside a box to that box', () => {
    const d = picture([box('a', 0, 0), box('b', 200, 0)], []);
    expect(fieldBox(d, { x: 220, y: 10 })).toMatchObject({ box: { id: 'b' }, gap: 0 });
  });

  it('gives a number under a box to the box in its column, not to a nearer box in another column', () => {
    const d = picture([box('a', 0, 0), box('b', 110, 0)], []);
    // The number at x 125 is under b; a is only 15 units away sideways but b holds its column.
    expect(fieldBox(d, { x: 108, y: 80 })).toMatchObject({ box: { id: 'b' } });
  });

  it('says how much nearer the box is than the next one in the same column', () => {
    const d = picture([box('top', 0, 0), box('low', 0, 150)], []);
    const near = fieldBox(d, { x: 10, y: 60 })!;
    expect(near.box.id).toBe('top');
    // The number is at y 77: 27 under top (which ends at 50), 73 above low (which starts at 150).
    expect(near.margin).toBe(46);
    expect(fieldBox(d, { x: 10, y: 83 })!.margin).toBe(0);
  });

  it('falls back to the nearest box when no column or row holds the number, and to nothing when there are no boxes', () => {
    expect(fieldBox(picture([box('a', 0, 0)], []), { x: 400, y: 250 })).toMatchObject({ box: { id: 'a' } });
    expect(fieldBox(picture([], []), { x: 1, y: 1 })).toBeUndefined();
  });

  it('has no clear owner for a number inside two boxes at once', () => {
    const d = picture([box('a', 0, 0), box('b', 50, 0)], []);
    expect(fieldBox(d, { x: 60, y: 10 })!.margin).toBe(0);
  });
});

describe('fieldsOfBox', () => {
  it('lists the fields of a box in field order', () => {
    const zones = [field('z1', 0, 80), field('z2', 200, 80), field('z3', 40, 80)];
    const d = picture([box('a', 0, 0), box('b', 200, 0)], zones);
    expect(fieldsOfBox(d, 'a').map((z) => z.id)).toEqual(['z1', 'z3']);
    expect(fieldsOfBox(d, 'b').map((z) => z.id)).toEqual(['z2']);
  });
});
