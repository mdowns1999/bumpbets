// Same shape as GET /api/questions, used ONLY by the dev mock API (mockServer.js),
// so screens can be built before the real API is up. The production app always
// loads questions from the server.
//
// There is deliberately NO `actual` field here. The answer key lives only in
// bumpbets-api. Never add it to this repo.
export const MOCK_QUESTIONS = [
  {
    id: 'heartRate', order: 1, title: "Baby's heart rate",
    prompt: "What was baby's heart rate?",
    options: [
      { value: 'above150', label: 'Above 150 bpm', indicates: 'girl' },
      { value: 'below150', label: 'Below 150 bpm', indicates: 'boy' },
    ],
  },
  {
    id: 'morningSickness', order: 2, title: 'Morning sickness',
    prompt: 'Did mom have morning sickness?',
    options: [
      { value: 'yes', label: 'Yes', indicates: 'girl' },
      { value: 'no', label: 'No', indicates: 'boy' },
    ],
  },
  {
    id: 'skin', order: 3, title: 'Skin',
    prompt: "How has mom's skin been?",
    options: [
      { value: 'soft', label: 'Soft', indicates: 'girl' },
      { value: 'dry', label: 'Dry', indicates: 'boy' },
    ],
  },
  {
    id: 'cravings', order: 4, title: 'Food cravings',
    prompt: 'What has mom been craving?',
    options: [
      { value: 'sweet', label: 'Sweet', indicates: 'girl' },
      { value: 'salty', label: 'Salty', indicates: 'boy' },
    ],
  },
  {
    id: 'acne', order: 5, title: 'Acne',
    prompt: 'Has mom had pregnancy acne?',
    options: [
      { value: 'yes', label: 'Yes', indicates: 'girl' },
      { value: 'no', label: 'No', indicates: 'boy' },
    ],
  },
  {
    id: 'moody', order: 6, title: 'Moody',
    prompt: 'Has mom been moody?',
    options: [
      { value: 'yes', label: 'Yes', indicates: 'girl' },
      { value: 'no', label: 'No', indicates: 'boy' },
    ],
  },
  {
    id: 'handTest', order: 7, title: 'Hand test',
    prompt: 'Hand test: how did mom show her hands?',
    blurb: 'Ask mom to show you her hands without thinking about it.',
    options: [
      { value: 'palmsUp', label: 'Palms up', indicates: 'girl' },
      { value: 'palmsDown', label: 'Palms down', indicates: 'boy' },
    ],
  },
  {
    id: 'heartburn', order: 8, title: 'Heartburn',
    prompt: 'Has mom had heartburn?',
    options: [
      { value: 'yes', label: 'Yes', indicates: 'girl' },
      { value: 'no', label: 'No', indicates: 'boy' },
    ],
  },
  {
    id: 'ringTest', order: 9, title: 'Ring test',
    prompt: 'Ring test: how did the ring swing?',
    blurb: "A ring on a string is dangled over mom's belly.",
    options: [
      { value: 'circle', label: 'In a circle', indicates: 'girl' },
      { value: 'line', label: 'In a line', indicates: 'boy' },
    ],
  },
  {
    id: 'momIntuition', order: 10, title: "Mom's intuition",
    prompt: "What does mom's gut say?",
    options: [
      { value: 'girl', label: 'Girl', indicates: 'girl' },
      { value: 'boy', label: 'Boy', indicates: 'boy' },
    ],
  },
  {
    id: 'dadIntuition', order: 11, title: "Dad's intuition",
    prompt: "What does dad's gut say?",
    options: [
      { value: 'girl', label: 'Girl', indicates: 'girl' },
      { value: 'boy', label: 'Boy', indicates: 'boy' },
    ],
  },
];
