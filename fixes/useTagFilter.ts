import { useMemo, useState } from "react";

export type Item = {
  id: string;
  name: string;
  color: string;
  tags: string[];
};

export function useTagFilter(items: Item[], _tags: string[]) {
  const [selected, setSelected] = useState<string | null>(null);

  // Bug: filtered was stored in useState and only recomputed in an effect that
  // depended on [items], so changing `selected` left the list stale until another interaction.
  // Fix: derive filtered with useMemo so it updates whenever items or selected changes.
  const filtered = useMemo(() => {
    if (selected) {
      return items.filter((i) => i.tags.includes(selected));
    }
    return items;
  }, [items, selected]);

  // Bug: the original effect called setSelected(selected), which is a no-op write that
  // can contribute to update loops under heavy re-renders / large tag counts.
  // Fix: do not sync selected back into itself; only expose the state setter.

  return { filtered, selected, setSelected };
}
