// The one place the app gets listings and map data from. Pages, the sitemap
// and the API routes all call `repo`; none of them know where the data lives.
//
// Today it is answered from the files in src/content (./memory.ts). To move to
// Postgres, write a second implementation of `Repository` against the tables
// in supabase/migrations and return it here. Nothing else changes.

import { dataset } from "./data";
import { memoryRepository } from "./memory";
import type { Repository } from "./types";

let instance: Repository | undefined;

export function repo(): Repository {
  instance ??= memoryRepository(dataset());
  return instance;
}
