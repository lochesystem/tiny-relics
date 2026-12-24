// Web Audio plays the recorded clips only. A single context handles all voices.
const cues: Record<string, [number, number]> = {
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
let active: { source: AudioBufferSourceNode; gain: GainNode } | undefined;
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

export function music(track: string) {
  unlockAudio();
  if (!ctx || track === current) return;
  current = track;
  const version = ++revision;
  if (active) {
    const { source, gain } = active;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.085);
    source.stop(ctx.currentTime + 0.42);
    active = undefined;
  }
  if (!tracks.has(track)) return;
  void load(track)
    .then((buffer) => {
      if (!ctx || version !== revision) return;
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = track !== "win" && track !== "loss";
      gain.gain.value = source.loop ? 0 : 0.86;
      if (source.loop)
        gain.gain.linearRampToValueAtTime(0.65, ctx.currentTime + 0.26);
      source.connect(gain).connect(score);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (active?.source === source) {
          active = undefined;
          current = "";
        }
      };
      source.start();
      active = { source, gain };
    })
    .catch(() => {
      if (version === revision) current = "";
    });
}

export function sfx(name: string) {
  if (
    !Object.prototype.hasOwnProperty.call(cues, name) ||
    !effectsVolume ||
    document.hidden
  )
    return;
  const [level, interval] = cues[name];
  const stamp = performance.now();
  if (stamp - (recent.get(name) ?? -Infinity) < interval || voices >= 10)
    return;
  recent.set(name, stamp);
  unlockAudio();
  if (!ctx) return;
  void load(name)
    .then((buffer) => {
      if (
        !ctx ||
        voices >= 10 ||
        performance.now() - stamp > 450 ||
        document.hidden
      )
        return;
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      gain.gain.value = level;
      source.buffer = buffer;
      source.connect(gain).connect(effects);
      source.onended = () => {
        voices--;
        source.disconnect();
        gain.disconnect();
      };
      source.start();
      voices++;
    })
    .catch(() => {});
}

export function needsGesture() {
  return ctx?.state !== "running";
}
