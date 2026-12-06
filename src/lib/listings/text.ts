/** Lower case, no accents, no punctuation: "Caffè Sant'Eustachio" becomes "caffe sant eustachio". */
export const plain = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const words = (s: string): string[] => plain(s).split(" ").filter(Boolean);

/** "1 place", "3 places" */
export const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
