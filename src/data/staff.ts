import type { StaffEntry } from './types';

export const STAFF: StaffEntry[] = [
  {
    code: 'ND-01',
    name: 'M.',
    status: 'Missing',
    log: [
      { at: '04:43', text: 'Queue cleared.' },
      { at: '04:44', text: 'Sign-out pending.' },
      { at: '04:45', text: 'File changed.' },
    ],
  },
  {
    code: 'ND-02',
    name: 'J.',
    status: 'Missing',
    log: [
      { at: '02:31', text: 'Letter 3 approved.' },
      { at: '02:34', text: 'Letter 3 on air.' },
      { at: '02:34', text: 'Reply received.' },
      { at: '04:45', text: 'File changed.' },
    ],
  },
  {
    code: 'ND-03',
    name: 'S.',
    status: 'Missing',
    log: [
      { at: '01:00', text: 'Signed in: Sara Kim.' },
      { at: '03:12', text: 'Chat: name requested.' },
      { at: '03:12', text: 'Chat: reply sent.' },
      { at: '04:45', text: 'File changed.' },
    ],
  },
  {
    code: 'ND-04',
    name: 'D.',
    status: 'Missing',
    log: [
      { at: '03:49', text: 'Inbox position: up.' },
      { at: '03:50', text: 'Letter 12 re-opened.' },
      { at: '03:51', text: 'Letter 12 received.' },
      { at: '04:45', text: 'File changed.' },
    ],
  },
  {
    code: 'ND-05',
    name: 'K.',
    status: 'Missing',
    log: [
      { at: '02:14', text: 'Desk mic: red.' },
      { at: '02:14', text: 'Desk mic: red.' },
      { at: '02:15', text: 'Letter 9 on air.' },
      { at: '04:45', text: 'File changed.' },
    ],
  },
  {
    code: 'ND-06',
    name: 'R.',
    status: 'Missing',
    log: [
      { at: '04:39', text: 'Letter 22 opened.' },
      { at: '04:41', text: 'Letter 22 approved.' },
      { at: '04:44', text: 'Sign-out: none.' },
    ],
  },
];
