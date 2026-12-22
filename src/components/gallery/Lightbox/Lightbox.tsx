// src/components/gallery/Lightbox/Lightbox.tsx
"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import Close from "@/components/ui/Close/Close";
import Loader from "@/components/ui/Loader/Loader";
import { aspectOf, FALLBACK_SRC } from "@/lib/utils";
import type { Photo } from "@/types/gallery";
import styles from "./Lightbox.module.css";

type Pt = [number, number];
type Source = HTMLImageElement | HTMLCanvasElement;

interface Slot {
  asp: number;
  img: Source | null;
  p: Promise<void> | null;
  tex: WebGLTexture | null;
}

interface LightboxProps {
  photos: Photo[];
  index: number;
  open: boolean;
  onClose: () => void;
}

const SWAP_MS = 1100;
const MAX_W = 1600;
const OPEN_MS = 720;
const CLOSE_MS = 560;
const LOAD_TIMEOUT = 9000;
const MIN_ASP = 0.35;
const MAX_ASP = 3.5;
const EASE_OUT = "cubic-bezier(.22,1,.36,1)";
const FULL_CLIP = "inset(0px 0px 0px 0px round 6px)";
const CENTER: Pt = [0.5, 0.5];
const UNIFORMS = ["uA", "uB", "uP", "uO", "uR", "uAsp", "uAA", "uAB", "uFade"] as const;

const VERT = `
attribute vec2 p;
varying vec2 v;
void main(){
  v = vec2(p.x * .5 + .5, .5 - p.y * .5);
  gl_Position = vec4(p, 0., 1.);
}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform sampler2D uA, uB;
uniform float uP, uAsp, uAA, uAB, uFade;
uniform vec2 uO, uR;
vec2 cover(vec2 uv, float ca, float ta){
  vec2 s = ca > ta ? vec2(1., ta / ca) : vec2(ca / ta, 1.);
  return (uv - .5) * s + .5;
}
vec3 tap(sampler2D t, vec2 uv, float ta, float zoom, vec2 ca){
  vec2 u = (cover(uv, uAsp, ta) - .5) / zoom + .5;
  return vec3(texture2D(t, u + ca).r, texture2D(t, u).g, texture2D(t, u - ca).b);
}
void main(){
  vec2 uv = (v - .5) / uR + .5;
  if(uFade > .5){
    float k = uP * uP * (3. - 2. * uP);
    vec3 a = tap(uA, uv, uAA, 1., vec2(0.));
    vec3 b = tap(uB, uv, uAB, 1., vec2(0.));
    gl_FragColor = vec4(mix(a, b, k), 1.);
    return;
  }
  const float ZK = .045;
  const float W  = .16;
  vec2 d = uv - uO;
  d.x *= uAsp;
  float dist = length(d);
  vec2 far = vec2(max(uO.x, 1. - uO.x) * uAsp, max(uO.y, 1. - uO.y));
  float maxR = length(far);
  float front = uP * (maxR + W * 3.) - W * 1.5;
  float x = dist - front;
  float env = smoothstep(0., .06, uP) * (1. - smoothstep(.94, 1., uP));
  float ring = exp(-x * x / (W * W * .5)) * env;
  float m = 1. - smoothstep(front - W * .6, front + W * .6, dist);
  vec2 dir = d / max(dist, 1e-4);
  vec2 dv = vec2(dir.x / uAsp, dir.y);
  float k = 38.;
  float wave  = sin(x * k) * ring;
  float slope = cos(x * k) * k * ring;
  vec2 off = dv * wave * .02;
  vec2 ca  = off * .55;
  vec3 a = tap(uA, uv + off, uAA, 1. + ZK * uP, ca);
  vec3 b = tap(uB, uv + off, uAB, 1. + ZK * (1. - uP), ca);
  vec3 col = mix(a, b, m);
  vec3 n = normalize(vec3(-dir * slope * .0035, 1.));
  vec3 H = normalize(vec3(-.45, .55, .7) + vec3(0., 0., 1.));
  float spec = pow(max(dot(n, H), 0.), 50.) * ring;
  col *= 1. + .06 * wave;
  col += spec * vec3(1., .98, .95) * .55;
  gl_FragColor = vec4(col, 1.);
}`;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clampAsp = (a: number) => clamp(a, MIN_ASP, MAX_ASP);

function fullSrc(photo: Photo): string {
  const { image } = photo;
  const target = clamp(
    Math.round(Math.min(window.innerWidth, 1240) * (window.devicePixelRatio || 1)),
    800,
    MAX_W,
  );
  const width = Math.min(target, image.width);
  const height = Math.round(width / (image.width / image.height));
  const { props } = getImageProps({ src: image, alt: "", width, height });
  return props.srcSet?.split(",")[0]?.trim().split(" ")[0] || image.src;
}

export default function Lightbox({ photos, index, open, onClose }: LightboxProps) {
  if (!open || photos.length === 0) return null;
  return <Viewer photos={photos} index={index} onClose={onClose} />;
}

function Viewer({ photos, index, onClose }: Omit<LightboxProps, "open">) {
  const initial = useRef({ photos, index });
  const onCloseRef = useRef(onClose);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState(index);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const frame = frameRef.current;
    const stage = stageRef.current;
    const inner = innerRef.current;
    const canvas = canvasRef.current;
    if (!dialog || !frame || !stage || !inner || !canvas) return;

    const { photos: list, index: start } = initial.current;
    const total = list.length;
    const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => reduceMQ.matches;
    const slots: Slot[] = list.map((p) => ({ asp: aspectOf(p), img: null, p: null, tex: null }));
    const loc: Record<string, WebGLUniformLocation | null> = {};

    let cur = start;
    let tgt = start;
    let busy = false;
    let closing = false;
    let alive = true;
    let finished = false;
    let bgDown = false;
    let queued: [number, Pt] | null = null;
    let gl: WebGLRenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let ctxLost = false;
    let FW = 0;
    let FH = 0;
    let SW = 0;
    let SH = 0;
    let anims: Animation[] = [];
    let fallbackP: Promise<Source> | null = null;

    const ready = () => (prog && !ctxLost ? gl : null);

    const tileOf = (i: number): HTMLElement | null => {
      const root = dialog.closest("section");
      const tiles = root ? root.querySelectorAll<HTMLElement>("[data-tile]") : [];
      return tiles[i] ?? null;
    };

    const opener =
      tileOf(start) ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    const setup = (): boolean => {
      const opts: WebGLContextAttributes = {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
      };
      gl =
        gl ||
        (canvas.getContext("webgl", opts) as WebGLRenderingContext | null) ||
        (canvas.getContext("experimental-webgl", opts) as WebGLRenderingContext | null);
      const g = gl;
      if (!g) return false;
      const compile = (type: number, src: string) => {
        const s = g.createShader(type);
        if (!s) return null;
        g.shaderSource(s, src);
        g.compileShader(s);
        return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null;
      };
      const vs = compile(g.VERTEX_SHADER, VERT);
      const fs = compile(g.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      const p = g.createProgram();
      if (!p) return false;
      g.attachShader(p, vs);
      g.attachShader(p, fs);
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) return false;
      prog = p;
      g.useProgram(p);
      g.enable(g.SCISSOR_TEST);
      const buf = g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER, buf);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const a = g.getAttribLocation(p, "p");
      g.enableVertexAttribArray(a);
      g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      UNIFORMS.forEach((n) => {
        loc[n] = g.getUniformLocation(p, n);
      });
      g.uniform1i(loc.uA, 0);
      g.uniform1i(loc.uB, 1);
      slots.forEach((s) => {
        s.tex = null;
      });
      return true;
    };

    const makeTex = (g: WebGLRenderingContext, img: Source): WebGLTexture | null => {
      const t = g.createTexture();
      g.bindTexture(g.TEXTURE_2D, t);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      try {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
      } catch {
        g.deleteTexture(t);
        return null;
      }
      return t;
    };

    const upload = (i: number): boolean => {
      const s = slots[i];
      if (s.tex) return true;
      const g = ready();
      if (!s.img || !g) return false;
      s.tex = makeTex(g, s.img);
      return !!s.tex;
    };

    const texOf = (i: number) => (slots[i].tex || upload(i) ? slots[i].tex : null);

    const prune = (keep: number[]) => {
      const g = ready();
      slots.forEach((s, i) => {
        if (s.tex && !keep.includes(i)) {
          g?.deleteTexture(s.tex);
          s.tex = null;
        }
      });
    };

    const keepSet = () => [cur, (cur + 1) % total, (cur + total - 1) % total];

    const measure = (): boolean => {
      const W = frame.clientWidth;
      const H = frame.clientHeight;
      if (!W || !H) return false;
      FW = W;
      FH = H;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.max(1, Math.round(W * dpr));
      const bh = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ready()?.viewport(0, 0, bw, bh);
      return true;
    };

    const layout = (asp: number) => {
      if (!FW || !FH) return;
      const a = clampAsp(asp);
      SW = Math.min(FW, FH * a);
      SH = SW / a;
      stage.style.width = `${SW}px`;
      stage.style.height = `${SH}px`;
    };

    const draw = (a: number, b: number, p: number, o: Pt) => {
      const g = ready();
      if (!g || !slots[a].img || !slots[b].img || !FW || !FH || !SW || !SH) return;
      const ta = texOf(a);
      const tb = texOf(b);
      if (!ta || !tb) return;
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, ta);
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, tb);
      const cw = canvas.width;
      const ch = canvas.height;
      const rw = SW / FW;
      const rh = SH / FH;
      const pw = Math.min(cw, Math.ceil(rw * cw) + 2);
      const ph = Math.min(ch, Math.ceil(rh * ch) + 2);
      g.scissor(Math.max(0, Math.floor((cw - pw) / 2)), Math.max(0, Math.floor((ch - ph) / 2)), pw, ph);
      g.uniform1f(loc.uP, p);
      g.uniform2f(loc.uO, o[0], o[1]);
      g.uniform2f(loc.uR, rw, rh);
      g.uniform1f(loc.uAsp, SW / SH);
      g.uniform1f(loc.uAA, slots[a].asp);
      g.uniform1f(loc.uAB, slots[b].asp);
      g.uniform1f(loc.uFade, reduced() ? 1 : 0);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    };

    const redraw = () => {
      if (slots[cur].img) draw(cur, cur, 0, CENTER);
    };

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const im = new Image();
        im.decoding = "async";
        const to = window.setTimeout(() => {
          im.onload = null;
          im.onerror = null;
          resolve(null);
        }, LOAD_TIMEOUT);
        im.onload = () => {
          window.clearTimeout(to);
          resolve(im.naturalWidth ? im : null);
        };
        im.onerror = () => {
          window.clearTimeout(to);
          resolve(null);
        };
        im.src = src;
      });

    const solid = (): HTMLCanvasElement => {
      const c = document.createElement("canvas");
      c.width = 3;
      c.height = 2;
      const x = c.getContext("2d");
      if (x) {
        x.fillStyle = "#1e1e1d";
        x.fillRect(0, 0, 3, 2);
      }
      return c;
    };

    const getFallback = (): Promise<Source> => {
      fallbackP = fallbackP ?? loadImage(FALLBACK_SRC).then((im) => im || solid());
      return fallbackP;
    };

    const loadFull = (i: number): Promise<void> => {
      const s = slots[i];
      if (s.p) return s.p;
      s.p = (async () => {
        let im = await loadImage(fullSrc(list[i]));
        if (im) {
          s.img = im;
          if (ready() && !upload(i)) im = null;
        }
        if (!im) {
          s.img = await getFallback();
          s.tex = null;
          if (ready() && !upload(i)) {
            s.img = solid();
            s.tex = null;
            upload(i);
          }
        }
        const el = s.img;
        if (el) {
          const w = el instanceof HTMLImageElement ? el.naturalWidth : el.width;
          const h = el instanceof HTMLImageElement ? el.naturalHeight : el.height;
          if (w && h) s.asp = w / h;
        }
        if (!alive) prune([]);
      })();
      return s.p;
    };

    const preload = () => {
      void loadFull((cur + 1) % total);
      void loadFull((cur + total - 1) % total);
    };

    const tween = (ms: number, fn: (t: number) => void, stop: () => boolean) =>
      new Promise<void>((resolve) => {
        const t0 = performance.now();
        const f = (now: number) => {
          if (stop()) return resolve();
          const t = clamp((now - t0) / ms, 0, 1);
          fn(t);
          if (t < 1) requestAnimationFrame(f);
          else resolve();
        };
        requestAnimationFrame(f);
      });

    const showFallback = (i: number) => {
      const im = slots[i].img;
      const url = im instanceof HTMLImageElement ? im.src : (im?.toDataURL() ?? "");
      inner.style.backgroundImage = `url("${url}")`;
      stage.classList.remove(styles.live);
    };

    function goTo(to: number, o: Pt) {
      if (!alive || closing || (to === cur && !busy)) return;
      if (busy) {
        if (!queued && to !== tgt) {
          queued = [to, o];
          tgt = to;
        }
        return;
      }
      void run(to, o);
    }

    function step(dir: number) {
      goTo((tgt + dir + total) % total, [dir > 0 ? 0.92 : 0.08, 0.5]);
    }

    async function run(to: number, o: Pt) {
      busy = true;
      tgt = to;
      const from = cur;
      setLoading(true);
      await loadFull(to);
      setLoading(false);
      if (alive && !closing) {
        setCurrent(to);
        if (ready()) {
          upload(to);
          const rd = reduced();
          const a0 = clampAsp(slots[from].asp);
          const a1 = clampAsp(slots[to].asp);
          await tween(
            rd ? 450 : SWAP_MS,
            (t) => {
              const e = ease(t);
              layout(rd ? a1 : lerp(a0, a1, e));
              draw(from, to, e, o);
            },
            () => closing || !alive,
          );
          if (alive && !closing) {
            cur = to;
            layout(slots[to].asp);
            draw(to, to, 0, CENTER);
          }
        } else {
          cur = to;
          layout(slots[to].asp);
          showFallback(to);
        }
        if (alive && !closing) {
          preload();
          prune(keepSet());
        }
      }
      busy = false;
      tgt = cur;
      if (queued && alive && !closing) {
        const [q, qo] = queued;
        queued = null;
        goTo(q, qo);
      } else {
        queued = null;
      }
    }

    const tileClip = (tile: HTMLElement) => {
      const r = stage.getBoundingClientRect();
      const t = tile.getBoundingClientRect();
      const rad = parseFloat(getComputedStyle(tile).borderTopLeftRadius) || 0;
      return `inset(${t.top - r.top}px ${r.right - t.right}px ${r.bottom - t.bottom}px ${t.left - r.left}px round ${rad}px)`;
    };

    const animateIn = (tile: HTMLElement | null) => {
      if (reduced() || !tile) {
        stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: "ease" });
        return;
      }
      stage.animate([{ clipPath: tileClip(tile) }, { clipPath: FULL_CLIP }], {
        duration: OPEN_MS,
        easing: EASE_OUT,
      });
      inner.animate([{ transform: "scale(1.18)" }, { transform: "scale(1)" }], {
        duration: OPEN_MS,
        easing: EASE_OUT,
      });
    };

    const finishClose = () => {
      if (finished || !alive) return;
      finished = true;
      if (dialog.open) dialog.close();
      anims.forEach((x) => x.cancel());
      anims = [];
      (tileOf(cur) ?? opener)?.focus({ preventScroll: true });
      onCloseRef.current();
    };

    const close = async () => {
      if (!alive || closing) return;
      closing = true;
      queued = null;
      setLoading(false);
      dialog.classList.remove(styles.show);
      const tile = tileOf(cur);
      const t = tile?.getBoundingClientRect();
      const visible =
        !!t &&
        t.bottom > 0 &&
        t.top < window.innerHeight &&
        t.right > 0 &&
        t.left < window.innerWidth;
      let a: Animation;
      if (reduced()) {
        a = stage.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: "ease",
          fill: "forwards",
        });
        anims = [a];
      } else if (!visible || !tile) {
        a = stage.animate(
          [
            { opacity: 1, transform: "scale(1)" },
            { opacity: 0, transform: "scale(.97)" },
          ],
          { duration: 380, easing: "ease", fill: "forwards" },
        );
        anims = [a];
      } else {
        a = stage.animate([{ clipPath: FULL_CLIP }, { clipPath: tileClip(tile) }], {
          duration: CLOSE_MS,
          easing: EASE_OUT,
          fill: "forwards",
        });
        const b = inner.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }], {
          duration: CLOSE_MS,
          easing: EASE_OUT,
          fill: "forwards",
        });
        anims = [a, b];
      }
      try {
        await a.finished;
      } catch { }
      finishClose();
    };

    const lockScroll = () => {
      const sw = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.overflow = "hidden";
      if (sw > 0) document.body.style.paddingRight = `${sw}px`;
    };

    const unlockScroll = () => {
      document.documentElement.style.overflow = "";
      document.body.style.paddingRight = "";
    };

    const isUI = (el: EventTarget | null) => el instanceof Element && !!el.closest("[data-ui]");

    const onLost = (e: Event) => {
      e.preventDefault();
      ctxLost = true;
      stage.classList.remove(styles.live);
    };

    const onRestored = () => {
      ctxLost = false;
      if (setup() && alive) {
        measure();
        if (slots[cur].img) {
          layout(slots[cur].asp);
          draw(cur, cur, 0, CENTER);
          stage.classList.add(styles.live);
        }
      }
    };

    const onDialogDown = (e: PointerEvent) => {
      bgDown = !isUI(e.target);
    };

    const onDialogClick = (e: MouseEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const nav = t.closest<HTMLElement>("[data-dir]");
      if (nav) {
        step(Number(nav.dataset.dir));
        return;
      }
      if (t.closest("[data-close]")) {
        void close();
        return;
      }
      if (bgDown && !isUI(t)) void close();
      bgDown = false;
    };

    const onCancel = (e: Event) => {
      e.preventDefault();
      void close();
    };

    let px = 0;
    let py = 0;
    let pid: number | null = null;

    const onStageDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      px = e.clientX;
      py = e.clientY;
      pid = e.pointerId;
    };

    const onStageCancel = () => {
      pid = null;
    };

    const onStageUp = (e: PointerEvent) => {
      if (pid !== e.pointerId) return;
      pid = null;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        step(dx < 0 ? 1 : -1);
      } else if (Math.hypot(dx, dy) < 10) {
        const r = stage.getBoundingClientRect();
        goTo((tgt + 1) % total, [
          clamp((e.clientX - r.left) / r.width, 0, 1),
          clamp((e.clientY - r.top) / r.height, 0, 1),
        ]);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };

    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    dialog.addEventListener("pointerdown", onDialogDown);
    dialog.addEventListener("click", onDialogClick);
    dialog.addEventListener("cancel", onCancel);
    stage.addEventListener("pointerdown", onStageDown);
    stage.addEventListener("pointercancel", onStageCancel);
    stage.addEventListener("pointerup", onStageUp);
    document.addEventListener("keydown", onKey);

    const ro = new ResizeObserver(() => {
      if (!alive || closing) return;
      if (!measure()) return;
      if (busy) return;
      layout(slots[cur].asp);
      if (stage.classList.contains(styles.live)) redraw();
    });
    ro.observe(frame);

    setup();
    lockScroll();

    const startTile = tileOf(start);
    const thumb = startTile?.querySelector("img")?.currentSrc || list[start].image.blurDataURL;
    if (thumb) inner.style.backgroundImage = `url("${thumb}")`;

    dialog.showModal();
    measure();
    layout(slots[start].asp);
    void dialog.offsetWidth;
    dialog.classList.add(styles.show);
    animateIn(startTile);

    void loadFull(start).then(() => {
      setLoading(false);
      if (!alive || closing) return;
      layout(slots[start].asp);
      if (ready()) {
        draw(start, start, 0, CENTER);
        stage.classList.add(styles.live);
      } else {
        showFallback(start);
      }
      preload();
    });

    return () => {
      alive = false;
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      dialog.removeEventListener("pointerdown", onDialogDown);
      dialog.removeEventListener("click", onDialogClick);
      dialog.removeEventListener("cancel", onCancel);
      stage.removeEventListener("pointerdown", onStageDown);
      stage.removeEventListener("pointercancel", onStageCancel);
      stage.removeEventListener("pointerup", onStageUp);
      document.removeEventListener("keydown", onKey);
      anims.forEach((x) => x.cancel());
      prune([]);
      const released = gl;
      window.setTimeout(() => {
        if (!canvas.isConnected) released?.getExtension("WEBGL_lose_context")?.loseContext();
      }, 0);
      if (dialog.open) dialog.close();
      unlockScroll();
    };
  }, []);

  const photo = photos[current];
  const single = photos.length < 2;

  return (
    <dialog ref={dialogRef} className={styles.lb} aria-label="Photo viewer">
      <div className={styles.bg} />
      <div className={styles.shell}>
        <div className={styles.frame} ref={frameRef}>
          <div className={styles.stage} ref={stageRef} data-ui role="img" aria-label={photo.alt}>
            <div className={styles.inner} ref={innerRef}>
              <canvas ref={canvasRef} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.closeWrap}>
        <Close />
      </div>
      <button
        className={`${styles.btn} ${styles.prev}`}
        type="button"
        aria-label="Previous photo"
        data-ui
        data-dir="-1"
        hidden={single}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        className={`${styles.btn} ${styles.next}`}
        type="button"
        aria-label="Next photo"
        data-ui
        data-dir="1"
        hidden={single}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <div className={styles.bar} data-ui>
        <p key={current} className={styles.title} aria-hidden="true">
          {photo.title}
        </p>
      </div>
      <div className={styles.loader}>
        <Loader active={loading} />
      </div>
      <p className="sr-only" aria-live="polite">
        {`${photo.title}, ${current + 1} of ${photos.length}`}
      </p>
    </dialog>
  );
}