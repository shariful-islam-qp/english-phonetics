// The small set of sounds used by the app (General American).
// A word is always a prefix + a phonetic. Both can be one letter or several.
// Row: id (also used in audio file names), IPA, letters, example word, its picture,
// and the example's IPA when it is not one of the words in words.js.
const row = ([id, ipa, letter, example, picture, exampleIpa]) => ({ id, ipa, letter, example, picture, exampleIpa });

// What a child starts from. The id is the spelling, so one spelling can have only one sound here.
// Grouped by the vowel it starts with, so the picker stays small ("y" sounds like a long i).
export const phoneticGroups = Object.entries({
  a: [
    ['at', 'æt'], ['an', 'æn'], ['ap', 'æp'], ['ag', 'æɡ'], ['ad', 'æd'], ['am', 'æm'], ['ab', 'æb'],
    ['ack', 'æk'], ['ash', 'æʃ'], ['and', 'ænd'], ['amp', 'æmp'],
    ['ake', 'eɪk'], ['ame', 'eɪm'], ['ate', 'eɪt'], ['ave', 'eɪv'], ['ace', 'eɪs'], ['ape', 'eɪp'],
    ['ay', 'eɪ'], ['ain', 'eɪn'], ['ail', 'eɪl'],
    ['ar', 'ɑr'], ['art', 'ɑrt'], ['air', 'ɛr'], ['all', 'ɔl'], ['aw', 'ɔ'],
  ],
  e: [
    ['e', 'i'], ['ed', 'ɛd'], ['en', 'ɛn'], ['et', 'ɛt'], ['ell', 'ɛl'], ['est', 'ɛst'],
    ['ee', 'i'], ['ea', 'i'], ['eep', 'ip'], ['eet', 'it'], ['eel', 'il'], ['ew', 'u'],
  ],
  i: [
    ['ig', 'ɪɡ'], ['in', 'ɪn'], ['ip', 'ɪp'], ['it', 'ɪt'], ['ick', 'ɪk'], ['ill', 'ɪl'], ['ish', 'ɪʃ'], ['ix', 'ɪks'],
    ['ing', 'ɪŋ'], ['ink', 'ɪŋk'],
    ['ice', 'aɪs'], ['ide', 'aɪd'], ['ike', 'aɪk'], ['ine', 'aɪn'], ['ite', 'aɪt'], ['ive', 'aɪv'],
    ['ie', 'aɪ'], ['ight', 'aɪt'], ['y', 'aɪ'], ['irt', 'ɜrt'],
  ],
  o: [
    ['o', 'oʊ'], ['ot', 'ɑt'], ['op', 'ɑp'], ['og', 'ɔɡ'], ['ox', 'ɑks'], ['ock', 'ɑk'], ['ong', 'ɔŋ'],
    ['oat', 'oʊt'], ['oast', 'oʊst'], ['oe', 'oʊ'], ['one', 'oʊn'], ['ose', 'oʊz'], ['ole', 'oʊl'],
    ['oo', 'u'], ['oon', 'un'], ['oot', 'ut'], ['ool', 'ul'], ['ook', 'ʊk'],
    ['ow', 'aʊ'], ['own', 'aʊn'], ['ouse', 'aʊs'], ['oy', 'ɔɪ'], ['oin', 'ɔɪn'], ['orn', 'ɔrn'],
  ],
  u: [
    ['un', 'ʌn'], ['up', 'ʌp'], ['ug', 'ʌɡ'], ['ut', 'ʌt'], ['um', 'ʌm'], ['ub', 'ʌb'],
    ['uck', 'ʌk'], ['ump', 'ʌmp'], ['ush', 'ʌʃ'], ['urse', 'ɜrs'], ['ue', 'u'],
  ],
}).map(([letter, list]) => ({ letter, phonetics: list.map(([id, ipa]) => ({ id, ipa, letter: id })) }));
export const phonetics = phoneticGroups.flatMap((g) => g.phonetics);

// What a child adds in front.
export const prefixes = [
  ['b', 'b', 'b', 'bat', '🦇'],
  ['k', 'k', 'c', 'cat', '🐱'],
  ['d', 'd', 'd', 'dog', '🐕'],
  ['f', 'f', 'f', 'fog', '🌫️'],
  ['g', 'ɡ', 'g', 'goat', '🐐'],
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
  ['y', 'j', 'y', 'yo-yo', '🪀', 'jˈoʊjoʊ'],
  ['z', 'z', 'z', 'zebra', '🦓', 'zˈibrə'],
  ['sh', 'ʃ', 'sh', 'ship', '🚢'],
  ['ch', 'tʃ', 'ch', 'chip', '🍟'],
  ['th', 'θ', 'th', 'think', '🤔'],
  ['wh', 'w', 'wh', 'wheel', '🛞'],
  ['ph', 'f', 'ph', 'phone', '📱'],
  ['thr', 'θr', 'thr', 'three', '3️⃣'],
  ['bl', 'bl', 'bl', 'black', '⬛'],
  ['br', 'br', 'br', 'brush', '🪥'],
  ['kl', 'kl', 'cl', 'clock', '🕐'],
  ['kr', 'kr', 'cr', 'cry', '😭'],
  ['dr', 'dr', 'dr', 'drum', '🥁'],
  ['fl', 'fl', 'fl', 'fly', '🪰'],
  ['fr', 'fr', 'fr', 'frog', '🐸'],
  ['gl', 'ɡl', 'gl', 'glue', '🧴'],
  ['gr', 'ɡr', 'gr', 'grape', '🍇'],
  ['pl', 'pl', 'pl', 'plate', '🍽️'],
  ['pr', 'pr', 'pr', 'price', '💲'],
  ['sk', 'sk', 'sk', 'sky', '🌤️'],
  ['sl', 'sl', 'sl', 'slide', '🛝'],
  ['sm', 'sm', 'sm', 'smart', '🤓'],
  ['sn', 'sn', 'sn', 'snake', '🐍'],
  ['sp', 'sp', 'sp', 'spoon', '🥄'],
  ['spr', 'spr', 'spr', 'spring', '🌷'],
  ['st', 'st', 'st', 'star', '⭐'],
  ['str', 'str', 'str', 'strong', '💪'],
  ['sw', 'sw', 'sw', 'sweet', '🍬'],
  ['tr', 'tr', 'tr', 'tree', '🌳'],
  ['tw', 'tw', 'tw', 'twig', '🌿'],
  ['kw', 'kw', 'qu', 'quack', '🦆'],
  ['skr', 'skr', 'scr', 'scrub', '🧽'],
  ['spl', 'spl', 'spl', 'splash', '💦'],
  ['shr', 'ʃr', 'shr', 'shrink', '🤏'],
  ['kn', 'n', 'kn', 'knot', '🪢'],
  ['wr', 'r', 'wr', 'write', '✍️'],
].map(row);

// Taught in the Letters game, but not used to make words.
export const vowels = [
  ['ae', 'æ', 'a', 'cat', '🐱'],
  ['eh', 'ɛ', 'e', 'hen', '🐔'],
  ['ih', 'ɪ', 'i', 'pig', '🐷'],
  ['aa', 'ɑ', 'o', 'pot', '🍲'],
  ['ah', 'ʌ', 'u', 'cup', '☕'],
].map(row);
// Vowel letters that make one sound together. The same letters can have two sounds (moon, book), so ids differ.
export const vowelTeams = [
  ['ai', 'eɪ', 'ai', 'rain', '🌧️'],
  ['ay', 'eɪ', 'ay', 'day', '🌅'],
  ['eigh', 'eɪ', 'eigh', 'eight', '8️⃣', 'ˈeɪt'],
  ['ee', 'i', 'ee', 'bee', '🐝'],
  ['ea', 'i', 'ea', 'sea', '🏖️'],
  ['ea2', 'ɛ', 'ea', 'bread', '🥖', 'brˈɛd'],
  ['ey', 'i', 'ey', 'key', '🔑', 'kˈi'],
  ['ie', 'aɪ', 'ie', 'pie', '🥧'],
  ['igh', 'aɪ', 'igh', 'light', '💡'],
  ['oa', 'oʊ', 'oa', 'boat', '⛵'],
  ['oe', 'oʊ', 'oe', 'toe', '🦶'],
  ['ow2', 'oʊ', 'ow', 'snow', '❄️', 'snˈoʊ'],
  ['eau', 'oʊ', 'eau', 'chateau', '🏰', 'ʃætˈoʊ'],
  ['oo', 'u', 'oo', 'moon', '🌙'],
  ['oo2', 'ʊ', 'oo', 'book', '📖'],
  ['ew', 'u', 'ew', 'new', '🆕'],
  ['ue', 'u', 'ue', 'blue', '💙'],
  ['ui', 'u', 'ui', 'fruit', '🍎', 'frˈut'],
  ['au', 'ɔ', 'au', 'sauce', '🍝', 'sˈɔs'],
  ['aw', 'ɔ', 'aw', 'paw', '🐾'],
  ['ou', 'aʊ', 'ou', 'house', '🏠'],
  ['ow', 'aʊ', 'ow', 'cow', '🐄'],
  ['oi', 'ɔɪ', 'oi', 'coin', '🪙'],
  ['oy', 'ɔɪ', 'oy', 'toy', '🧸'],
  ['ar', 'ɑr', 'ar', 'car', '🚗'],
  ['or', 'ɔr', 'or', 'corn', '🌽'],
  ['er', 'ɜr', 'er', 'tiger', '🐯', 'tˈaɪɡər'],
  ['ir', 'ɜr', 'ir', 'shirt', '👕'],
  ['ur', 'ɜr', 'ur', 'nurse', '👩‍⚕️'],
  ['air', 'ɛr', 'air', 'chair', '🪑'],
  ['ear', 'ɪr', 'ear', 'ear', '👂', 'ˈɪr'],
].map(row);
export const extraLetters = [
  ['k', 'k', 'k', 'king', '🤴'], // c and k share one sound
  ['kw', 'kw', 'q', 'queen', '👸', 'kwˈin'],
  ['ks', 'ks', 'x', 'fox', '🦊'],
].map(row);

const one = (s) => s.letter.length === 1;
export const alphabet = [...vowels, ...prefixes.filter(one), ...extraLetters]
  .sort((a, b) => a.letter.localeCompare(b.letter));
export const letterGroups = prefixes.filter((s) => !one(s));
