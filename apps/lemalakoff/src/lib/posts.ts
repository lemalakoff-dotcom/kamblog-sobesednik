import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type Card = {
  id: string;
  text: string;
  createdAt: string;
};

export type Column = {
  id: number;
  title: string;
  cards: Card[];
};

export type PostsData = {
  columns: Column[];
};

const dataPath = path.join(process.cwd(), "data", "posts.json");
const temporaryPath = `${dataPath}.tmp`;

const memory = globalThis as typeof globalThis & {
  lemalakoffPosts?: PostsData;
};

export async function getPosts(): Promise<PostsData> {
  if (memory.lemalakoffPosts) return memory.lemalakoffPosts;

  const file = await readFile(dataPath, "utf8");
  memory.lemalakoffPosts = JSON.parse(file) as PostsData;
  return memory.lemalakoffPosts;
}

export async function addPost(columnId: number, text: string): Promise<Card> {
  const data = await getPosts();
  const column = data.columns.find(({ id }) => id === columnId);

  if (!column) throw new Error("COLUMN_NOT_FOUND");

  const card: Card = {
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  };

  column.cards.unshift(card);

  try {
    await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    await rename(temporaryPath, dataPath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "EROFS" && code !== "EACCES" && code !== "EPERM") throw error;
  }

  return card;
}
