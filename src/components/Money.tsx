"use client";

import { convert, formatMoney } from "@/lib/currency";
import { usePrefs } from "./Prefs";

/** Shows an amount in the traveler's chosen currency, or the local one by default. */
export function Money({ amount, currency }: { amount: number; currency: string }) {
  const { currency: chosen } = usePrefs();
  const to = chosen ?? currency;
  return <>{formatMoney(convert(amount, currency, to), to)}</>;
}
