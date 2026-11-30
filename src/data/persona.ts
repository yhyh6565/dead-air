import type { Persona, PersonaField } from './types';

export const PERSONA_FIELDS: PersonaField[] = [
  { id: 'name', label: 'Preferred name', value: 'Jamie', editable: true },
  { id: 'desk', label: 'Desk code', value: 'ND-07', editable: false },
  { id: 'address', label: 'Address', value: '212 Hale Street, Apt 4B', editable: false },
  { id: 'commute', label: 'Commute', value: 'Last Line 2 bus. Gets off at Hale & 9th.', editable: false },
  { id: 'cat', label: 'Lives with: a grey cat. Name', value: 'Miso', editable: true },
  {
    id: 'coat',
    label: 'Uniform note',
    value: 'Wear your own coat. (On file from interview: yellow raincoat.)',
    editable: false,
  },
  { id: 'key', label: 'Spare key', value: 'Under the mat at 4B, per your interview form.', editable: false },
  { id: 'emergency', label: 'Emergency contact', value: 'None on file.', editable: false },
  { id: 'start', label: 'Start', value: 'Tonight, 01:00', editable: false },
];

export const DEFAULT_PERSONA: Persona = {
  name: 'Jamie',
  desk: 'ND-07',
  address: '212 Hale Street, Apt 4B',
  commute: 'Last Line 2 bus to Hale & 9th',
  cat: 'Miso',
  coat: 'yellow raincoat',
  key: 'under the mat',
  emergency: 'none on file',
  start: '01:00',
};
