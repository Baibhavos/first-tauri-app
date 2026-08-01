import { invoke } from "@tauri-apps/api/core";
import type { ItemTagAssignment, Tag } from "./types";

function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/** In-browser fallback so `next dev` still works outside the desktop shell. */
const memory = {
  tags: [] as Tag[],
  assignments: [] as ItemTagAssignment[],
};

export async function loadTags(): Promise<Tag[]> {
  if (!isTauri()) return [...memory.tags];
  return invoke<Tag[]>("list_tags_cmd");
}

export async function createTag(name: string): Promise<Tag> {
  if (!isTauri()) {
    const existing = memory.tags.find(
      (t) => t.name.toLowerCase() === name.trim().toLowerCase(),
    );
    if (existing) throw new Error("A tag with that name already exists");
    const tag: Tag = {
      id: crypto.randomUUID(),
      name: name.trim(),
      created_at: new Date().toISOString(),
    };
    memory.tags.push(tag);
    return tag;
  }
  return invoke<Tag>("create_tag_cmd", { name });
}

export async function deleteTag(tagId: string): Promise<void> {
  if (!isTauri()) {
    memory.tags = memory.tags.filter((t) => t.id !== tagId);
    memory.assignments = memory.assignments.filter((a) => a.tag_id !== tagId);
    return;
  }
  await invoke("delete_tag_cmd", { tagId });
}

export async function loadItemTags(): Promise<ItemTagAssignment[]> {
  if (!isTauri()) return [...memory.assignments];
  return invoke<ItemTagAssignment[]>("list_item_tags_cmd");
}

export async function assignTag(itemId: string, tagId: string): Promise<void> {
  if (!isTauri()) {
    if (
      !memory.assignments.some((a) => a.item_id === itemId && a.tag_id === tagId)
    ) {
      memory.assignments.push({ item_id: itemId, tag_id: tagId });
    }
    return;
  }
  await invoke("assign_tag_cmd", { itemId, tagId });
}

export async function removeTag(itemId: string, tagId: string): Promise<void> {
  if (!isTauri()) {
    memory.assignments = memory.assignments.filter(
      (a) => !(a.item_id === itemId && a.tag_id === tagId),
    );
    return;
  }
  await invoke("remove_tag_cmd", { itemId, tagId });
}
