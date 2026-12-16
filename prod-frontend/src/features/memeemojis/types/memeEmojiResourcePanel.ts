import type { EmojiItem, MemeItem } from ".";

type PageSectionProps = {
  currentPage: number;
  filteredItemCount: number;
  searchText: string;
  selectedId: string;
  totalItemCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSearchTextChange: (value: string) => void;
  onSelect: (id: string) => void;
};

export type MemeListSectionProps = PageSectionProps & {
  canCreateEmoji: boolean;
  items: MemeItem[];
};

export type EmojiListSectionProps = PageSectionProps & {
  items: EmojiItem[];
};
