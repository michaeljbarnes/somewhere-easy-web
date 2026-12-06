import type { ReactNode } from "react";
import { MONTH_LONG } from "@/lib/content";
import type { BrowseState } from "@/lib/listings/query";
import { GOOD_FOR_LABELS, priceSigns, type CategoryInfo } from "@/lib/listings/taxonomy";
import type { FacetOption, GoodFor, ListingFacets, MapArea, PriceLevel } from "@/lib/listings/types";
import { field, label, small } from "../kit";

// The filter choices, as plain checkboxes in a form. Each choice shows how
// many results it would give. The same fields are drawn in the sidebar on a
// wide screen and in the bottom sheet on a phone; `id` keeps their ids apart.

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-dashed border-pencil py-4 first:border-t-0 first:pt-0">
      <legend className={`${label} float-left mb-1 w-full font-bold`}>{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function Check({ id, name, value, on, text, count }: { id: string; name: string; value: string; on: boolean; text: string; count: number }) {
  return (
    <label htmlFor={id} className="-mx-2 flex min-h-11 cursor-pointer items-center gap-3 px-2 hover:bg-sun">
      <input id={id} type="checkbox" name={name} value={value} defaultChecked={on} className="size-5 shrink-0 accent-ink" />
      <span className="min-w-0 flex-1 text-base leading-snug">{text}</span>
      <span className={`${small} tabular-nums`}>{count}</span>
    </label>
  );
}

/** Choices with nothing behind them are left out, unless they are switched on (so they can be switched off). */
const live = (options: FacetOption[], on: (value: string) => boolean) => options.filter((o) => o.count > 0 || on(o.value));

export function FilterFields({ id, info, facets, state, areas, symbol }: { id: string; info: CategoryInfo; facets: ListingFacets; state: BrowseState; areas: MapArea[]; symbol: string }) {
  const showOpen = info.filters.includes("open") && facets.withHours > 0;
  const showFree = info.filters.includes("free");
  const types = live(facets.types, (v) => state.types.includes(v));
  const hoods = live(facets.areas, (v) => state.areas.includes(v));
  // Where "Free" is its own quick pick, it is not repeated in the price list.
  const prices = live(facets.price, (v) => state.price.includes(Number(v) as PriceLevel)).filter((o) => !(showFree && o.value === "0"));
  const suits = live(facets.goodFor, (v) => state.goodFor.includes(v as GoodFor));
  return (
    <>
      {(showOpen || showFree) && (
        <Group title="Quick picks">
          {showOpen && <Check id={`${id}-open`} name="open" value="1" on={state.open} text="Open now" count={facets.openNow} />}
          {showFree && <Check id={`${id}-free`} name="free" value="1" on={state.free} text="Free" count={facets.free} />}
        </Group>
      )}
      {info.key === "events" && (
        <Group title="When">
          <label htmlFor={`${id}-month`} className="sr-only">
            Month
          </label>
          <select id={`${id}-month`} name="month" defaultValue={state.month ? String(state.month) : ""} className={field}>
            <option value="">Any month</option>
            {facets.months.map((m) => (
              <option key={m.value} value={m.value} disabled={m.count === 0 && state.month !== Number(m.value)}>
                {MONTH_LONG[Number(m.value) - 1]} ({m.count})
              </option>
            ))}
          </select>
        </Group>
      )}
      {types.length > 1 && (
        <Group title="Kind">
          {types.map((o) => (
            <Check key={o.value} id={`${id}-type-${o.value}`} name="type" value={o.value} on={state.types.includes(o.value)} text={info.types.find((t) => t.key === o.value)?.label ?? o.value} count={o.count} />
          ))}
        </Group>
      )}
      {hoods.length > 1 && (
        <Group title="Neighborhood">
          {hoods.map((o) => (
            <Check key={o.value} id={`${id}-area-${o.value}`} name="area" value={o.value} on={state.areas.includes(o.value)} text={areas.find((a) => a.slug === o.value)?.name ?? o.value} count={o.count} />
          ))}
        </Group>
      )}
      {prices.length > 1 && (
        <Group title="Price">
          {prices.map((o) => {
            const level = Number(o.value) as PriceLevel;
            return <Check key={o.value} id={`${id}-price-${o.value}`} name="price" value={o.value} on={state.price.includes(level)} text={`${info.price[level]}${level ? ` (${priceSigns(level, symbol)})` : ""}`} count={o.count} />;
          })}
        </Group>
      )}
      {suits.length > 0 && (
        <Group title="Good for">
          {suits.map((o) => (
            <Check key={o.value} id={`${id}-for-${o.value}`} name="for" value={o.value} on={state.goodFor.includes(o.value as GoodFor)} text={GOOD_FOR_LABELS[o.value as GoodFor]} count={o.count} />
          ))}
        </Group>
      )}
      {state.sort !== "picks" && <input type="hidden" name="sort" value={state.sort} />}
      {state.view === "map" && <input type="hidden" name="view" value="map" />}
    </>
  );
}
