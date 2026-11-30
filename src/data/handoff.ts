import type { HandoffDoc } from './types';

export const HANDOFF: HandoffDoc = {
  title: 'Night desk handoff, from R. (ND-06)',
  normal: [
    'Shift 01:00-04:44.',
    'Approve sends a letter to the slot. Reject archives it.',
    'Vic needs a letter in the slot when the bar runs out. If it is empty, he picks one himself. He never picks a good one.',
    'Dana produces. Theo is engineering. The desk mic is always on (Theo can\'t fix it).',
  ],
  rulesHeading: "Stuff the manual doesn't cover",
  rules: [
    { id: 'R1', text: 'Read every letter with your cursor on it. Some lines only say what they say when you\'re looking.' },
    { id: 'R2', text: "If a letter mentions the desk, whoever is at it, or anyone at the station, reject it. Listeners don't know we exist." },
    {
      id: 'R3',
      text: "Letters sent between 03:00 and 03:33 aren't from listeners. Reject. Some will be from people you want to believe.",
      comment: { by: 'R.', text: 'My sister wrote at 03:12. It wasn\'t her.', stamp: 'last-shift' },
    },
    { id: 'R4', text: "Don't go back up the inbox. If you see the same letter twice, the second one isn't the same letter." },
    {
      id: 'R5',
      text: 'Keep the desk quiet. They listen to the show, and the mic is on.',
      comment: { by: 'R.', text: 'Slow hands. I mean it.', stamp: 'last-shift' },
    },
    { id: 'R6', text: "Nobody at the station will ask your name in chat. They know it. If someone asks, don't answer." },
    {
      id: 'R7',
      text: 'Vic is nice.',
      struck: true,
      comment: { by: 'R.', text: 'Vic reads whatever you give him. He likes the wrong ones better.', stamp: 'last-shift' },
    },
    { id: 'R8', text: "If a letter comes from your address, it isn't from you. Don't approve it. Then sign out, even if it isn't 04:44." },
    { id: 'R9', text: 'Sign out before 04:45. If the clock reaches 04:45, you will not be signing out.' },
  ],
  finalComment: { by: 'R.', text: "You're doing fine.", stamp: 'tonight-01:00' },
};
