"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useTagFilter } from "@/hooks/useTagFilter";
import {
  assignTag,
  createTag,
  deleteTag,
  loadItemTags,
  loadTags,
  removeTag,
} from "@/lib/persistence";
import { SAMPLE_ITEMS } from "@/lib/sampleItems";
import type { FilterableItem, Tag } from "@/lib/types";
import styles from "./AssetLibrary.module.css";

export default function AssetLibrary() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [assignments, setAssignments] = useState<Record<string, string[]>>({});
  const [newTagName, setNewTagName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const [tagRows, assignmentRows] = await Promise.all([
        loadTags(),
        loadItemTags(),
      ]);
      setTags(tagRows);
      const map: Record<string, string[]> = {};
      for (const row of assignmentRows) {
        if (!map[row.item_id]) map[row.item_id] = [];
        map[row.item_id].push(row.tag_id);
      }
      setAssignments(map);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const itemsWithTags: FilterableItem[] = useMemo(
    () =>
      SAMPLE_ITEMS.map((item) => ({
        ...item,
        tags: assignments[item.id] ?? [],
      })),
    [assignments],
  );

  const tagNamesById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const tag of tags) map[tag.id] = tag.name;
    return map;
  }, [tags]);

  const { filtered, selected, setSelected } = useTagFilter(
    itemsWithTags,
    tags.map((t) => t.id),
  );

  async function handleCreateTag(event: FormEvent) {
    event.preventDefault();
    const name = newTagName.trim();
    if (!name) return;
    setError(null);
    try {
      await createTag(name);
      setNewTagName("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function handleDeleteTag(tagId: string) {
    setError(null);
    try {
      await deleteTag(tagId);
      if (selected === tagId) setSelected(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function toggleAssignment(itemId: string, tagId: string) {
    setError(null);
    const current = assignments[itemId] ?? [];
    try {
      if (current.includes(tagId)) {
        await removeTag(itemId, tagId);
      } else {
        await assignTag(itemId, tagId);
      }
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  const activeItem = itemsWithTags.find((i) => i.id === activeItemId) ?? null;

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brandBlock}>
          <p className={styles.eyebrow}>Opvia</p>
          <h1 className={styles.title}>Asset Library</h1>
          <p className={styles.lede}>
            Tag design assets, then filter the collection by status or campaign.
          </p>
        </div>

        <form className={styles.createForm} onSubmit={handleCreateTag}>
          <label className={styles.label} htmlFor="new-tag">
            Create tag
          </label>
          <div className={styles.createRow}>
            <input
              id="new-tag"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="e.g. Needs Review"
              maxLength={40}
            />
            <button type="submit" disabled={!newTagName.trim()}>
              Add
            </button>
          </div>
        </form>

        <div className={styles.filterBlock}>
          <div className={styles.sectionHead}>
            <h2>Filter</h2>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => setSelected(null)}
              disabled={selected === null}
            >
              Show all
            </button>
          </div>

          {tags.length === 0 ? (
            <p className={styles.empty}>
              No tags created yet. Add one above to start organizing assets.
            </p>
          ) : (
            <ul className={styles.tagList}>
              {tags.map((tag) => {
                const isActive = selected === tag.id;
                return (
                  <li key={tag.id}>
                    <button
                      type="button"
                      className={`${styles.tagButton} ${isActive ? styles.tagButtonActive : ""}`}
                      onClick={() => setSelected(isActive ? null : tag.id)}
                    >
                      <span>{tag.name}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.deleteTag}
                      aria-label={`Delete ${tag.name}`}
                      onClick={() => void handleDeleteTag(tag.id)}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {error ? <p className={styles.error}>{error}</p> : null}
      </aside>

      <main className={styles.main}>
        <header className={styles.mainHeader}>
          <div>
            <h2>
              {selected
                ? `Tagged “${tagNamesById[selected] ?? "…"}”`
                : "All assets"}
            </h2>
            <p>
              {`${filtered.length} of ${SAMPLE_ITEMS.length} items`}
              {loading ? " · syncing tags…" : ""}
            </p>
          </div>
        </header>

        {!loading && filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No items match this filter</h3>
            <p>
              Try another tag, or clear the filter to see the full library again.
            </p>
            <button type="button" onClick={() => setSelected(null)}>
              Clear filter
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((item) => (
              <article
                key={item.id}
                className={`${styles.card} ${activeItemId === item.id ? styles.cardActive : ""}`}
              >
                <button
                  type="button"
                  className={styles.swatchButton}
                  onClick={() =>
                    setActiveItemId((id) => (id === item.id ? null : item.id))
                  }
                  aria-expanded={activeItemId === item.id}
                >
                  <div
                    className={styles.swatch}
                    style={{ backgroundColor: item.color }}
                  />
                  <div className={styles.cardBody}>
                    <h3>{item.name}</h3>
                    <p className={styles.hex}>{item.color}</p>
                    <div className={styles.chipRow}>
                      {item.tags.length === 0 ? (
                        <span className={styles.mutedChip}>No tags</span>
                      ) : (
                        item.tags.map((tagId) => (
                          <span key={tagId} className={styles.chip}>
                            {tagNamesById[tagId] ?? tagId}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </button>

                {activeItemId === item.id ? (
                  <div className={styles.assignPanel}>
                    <p className={styles.assignLabel}>Assign tags</p>
                    {tags.length === 0 ? (
                      <p className={styles.empty}>Create a tag first.</p>
                    ) : (
                      <div className={styles.assignList}>
                        {tags.map((tag) => {
                          const checked = item.tags.includes(tag.id);
                          return (
                            <label key={tag.id} className={styles.checkRow}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  void toggleAssignment(item.id, tag.id)
                                }
                              />
                              <span>{tag.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}

        {activeItem ? (
          <p className={styles.hint}>
            Editing tags for <strong>{activeItem.name}</strong>. Click the card
            again to collapse.
          </p>
        ) : (
          <p className={styles.hint}>Click an asset to assign or remove tags.</p>
        )}
      </main>
    </div>
  );
}
