import type { ChatSkin } from "../../_shared/PlannerChat";
import { caps, prose } from "./kit";

/** The chat as cards passed back and forth: yours on the pale back of a postcard, ours on the dark of the page. */
export const chatSkin: ChatSkin = {
  log: "mt-9 space-y-4",
  you: "ml-auto w-fit max-w-[88%] bg-p-card px-4 py-3.5 text-p-ink",
  them: "max-w-[94%] border border-p-seam bg-p-coal px-4 py-4 sm:px-5",
  who: caps,
  youText: "mt-1.5 text-[1.125rem] leading-snug",
  themText: `${prose} mt-2`,
  waiting: "mt-2 text-[1.0625rem] text-p-mist",
  form: "mt-6",
  box: "border border-p-mist bg-p-coal focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-p-brass",
  label: `${caps} block px-4 pt-3.5 text-p-mist`,
  input: "block w-full resize-none bg-transparent px-4 pt-2 pb-2 text-[1.125rem] leading-snug outline-none placeholder:text-p-mist",
  bar: "flex flex-wrap items-center justify-between gap-3 border-t border-p-seam px-4 py-3",
  model: "border px-3 py-2 text-[12.5px] leading-none",
  modelOn: "border-p-bone bg-p-bone text-p-night",
  modelOff: "border-p-mist text-p-mist hover:border-p-bone hover:text-p-bone",
  send: `${caps} bg-p-brass px-6 py-3.5 text-p-night hover:bg-p-bone disabled:bg-p-seam disabled:text-p-mist`,
  starters: "mt-6 border-t border-p-seam",
  starter: "w-full border-b border-p-seam py-3.5 text-left text-[1.0625rem] leading-snug hover:text-p-brass",
  meter: `${caps} mt-6 text-p-mist`,
  gate: "mt-6 space-y-4 bg-p-card px-5 py-8 text-p-ink [--focus:var(--color-p-ink)] sm:px-9 sm:py-10",
  gateKicker: `${caps} text-p-post`,
  gateTitle: "text-[clamp(1.9rem,7.5vw,2.75rem)] leading-[1.08] font-light tracking-[-0.01em]",
  gateText: "max-w-[36rem] text-[1.0625rem] leading-relaxed text-p-pen",
  gateLink: "text-[1rem] underline decoration-1 underline-offset-[5px] hover:text-p-post",
  signup: {
    label: `${caps} block text-p-pen`,
    row: "mt-1 flex flex-col gap-4 sm:flex-row sm:items-end",
    input: "min-w-0 flex-1 border-b-[1.5px] border-p-ink bg-transparent py-2.5 text-[1.125rem] placeholder:text-p-pen",
    button: `${caps} bg-p-ink px-5 py-4 text-p-card hover:bg-p-post`,
    status: "mt-4 text-[0.9375rem] text-p-pen",
  },
};
