// Web Audio plays the recorded clips only. A single context handles all voices.
const cues: Record<string, [number, number]> = {
  bainha: [0.46, 90],
  folego: [0.4, 90],
  punho: [0.48, 90],
  estalo: [0.36, 80],
  uivo: [0.66, 120],
  fivela: [0.37, 90],
  bolha: [0.45, 90],
  estica: [0.36, 90],
  palmas: [0.5, 90],
  gotas: [0.41, 90],
  assobio: [0.36, 100],
  luva: [0.51, 100],
  asas: [0.56, 100],
  fechos: [0.43, 60],
  folhas: [0.42, 60],
  invocar: [0.38, 100],
  iris: [0.51, 80],
  ruptura: [0.61, 100],
  cristais: [0.37, 100],
  impulso: [0.57, 120],
  ferrolho: [0.65, 50],
  cravar: [0.86, 70],
  encaixe: [0.69, 65],
  frear: [0.71, 75],
  fecho: [0.56, 60],
  trava: [0.6, 150],
  rugido: [0.83, 500],
  hit: [0.32, 90],
  shot: [0.52, 95],
  level: [0.7, 250],
  collect: [0.21, 88],
  chest: [0.77, 300],
  select: [0.39, 64],
  hurt: [0.68, 240],
  step: [0.16, 225],
  magic: [0.37, 145],
};
const tracks = new Set(["menu", "dungeon", "battle", "boss", "win", "loss"]);
let ctx: AudioContext | undefined;
let score: GainNode, effects: GainNode;
let scoreVolume = 0.65,
  effectsVolume = 0.8;
type Voice = {
  source: AudioBufferSourceNode;
  gain: GainNode;
};
type Playing = Voice & {
  drums?: Voice;
  track: string;
  start: number;
};
let active: Playing | undefined;
function retire(item: Voice, when: number) {
  const level = item.gain.gain;
  const now = level.value;
  level.cancelScheduledValues(when);
  level.setValueAtTime(now, when);
  level.setTargetAtTime(0, when, 0.085);
  item.source.stop(when + 0.42);
}

let current = "",
  revision = 0,
  voices = 0;
const cache = new Map<string, Promise<AudioBuffer>>();
const recent = new Map<string, number>();

function load(name: string) {
  const prev = cache.get(name);
  if (prev) return prev;
  const request = fetch("./audio/" + name + ".mp3")
    .then((response) => {
      if (!response.ok) throw new Error("Áudio indisponível");
      return response.arrayBuffer();
    })
    .then((bytes) => ctx!.decodeAudioData(bytes))
    .catch((error) => {
      cache.delete(name);
      throw error;
    });
  cache.set(name, request);
  return request;
}

export function unlockAudio() {
  if (!ctx) {
    try {
      ctx = new AudioContext({ latencyHint: "interactive" });
      score = ctx.createGain();
      effects = ctx.createGain();
      score.gain.value = scoreVolume;
      effects.gain.value = effectsVolume;
      const limit = ctx.createDynamicsCompressor();
      limit.threshold.value = -6;
      limit.knee.value = 3;
      limit.ratio.value = 12;
      limit.attack.value = 0.002;
      limit.release.value = 0.12;
      score.connect(limit);
      effects.connect(limit);
      limit.connect(ctx.destination);
      for (const name of Object.keys(cues)) void load(name).catch(() => {});
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) void ctx?.suspend().catch(() => {});
        else void ctx?.resume().catch(() => {});
      });
    } catch {
      return;
    }
  }
  if (!document.hidden && ctx.state !== "running")
    void ctx.resume().catch(() => {});
}

export function volume(musicLevel: number, effectsLevel: number) {
  scoreVolume = Math.max(0, Math.min(1, musicLevel || 0));
  effectsVolume = Math.max(0, Math.min(1, effectsLevel || 0));
  if (ctx) {
    score.gain.setTargetAtTime(scoreVolume, ctx.currentTime, 0.025);
    effects.gain.setTargetAtTime(effectsVolume, ctx.currentTime, 0.025);
  }
}

// Both recordings use a 150 BPM grid. The playhead keeps moving while
// upgrades and pause screens duck the score, so use audio time throughout.
function addDrums(stage: Playing, version: number) {
  void load("battle")
    .then((buffer) => {
      if (!ctx || revision !== version || active !== stage) return;
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      const bar = (4 * 60) / 150;
      const elapsed = ctx.currentTime - stage.start;
      const bars = Math.ceil((elapsed + 0.025) / bar);
      const start = stage.start + bars * bar;
      gain.gain.value = 0;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.09, start + bar);
      gain.gain.linearRampToValueAtTime(0.48, start + 3 * bar);
      gain.gain.linearRampToValueAtTime(0.56, start + 4 * bar);
      source.connect(gain).connect(score);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
      };
      source.start(start, (bars % 16) * bar);
      stage.drums = { source, gain };
    })
    .catch(() => {
      // The base remains audible if the percussion is unavailable.
      if (revision === version) current = "";
    });
}

export function music(track: string) {
  unlockAudio();
  if (!ctx || track === current) return;
  current = track;
  const version = ++revision;
  const horde = track === "battle";
  if (horde && active?.track === "dungeon") {
    addDrums(active, version);
    return;
  }
  if (active) {
    if (active.drums) retire(active.drums, ctx.currentTime);
    retire(active, ctx.currentTime);
    active = undefined;
  }
  if (!tracks.has(track)) return;
  const base = horde ? "dungeon" : track;
  void load(base)
    .then((buffer) => {
      if (!ctx || version !== revision) return;
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = track !== "win" && track !== "loss";
      gain.gain.value = source.loop ? 0 : 0.86;
      const start = ctx.currentTime;
      if (source.loop) {
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(
          0.65,
          start + (track === "dungeon" ? 0.045 : 0.26),
        );
      }
      source.connect(gain).connect(score);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (active?.source === source) {
          active = undefined;
          current = "";
        }
      };
      source.start(start);
      active = { source, gain, track: base, start };
      if (horde) addDrums(active, version);
    })
    .catch(() => {
      if (version === revision) current = "";
    });
}

// Layer and retime the game's own recordings, retaining the same voice limit.
const variation: Record<string, [string, number, number, number][]> = {
  glass: [
    ["hit", 1.6, 0.42, 0],
    ["collect", 1.72, 0.4, 0.03],
  ],
  reflect: [
    ["hit", 1.4, 0.64, 0],
    ["chest", 1.9, 0.46, 0.02],
  ],
  drain: [["collect", 0.72, 0.48, 0]],
  bite: [
    ["shot", 0.8, 0.42, 0],
    ["hit", 0.83, 0.32, 0.05],
  ],
  bell: [
    ["chest", 0.71, 0.84, 0],
    ["level", 0.78, 0.36, 0.05],
  ],
  prism: [
    ["magic", 1.42, 0.55, 0],
    ["shot", 1.37, 0.56, 0.18],
  ],
  "sun-intro": [
    ["hurt", 0.44, 0.74, 0],
    ["chest", 0.58, 0.75, 0.3],
    ["magic", 0.82, 0.66, 1.32],
  ],
  "sun-cast": [
    ["magic", 0.61, 0.74, 0],
    ["shot", 0.62, 0.6, 0.09],
  ],
  "sun-launch": [
    ["shot", 0.83, 0.74, 0],
    ["hit", 1.63, 0.52, 0.04],
  ],
  "sun-dash": [
    ["shot", 0.46, 1, 0],
    ["step", 0.57, 1, 0.1],
  ],
  "sun-impact": [
    ["hurt", 0.56, 0.88, 0],
    ["hit", 0.68, 1, 0.03],
  ],
  "sun-transform": [
    ["hit", 0.5, 0.9, 0],
    ["hurt", 0.4, 0.85, 0.18],
    ["magic", 0.69, 0.9, 0.55],
  ],
  "sun-special": [
    ["magic", 0.42, 0.95, 0],
    ["chest", 0.8, 0.67, 0.6],
  ],
  "sun-death": [
    ["hurt", 0.39, 0.96, 0],
    ["hit", 0.45, 0.92, 0.22],
    ["chest", 0.6, 0.64, 0.8],
  ],
  "moon-intro": [
    ["magic", 0.7, 0.86, 0],
    ["collect", 1.54, 0.91, 0.44],
    ["magic", 1.34, 0.74, 1.18],
  ],
  "moon-cast": [
    ["magic", 1.28, 0.7, 0],
    ["collect", 1.68, 0.74, 0.16],
  ],
  "moon-launch": [
    ["shot", 1.34, 0.69, 0],
    ["collect", 1.84, 0.67, 0.04],
  ],
  "moon-dash": [
    ["shot", 0.77, 0.77, 0],
    ["step", 1.35, 1, 0.08],
    ["step", 1.74, 0.8, 0.17],
  ],
  "moon-impact": [
    ["hit", 0.69, 0.96, 0],
    ["magic", 1.33, 0.65, 0.05],
  ],
  "moon-transform": [
    ["magic", 0.63, 0.78, 0],
    ["chest", 1.28, 0.62, 0.4],
    ["magic", 1.67, 0.66, 0.7],
  ],
  "moon-special": [
    ["magic", 0.46, 0.89, 0],
    ["magic", 1.47, 0.78, 0.52],
  ],
  "moon-death": [
    ["magic", 0.58, 0.95, 0],
    ["collect", 0.75, 0.77, 0.35],
    ["magic", 1.72, 0.62, 0.78],
  ],
  bee: [
    ["shot", 1.66, 0.42, 0],
    ["shot", 1.4, 0.32, 0.085],
  ],
  spore: [
    ["step", 0.76, 0.78, 0],
    ["collect", 0.7, 0.5, 0.075],
  ],
  chill: [
    ["magic", 1.52, 0.53, 0],
    ["collect", 1.84, 0.75, 0.11],
  ],
  biscuit: [
    ["shot", 0.74, 0.68, 0],
    ["step", 1.9, 0.55, 0.12],
  ],
  seed: [
    ["shot", 1.4, 0.5, 0],
    ["shot", 1.97, 0.32, 0.06],
  ],
  bubble: [
    ["collect", 0.74, 0.85, 0],
    ["collect", 1.24, 0.72, 0.087],
  ],
  morph: [
    ["magic", 0.87, 0.87, 0],
    ["level", 1.56, 0.54, 0.26],
  ],
  legend: [
    ["chest", 0.84, 1, 0],
    ["magic", 1.38, 0.7, 0.26],
  ],
  boon: [
    ["select", 0.76, 0.6, 0],
    ["level", 0.93, 0.86, 0.08],
  ],
  evolve: [
    ["magic", 0.78, 0.95, 0],
    ["chest", 1.32, 0.95, 0.52],
  ],
  fuse: [
    ["magic", 0.68, 0.7, 0],
    ["hit", 0.7, 0.95, 0.48],
    ["level", 1.35, 0.86, 0.55],
  ],
  discover: [
    ["collect", 1.37, 0.86, 0],
    ["collect", 1.78, 0.86, 0.12],
  ],
  reap: [
    ["hurt", 0.43, 0.85, 0],
    ["magic", 0.34, 1.1, 0.08],
  ],
};
export function sfx(name: string) {
  if (!effectsVolume || document.hidden) return;
  if (name.startsWith("sino")) {
    const i = Number(name.slice(-1)),
      rate = [0.67, 0.8, 1, 1.19, 1.34, 1.59][i];
    playCue("chest", name, rate, 0.81);
    playCue(i === 3 ? "magic" : "level", name + "b", rate, 0.35, 0.06);
    return;
  }
  const mix = variation[name];
  if (!mix) {
    playCue(name, name);
    return;
  }
  mix.forEach(([key, rate, level, delay], i) =>
    playCue(key, name + i, rate, level, delay),
  );
}
function playCue(
  name: string,
  channel: string,
  rate = 1,
  volume = 1,
  delay = 0,
) {
  if (
    !Object.prototype.hasOwnProperty.call(cues, name) ||
    !effectsVolume ||
    document.hidden
  )
    return;
  const budget = name === "uivo" || name === "impulso" ? 12 : 10;
  const [level, interval] = cues[name];
  const stamp = performance.now();
  if (stamp - (recent.get(channel) ?? -Infinity) < interval || voices >= budget)
    return;
  recent.set(channel, stamp);
  unlockAudio();
  if (!ctx) return;
  void load(name)
    .then((buffer) => {
      if (
        !ctx ||
        voices >= budget ||
        performance.now() - stamp > 450 ||
        document.hidden
      )
        return;
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      gain.gain.value = level * volume;
      source.playbackRate.value = rate;
      source.buffer = buffer;
      source.connect(gain).connect(effects);
      source.onended = () => {
        voices--;
        source.disconnect();
        gain.disconnect();
      };
      source.start(ctx.currentTime + delay);
      voices++;
    })
    .catch(() => {});
}

export function needsGesture() {
  return ctx?.state !== "running";
}
