// The offer email: the first thing a new visitor sees. It tells them who they are and what to do,
// in the station's own voice. Plain, calm, nothing explained (copy.md).
export const OFFER = {
  mailbox: 'Mail',
  inboxLabel: 'Inbox',
  unread: '1 unread',
  time: '23:41',
  compose: 'Compose',
  star: 'Star',
  search: 'Search mail',
  account: 'Account',
  folders: { inbox: 'Inbox', starred: 'Starred', sent: 'Sent', drafts: 'Drafts', trash: 'Trash' },
  empty: 'Nothing here.',
  toMe: 'to me',
  reply: 'Reply',
  forward: 'Forward',
  deactivated: 'deactivated',
  from: 'Night Signal FM, People Team',
  fromAddress: 'people@nightsignal.fm',
  to: 'you',
  sent: 'Today, 23:41',
  subject: 'Your first night shift is tonight',
  preview: 'You start on the night desk at 01:00.',
  labels: { from: 'From', to: 'To', sent: 'Sent' },
  body: [
    'Hi,',
    'Welcome to Night Signal FM. You start tonight on the night desk, from 01:00 to 04:44.',
    'The work is simple. Listener letters come in during the overnight show. You read each one and choose which ones go on air.',
    'Before your shift, confirm your details on the staff portal. Your desk code is {desk}.',
    'The last night desk said they would send you their notes. Please read them before your first letter.',
    'See you on the air.',
  ],
  signature: ['People Team', 'Night Signal FM'],
  openPortal: 'Open the staff portal',
  visitSite: 'Visit the station site first',
} as const;

/**
 * The offer email on a return visit (a shift ended here before). Same sender, a later time, a reply-style subject,
 * details already confirmed. One line about the last night desk depends on how that shift ended. Never shown on a first visit or with ?press=1.
 */
export const OFFER_RETURN = {
  time: '23:52',
  sent: 'Today, 23:52',
  subject: 'Re: Your first night shift',
  preview: 'Your details are already confirmed.',
  body: [
    'Hi,',
    'You start tonight on the night desk, from 01:00 to 04:44. Your details are already confirmed.',
    'Your desk code is {desk}. It is the same code as before.',
    '{last}',
    'See you on the air.',
  ],
  last: {
    missing: 'The last night desk has not signed out.',
    home: 'The last night desk signed out at 04:45.',
    deadair: 'The last night desk signed out. The slot was empty until morning.',
  },
} as const;
