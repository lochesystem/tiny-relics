import { test } from "node:test";
import assert from "node:assert/strict";
import { neighbor } from "../src/navigation.ts";

const box = (left, top, width = 44, height = 44, group = null) => ({
  left,
  top,
  width,
  height,
  group,
});

test("Livro: preserva a coluna e não dobra na borda da linha", () => {
  for (const cols of [4, 5, 6, 7, 8]) {
    const cells = Array.from({ length: 23 }, (_, i) =>
      box((i % cols) * 50, Math.floor(i / cols) * 50, 44, 44, "livro"),
    );
    for (let i = 0; i < 23 - cols; i++) {
      assert.equal(neighbor(cells, i, "down"), i + cols);
      assert.equal(neighbor(cells, i + cols, "up"), i);
    }
    assert.equal(neighbor(cells, cols - 1, "right"), cols - 1);
    assert.equal(neighbor(cells, cols, "left"), cols);
    const above = Math.floor(22 / cols) * cols - 1;
    assert.equal(neighbor(cells, above, "down"), 22);
  }
});

test("Perks: troca de carta na horizontal e desce para as ações", () => {
  const cards = [
    box(68, 132, 234, 141),
    box(309, 132, 234, 141),
    box(551, 135, 234, 141),
    ...[68, 248, 429, 609].map((x) => box(x, 279, 176)),
  ];
  assert.equal(neighbor(cards, 0, "right"), 1);
  assert.equal(neighbor(cards, 0, "down"), 3);
  assert.equal(neighbor(cards, 2, "down"), 6);
  assert.equal(neighbor(cards, 5, "up"), 1);
  assert.equal(neighbor(cards, 1, "up"), 1);
  assert.equal(neighbor(cards.slice(0, 3), 1, "down"), 1);
});

test("Retrato: cartas empilhadas, botão oculto e rodapé quebrado", () => {
  const menu = [
    box(48, 182, 265, 113),
    box(48, 306, 265, 135),
    box(48, 451, 265, 130),
    box(48, 591, 85, 64),
    box(138, 591, 85, 64),
    box(0, 0, 0, 0),
    box(228, 601, 85),
    box(48, 659, 265),
  ];
  assert.equal(neighbor(menu, 0, "down"), 1);
  assert.equal(neighbor(menu, 2, "down"), 4);
  assert.equal(neighbor(menu, 4, "right"), 6);
  assert.equal(neighbor(menu, 6, "down"), 7);
  assert.equal(neighbor(menu, 7, "up"), 4);
});
