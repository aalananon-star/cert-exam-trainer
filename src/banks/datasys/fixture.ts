import type { Question } from '../../domain/types';

// Original questions written for this project. This fixed set backs the unit and e2e tests
// (VITE_BANK=fixture), so the shipped DS0-002 bank can grow without changing them.
export const dataSysFixtureQuestions: Question[] = [
  {
    id: 'ds2-fx-mcq-001',
    exam: 'DS0-002',
    source: 'ours',
    type: 'mcq-single',
    objectiveIds: ['1.1'],
    difficulty: 2,
    stem: 'A team stores sensor readings that arrive every second and are queried mainly as averages over the last hour. Which database type fits this workload best?',
    payload: {
      options: [
        { id: 'a', text: 'A time series database' },
        { id: 'b', text: 'A graph database' },
        { id: 'c', text: 'A key-value store' },
        { id: 'd', text: 'A document store' },
      ],
    },
    answer: { correct: ['a'] },
    explanation:
      'A time series database stores timestamped values in time order and is built for range and window queries, which matches per-second readings and hourly averages. A graph database fits connected entities, a key-value store fits single-key lookups, and a document store fits whole records that are read and written as one unit.',
    acronyms: [],
    searchTerm: 'time series database workload',
    status: 'approved',
  },
  {
    id: 'ds2-fx-mcq-002',
    exam: 'DS0-002',
    source: 'ours',
    type: 'mcq-multi',
    objectiveIds: ['4.3'],
    difficulty: 2,
    stem: 'A payroll database must limit each clerk to the rows of one department. Which TWO controls implement that restriction?',
    payload: {
      options: [
        { id: 'a', text: 'A row-level security policy on the salary table' },
        { id: 'b', text: 'A database role that grants access to one department view' },
        { id: 'c', text: 'A longer password for each clerk' },
        { id: 'd', text: 'A nightly full backup of the salary table' },
        { id: 'e', text: 'Column encryption of the salary amount' },
      ],
    },
    answer: { correct: ['a', 'b'] },
    explanation:
      'A row-level policy filters which rows a session can read, and a role that reaches only one department view limits the clerk to that view. A longer password strengthens sign-in but does not scope data, a backup keeps a copy rather than restricting access, and encrypting the amount hides values without limiting the rows.',
    acronyms: [],
    searchTerm: 'row level security department',
    status: 'approved',
  },
  {
    id: 'ds2-fx-buckets-001',
    exam: 'DS0-002',
    source: 'ours',
    type: 'pbq-buckets',
    objectiveIds: ['1.2'],
    difficulty: 1,
    pbqWeight: 2,
    stem: 'Sort each SQL statement into the language subtype it belongs to.',
    payload: {
      buckets: [
        { id: 'ddl', text: 'DDL' },
        { id: 'dml', text: 'DML' },
      ],
      items: [
        { id: 'i1', text: '`CREATE TABLE orders (id INT);`' },
        { id: 'i2', text: '`INSERT INTO orders VALUES (1);`' },
        { id: 'i3', text: '`ALTER TABLE orders ADD COLUMN note TEXT;`' },
      ],
    },
    answer: { placements: { i1: 'ddl', i2: 'dml', i3: 'ddl' } },
    explanation:
      '`CREATE` and `ALTER` change the shape of the database, so they are DDL. `INSERT` changes the rows inside a table, so it is DML.',
    acronyms: ['DDL', 'DML'],
    status: 'approved',
  },
  {
    id: 'ds2-fx-order-001',
    exam: 'DS0-002',
    source: 'ours',
    type: 'pbq-order',
    objectiveIds: ['5.1'],
    difficulty: 2,
    pbqWeight: 3,
    stem: 'Place the steps of a test restore in the order they must run.',
    payload: {
      steps: [
        { id: 's1', text: 'Pick a restore point from the backup catalog' },
        { id: 's2', text: 'Restore the full backup to the test instance' },
        { id: 's3', text: 'Apply the differential and log backups up to that point' },
        { id: 's4', text: 'Run a row-count and checksum check against the source' },
      ],
    },
    answer: { order: ['s1', 's2', 's3', 's4'] },
    explanation:
      'Choose the point first, restore the full copy, then apply the later backups that reach the chosen point, and only then check the result. A check before the extra backups would test an incomplete copy.',
    acronyms: [],
    status: 'approved',
  },
];

export default dataSysFixtureQuestions;
