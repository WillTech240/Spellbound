export const wordsByDifficulty = {
  easy: [
    ['cat', 'dog', 'sun'],
    ['run', 'egg', 'big'],
    ['red', 'cup', 'hat'],
    ['pen', 'joy', 'sky'],
    ['fly', 'ice', 'key'],
    ['toy', 'bed', 'sit'],
    ['car', 'bus', 'map'],
    ['ant', 'leg', 'arm'],
    ['lip', 'top', 'hot'],
    ['win', 'fun', 'sad'],
    ['wet', 'dry', 'low'],
    ['cry', 'eat', 'get'],
    ['man', 'boy', 'girl'],
    ['mom', 'dad', 'son'],
    ['one', 'two', 'ten']
  ],
  medium: [
    ['apple', 'happy', 'water'],
    ['table', 'music', 'smile'],
    ['earth', 'light', 'dream'],
    ['quiet', 'ocean', 'friend'],
    ['school', 'purple', 'window'],
    ['orange', 'yellow', 'summer'],
    ['winter', 'spring', 'family'],
    ['person', 'animal', 'planet'],
    ['country', 'flower', 'forest'],
    ['mountain', 'river', 'island'],
    ['pretty', 'little', 'early'],
    ['always', 'never', 'often'],
    ['because', 'through', 'thought'],
    ['example', 'special', 'another'],
    ['believe', 'picture', 'journey']
  ],
  hard: [
    ['beautiful', 'knowledge', 'challenge'],
    ['curiosity', 'environment', 'extraordinary'],
    ['phenomenon', 'conscience', 'rhythm'],
    ['accommodation', 'bureaucracy', 'entrepreneur'],
    ['onomatopoeia', 'photosynthesis', 'psychology'],
    ['architecture', 'metamorphosis', 'juxtaposition'],
    ['ubiquitous', 'serendipity', 'ephemeral'],
    ['quintessential', 'garrulous', 'idiosyncrasy'],
    ['magnanimous', 'perspicacious', 'pulchritudinous'],
    ['cacophony', 'epiphany', 'labyrinth'],
    ['mellifluous', 'nefarious', 'obfuscate'],
    ['paradigm', 'sycophant', 'vicarious'],
    ['zephyr', 'anachronism', 'belligerent'],
    ['circumlocution', 'deleterious', 'enervate'],
    ['facetious', 'gregarious', 'hegemony']
  ],
};

export type Difficulty = keyof typeof wordsByDifficulty;

export const createBlanks = (word: string, difficulty: Difficulty): (string | null)[] => {
  const letters = word.split('');
  let blankCount;
  
  switch (difficulty) {
    case 'easy':
      blankCount = Math.max(1, Math.floor(word.length * 0.3));
      break;
    case 'medium':
      blankCount = Math.max(1, Math.floor(word.length * 0.5));
      break;
    case 'hard':
      blankCount = Math.max(2, Math.floor(word.length * 0.7));
      break;
    default:
      blankCount = 1;
  }
  
  const result: (string | null)[] = [...letters];
  const indices = Array.from(Array(word.length).keys());
  
  // Shuffle indices to pick random letters to hide
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  for (let i = 0; i < blankCount; i++) {
    if (indices[i] !== undefined) {
      result[indices[i]] = null; // null represents a blank
    }
  }

  // Ensure at least one letter is visible
  if (result.every(l => l === null)) {
    const randomIdx = Math.floor(Math.random() * word.length);
    result[randomIdx] = letters[randomIdx];
  }
  
  // Ensure not all letters are visible
  if (result.every(l => l !== null)) {
      result[indices[0]] = null;
  }

  return result;
};