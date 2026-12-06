// The Field Guide's type and controls, as class strings. They live apart from
// the kit so that small client components can use them without pulling in the
// rest of the kit.
//
// House rules: reading text is 16px or larger and labels never go under 14px;
// anything you can tap is at least 44px tall.

export const label = "font-type text-[0.875rem] leading-snug tracking-[0.06em] uppercase";
export const small = "font-type text-[0.875rem] leading-normal text-soft";
export const hand = "font-hand leading-snug";
export const prose = "text-[1.0625rem] leading-[1.65] sm:text-[1.125rem]";
export const link = "underline decoration-[1.5px] underline-offset-[3px] hover:bg-sun";
/** A link that stands on its own line: tall enough to tap. */
export const tapLink = `${link} inline-flex min-h-11 items-center`;
export const wordmark = "font-display font-extrabold uppercase [font-stretch:75%] leading-[0.86] tracking-[-0.01em]";
export const title = "font-display text-[clamp(2rem,8.5vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.02em] text-balance [font-stretch:80%]";
export const h2 = "font-display text-[clamp(1.6rem,6vw,2.125rem)] leading-[1.1] font-bold tracking-[-0.02em] text-balance [font-stretch:88%]";
export const h3 = "text-[1.25rem] leading-snug font-bold";
export const button =
  "inline-flex min-h-12 items-center justify-center gap-2 border-[1.5px] border-ink bg-ink px-5 text-base leading-tight font-semibold text-land hover:bg-sun hover:text-ink";
export const buttonQuiet =
  "inline-flex min-h-12 items-center justify-center gap-2 border-[1.5px] border-ink bg-land px-5 text-base leading-tight font-semibold hover:bg-sun";
export const field = "min-h-12 w-full border-[1.5px] border-ink bg-land px-3 text-[1.0625rem] placeholder:text-soft";
