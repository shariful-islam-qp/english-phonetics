// The small set of sounds used by the app (General American).
// A word is always a prefix + a phonetic. Both can be one letter or several.
// Row: id (also used in audio file names), IPA, letters, example word, its picture,
// and the example's IPA when it is not one of the words in words.js.
const row = ([id, ipa, letter, example, picture, exampleIpa]) => ({ id, ipa, letter, example, picture, exampleIpa });

// What a child starts from. The id is the spelling.
export const phonetics = [
  ['e', 'i'], ['o', 'oʊ'], ['y', 'aɪ'],
  ['at', 'æt'], ['an', 'æn'], ['ap', 'æp'], ['ag', 'æɡ'], ['ad', 'æd'],
  ['ed', 'ɛd'], ['en', 'ɛn'], ['et', 'ɛt'],
  ['ig', 'ɪɡ'], ['in', 'ɪn'], ['ip', 'ɪp'], ['it', 'ɪt'],
  ['ot', 'ɑt'], ['op', 'ɑp'], ['og', 'ɔɡ'], ['ox', 'ɑks'],
  ['un', 'ʌn'], ['up', 'ʌp'], ['ug', 'ʌɡ'], ['ut', 'ʌt'],
  ['ee', 'i'], ['ar', 'ɑr'], ['ow', 'aʊ'], ['ing', 'ɪŋ'], ['all', 'ɔl'],
].map(([id, ipa]) => ({ id, ipa, letter: id }));

// What a child adds in front.
export const prefixes = [
  ['b', 'b', 'b', 'bat', '🦇'],
  ['k', 'k', 'c', 'cat', '🐱'],
  ['d', 'd', 'd', 'dog', '🐕'],
  ['f', 'f', 'f', 'fog', '🌫️'],
  ['g', 'ɡ', 'g', 'goat', '🐐', 'ɡˈoʊt'],
  ['h', 'h', 'h', 'hat', '🎩'],
  ['jh', 'dʒ', 'j', 'jet', '✈️'],
  ['l', 'l', 'l', 'lip', '👄'],
  ['m', 'm', 'm', 'map', '🗺️'],
  ['n', 'n', 'n', 'nut', '🥜'],
  ['p', 'p', 'p', 'pig', '🐷'],
  ['r', 'r', 'r', 'rat', '🐀'],
  ['s', 's', 's', 'sun', '☀️'],
  ['t', 't', 't', 'ten', '🔟'],
  ['v', 'v', 'v', 'van', '🚐'],
  ['w', 'w', 'w', 'web', '🕸️', 'wˈɛb'],
  ['z', 'z', 'z', 'zebra', '🦓', 'zˈibrə'],
  ['sh', 'ʃ', 'sh', 'ship', '🚢'],
  ['ch', 'tʃ', 'ch', 'chip', '🍟'],
  ['thr', 'θr', 'thr', 'three', '3️⃣'],
  ['kr', 'kr', 'cr', 'cry', '😭'],
  ['fl', 'fl', 'fl', 'fly', '🪰'],
  ['fr', 'fr', 'fr', 'frog', '🐸'],
  ['sk', 'sk', 'sk', 'sky', '🌤️'],
  ['st', 'st', 'st', 'star', '⭐'],
  ['tr', 'tr', 'tr', 'tree', '🌳'],
].map(row);

// Taught in the Letters game, but not used to make words.
export const vowels = [
  ['ae', 'æ', 'a', 'cat', '🐱'],
  ['eh', 'ɛ', 'e', 'hen', '🐔'],
  ['ih', 'ɪ', 'i', 'pig', '🐷'],
  ['aa', 'ɑ', 'o', 'pot', '🍲'],
  ['ah', 'ʌ', 'u', 'cup', '☕'],
].map(row);
export const extraLetters = [
  ['k', 'k', 'k', 'king', '👑'], // c and k share one sound
  ['kw', 'kw', 'q', 'queen', '👸', 'kwˈin'],
  ['ks', 'ks', 'x', 'fox', '🦊'],
  ['y', 'j', 'y', 'yo-yo', '🪀', 'jˈoʊjoʊ'],
].map(row);

const one = (s) => s.letter.length === 1;
export const alphabet = [...vowels, ...prefixes.filter(one), ...extraLetters]
  .sort((a, b) => a.letter.localeCompare(b.letter));
export const letterGroups = prefixes.filter((s) => !one(s));
