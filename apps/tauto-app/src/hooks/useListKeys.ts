import { useState } from 'react';

let counter = 0;
const nextKey = () => `row-${++counter}`;

/**
 * Stable React keys for an editable list whose items carry no id of their own.
 * Call `add()` / `remove(index)` next to the matching list change, so each row
 * keeps its key (and its input state) when an earlier row is removed.
 */
export function useListKeys(length: number) {
  const [keys, setKeys] = useState(() => Array.from({ length }, nextKey));
  return {
    // A change made without add/remove (a form reset) gives the extra rows positional keys.
    keys: Array.from({ length }, (_, i) => keys[i] ?? `pos-${i}`),
    add: () => setKeys((k) => [...k, nextKey()]),
    remove: (index: number) => setKeys((k) => k.filter((_, i) => i !== index)),
  };
}
