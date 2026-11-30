import type { LadderLine } from './types';

// L0-L5 from docs/game-design.md v5. Every line mentions the station or the desk (rule R2 always applies).
// L5 is stamped with the shift clock when it is sent.
// L5 text is not given in the design doc; written here, change freely.
export const LADDER: LadderLine[] = [
  {
    level: 0,
    sender: 'Anonymous',
    sentFrom: 'Northside',
    text: "Hello to whoever is up at the station at this hour. I listen every night. I'm not sure anyone reads these.",
  },
  {
    level: 1,
    sender: 'Anonymous',
    sentFrom: 'Downtown',
    text: "A person in a yellow coat went in the station's side door at ten to one. I waved. They didn't wave back.",
  },
  {
    level: 2,
    sender: 'Anonymous',
    sentFrom: 'Hale St area',
    text: 'The last 2 bus is empty except for the one from the station in the yellow coat. They get off at Hale & 9th.',
  },
  {
    level: 3,
    sender: 'Anonymous',
    sentFrom: 'Hale St',
    text: 'There is a grey cat in the window of 4B. {cat} has been waiting up for the night desk.',
  },
  {
    level: 4,
    sender: 'Anonymous',
    sentFrom: '212 Hale St',
    text: "The key was under the mat. I let myself in while you were at the desk. {cat} didn't mind. Nobody will notice for a few days.",
  },
  {
    level: 5,
    sender: '{name}',
    sentFrom: '212 Hale St, Apt 4B',
    text: 'I am writing to the night desk from my kitchen. {cat} is asleep on the sill. Please read this one tonight. {name}',
  },
];
