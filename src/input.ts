import type { Save } from "./data";
export class Input {
  // Five entries are valid legacy saves. Resolve a free button without rewriting them.
  get specialButton() {
    const m = this.save.buttons,
      current = m[5];
    if (
      Number.isInteger(current) &&
      current >= 0 &&
      !m.slice(0, 5).includes(current)
    )
      return current;
    return [2, 3, 6, 7, 8, 10, 11].find((i) => !m.includes(i)) ?? 2;
  }
  keys = new Set<string>();
  pad?: Gamepad;
  was: boolean[] = [];
  bind = -1;
  prevDir = 0;
  next = 0;
  touch?: { x: number; y: number; id: number; finger: boolean };
  tx = 0;
  ty = 0;
  ax = 0;
  ay = 0;
  last = "touch";
  save: Save;
  app: HTMLElement;
  play: () => boolean;
  act: (action: string) => void;
  constructor(
    save: Save,
    app: HTMLElement,
    play: () => boolean,
    act: (action: string) => void,
  ) {
    this.save = save;
    this.app = app;
    this.play = play;
    this.act = act;
    const stick = document.getElementById("stick")!,
      nub = stick.firstElementChild as HTMLElement;
    app.onpointerdown = (e) => {
      if (!this.play() || this.touch || (e.target as Element).closest("button"))
        return;
      this.last = "touch";
      this.touch = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        finger: e.pointerType === "touch",
      };
      app.setPointerCapture(e.pointerId);
      const b = app.getBoundingClientRect();
      stick.style.display = "block";
      stick.style.left = e.clientX - b.left - stick.offsetWidth / 2 + "px";
      stick.style.top = e.clientY - b.top - stick.offsetHeight / 2 + "px";
      nub.style.transform = "";
    };
    app.onpointermove = (e) => {
      if (this.touch?.id !== e.pointerId) return;
      const dx = e.clientX - this.touch.x,
        dy = e.clientY - this.touch.y,
        r = stick.clientWidth / 2,
        scale = Math.max(r, Math.hypot(dx, dy));
      this.tx = dx / scale;
      this.ty = dy / scale;
      nub.style.transform =
        "translate(" + r * this.tx + "px," + r * this.ty + "px)";
    };
    app.onlostpointercapture =
      app.onpointercancel =
      app.onpointerup =
        (e) => {
          if (this.touch?.id === e.pointerId) this.release();
        };
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (
        [
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          " ",
          "enter",
          "escape",
          "w",
          "a",
          "s",
          "d",
          "p",
        ].includes(k)
      )
        e.preventDefault();
      this.keys.add(k);
      if (e.repeat) return;
      this.last = "keyboard";
      const a: Record<string, string> = {
        arrowup: "up",
        w: "up",
        s: "down",
        arrowdown: "down",
        a: "left",
        d: "right",
        arrowleft: "left",
        arrowright: "right",
        enter: "ok",
        " ": "ok",
        escape: "back",
        q: "prev",
        e: "next",
        p: "pause",
        f: "tralha",
      };
      if (a[k]) this.act(a[k]);
    });
    window.addEventListener("keyup", (e) =>
      this.keys.delete(e.key.toLowerCase()),
    );
    window.addEventListener("blur", () => {
      this.keys.clear();
      this.release();
      if (this.play()) this.act("pause");
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.play()) this.act("pause");
    });
  }
  release() {
    this.touch = undefined;
    this.tx = this.ty = 0;
    document.getElementById("stick")!.style.display = "none";
  }
  poll(now: number) {
    const pad =
      Array.from(navigator.getGamepads?.() || []).find((p) => p?.connected) ||
      undefined;
    if (!pad) {
      if (this.pad && this.last === "pad" && this.play()) this.act("pause");
      this.was = [];
      this.prevDir = 0;
      this.pad = undefined;
      this.ax = this.ay = 0;
      return;
    }
    const joined = this.pad?.index !== pad.index || this.pad?.id !== pad.id;
    this.pad = pad;
    const btn = pad.buttons.map((b) => b.pressed || b.value > 0.6),
      idx = btn.findIndex((b, i) => b && !this.was[i]);
    let x = pad.axes[0] || 0,
      y = pad.axes[1] || 0;
    const d = Math.hypot(x, y),
      f =
        d <= this.save.dead
          ? 0
          : Math.min(1, (d - this.save.dead) / (1 - this.save.dead)) / d;
    x = Number(!!btn[15]) - Number(!!btn[14]) || x * f;
    y = Number(!!btn[13]) - Number(!!btn[12]) || y * f;
    this.ax = x;
    this.ay = y;
    if (idx >= 0 || x || y) {
      this.last = "pad";
      this.release();
    }
    if (this.bind >= 0 && idx >= 0) {
      const m = this.save.buttons;
      if (this.bind === 5 || m.length > 5) m[5] = this.specialButton;
      const other = m.indexOf(idx);
      if (other !== -1) m[other] = m[this.bind];
      m[this.bind] = idx;
      this.bind = -1;
      this.act("bound");
    } else {
      const dir =
        Math.abs(x) > 0.53 && Math.abs(x) >= Math.abs(y)
          ? x > 0
            ? 1
            : 2
          : Math.abs(y) > 0.53
            ? y > 0
              ? 3
              : 4
            : 0;
      if (dir && (dir !== this.prevDir || now > this.next)) {
        this.act(["", "right", "left", "down", "up"][dir]);
        this.next = now + (dir === this.prevDir ? 150 : 380);
      }
      this.prevDir = dir;
      const extra = this.specialButton;
      if (
        !joined &&
        this.play() &&
        btn[extra] &&
        !this.was[extra] &&
        idx === extra
      )
        this.act("tralha");
      if (idx >= 0) {
        const a = ["ok", "back", "pause", "prev", "next"][
          this.save.buttons.indexOf(idx)
        ];
        if (a) this.act(a);
      }
    }
    this.was = btn;
  }
  vector() {
    const key = (a: string, b: string) =>
      Number(this.keys.has(a) || this.keys.has(b));
    const x = key("d", "arrowright") - key("a", "arrowleft"),
      y = key("s", "arrowdown") - key("w", "arrowup");
    // Check the current pad on every poll, even if its stick is resting.
    const touchAssist = !!this.touch?.finger && !this.pad && !x && !y;
    return [
      x || this.tx || this.ax,
      y || this.ty || this.ay,
      touchAssist,
    ] as const;
  }
}
