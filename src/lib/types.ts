export type AppUser = {
  id: string;
  username: string;
  nickname: string;
};

export type SortMode = "latest" | "favoriteCount";

export type PromptListItem = {
  id: string;
  theme: string;
  content: string;
  imagePath: string | null;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  author: AppUser;
  favoriteCount: number;
  isFavorited: boolean;
};
