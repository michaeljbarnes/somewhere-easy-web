"use client";

import { useEffect } from "react";

/** On phones the tab row scrolls sideways; bring the current tab into view. */
export function TabScroller() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("[data-tabnav] [aria-current=page]");
    el?.scrollIntoView({ inline: "center", block: "nearest" });
  }, []);
  return null;
}
