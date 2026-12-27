import test from "node:test";
import assert from "node:assert/strict";
import {
  artCache,
  resetArt,
  missingFloor,
  watchFloor,
  takeFloorLoss,
} from "../src/recovery.ts";
test("Retomada distingue piso íntegro, transparente, preto opaco e contexto perdido", () => {
  let data = new Uint8ClampedArray([0, 0, 0, 0]),
    lost = false;
  const floor = {
    width: 1080,
    height: 1440,
    getContext: () => ({
      isContextLost: () => lost,
      getImageData: () => ({ data }),
    }),
  };
  assert.ok(missingFloor(floor));
  data[3] = 255;
  assert.ok(missingFloor(floor));
  data[0] = 41;
  assert.equal(missingFloor(floor), false);
  lost = true;
  assert.ok(missingFloor(floor));
});
test("Perda tardia do piso fora do DOM invalida arte sem descartar a partida", () => {
  const floor = new EventTarget();
  watchFloor(floor);
  const icons = artCache(),
    sheets = artCache();
  icons.set("weapon", 1);
  sheets.set("hero", 1);
  floor.dispatchEvent(new Event("contextlost"));
  assert.ok(takeFloorLoss());
  assert.equal(takeFloorLoss(), false);
  resetArt();
  assert.equal(icons.size + sheets.size, 0);
  floor.dispatchEvent(new Event("contextrestored"));
  assert.ok(takeFloorLoss());
});
