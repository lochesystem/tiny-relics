import test from "node:test";
import assert from "node:assert/strict";
import { music } from "../src/audio.ts";

test("Horda mantém a melodia, sincroniza após pausa e encerra as duas camadas no chefe", async (t) => {
  const sources = [];
  const node = () => ({
    connect(n) {
      return n;
    },
    gain: {
      value: 0,
      setValueAtTime() {},
      linearRampToValueAtTime(v, at) {
        this.end = at;
      },
      cancelScheduledValues() {},
      setTargetAtTime() {},
    },
  });
  let ac;
  class Context {
    currentTime = 0;
    state = "running";
    constructor() {
      ac = this;
    }
    createGain = node;
    createDynamicsCompressor() {
      return {
        ...node(),
        threshold: {},
        knee: {},
        ratio: {},
        attack: {},
        release: {},
      };
    }
    createBufferSource() {
      const source = {
        ...node(),
        start(at, offset) {
          this.at = at;
          this.offset = offset;
        },
        stop() {
          this.stopped = true;
        },
      };
      sources.push(source);
      return source;
    }
    decodeAudioData(data) {
      return data;
    }
  }
  for (const [name, value] of Object.entries({
    AudioContext: Context,
    document: { addEventListener() {} },
    fetch: async (url) => ({ ok: true, arrayBuffer: () => url }),
  })) {
    const prev = globalThis[name];
    globalThis[name] = value;
    t.after(() => {
      if (prev === undefined) delete globalThis[name];
      else globalThis[name] = prev;
    });
  }
  const flush = () => new Promise((r) => setImmediate(r));
  music("dungeon");
  await flush();
  ac.currentTime = 62.72;
  music("battle");
  await flush();
  music("battle");
  await flush();
  assert.equal(sources.length, 2);
  assert.equal(sources[0].stopped, undefined);
  assert.equal(sources[1].at, 64);
  assert.equal(sources[1].offset, 12.8);
  ac.currentTime = 63;
  music("boss");
  await flush();
  assert.ok(sources[0].stopped && sources[1].stopped);
  assert.equal(sources[2].buffer, "./audio/boss.mp3");
  music("battle");
  await flush();
  assert.deepEqual(
    sources.slice(3).map((x) => x.buffer),
    ["./audio/dungeon.mp3", "./audio/battle.mp3"],
  );
});
