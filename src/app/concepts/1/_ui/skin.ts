import type { ChatSkin } from "../../_shared/PlannerChat";
import { label, link, prose } from "./kit";

/** The chat set like a printed interview: a question in display italics, the answer in the reading face. */
export const chatSkin: ChatSkin = {
  log: "mt-8",
  you: "border-t border-s-rule py-5",
  them: "border-t border-s-rule py-5",
  who: `${label} text-(--accent)`,
  youText: "mt-2 font-s-display text-[1.6rem] leading-[1.15] font-medium italic",
  themText: `${prose} mt-2`,
  waiting: `${prose} mt-2 text-s-soft italic`,
  form: "mt-4",
  box: "border border-s-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-s-ink",
  label: `${label} block px-4 pt-3 text-s-soft`,
  input: "block w-full resize-none bg-transparent px-4 pt-1.5 pb-2 font-s-text text-[1.125rem] leading-snug outline-none placeholder:text-s-soft",
  bar: "flex flex-wrap items-center justify-between gap-3 border-t border-s-rule px-4 py-2.5",
  model: "border px-2.5 py-1.5 font-s-label text-[12px] leading-none",
  modelOn: "border-s-ink bg-s-ink text-s-paper",
  modelOff: "border-s-rule text-s-soft hover:border-s-ink hover:text-s-ink",
  send: `${label} bg-s-ink px-5 py-3 text-s-paper hover:bg-(--accent) disabled:bg-s-soft`,
  starters: "mt-4 flex flex-wrap gap-x-5 gap-y-1 font-s-text text-[1rem] italic",
  starter: `${link} py-1 text-left italic`,
  meter: `${label} mt-5 text-s-soft`,
  gate: "mt-4 space-y-4 border-y-2 border-s-ink py-7",
  gateKicker: `${label} text-(--accent)`,
  gateTitle: "font-s-display text-[clamp(2rem,8vw,3rem)] leading-none font-medium tracking-[-0.01em]",
  gateText: `${prose} max-w-[36rem] text-s-soft`,
  gateLink: `${link} font-s-label text-[13px]`,
  signup: {
    label: `${label} block`,
    row: "mt-1 flex flex-col gap-3 sm:flex-row sm:items-end",
    input: "min-w-0 flex-1 border-b border-s-ink bg-transparent py-2.5 font-s-text text-[1.125rem] placeholder:text-s-soft",
    button: `${label} bg-s-ink px-5 py-3.5 text-s-paper hover:bg-(--accent)`,
    status: "mt-3 font-s-label text-[13px] text-s-soft",
  },
};
