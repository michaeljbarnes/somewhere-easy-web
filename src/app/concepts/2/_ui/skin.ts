import type { ChatSkin } from "../../_shared/PlannerChat";
import { hand, link, prose, sheet, type } from "./kit";

/** The chat as notes passed back and forth: yours on a yellow slip in felt-tip, ours typed on paper. */
export const chatSkin: ChatSkin = {
  log: "mt-8 space-y-4",
  you: "ml-auto w-fit max-w-[88%] rotate-[0.4deg] border-[1.5px] border-f-ink bg-f-sun px-4 py-3",
  them: `${sheet} max-w-[94%] px-4 py-4 sm:px-5`,
  who: `${type} text-f-soft`,
  youText: `${hand} mt-1 text-[1.2rem]`,
  themText: `${prose} mt-1.5`,
  waiting: `${hand} mt-1.5 text-[1.0625rem] text-f-soft`,
  form: "mt-5",
  box: `${sheet} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-f-ink`,
  label: `${type} block px-4 pt-3 text-f-soft`,
  input: "block w-full resize-none bg-transparent px-4 pt-1.5 pb-2 text-[1.125rem] leading-snug outline-none placeholder:text-f-soft",
  bar: "flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-f-pencil px-4 py-2.5",
  model: "border-[1.5px] px-2.5 py-1.5 font-f-type text-[12px] leading-none",
  modelOn: "border-f-ink bg-f-ink text-f-land",
  modelOff: "border-f-pencil text-f-soft hover:border-f-ink hover:text-f-ink",
  send: "border-[1.5px] border-f-ink bg-f-ink px-5 py-2.5 text-[0.9375rem] leading-none font-semibold text-f-land hover:bg-f-sun hover:text-f-ink disabled:border-f-soft disabled:bg-f-soft disabled:text-f-land",
  starters: `${hand} mt-4 flex flex-wrap gap-x-5 gap-y-0.5 text-[1.0625rem]`,
  starter: `${link} py-1.5 text-left`,
  meter: `${type} mt-5 text-f-soft`,
  gate: `${sheet} mt-5 space-y-4 px-5 py-7 sm:px-8`,
  gateKicker: `${type} text-f-stamp font-bold`,
  gateTitle: "text-[clamp(2rem,8vw,3rem)] leading-[0.95] font-extrabold tracking-[-0.02em] [font-stretch:80%]",
  gateText: `${prose} max-w-[36rem] text-f-soft`,
  gateLink: `${link} text-[0.9375rem] font-semibold`,
  signup: {
    label: `${type} block font-bold`,
    row: "mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-stretch",
    input: "min-w-0 flex-1 border-[1.5px] border-f-ink bg-f-land px-3 py-3 text-[1.125rem] placeholder:text-f-soft",
    button: "border-[1.5px] border-f-ink bg-f-ink px-5 py-3.5 text-[0.9375rem] leading-none font-semibold text-f-land hover:bg-f-sun hover:text-f-ink",
    status: "mt-3 font-f-type text-[13px] text-f-soft",
  },
};
