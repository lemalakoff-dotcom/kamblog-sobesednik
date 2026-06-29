"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Column, PostsData } from "@/lib/posts";

const defaultColumns: Column[] = [
  { id: 1, title: "Колонка 1", cards: [] },
  { id: 2, title: "Колонка 2", cards: [] },
  { id: 3, title: "Колонка 3", cards: [] },
  { id: 4, title: "Синтезы", cards: [] },
];

export default function Board() {
  const [columns, setColumns] = useState(defaultColumns);
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/posts", { cache: "no-store" });
      if (!response.ok) return;

      const data = (await response.json()) as PostsData;
      const savedTitles = JSON.parse(localStorage.getItem("lemalakoff-titles") ?? "{}") as Record<string, string>;

      setColumns(
        data.columns.map((column) => ({
          ...column,
          title: column.id < 4 ? savedTitles[column.id] || column.title : "Синтезы",
        })),
      );
    }

    void load();
  }, []);

  function renameColumn(id: number, title: string) {
    setColumns((current) => current.map((column) => (column.id === id ? { ...column, title } : column)));

    const titles = Object.fromEntries(
      columns.filter((column) => column.id < 4).map((column) => [column.id, column.id === id ? title : column.title]),
    );
    localStorage.setItem("lemalakoff-titles", JSON.stringify(titles));
  }

  async function publish(event: FormEvent, column: number) {
    event.preventDefault();
    const text = drafts[column]?.trim();
    if (!text) return;

    const response = await fetch("/api/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ column, text }),
    });

    if (!response.ok) return;
    const { card } = await response.json();

    setColumns((current) =>
      current.map((item) => (item.id === column ? { ...item, cards: [card, ...item.cards] } : item)),
    );
    setDrafts((current) => ({ ...current, [column]: "" }));
  }

  return (
    <main className="board">
      {columns.map((column) => (
        <section className="column" key={column.id}>
          {column.id < 4 ? (
            <input
              aria-label={`Заголовок колонки ${column.id}`}
              className="columnTitle editableTitle"
              value={column.title}
              onChange={(event) => renameColumn(column.id, event.target.value)}
            />
          ) : (
            <h1 className="columnTitle">Синтезы</h1>
          )}

          {column.id < 4 && (
            <form className="composer" onSubmit={(event) => void publish(event, column.id)}>
              <textarea
                aria-label={`Новая карточка в колонке ${column.id}`}
                placeholder="Новая карточка"
                rows={2}
                value={drafts[column.id] ?? ""}
                onChange={(event) => setDrafts((current) => ({ ...current, [column.id]: event.target.value }))}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") event.currentTarget.form?.requestSubmit();
                }}
              />
              <button type="submit" aria-label="Опубликовать карточку">
                Добавить
              </button>
            </form>
          )}

          <div className="cards">
            {column.cards.map((card) => (
              <article className="card" key={card.id}>
                {card.text}
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
