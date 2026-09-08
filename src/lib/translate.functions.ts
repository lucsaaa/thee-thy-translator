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
] as const;

export type StyleId = (typeof STYLES)[number]["id"];

const STYLE_PROMPTS: Record<Exclude<StyleId, "auto">, string> = {
  knight:
    "Speak as a boastful, honourable knight-errant. Swear oaths, mention thy liege, thy steed and thy honour.",
  bard: "Answer as a wandering bard performing a short rhyming ballad: 2-3 stanzas of 4 short rhyming lines, with a 'Fa la la'-style flourish.",
  chronicle:
    "Answer as a dusty monastic chronicler recording events for posterity: 'In the year of our Lord...', dry, deadpan, with an absurd historical aside.",
  decree:
    "Answer as a pompous royal proclamation read aloud in the square: 'HEAR YE', grand titles, threats of the stocks.",
  tavern:
    "Answer as a tipsy peasant gossiping in a tavern: rowdy, cheeky, mildly insulting, spilling ale everywhere. Keep it playful, never truly offensive.",
  monk: "Answer as a fretful pious monk: holy invocations, guilt, dramatic prayers, fear of demons in everyday things.",
  plague:
    "Answer as a grim plague doctor in a beaked mask: diagnose the situation with nonsense medieval medicine, humours and leeches.",
};

const Input = z.object({
  text: z.string().min(1).max(2000),
  style: z.string(),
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

    const gateway = createLovableAiGatewayProvider(key);

    const result = streamText({
      model: gateway("google/gemini-3.8-flash"),
      system: [
        "Thou art a wildly funny medieval translator.",
        "Rewrite the user's modern text into flowery, over-the-top Middle Ages English.",
        "Use thee, thou, thy, thine, forsooth, verily, prithee, good sir, fair lady, mayhap.",
        "Translate modern things into medieval equivalents (phone = speaking stone, car = horseless carriage, wifi = invisible aether).",
        "Be genuinely funny and absurd, but keep the original meaning recognisable.",
        "Answer in 1-6 sentences (or the requested verses). Output ONLY the translated text, no preamble, no quotes, no explanations.",
        STYLE_PROMPTS[chosen],
      ].join(" "),
      prompt: data.text,
    });

    const text = await result.text;
    return { text: text.trim(), style: chosen };
  });
