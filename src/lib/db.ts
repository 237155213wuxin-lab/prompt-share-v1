import { pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { mockFavorites, mockPrompts, mockUsers } from "@/lib/mock-data";

const dataDir = path.join(process.cwd(), "data");
const dataPath = path.join(dataDir, "app.json");
const defaultPassword = "password";

export type PublicUser = { id: string; username: string; nickname: string };
export type UserRecord = PublicUser & { passwordHash: string; createdAt: string };
export type PromptRecord = {
  id: string;
  theme: string;
  content: string;
  imagePath: string | null;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  authorUsername: string;
  authorNickname: string;
  favoriteCount: number;
  isFavorited: number;
};

type PromptRow = {
  id: string;
  theme: string;
  content: string;
  imagePath: string | null;
  authorId: string;
  createdAt: string;
  updatedAt: string;
};

type FavoriteRow = { userId: string; promptId: string; createdAt: string };
type SessionRow = { token: string; userId: string; createdAt: string; expiresAt: string };
type Store = { users: UserRecord[]; prompts: PromptRow[]; favorites: FavoriteRow[]; sessions: SessionRow[] };

function now() {
  return new Date().toISOString();
}

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = pbkdf2Sync(password, salt, 120000, 32, "sha256");
  const existing = Buffer.from(hash, "hex");
  return existing.length === next.length && timingSafeEqual(existing, next);
}

function seedStore(): Store {
  return {
    users: [],
    prompts: [],
    favorites: [],
    sessions: [],
  };
}

function readStore(): Store {
  mkdirSync(dataDir, { recursive: true });
  if (!existsSync(dataPath)) {
    const seeded = seedStore();
    writeStore(seeded);
    return seeded;
  }
  return JSON.parse(readFileSync(dataPath, "utf8")) as Store;
}

function writeStore(store: Store) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(dataPath, JSON.stringify(store, null, 2), "utf8");
}

export function toPublicUser(user: UserRecord): PublicUser {
  return { id: user.id, username: user.username, nickname: user.nickname };
}

export function getUserByUsername(username: string) {
  return readStore().users.find((user) => user.username === username);
}

export function getUserByIdFromDb(id: string) {
  return readStore().users.find((user) => user.id === id);
}

export function createUser(username: string, nickname: string, password: string) {
  const store = readStore();
  const cleanUsername = username.trim().toLowerCase();
  const cleanNickname = nickname.trim() || cleanUsername;
  if (!/^[a-z0-9_]{2,24}$/.test(cleanUsername)) throw new Error("账号只能使用 2-24 位小写字母、数字或下划线");
  if (password.length < 6) throw new Error("密码至少 6 位");
  if (store.users.some((user) => user.username === cleanUsername)) throw new Error("账号已存在");
  const user: UserRecord = { id: `u-${randomBytes(6).toString("hex")}`, username: cleanUsername, nickname: cleanNickname.slice(0, 16), passwordHash: hashPassword(password), createdAt: now() };
  store.users.push(user);
  writeStore(store);
  return user;
}

export function createSession(userId: string) {
  const store = readStore();
  const token = randomBytes(32).toString("hex");
  store.sessions.push({ token, userId, createdAt: now(), expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString() });
  writeStore(store);
  return token;
}

export function deleteSession(token: string) {
  const store = readStore();
  store.sessions = store.sessions.filter((session) => session.token !== token);
  writeStore(store);
}

export function getUserBySession(token: string | undefined) {
  if (!token) return undefined;
  const store = readStore();
  const session = store.sessions.find((item) => item.token === token && item.expiresAt > now());
  if (!session) return undefined;
  return store.users.find((user) => user.id === session.userId);
}


export function updateNickname(userId: string, nickname: string) {
  const store = readStore();
  const user = store.users.find((item) => item.id === userId);
  if (!user) throw new Error("用户不存在");
  const cleanNickname = nickname.trim();
  if (!cleanNickname || cleanNickname.length > 16) throw new Error("昵称需为 1-16 个字符");
  user.nickname = cleanNickname;
  writeStore(store);
  return user;
}
export function listUsers() {
  return readStore().users.map(toPublicUser).sort((a, b) => a.nickname.localeCompare(b.nickname, "zh-CN"));
}

function enrichPrompt(store: Store, prompt: PromptRow, currentUserId: string): PromptRecord {
  const author = store.users.find((user) => user.id === prompt.authorId);
  const favorites = store.favorites.filter((favorite) => favorite.promptId === prompt.id);
  return {
    ...prompt,
    authorUsername: author?.username ?? "unknown",
    authorNickname: author?.nickname ?? "未知作者",
    favoriteCount: favorites.length,
    isFavorited: favorites.some((favorite) => favorite.userId === currentUserId) ? 1 : 0,
  };
}

export function listPrompts(options: { query?: string; authorId?: string; sort?: string; scope?: string; currentUserId: string }) {
  const store = readStore();
  const query = options.query?.trim().toLowerCase() ?? "";
  const favoriteIds = new Set(store.favorites.filter((favorite) => favorite.userId === options.currentUserId).map((favorite) => favorite.promptId));
  let rows = store.prompts.map((prompt) => enrichPrompt(store, prompt, options.currentUserId));
  if (options.authorId && options.authorId !== "all") rows = rows.filter((prompt) => prompt.authorId === options.authorId);
  if (options.scope === "published") rows = rows.filter((prompt) => prompt.authorId === options.currentUserId);
  if (options.scope === "favorites") rows = rows.filter((prompt) => favoriteIds.has(prompt.id));
  if (query) rows = rows.filter((prompt) => `${prompt.theme} ${prompt.content}`.toLowerCase().includes(query));
  rows.sort((a, b) => {
    if (options.sort === "favoriteCount") return b.favoriteCount - a.favoriteCount || Date.parse(b.createdAt) - Date.parse(a.createdAt);
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
  return rows;
}

export function listMyPrompts(userId: string, tab: "published" | "favorites") {
  return listPrompts({ currentUserId: userId, scope: tab, sort: "latest" });
}

export function createPrompt(input: { theme: string; content: string; imagePath?: string | null; authorId: string }) {
  const store = readStore();
  const theme = input.theme.trim();
  const content = input.content.trim();
  if (!theme || !content) throw new Error("主题和正文不能为空");
  const id = `p-${randomBytes(6).toString("hex")}`;
  const timestamp = now();
  const row: PromptRow = { id, theme, content, imagePath: input.imagePath ?? null, authorId: input.authorId, createdAt: timestamp, updatedAt: timestamp };
  store.prompts.unshift(row);
  writeStore(store);
  return enrichPrompt(store, row, input.authorId);
}

export function updatePrompt(input: { id: string; theme: string; content: string; imagePath?: string | null; userId: string }) {
  const store = readStore();
  const prompt = store.prompts.find((item) => item.id === input.id);
  if (!prompt) throw new Error("提示词不存在");
  if (prompt.authorId !== input.userId) throw new Error("只能编辑自己的提示词");
  const theme = input.theme.trim();
  const content = input.content.trim();
  if (!theme || !content) throw new Error("主题和正文不能为空");
  prompt.theme = theme;
  prompt.content = content;
  if (input.imagePath !== undefined) prompt.imagePath = input.imagePath;
  prompt.updatedAt = now();
  writeStore(store);
  return enrichPrompt(store, prompt, input.userId);
}

export function deletePrompt(id: string, userId: string) {
  const store = readStore();
  const prompt = store.prompts.find((item) => item.id === id);
  if (!prompt) throw new Error("提示词不存在");
  if (prompt.authorId !== userId) throw new Error("只能删除自己的提示词");
  store.prompts = store.prompts.filter((item) => item.id !== id);
  store.favorites = store.favorites.filter((favorite) => favorite.promptId !== id);
  writeStore(store);
}

export function setFavorite(userId: string, promptId: string, favorite: boolean) {
  const store = readStore();
  if (!store.prompts.some((prompt) => prompt.id === promptId)) throw new Error("提示词不存在");
  store.favorites = store.favorites.filter((item) => !(item.userId === userId && item.promptId === promptId));
  if (favorite) store.favorites.push({ userId, promptId, createdAt: now() });
  writeStore(store);
}
