import type { Question } from '../../domain/types';

// Original questions written for this project. This fixed set backs the unit and e2e tests
// (VITE_BANK=fixture), so the shipped 220-1202 bank can grow without changing them.
export const aplus2FixtureQuestions: Question[] = [
  {
    id: 'a2-fx-mcq-001',
    exam: '220-1202',
    source: 'ours',
    type: 'mcq-single',
    objectiveIds: ['1.1'],
    difficulty: 1,
    stem: 'A user moves a database file from a Windows workstation to a Linux server and the file becomes unreadable on the server. Which file system on the source most likely caused this?',
    payload: {
      options: [
        { id: 'a', text: 'New Technology File System (NTFS)' },
        { id: 'b', text: 'Fourth extended filesystem (ext4)' },
        { id: 'c', text: 'Apple File System (APFS)' },
        { id: 'd', text: 'Extended File Allocation Table (exFAT)' },
      ],
    },
    answer: { correct: ['a'] },
    explanation:
      'NTFS records permissions and ownership that Linux reads with its own rules, so a file copied straight from an NTFS volume can lose access. ext4 and APFS are the Linux and macOS formats, and exFAT is the format designed to move between systems.',
    acronyms: ['NTFS', 'ext4', 'APFS', 'exFAT'],
    searchTerm: 'NTFS ext4 file copy permissions',
    status: 'approved',
  },
  {
    id: 'a2-fx-mcq-002',
    exam: '220-1202',
    source: 'ours',
    type: 'mcq-multi',
    objectiveIds: ['2.5'],
    difficulty: 2,
    stem: 'A staff member gets a call from someone who claims to be from the bank. Which TWO details show a social engineering attempt?',
    payload: {
      options: [
        { id: 'a', text: 'The caller asks for the one-time code that just arrived by text' },
        { id: 'b', text: 'The caller uses the bank name but cannot say which card ends in the last four digits' },
        { id: 'c', text: 'The caller reads out a case number from the bank web site' },
        { id: 'd', text: 'The caller offers to call back on the number printed on the card' },
        { id: 'e', text: 'The caller greets the staff member by name from the company directory' },
      ],
    },
    answer: { correct: ['a', 'b'] },
    explanation:
      'A real bank never asks for a one-time code, and it can name the account it is calling about. Offering to call the printed number is a safe step, and a case number and a name from the directory are easy to learn.',
    acronyms: [],
    searchTerm: 'vishing one-time code request',
    status: 'approved',
  },
  {
    id: 'a2-fx-order-001',
    exam: '220-1202',
    source: 'ours',
    type: 'pbq-order',
    objectiveIds: ['2.6'],
    difficulty: 2,
    pbqWeight: 4,
    stem: 'Put the malware removal steps in the order they run on a home office Windows PC.',
    payload: {
      steps: [
        { id: 's1', text: 'Confirm the symptoms and quarantine the PC from the network' },
        { id: 's2', text: 'Turn off System Restore and update the anti-malware definitions' },
        { id: 's3', text: 'Scan in safe mode and remove what the scan finds' },
        { id: 's4', text: 'Turn System Restore back on, create a restore point and brief the user' },
      ],
    },
    answer: { order: ['s1', 's2', 's3', 's4'] },
    explanation:
      'The work starts by confirming the infection and cutting the network path. System Restore is disabled so the malware cannot hide in a restore point, then the definitions are current before the scan. The scan runs in safe mode, and the last step restores protection and explains the cause to the user.',
    partExplanations: {
      '0': 'Verification and quarantine stop the spread and confirm the fault.',
      '1': 'Restore points are cleared first, so the scan cannot be undone by a rollback.',
      '2': 'The scan runs with current definitions and fewer running services.',
      '3': 'Protection returns and the user learns how the infection started.',
    },
    acronyms: [],
    searchTerm: 'SOHO malware removal steps',
    status: 'approved',
  },
  {
    id: 'a2-fx-config-001',
    exam: '220-1202',
    source: 'ours',
    type: 'pbq-config',
    objectiveIds: ['4.2'],
    difficulty: 2,
    pbqWeight: 3,
    stem: 'Set each change to the change type that fits the request.',
    payload: {
      fields: [
        {
          id: 'printer',
          label: 'Swap a failed printer for the spare model already imaged and tested for this site',
          options: [
            { id: 'standard', text: 'Standard change' },
            { id: 'normal', text: 'Normal change' },
            { id: 'emergency', text: 'Emergency change' },
          ],
        },
        {
          id: 'outage',
          label: 'Replace the file server disk array during a full outage tonight, with no test bed left',
          options: [
            { id: 'standard', text: 'Standard change' },
            { id: 'normal', text: 'Normal change' },
            { id: 'emergency', text: 'Emergency change' },
          ],
        },
      ],
    },
    answer: { values: { printer: 'standard', outage: 'emergency' } },
    explanation:
      'A pre-approved swap of a known model on a tested image is a standard change. A fix that must run tonight, outside the normal window and without a test, is an emergency change, and it still needs a rollback plan and a record after the fact.',
    partExplanations: {
      printer: 'A repeated, pre-approved task with a tested image is a standard change.',
      outage: 'Urgent work outside the window with no test path is an emergency change.',
    },
    acronyms: [],
    searchTerm: 'standard versus emergency change',
    status: 'approved',
  },
];

export default aplus2FixtureQuestions;
