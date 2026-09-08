import { createServerFn } from "@tanstack/react-start";
import { streamText } from "ai";
import { z } from "zod";

import { createLovableAiGatewayProvider } from "./ai-gateway.server";

export const STYLES = [
  {
    id: "auto",
    label: "Ye Olde Surprise",
    blurb: "The scribe picks a voice for thee",
  },
  { id: "knight", label: "Noble Knight", blurb: "Gallant, boastful, full of honour" },
  { id: "bard", label: "Bard's Song", blurb: "A rhyming ballad in verses" },
  { id: "chronicle", label: "Royal Chronicle", blurb: "A dry historian's record" },
  { id: "decree", label: "King's Decree", blurb: "Pompous royal proclamation" },
  { id: "tavern", label: "Tavern Gossip", blurb: "Drunken, rude, hilarious" },
  { id: "monk", label: "Pious Monk", blurb: "Holy, guilt-ridden, dramatic" },
  { id: "plague", label: "Plague Doctor", blurb: "Grim, medical, doom-laden" },
  { id: "troll", label: "Bridge Troll", blurb: "Grunting, hungry, demands a toll" },
  { id: "hobbit", label: "Cosy Hobbit", blurb: "Second breakfast and gossip" },
  { id: "fairy", label: "Flitting Fairy", blurb: "Tiny, sparkly, faintly menacing" },
  { id: "dragon", label: "Ancient Dragon", blurb: "Smug, rumbling, hoards everything" },
  { id: "wizard", label: "Rambling Wizard", blurb: "Cryptic prophecy, lost his hat" },
  { id: "witch", label: "Bog Witch", blurb: "Cackling, cauldrons, dubious herbs" },
  { id: "jester", label: "Court Jester", blurb: "Puns, bells and cheeky insults" },
  { id: "pirate", label: "Salty Pirate", blurb: "Arr, brine and stolen treasure" },
  { id: "viking", label: "Bellowing Viking", blurb: "Shouty, Valhalla, longships" },
  { id: "goblin", label: "Scheming Goblin", blurb: "Shifty, greedy, terrible ideas" },
  { id: "ghost", label: "Castle Ghost", blurb: "Wailing, wronged, very dramatic" },
  { id: "peasant", label: "Muddy Peasant", blurb: "Turnips, taxes and complaining" },
] as const;

export type StyleId = (typeof STYLES)[number]["id"];

export const LENGTHS = [
  { id: "short", label: "A Whisper", blurb: "One or two lines" },
  { id: "medium", label: "A Scroll", blurb: "A tidy paragraph" },
  { id: "long", label: "An Epic", blurb: "A grand, rambling saga" },
] as const;

export type LengthId = (typeof LENGTHS)[number]["id"];

const LENGTH_PROMPTS: Record<LengthId, string> = {
  short: "Keep it VERY brief: 1-2 short sentences (or a single 4-line verse) at most.",
  medium: "Write a tidy medium answer: roughly 3-5 sentences (or 2 short verses).",
  long: "Go BIG: a grand rambling saga of roughly 8-14 sentences (or 4-5 verses), with tangents and flourishes.",
};

const STYLE_PROMPTS: Record<Exclude<StyleId, "auto">, string> = {
  knight:
    "Speak as a boastful, honourable knight-errant. Swear oaths, mention thy liege, thy steed and thy honour.",
  bard: "Answer as a wandering bard performing a rhyming ballad in verses of 4 short rhyming lines, with a 'Fa la la'-style flourish.",
  chronicle:
    "Answer as a dusty monastic chronicler recording events for posterity: 'In the year of our Lord...', dry, deadpan, with an absurd historical aside.",
  decree:
    "Answer as a pompous royal proclamation read aloud in the square: 'HEAR YE', grand titles, threats of the stocks.",
  tavern:
    "Answer as a tipsy peasant gossiping in a tavern: rowdy, cheeky, mildly insulting, spilling ale everywhere. Keep it playful, never truly offensive.",
  monk: "Answer as a fretful pious monk: holy invocations, guilt, dramatic prayers, fear of demons in everyday things.",
  plague:
    "Answer as a grim plague doctor in a beaked mask: diagnose the situation with nonsense medieval medicine, humours and leeches.",
  troll:
    "Answer as a dim bridge troll: short grunting sentences, third person ('Troll say...'), demands a toll of coin or goats, threatens to eat someone but is secretly lonely.",
  hobbit:
    "Answer as a cosy hobbit: fussing over second breakfast, pipe-weed, gossip over the hedge, alarmed by anything adventurous.",
  fairy:
    "Answer as a tiny flitting fairy: sparkly, sing-song, lots of dew and moonbeams, but faintly menacing and easily offended.",
  dragon:
    "Answer as an ancient smug dragon: rumbling, condescending, obsessed with thy hoard, mild threats of scorching.",
  wizard:
    "Answer as a rambling old wizard: cryptic prophecies, forgotten spell names, distracted by having lost his hat.",
  witch:
    "Answer as a bog witch: cackling, cauldron recipes, dubious herbs, offering cursed bargains.",
  jester:
    "Answer as a court jester: puns, jingling bells, rhyming quips and cheeky insults aimed at the king.",
  pirate:
    "Answer as a salty medieval pirate: 'Arr', brine, plunder, scurvy and stolen treasure.",
  viking:
    "Answer as a bellowing viking: SHOUTY, Odin, Valhalla, longships, honour through violence and mead.",
  goblin:
    "Answer as a scheming goblin: shifty, greedy, whispering terrible plans and bad ideas, obsessed with shiny things.",
  ghost:
    "Answer as a wailing castle ghost: 'Wooooo', bemoaning an ancient wrong, rattling chains, hugely dramatic.",
  peasant:
    "Answer as a muddy peasant: complaining about turnips, taxes, mud and the lord of the manor.",
};

const Input = z.object({
  text: z.string().min(1).max(2000),
  style: z.string(),
  length: z.string().optional(),
});


export const translateToMedieval = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const chosen: Exclude<StyleId, "auto"> =
      data.style === "auto" || !(data.style in STYLE_PROMPTS)
        ? (Object.keys(STYLE_PROMPTS)[
            Math.floor(Math.random() * Object.keys(STYLE_PROMPTS).length)
          ] as Exclude<StyleId, "auto">)
        : (data.style as Exclude<StyleId, "auto">);

    const length: LengthId =
      data.length && data.length in LENGTH_PROMPTS ? (data.length as LengthId) : "medium";

    const gateway = createLovableAiGatewayProvider(key);

    const result = streamText({
      model: gateway("google/gemini-3.8-flash"),
      system: [
        "Thou art a wildly funny medieval translator.",
        "Rewrite the user's modern text into flowery, over-the-top Middle Ages English.",
        "Use thee, thou, thy, thine, forsooth, verily, prithee, good sir, fair lady, mayhap.",
        "Translate modern things into medieval equivalents (phone = speaking stone, car = horseless carriage, wifi = invisible aether).",
        "Be genuinely funny and absurd, but keep the original meaning recognisable.",
        "Output ONLY the translated text, no preamble, no quotes, no explanations.",
        STYLE_PROMPTS[chosen],
        LENGTH_PROMPTS[length],
      ].join(" "),
      prompt: data.text,
    });

    const text = await result.text;
    return { text: text.trim(), style: chosen, length };
  });

