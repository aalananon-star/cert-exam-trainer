import { describe, expect, it } from 'vitest';
import { EXAM_METAS } from '../banks/metas';
import { parseExamMeta } from '../domain/schema';
import { acronymsFor, deriveAcronym, deriveList, foldMeaning, masterProblems, type MasterEntry } from './master';
import { MASTER } from './masterData';

const codes = EXAM_METAS.map((m) => m.code);
const entry = (term: string) => MASTER.find((e) => e.term === term) as MasterEntry;
const shown = (code: string, term: string) => acronymsFor(code).find((a) => a.term === term);

describe('the central acronym table', () => {
  it('has no repeated terms or meaning ids, only known exams and meanings, and no unused meaning', () => {
    expect(masterProblems(MASTER, codes)).toEqual([]);
  });

  it('is the one source: every exam list is exactly what the table derives for it', () => {
    for (const m of EXAM_METAS) {
      expect(m.acronyms).toEqual(acronymsFor(m.code));
      expect(() => parseExamMeta(m)).not.toThrow();
    }
  });

  it('keeps one expansion per term across exams, except where an exam prints its own wording', () => {
    const offenders: string[] = [];
    for (const e of MASTER) {
      for (const [code, use] of Object.entries(e.exams)) {
        const u = typeof use === 'string' ? { source: use } : use;
        // A form is an exam's own wording: it is allowed on printed (official) entries, and elsewhere only with a note.
        if (u.form && u.source !== 'official' && !u.note) offenders.push(`${e.term} in ${code}: own wording without a note`);
        // A form must really be shown, with the table wording kept as an alternate so typed answers accept it
        // (unless the two differ only in case or punctuation, which the quiz ignores anyway).
        if (u.form && !u.alternates) {
          const a = deriveAcronym(e, code);
          const primary = e.meanings.find((m) => m.id === (u.use ?? [e.meanings[0].id])[0]);
          const sameLetters = foldMeaning(u.form) === foldMeaning(primary?.expansion ?? '');
          if (a?.expansion !== u.form || (!sameLetters && !a.alternates?.length)) offenders.push(`${e.term} in ${code}: form not shown with its alternate`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('flags each exam that prints a different wording, and keeps the table wording as an alternate', () => {
    for (const [term, code, printed] of [
      ['SAML', 'SY0-801', 'Security Assertions Markup Language'],
      ['IMAP', '220-1202', 'Internet Mail Access Protocol'],
      ['RADIUS', '220-1202', 'Remote Authentication Dial-in User Server'],
      ['IAM', '220-1202', 'Identity Access Management'],
      ['VNC', '220-1202', 'Virtual Network Computer'],
      ['SDN', 'SOT-001', 'Software-defined Network'],
      ['KMS', 'DS0-002', 'Key Management System'],
      ['DBMS', 'DS0-002', 'Database Management Service'],
      ['OWASP', 'CS0-004', 'Open Web Application Security Project'],
      ['DNS', 'CS0-004', 'Domain Name Service'],
    ] as const) {
      const a = shown(code, term);
      expect(a?.expansion, `${term} in ${code}`).toBe(printed);
      expect(a?.alternates?.length, `${term} in ${code}`).toBeGreaterThan(0);
    }
    // The other exams that carry these terms show the table wording.
    expect(shown('CS0-004', 'SAML')?.expansion).toBe('Security Assertion Markup Language');
    expect(shown('SOT-001', 'SAML')?.expansion).toBe('Security Assertion Markup Language');
    expect(shown('CS0-004', 'TTP')?.expansion).toBe('Tactics, Techniques, and Procedures');
    expect(shown('SOT-001', 'TTP')?.expansion).toBe('Tactics, Techniques, and Procedures');
  });

  it('gives genuinely different meanings their own meaning, per exam', () => {
    expect(shown('220-1202', 'ESD')).toMatchObject({ expansion: 'Electrostatic Discharge' });
    expect(shown('SOT-001', 'ESD')).toMatchObject({ expansion: 'Emergency Shutdown', alternates: ['Electrostatic Discharge'] });
    expect(shown('DS0-002', 'MAC')).toMatchObject({ expansion: 'Mandatory Access Control' });
    expect(shown('DS0-002', 'MAC')?.alternates).toBeUndefined();
    expect(shown('SOT-001', 'MAC')).toMatchObject({ expansion: 'Media Access Control', alternates: ['Mandatory Access Control'] });
    expect(shown('SOT-001', 'AIS')?.alternates).toEqual(['Automatic Identification System']);
    expect(shown('CY0-001', 'IP')).toMatchObject({ expansion: 'Intellectual Property' });
    expect(shown('220-1202', 'IPS')).toMatchObject({ expansion: 'In-plane Switching' });
    expect(shown('SY0-801', 'IPS')).toMatchObject({ expansion: 'Intrusion Prevention System' });
    expect(shown('220-1202', 'IR')).toMatchObject({ expansion: 'Infrared' });
    expect(shown('SOT-001', 'IR')).toMatchObject({ expansion: 'Incident Response' });
    expect(shown('220-1202', 'PCI')).toMatchObject({ expansion: 'Peripheral Component Interconnect' });
    expect(shown('220-1202', 'NAS')).toMatchObject({ expansion: 'Network Access Server', alternates: ['Network-attached Storage'] });
    expect(shown('DS0-002', 'NAS')).toMatchObject({ expansion: 'Network-attached Storage' });
  });

  it('keeps the odd A+ printed wordings as printed, with the usual expansion as the alternate', () => {
    expect(shown('220-1202', 'CAC')).toMatchObject({ expansion: 'Calling-card Authorization Computer', alternates: ['Common Access Card'] });
    expect(shown('220-1202', 'WISP')).toMatchObject({ expansion: 'Written Internet Service Provider', alternates: ['Wireless Internet Service Provider'] });
    for (const term of ['CAC', 'WISP', 'NAS', 'RADIUS']) {
      const u = entry(term).exams['220-1202'];
      expect(typeof u === 'object' && u.note, term).toBeTruthy();
    }
  });

  it('never repeats an expansion among an entry meanings or alternates', () => {
    for (const code of codes) {
      for (const a of acronymsFor(code)) {
        const all = [a.expansion, ...(a.alternates ?? [])].map(foldMeaning);
        expect(new Set(all).size, `${a.term} in ${code}`).toBe(all.length);
      }
    }
  });

  it('orders a list official first, then community, each by term', () => {
    const list = deriveList(MASTER, 'DS0-002');
    const firstCommunity = list.findIndex((a) => a.source === 'community');
    expect(list.slice(0, firstCommunity).every((a) => a.source === 'official')).toBe(true);
    expect(list.slice(firstCommunity).every((a) => a.source === 'community')).toBe(true);
    const terms = list.slice(0, firstCommunity).map((a) => a.term);
    expect(terms).toEqual([...terms].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
  });

  it('rejects a broken table', () => {
    const base: MasterEntry = { term: 'XYZ', meanings: [{ id: 'a', expansion: 'Xylophone Zebra' }], exams: { 'SY0-801': 'official' } };
    expect(masterProblems([base, base], codes).some((p) => p.includes('twice'))).toBe(true);
    expect(masterProblems([{ ...base, exams: { 'NOPE-1': 'official' } }], codes).some((p) => p.includes('unknown exam'))).toBe(true);
    expect(masterProblems([{ ...base, meanings: [...base.meanings, { id: 'b', expansion: 'Other' }] }], codes).some((p) => p.includes('no exam uses the meaning "b"'))).toBe(true);
    expect(masterProblems([{ ...base, exams: { 'SY0-801': { source: 'official', use: ['zz'] } } }], codes).some((p) => p.includes('unknown meaning'))).toBe(true);
    expect(masterProblems([{ ...base, exams: { 'SY0-801': { source: 'official', form: 'Xylophone Zebra' } } }], codes).some((p) => p.includes('form that is just'))).toBe(true);
  });
});
