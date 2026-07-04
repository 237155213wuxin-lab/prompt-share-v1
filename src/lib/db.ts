import { pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const dataPath = path.join(dataDir, "app.json");
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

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

type SupabaseUserRow = { id: string; username: string; nickname: string; password_hash: string; created_at: string };
type SupabasePromptRow = { id: string; theme: string; content: string; image_path: string | null; author_id: string; created_at: string; updated_at: string };
type SupabaseFavoriteRow = { user_id: string; prompt_id: string; created_at: string };
type SupabaseSessionRow = { token: string; user_id: string; created_at: string; expires_at: string };

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseKey);
}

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
  return { users: [], prompts: [], favorites: [], sessions: [] };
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

function assertSupabase() {
  if (!supabaseUrl || !supabaseKey) throw new Error("Supabase 环境变量未配置");
  return { url: supabaseUrl, key: supabaseKey };
}

async function supabaseRequest<T>(pathName: string, init: RequestInit = {}) {
  const { url, key } = assertSupabase();
  const response = await fetch(`${url}/rest/v1${pathName}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(message || response.statusText);
  }

  if (response.status === 204) return null as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

function queryPath(table: string, params: Record<string, string>) {
  const query = new URLSearchParams(params);
  return `/${table}?${query.toString()}`;
}

function toUserRecord(row: SupabaseUserRow): UserRecord {
  return { id: row.id, username: row.username, nickname: row.nickname, passwordHash: row.password_hash, createdAt: row.created_at };
}

function toPromptRow(row: SupabasePromptRow): PromptRow {
  return { id: row.id, theme: row.theme, content: row.content, imagePath: row.image_path, authorId: row.author_id, createdAt: row.created_at, updatedAt: row.updated_at };
}

function toFavoriteRow(row: SupabaseFavoriteRow): FavoriteRow {
  return { userId: row.user_id, promptId: row.prompt_id, createdAt: row.created_at };
}

function toSessionRow(row: SupabaseSessionRow): SessionRow {
  return { token: row.token, userId: row.user_id, createdAt: row.created_at, expiresAt: row.expires_at };
}

async function readSupabaseStore(): Promise<Store> {
  const [users, prompts, favorites, sessions] = await Promise.all([
    supabaseRequest<SupabaseUserRow[]>(queryPath("users", { select: "*" })),
    supabaseRequest<SupabasePromptRow[]>(queryPath("prompts", { select: "*" })),
    supabaseRequest<SupabaseFavoriteRow[]>(queryPath("favorites", { select: "*" })),
    supabaseRequest<SupabaseSessionRow[]>(queryPath("sessions", { select: "*" })),
  ]);

  return {
    users: users.map(toUserRecord),
    prompts: prompts.map(toPromptRow),
    favorites: favorites.map(toFavoriteRow),
    sessions: sessions.map(toSessionRow),
  };
}

async function getSupabaseUserByUsername(username: string) {
  const rows = await supabaseRequest<SupabaseUserRow[]>(queryPath("users", { select: "*", username: `eq.${username}`, limit: "1" }));
  return rows[0] ? toUserRecord(rows[0]) : undefined;
}

async function getSupabaseUserById(id: string) {
  const rows = await supabaseRequest<SupabaseUserRow[]>(queryPath("users", { select: "*", id: `eq.${id}`, limit: "1" }));
  return rows[0] ? toUserRecord(rows[0]) : undefined;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return { id: user.id, username: user.username, nickname: user.nickname };
}

export async function getUserByUsername(username: string) {
  const cleanUsername = username.trim().toLowerCase();
  if (isSupabaseConfigured()) return getSupabaseUserByUsername(cleanUsername);
  return readStore().users.find((user) => user.username === cleanUsername);
}

export async function getUserByIdFromDb(id: string) {
  if (isSupabaseConfigured()) return getSupabaseUserById(id);
  return readStore().users.find((user) => user.id === id);
}

export async function createUser(username: string, nickname: string, password: string) {
  const cleanUsername = username.trim().toLowerCase();
  const cleanNickname = nickname.trim() || cleanUsername;
  if (!/^[a-z0-9_]{2,24}$/.test(cleanUsername)) throw new Error("账号只能使用 2-24 位小写字母、数字或下划线");
  if (password.length < 6) throw new Error("密码至少 6 位");

  if (isSupabaseConfigured()) {
    if (await getSupabaseUserByUsername(cleanUsername)) throw new Error("账号已存在");
    const user: UserRecord = { id: `u-${randomBytes(6).toString("hex")}`, username: cleanUsername, nickname: cleanNickname.slice(0, 16), passwordHash: hashPassword(password), createdAt: now() };
    const rows = await supabaseRequest<SupabaseUserRow[]>("/users", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ id: user.id, username: user.username, nickname: user.nickname, password_hash: user.passwordHash, created_at: user.createdAt }),
    });
    return toUserRecord(rows[0]);
  }

  const store = readStore();
  if (store.users.some((user) => user.username === cleanUsername)) throw new Error("账号已存在");
  const user: UserRecord = { id: `u-${randomBytes(6).toString("hex")}`, username: cleanUsername, nickname: cleanNickname.slice(0, 16), passwordHash: hashPassword(password), createdAt: now() };
  store.users.push(user);
  writeStore(store);
  return user;
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const session = { token, userId, createdAt: now(), expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString() };

  if (isSupabaseConfigured()) {
    await supabaseRequest("/sessions", {
      method: "POST",
      body: JSON.stringify({ token: session.token, user_id: session.userId, created_at: session.createdAt, expires_at: session.expiresAt }),
    });
    return token;
  }

  const store = readStore();
  store.sessions.push(session);
  writeStore(store);
  return token;
}

export async function deleteSession(token: string) {
  if (isSupabaseConfigured()) {
    await supabaseRequest(queryPath("sessions", { token: `eq.${token}` }), { method: "DELETE" });
    return;
  }

  const store = readStore();
  store.sessions = store.sessions.filter((session) => session.token !== token);
  writeStore(store);
}

export async function getUserBySession(token: string | undefined) {
  if (!token) return undefined;

  if (isSupabaseConfigured()) {
    const rows = await supabaseRequest<SupabaseSessionRow[]>(queryPath("sessions", { select: "*", token: `eq.${token}`, limit: "1" }));
    const session = rows[0] ? toSessionRow(rows[0]) : undefined;
    if (!session || session.expiresAt <= now()) return undefined;
    return getSupabaseUserById(session.userId);
  }

  const store = readStore();
  const session = store.sessions.find((item) => item.token === token && item.expiresAt > now());
  if (!session) return undefined;
  return store.users.find((user) => user.id === session.userId);
}

export async function updateNickname(userId: string, nickname: string) {
  const cleanNickname = nickname.trim();
  if (!cleanNickname || cleanNickname.length > 16) throw new Error("昵称需要 1-16 个字符");

  if (isSupabaseConfigured()) {
    const rows = await supabaseRequest<SupabaseUserRow[]>(queryPath("users", { id: `eq.${userId}` }), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ nickname: cleanNickname }),
    });
    if (!rows[0]) throw new Error("用户不存在");
    return toUserRecord(rows[0]);
  }

  const store = readStore();
  const user = store.users.find((item) => item.id === userId);
  if (!user) throw new Error("用户不存在");
  user.nickname = cleanNickname;
  writeStore(store);
  return user;
}

export async function listUsers() {
  const users = isSupabaseConfigured() ? (await readSupabaseStore()).users : readStore().users;
  return users.map(toPublicUser).sort((a, b) => a.nickname.localeCompare(b.nickname, "zh-CN"));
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

async function currentStore() {
  return isSupabaseConfigured() ? readSupabaseStore() : readStore();
}

export async function listPrompts(options: { query?: string; authorId?: string; sort?: string; scope?: string; currentUserId: string }) {
  const store = await currentStore();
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

export async function listMyPrompts(userId: string, tab: "published" | "favorites") {
  return listPrompts({ currentUserId: userId, scope: tab, sort: "latest" });
}

export async function createPrompt(input: { theme: string; content: string; imagePath?: string | null; authorId: string }) {
  const theme = input.theme.trim();
  const content = input.content.trim();
  if (!theme || !content) throw new Error("标题和正文不能为空");
  const id = `p-${randomBytes(6).toString("hex")}`;
  const timestamp = now();

  if (isSupabaseConfigured()) {
    const rows = await supabaseRequest<SupabasePromptRow[]>("/prompts", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ id, theme, content, image_path: input.imagePath ?? null, author_id: input.authorId, created_at: timestamp, updated_at: timestamp }),
    });
    const store = await readSupabaseStore();
    return enrichPrompt(store, toPromptRow(rows[0]), input.authorId);
  }

  const store = readStore();
  const row: PromptRow = { id, theme, content, imagePath: input.imagePath ?? null, authorId: input.authorId, createdAt: timestamp, updatedAt: timestamp };
  store.prompts.unshift(row);
  writeStore(store);
  return enrichPrompt(store, row, input.authorId);
}

export async function updatePrompt(input: { id: string; theme: string; content: string; imagePath?: string | null; userId: string }) {
  const theme = input.theme.trim();
  const content = input.content.trim();
  if (!theme || !content) throw new Error("标题和正文不能为空");

  if (isSupabaseConfigured()) {
    const existingRows = await supabaseRequest<SupabasePromptRow[]>(queryPath("prompts", { select: "*", id: `eq.${input.id}`, limit: "1" }));
    const existing = existingRows[0] ? toPromptRow(existingRows[0]) : undefined;
    if (!existing) throw new Error("提示词不存在");
    if (existing.authorId !== input.userId) throw new Error("只能编辑自己的提示词");
    const rows = await supabaseRequest<SupabasePromptRow[]>(queryPath("prompts", { id: `eq.${input.id}` }), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ theme, content, image_path: input.imagePath, updated_at: now() }),
    });
    const store = await readSupabaseStore();
    return enrichPrompt(store, toPromptRow(rows[0]), input.userId);
  }

  const store = readStore();
  const prompt = store.prompts.find((item) => item.id === input.id);
  if (!prompt) throw new Error("提示词不存在");
  if (prompt.authorId !== input.userId) throw new Error("只能编辑自己的提示词");
  prompt.theme = theme;
  prompt.content = content;
  if (input.imagePath !== undefined) prompt.imagePath = input.imagePath;
  prompt.updatedAt = now();
  writeStore(store);
  return enrichPrompt(store, prompt, input.userId);
}

export async function deletePrompt(id: string, userId: string) {
  if (isSupabaseConfigured()) {
    const existingRows = await supabaseRequest<SupabasePromptRow[]>(queryPath("prompts", { select: "*", id: `eq.${id}`, limit: "1" }));
    const prompt = existingRows[0] ? toPromptRow(existingRows[0]) : undefined;
    if (!prompt) throw new Error("提示词不存在");
    if (prompt.authorId !== userId) throw new Error("只能删除自己的提示词");
    await supabaseRequest(queryPath("prompts", { id: `eq.${id}` }), { method: "DELETE" });
    return;
  }

  const store = readStore();
  const prompt = store.prompts.find((item) => item.id === id);
  if (!prompt) throw new Error("提示词不存在");
  if (prompt.authorId !== userId) throw new Error("只能删除自己的提示词");
  store.prompts = store.prompts.filter((item) => item.id !== id);
  store.favorites = store.favorites.filter((favorite) => favorite.promptId !== id);
  writeStore(store);
}

export async function setFavorite(userId: string, promptId: string, favorite: boolean) {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRequest<SupabasePromptRow[]>(queryPath("prompts", { select: "id", id: `eq.${promptId}`, limit: "1" }));
    if (!rows[0]) throw new Error("提示词不存在");
    await supabaseRequest(queryPath("favorites", { user_id: `eq.${userId}`, prompt_id: `eq.${promptId}` }), { method: "DELETE" });
    if (favorite) {
      await supabaseRequest("/favorites", { method: "POST", body: JSON.stringify({ user_id: userId, prompt_id: promptId, created_at: now() }) });
    }
    return;
  }

  const store = readStore();
  if (!store.prompts.some((prompt) => prompt.id === promptId)) throw new Error("提示词不存在");
  store.favorites = store.favorites.filter((item) => !(item.userId === userId && item.promptId === promptId));
  if (favorite) store.favorites.push({ userId, promptId, createdAt: now() });
  writeStore(store);
}