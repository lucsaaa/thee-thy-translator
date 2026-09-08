import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { medievalize } from "@/lib/medievalize";
import {
  STYLES,
  LENGTHS,
  translateToMedieval,
  type StyleId,
  type LengthId,
} from "@/lib/translate.functions";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ye Olde Translator — Turn Plain English into Medieval Speech" },
      {
        name: "description",
        content:
          "Type any modern sentence and watch it become gloriously medieval, full of thee, thou, thy, good sir and fair lady. A silly parchment translator.",
      },
      { property: "og:title", content: "Ye Olde Translator" },
      {
        property: "og:description",
        content:
          "Cast thy modern words here, and behold them wrought in the old tongue of kings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const EXAMPLE = "I have never seen such a beautiful garden in my whole life.";

function Index() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [styleId, setStyleId] = useState<StyleId>("auto");
  const [lengthId, setLengthId] = useState<LengthId>("medium");
  const [usedStyle, setUsedStyle] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const runTranslate = useServerFn(translateToMedieval);

  const translate = async () => {
    const text = input.trim() || EXAMPLE;
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await runTranslate({
        data: { text, style: styleId, length: lengthId },
      });
      setOutput(res.text);
      setUsedStyle(STYLES.find((s) => s.id === res.style)?.label ?? null);
    } catch {
      setOutput(medievalize(text));
      setUsedStyle(null);
      setError("The scribe hath fainted; a humble quill hath answered instead.");
    } finally {
      setLoading(false);
    }
  };


  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <main className="min-h-screen w-full">
      <div className="mx-auto max-w-2xl px-6 py-12 sm:py-16">
        <div
          className="relative rounded-sm bg-vellum p-6 ring-1 ring-ink/50 sm:p-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 8%, rgba(122,92,52,0.18) 0, transparent 30%), radial-gradient(circle at 90% 92%, rgba(122,28,18,0.12) 0, transparent 34%), radial-gradient(circle at 78% 6%, rgba(122,92,52,0.14) 0, transparent 28%), radial-gradient(circle at 8% 96%, rgba(80,54,32,0.16) 0, transparent 30%)",
            boxShadow:
              "0 2px 0 rgba(44,31,17,0.15) inset, 0 14px 30px rgba(44,31,17,0.20)",
          }}
        >
          <div
            className="pointer-events-none absolute inset-3 border border-ink/40"
            style={{ boxShadow: "0 0 0 1px rgba(44,31,17,0.15) inset" }}
          />
          <div
            className="absolute -top-3 left-1/2 grid size-9 -translate-x-1/2 rotate-45 place-items-center rounded-[3px] bg-seal ring-1 ring-black/30"
            style={{
              boxShadow:
                "0 1px 0 rgba(255,255,255,0.25) inset, 0 3px 6px rgba(0,0,0,0.35)",
            }}
          >
            <span className="-rotate-45 font-blackletter text-base leading-none text-parchment">
              R
            </span>
          </div>

          <header className="pt-6 text-center">
            <p className="mb-4 text-[11px] uppercase tracking-[0.35em] text-ink-soft/70">
              A Translator of Tongues
            </p>
            <h1 className="text-balance font-blackletter text-5xl leading-none text-ink sm:text-6xl">
              The{" "}
              <span className="font-book text-4xl italic text-seal sm:text-5xl">
                Translator
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-[40ch] text-pretty text-sm text-ink-soft sm:text-base">
              Cast thy modern words here, and behold them wrought in the old tongue of
              kings.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-ink/40" />
              <span className="font-blackletter text-lg leading-none text-ink/50">❦</span>
              <span className="h-px w-10 bg-ink/40" />
            </div>
          </header>

          <section className="mt-8">
            <label
              htmlFor="modern"
              className="mb-2 block text-right text-sm text-ink-soft"
            >
              Inscribe thy modern speech
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute -left-2 -top-3 bg-vellum px-1 font-blackletter text-3xl text-seal">
                T
              </span>
              <textarea
                id="modern"
                rows={3}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={EXAMPLE}
                className="w-full resize-none rounded-sm border-2 border-ink/50 bg-parchment/50 p-4 pt-6 text-base leading-relaxed text-ink placeholder:text-ink/35 focus:border-seal focus:outline-none sm:text-lg"
                style={{ boxShadow: "0 1px 0 rgba(44,31,17,0.12) inset" }}
              />
            </div>
          </section>

          <section className="mt-6">
            <p className="mb-2 text-sm text-ink-soft">Choose the voice of the scribe</p>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyleId(s.id)}
                  title={s.blurb}
                  className={`rounded-sm border px-3 py-1.5 text-sm transition-colors ${
                    styleId === s.id
                      ? "border-seal bg-seal/10 text-seal"
                      : "border-ink/40 text-ink-soft hover:border-ink/70 hover:text-ink"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <p className="mb-2 text-sm text-ink-soft">How long a tale?</p>
            <div className="flex flex-wrap gap-2">
              {LENGTHS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLengthId(l.id)}
                  title={l.blurb}
                  className={`rounded-sm border px-3 py-1.5 text-sm transition-colors ${
                    lengthId === l.id
                      ? "border-seal bg-seal/10 text-seal"
                      : "border-ink/40 text-ink-soft hover:border-ink/70 hover:text-ink"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </section>

          <div className="mt-6 flex justify-center">
            <button
              onClick={translate}
              disabled={loading}
              className="group inline-flex items-center gap-3 rounded-[2px] border-2 border-seal px-8 py-3 font-blackletter text-2xl leading-none text-parchment disabled:opacity-70"
              style={{
                backgroundImage: "linear-gradient(180deg, #8a241a, #6a1810)",
                boxShadow:
                  "0 3px 0 rgba(44,31,17,0.4), 0 6px 12px rgba(44,31,17,0.3)",
              }}
            >
              <span className="text-base leading-none">✦</span>
              {loading ? "The scribe writeth…" : "Translate"}
              <span className="text-base leading-none">✦</span>
            </button>
          </div>

          {error && (
            <p className="mt-4 text-center text-sm italic text-seal">{error}</p>
          )}

          {output && (

            <section className="mt-9 animate-inkfade" key={output}>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm text-ink-soft">
                  The rendered tongue{usedStyle ? ` — ${usedStyle}` : ""}
                </p>

                <button
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-ink/40 px-2.5 py-1 text-[11px] uppercase tracking-[0.2em] text-ink-soft hover:border-ink/70 hover:text-ink"
                >
                  <span className="grid size-3 place-items-center rounded-[1px] border border-current">
                    +
                  </span>
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div
                className="relative rounded-sm border-2 border-ink/50 bg-parchment/40 p-5"
                style={{ boxShadow: "0 1px 0 rgba(44,31,17,0.12) inset" }}
              >
                <span className="pointer-events-none absolute -top-4 left-3 bg-vellum px-1 font-blackletter text-4xl text-seal">
                  V
                </span>
                <p className="whitespace-pre-line pl-1 text-pretty text-lg leading-relaxed text-ink-soft sm:text-xl">
                  {output}
                </p>
                <p className="mt-4 text-right text-[11px] uppercase tracking-[0.2em] text-ink-soft/60">
                  — by the hand of the translator
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
