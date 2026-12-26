import test from "node:test";
import assert from "node:assert/strict";
import { Input } from "../src/input.ts";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";

function distance(...movement) {
  const r = new Run(0, fresh(), []);
  // Keep random encounters and hit-stop out of the distance measurement.
  r.enemies = [];
  r.spawnIn = 10;
  const { x, y } = r.p;
  for (let i = 0; i < 60; i++) r.stepGame(1 / 60, ...movement);
  return +Math.hypot(r.p.x - x, r.p.y - y).toFixed(4);
}

test("finger movement reaches its cap at 95% without diagonal gain or drift", () => {
  assert.equal(distance(0.02, 0, true), 0);
  assert.equal(distance(0.475, 0, true), 44.94);
  assert.equal(distance(0, -0.95, true), 89.88);
  assert.equal(distance(0.6, 0.8, true), 89.88);
  assert.equal(distance(1, 1), 84);
});

test("only finger drags without a connected pad get assistance", (t) => {
  const stick = {
    clientWidth: 100,
    style: {},
    firstElementChild: { style: {} },
  };
  const app = {
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
  };
  globalThis.window = { addEventListener() {} };
  globalThis.document = { ...window, getElementById: () => stick };
  const pad = { connected: true, axes: [0, 0], buttons: [] };
  let pads = [];
  navigator.getGamepads = () => pads;
  t.after(() => {
    delete navigator.getGamepads;
    delete globalThis.window;
    delete globalThis.document;
  });
  const input = new Input(
    fresh(),
    app,
    () => true,
    () => {},
  );
  const event = {
    pointerId: 1,
    target: { closest: () => null },
    clientX: 0,
    clientY: 0,
  };
  function drag(pointerType) {
    app.onpointerdown({ ...event, pointerType });
    app.onpointermove({ ...event, clientX: 50 });
  }
  const read = () => {
    input.poll(0);
    return distance(...input.vector());
  };
  drag("mouse");
  assert.equal(read(), 84);
  app.onpointerup(event);
  drag("touch");
  assert.equal(read(), 89.88);
  input.keys.add("d");
  assert.equal(read(), 84);
  input.keys.clear();
  pads = [pad];
  assert.equal(read(), 84);
  pad.axes[0] = 0.59;
  assert.equal(read(), 42);
  assert.equal(input.touch, undefined);
  pad.axes[0] = 1;
  assert.equal(read(), 84);
  pads = [];
  assert.equal(read(), 0);
  drag("touch");
  assert.equal(read(), 89.88);
  app.onpointercancel(event);
  assert.equal(read(), 0);
});
