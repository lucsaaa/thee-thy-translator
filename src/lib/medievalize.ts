const WORD_MAP: Record<string, string> = {
  you: "thee",
  your: "thy",
  yours: "thine",
  youre: "thou art",
  yourself: "thyself",
  are: "art",
  am: "be",
  is: "doth be",
  my: "mine",
  me: "mine own self",
  hello: "well met",
  hi: "hail",
  hey: "hark",
  yes: "aye",
  no: "nay",
  ok: "very well",
  okay: "very well",
  okey: "very well",
  friend: "good fellow",
  friends: "good fellows",
  man: "good sir",
  men: "good sirs",
  guy: "good sir",
  guys: "good folk",
  dude: "good sir",
  mate: "good fellow",
  woman: "fair lady",
  women: "fair ladies",
  girl: "fair maiden",
  girls: "fair maidens",
  boy: "young squire",
  boys: "young squires",
  people: "good folk",
  everyone: "one and all",
  today: "this very day",
  tomorrow: "on the morrow",
  yesterday: "yestereve",
  tonight: "this eve",
  now: "at this hour",
  soon: "ere long",
  never: "not in all mine days",
  always: "for evermore",
  before: "ere",
  because: "for that",
  very: "most exceeding",
  really: "verily",
  truly: "in sooth",
  maybe: "mayhap",
  perhaps: "mayhap",
  please: "prithee",
  thanks: "much gratitude",
  thankyou: "much gratitude",
  sorry: "beg pardon",
  goodbye: "fare thee well",
  bye: "fare thee well",
  house: "dwelling",
  home: "hearth",
  city: "hamlet",
  town: "hamlet",
  car: "horseless carriage",
  bike: "two-wheeled contraption",
  train: "iron beast",
  plane: "sky galleon",
  phone: "speaking stone",
  computer: "thinking engine",
  laptop: "portable thinking engine",
  internet: "great web of knowledge",
  wifi: "invisible aether",
  email: "swift raven",
  message: "missive",
  text: "missive",
  photo: "painted likeness",
  picture: "painted likeness",
  video: "moving tapestry",
  music: "minstrelsy",
  song: "ballad",
  party: "revel",
  food: "victuals",
  dinner: "supper",
  lunch: "midday repast",
  breakfast: "morning repast",
  drink: "draught",
  beer: "ale",
  coffee: "bitter brew",
  tea: "herbal draught",
  water: "well water",
  money: "coin",
  dollars: "gold pieces",
  euros: "gold pieces",
  job: "trade",
  work: "labour",
  boss: "liege",
  office: "counting house",
  meeting: "council",
  school: "place of learning",
  teacher: "learned master",
  doctor: "physician",
  police: "the king's guard",
  king: "his majesty",
  queen: "her majesty",
  cat: "mouser",
  dog: "faithful hound",
  horse: "noble steed",
  bad: "most wretched",
  good: "most fine",
  great: "most splendid",
  awesome: "wondrous",
  amazing: "wondrous",
  cool: "right gallant",
  nice: "right pleasant",
  beautiful: "fair beyond measure",
  pretty: "comely",
  ugly: "ill-favoured",
  big: "great",
  small: "wee",
  fast: "swift",
  slow: "sluggard",
  tired: "sore weary",
  hungry: "famished",
  happy: "merry",
  sad: "sore of heart",
  angry: "most wroth",
  scared: "sore afeared",
  crazy: "quite mad",
  stupid: "witless",
  smart: "of keen wit",
  funny: "most droll",
  boring: "dull as ditchwater",
  weird: "passing strange",
  problem: "grave trouble",
  help: "aid",
  buy: "purchase with coin",
  sell: "barter",
  go: "journey",
  going: "journeying",
  went: "did journey",
  come: "hither come",
  eat: "sup",
  sleep: "slumber",
  talk: "speak",
  say: "declare",
  said: "did declare",
  think: "reckon",
  know: "wot",
  want: "desire",
  need: "have grave need of",
  like: "am fond of",
  love: "cherish",
  hate: "loathe",
  see: "behold",
  look: "behold",
  saw: "did behold",
  get: "fetch",
  give: "bestow",
  make: "craft",
  take: "seize",
  send: "dispatch",
  find: "seek out",
  wait: "tarry",
  stop: "hold",
  run: "make haste",
  walk: "amble",
  laugh: "guffaw",
  cry: "weep",
};

const PREFIXES = [
  "Hark!",
  "Verily,",
  "Forsooth,",
  "By my troth,",
  "Hear ye,",
  "Prithee,",
  "Lo,",
  "In sooth,",
];

const SUFFIXES = [
  "forsooth.",
  "verily.",
  "I do swear it.",
  "by mine honour.",
  "as sure as the sun doth rise.",
  "God save the King.",
  "'tis the truth.",
  "so sayeth I.",
];

const ADDRESS = ["good sir", "fair lady", "good fellow", "noble one", "kind stranger"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function matchCase(original: string, replacement: string) {
  if (original[0] === original[0]?.toUpperCase() && /[a-z]/i.test(original[0] ?? "")) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

export function medievalize(input: string): string {
  const text = input.trim();
  if (!text) return "";

  const converted = text.replace(/[A-Za-z']+/g, (word) => {
    const key = word.toLowerCase().replace(/'/g, "");
    const hit = WORD_MAP[key];
    return hit ? matchCase(word, hit) : word;
  });

  const seed = hash(text);
  const sentences = converted
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const dressed = sentences.map((sentence, i) => {
    let s = sentence;
    const r = seed + i * 7;

    // Occasional direct address sprinkled in
    if (r % 3 === 0) {
      const who = ADDRESS[(r >> 2) % ADDRESS.length];
      s = s.replace(/([.!?])?$/, (m) => `, ${who}${m || "."}`);
    }

    const prefix = PREFIXES[(r >> 1) % PREFIXES.length];
    s = `${prefix} ${s.charAt(0).toLowerCase()}${s.slice(1)}`;

    if (!/[.!?]$/.test(s)) s += ".";

    if (i === sentences.length - 1) {
      const suffix = SUFFIXES[(r >> 3) % SUFFIXES.length];
      s = s.replace(/[.!?]$/, `, ${suffix}`);
    }

    return s;
  });

  return dressed.join(" ");
}
