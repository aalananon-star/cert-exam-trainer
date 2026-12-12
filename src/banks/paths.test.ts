import { describe, it, expect } from 'vitest';
import { BANKS, bankFor, itemIdPrefix } from './paths';

describe('bank paths', () => {
  it('maps each exam to its folder and id prefix', () => {
    expect(BANKS['DA0-002']).toEqual({ dir: 'dataplus', idPrefix: 'da2' });
    expect(BANKS['CY0-001']).toEqual({ dir: 'secai', idPrefix: 'cy1' });
    expect(BANKS['AT0-001']).toEqual({ dir: 'autoops', idPrefix: 'at1' });
    expect(BANKS['CS0-004']).toEqual({ dir: 'cysa', idPrefix: 'cs4' });
    expect(BANKS['DS0-002']).toEqual({ dir: 'datasys', idPrefix: 'ds2' });
    expect(BANKS['SY0-801']).toEqual({ dir: 'sy801', idPrefix: 'sy8' });
    expect(BANKS['SOT-001']).toEqual({ dir: 'sot001', idPrefix: 'so1' });
    expect(BANKS['220-1202']).toEqual({ dir: 'aplus2', idPrefix: 'a2' });
  });

  it('builds item id prefixes from exam, objective and type', () => {
    expect(itemIdPrefix('CY0-001', '2.6', 'mcq-multi')).toBe('cy1-2-6-mcq-');
    expect(itemIdPrefix('DA0-002', '2.3', 'pbq-hotspot')).toBe('da2-2-3-hotspot-');
    expect(itemIdPrefix('DA0-002', '3.2', 'numeric')).toBe('da2-3-2-num-');
    expect(itemIdPrefix('AT0-001', '1.4', 'pbq-terminal')).toBe('at1-1-4-terminal-');
    expect(itemIdPrefix('DS0-002', '6.2', 'mcq-single')).toBe('ds2-6-2-mcq-');
    expect(itemIdPrefix('SY0-801', '2.6', 'pbq-order')).toBe('sy8-2-6-order-');
    expect(itemIdPrefix('SOT-001', '4.5', 'pbq-config')).toBe('so1-4-5-config-');
    expect(itemIdPrefix('220-1202', '1.10', 'mcq-single')).toBe('a2-1-10-mcq-');
  });

  it('throws on an unknown exam', () => {
    expect(() => bankFor('XX0-000')).toThrow('unknown exam "XX0-000"');
  });
});
