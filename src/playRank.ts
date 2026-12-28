import {
  type Delivery,
  type Mark,
  enqueue,
  readList,
  writeList,
  periodKey,
} from "./legends.ts";
type Row = { name: string; rank: number; ms: number; self: boolean };
type Reply = {
  id: number;
  ok: boolean;
  owner?: string;
  name?: string;
  rows?: Row[];
  me?: Row;
  stale?: boolean;
};
type Bridge = {
  postMessage: (s: string) => void;
  onmessage: (e: MessageEvent) => void;
};
const pendingKey = "tiny.pgs.outbox.v1";
const preference = (id: string) => "tiny.pgs.allow." + id;
export class PlayRank {
  private bridge?: Bridge;
  owner = "";
  name = "";
  private seq = 0;
  private callbacks = new Map<number, (r: Reply) => void>();
  private flushing = false;
  private retry = 0;
  private failures = 0;
  private queue: Delivery[] = [];
  private cache = new Map<string, { time: number; value: Reply }>();
  changed = () => {};
  get enabled() {
    return !!this.bridge;
  }
  get joined() {
    try {
      return (
        !!this.owner && localStorage.getItem(preference(this.owner)) === "yes"
      );
    } catch {
      return false;
    }
  }
  pending(m: Mark) {
    return (
      readList<Delivery>(
        pendingKey,
        (x) => x.owner === this.owner && x.id === m.id && x.ms === m.ms,
      ).length > 0
    );
  }
  get waiting() {
    return this.queue.some((x) => x.owner === this.owner);
  }
  get eligible() {
    return this.joined ? this.owner : "";
  }
  constructor() {
    if (
      import.meta.env.MODE !== "android" ||
      location.origin !== "https://appassets.androidplatform.net" ||
      location.search
    )
      return;
    const b = (window as unknown as { TinyRank?: Bridge }).TinyRank;
    if (!b) return;
    this.bridge = b;
    this.queue = readList<Delivery>(
      pendingKey,
      (x) =>
        typeof x.owner === "string" &&
        periodKey(x.at, 0) === periodKey(Date.now(), 0) &&
        Number.isSafeInteger(x.ms) &&
        x.ms > 0,
    );
    b.onmessage = (e) => {
      try {
        let r = JSON.parse(e.data);
        this.callbacks.get(r.id)?.(r);
      } catch {}
    };
    window.addEventListener("online", () => this.flush());
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) void this.auth();
    });
    void this.auth();
  }
  private call(op: string, params: object = {}): Promise<Reply> {
    const id = ++this.seq;
    return new Promise((resolve) => {
      const done = (r: Reply) => {
        clearTimeout(timer);
        this.callbacks.delete(id);
        resolve(r);
      };
      const timer = setTimeout(
        () => done({ id, ok: false }),
        op === "login" ? 60000 : 15000,
      );
      this.callbacks.set(id, done);
      try {
        this.bridge!.postMessage(JSON.stringify({ id, op, v: 1, ...params }));
      } catch {
        done({ id, ok: false });
      }
    });
  }
  private authSeq = 0;
  async auth(login = false) {
    if (!this.bridge) return false;
    const token = ++this.authSeq;
    const r = await this.call(login ? "login" : "status");
    if (token !== this.authSeq) return false;
    const prev = this.owner;
    this.owner = r.ok && r.owner ? r.owner : "";
    this.name = r.name || "";
    if (prev !== this.owner) {
      this.cache.clear();
      this.changed();
    }
    if (this.joined) void this.flush();
    return !!this.owner;
  }
  opt(included: boolean) {
    if (!this.owner) return false;
    try {
      localStorage.setItem(preference(this.owner), included ? "yes" : "no");
    } catch {
      return false;
    }
    if (!included) {
      this.queue = this.queue.filter((q) => q.owner !== this.owner);
      writeList(pendingKey, this.queue);
      this.cache.clear();
    }
    this.changed();
    return true;
  }
  send(m: Mark, owner: string) {
    if (!owner || owner !== this.eligible) return false;
    this.queue = enqueue(this.queue, m, owner);
    const saved = writeList(pendingKey, this.queue);
    void this.flush();
    return saved;
  }
  private async flush() {
    if (this.flushing || !this.joined) return;
    this.flushing = true;
    clearTimeout(this.retry);
    this.queue = this.queue.filter(
      (x) => periodKey(x.at, 0) === periodKey(Date.now(), 0),
    );
    for (const x of [...this.queue]) {
      if (!this.eligible || x.owner !== this.owner || !this.queue.includes(x))
        continue;
      const r = await this.call("submit", {
        owner: x.owner,
        mode: x.mode,
        hero: x.hero,
        target: x.target,
        ms: x.ms,
        cycles: x.cycles,
        survival: x.survival,
        attempt: x.id,
      });
      if (r.ok) {
        this.queue = this.queue.filter((y) => x !== y);
        writeList(pendingKey, this.queue);
        this.cache.clear();
        this.failures = 0;
      }
    }
    writeList(pendingKey, this.queue);
    this.flushing = false;
    if (this.waiting && this.joined)
      this.retry = window.setTimeout(
        () => this.flush(),
        Math.min(300000, 5000 * 2 ** this.failures++),
      );
    this.changed();
  }
  async load(
    mode: number,
    target: number,
    period: number,
    near: boolean,
    force = false,
  ) {
    const owner = this.owner,
      key = [
        owner,
        mode,
        target,
        period,
        near,
        periodKey(Date.now(), period),
      ].join("|"),
      cached = this.cache.get(key);
    if (!force && cached && Date.now() - cached.time < 30000)
      return cached.value;
    const r = await this.call("load", { owner, mode, target, period, near });
    if (r.ok && owner === this.owner)
      this.cache.set(key, { time: Date.now(), value: r });
    return r;
  }
}
