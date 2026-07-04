export type ClientUser = {
  id: string;
  username: string;
  nickname: string;
};

export type ClientPrompt = {
  id: string;
  theme: string;
  content: string;
  imagePath: string | null;
  authorId: string;
  authorUsername: string;
  authorNickname: string;
  favoriteCount: number;
  isFavorited: number | boolean;
};
