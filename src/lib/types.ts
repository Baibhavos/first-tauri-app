export type AssetItem = {
  id: string;
  name: string;
  color: string;
};

export type Tag = {
  id: string;
  name: string;
  created_at: string;
};

export type ItemTagAssignment = {
  item_id: string;
  tag_id: string;
};

export type FilterableItem = AssetItem & {
  tags: string[];
};
