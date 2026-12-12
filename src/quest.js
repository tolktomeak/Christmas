export const questSteps = ['gift', 'memory', 'catch', 'puzzle', 'tree'];
export const clues = [
  { word: 'THE', title: 'Every good surprise starts somewhere.', note: 'You found the first word. The next one is hiding among familiar faces.', label: 'The first spark' },
  { word: 'BEST', title: 'Some moments are better together.', note: 'A little memory, a little smile. Now collect enough starlight to keep the magic going.', label: 'A shared memory' },
  { word: 'GIFT', title: 'You caught a little Christmas magic.', note: 'Keep this word safe. There is a familiar picture waiting to be put back together.', label: 'A handful of joy' },
  { word: 'IS', title: 'All the little pieces belong.', note: 'One word left. Bring six wishes to life and the tree will show you the way.', label: 'The bigger picture' },
  { word: 'YOU', title: 'One last word. Someone very special.', note: 'All five words are yours. Put them together and open what has been waiting for you.', label: 'A wish for you' },
];

export const SAVE_KEY = 'little-winter-quest-v1';
export function readJourney() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data || !Number.isInteger(data.completed) || data.completed < 0 || data.completed > 5) return {};
    const completed = data.completed;
    const nextStage = questSteps[completed] || 'surprise';
    const allowed = [nextStage, ...(completed ? ['reward'] : []), ...(completed === 5 ? ['surprise', 'card', 'album'] : [])];
    return {
      completed,
      stage: allowed.includes(data.stage) ? data.stage : nextStage,
      name: typeof data.name === 'string' ? data.name.slice(0, 40) : '',
      sound: data.sound !== false,
      memories: Array.isArray(data.memories) ? [...new Set(data.memories.filter(i => Number.isInteger(i) && i >= 0 && i < 5))] : [],
    };
  } catch { return {}; }
}
