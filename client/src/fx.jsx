import { useEffect } from "react";
import { flushSync } from "react-dom";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Theme change as a circular wipe that grows from the button you clicked.
   Falls back to an instant swap where View Transitions are unsupported. */
export function swapTheme(e, apply) {
  if (!document.startViewTransition || still()) return apply();
  const r = e?.currentTarget?.getBoundingClientRect?.();
  const x = r ? r.left + r.width / 2 : innerWidth / 2;
  const y = r ? r.top + r.height / 2 : 0;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(() => flushSync(apply));
  t.ready.then(() =>
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(.65,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
    )
  );
}

/* One rAF loop drives three effects:
   1. cursor-lit card borders (--sx/--sy)
   2. kinetic hero name (--k per letter)
   3. marquee that speeds up, reverses and skews with scroll velocity */
export default function FX() {
  useEffect(() => {
    if (still()) return;
    let px = -9999, py = -9999, last = scrollY, v = 0, raf = 0;
    const disc = { x: null, y: 0, r: 0 };
    const lit = ".card,.skill,.cert,.info-card,.ab-panel";

    const frame = () => {
      document.querySelectorAll(lit).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -300 || r.top > innerHeight + 300) return;
        el.style.setProperty("--sx", `${px - r.left}px`);
        el.style.setProperty("--sy", `${py - r.top}px`);
      });
      document.querySelectorAll(".big-name .letter").forEach((el) => {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        el.style.setProperty("--k", Math.max(0, 1 - d / 190).toFixed(3));
      });

      /* the inverting circle: follows the cursor near the name, otherwise roams along it */
      const nm = document.querySelector(".big-name");
      if (nm) {
        const b = nm.getBoundingClientRect();
        if (disc.x === null) { disc.x = b.width / 2; disc.y = b.height / 2; }
        const near = px > b.left - 160 && px < b.right + 160 && py > b.top - 160 && py < b.bottom + 160;
        const t = performance.now() / 1000;
        let tx, ty, tr;
        if (near) { tx = Math.max(0, Math.min(b.width, px - b.left)); ty = Math.max(0, Math.min(b.height, py - b.top)); tr = b.height * 0.46; }
        else {
          tx = b.width * (0.5 + 0.46 * Math.sin(t * 0.55));
          ty = b.height * (0.5 + 0.12 * Math.sin(t * 0.9));
          tr = b.height * (0.36 + 0.1 * Math.sin(t * 1.3));
        }
        if (t < 2.4) tr = 0;
        disc.x += (tx - disc.x) * 0.1; disc.y += (ty - disc.y) * 0.1; disc.r += (tr - disc.r) * 0.1;
        nm.style.setProperty("--cx", `${disc.x.toFixed(1)}px`);
        nm.style.setProperty("--cy", `${disc.y.toFixed(1)}px`);
        nm.style.setProperty("--r", `${Math.max(0, disc.r).toFixed(1)}px`);
      }

      const dy = scrollY - last;
      v += (dy - v) * 0.12;
      last = scrollY;
      const nav = document.querySelector(".nav");
      if (nav) {
        const set = (k, val) => nav.dataset[k] !== val && (nav.dataset[k] = val);
        set("scrolled", scrollY > 40 ? "1" : "0");
        if (!document.querySelector(".links.open")) {
          if (dy > 6 && scrollY > 200) set("hide", "1");
          else if (dy < -4 || scrollY < 200) set("hide", "0");
        }
      }
      const marq = document.querySelector(".marquee");
      const anim = marq?.querySelector(".track")?.getAnimations()[0];
      if (anim) anim.playbackRate = Math.max(-5, Math.min(7, 1 + v * 0.4));
      marq?.style.setProperty("--skew", `${Math.max(-8, Math.min(8, -v * 0.3)).toFixed(2)}deg`);

      raf = requestAnimationFrame(frame);
    };

    const move = (e) => { px = e.clientX; py = e.clientY; };
    const leave = () => { px = py = -9999; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  /* Fit the name to its column: measured at the heaviest weight, so it never wraps */
  useEffect(() => {
    const h = document.querySelector(".big-name");
    if (!h) return;
    const box = h.parentElement;
    const fit = () => {
      const cs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = "800 100px Syne";
      const em = ctx.measureText(h.getAttribute("aria-label") || "Dhanush M").width / 100;
      const size = Math.max(32, Math.min(88, (avail * 0.96) / em));
      h.style.setProperty("--fs", `${size.toFixed(1)}px`);
    };
    fit();
    document.fonts?.load("800 100px Syne").then(fit).catch(() => {});
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const links = document.querySelector(".links");
    if (!links) return;
    let active = null;
    const place = (a) => {
      if (!a) return links.style.setProperty("--on", 0);
      links.style.setProperty("--ix", `${a.offsetLeft}px`);
      links.style.setProperty("--iw", `${a.offsetWidth}px`);
      links.style.setProperty("--on", 1);
    };
    const home = () => place(active);
    const spy = { rootMargin: "-45% 0px -50% 0px" };
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.querySelectorAll("a[aria-current]").forEach((x) => x.removeAttribute("aria-current"));
      active = e.target.id === "top" ? null : links.querySelector(`a[href="#${e.target.id}"]`);
      active?.setAttribute("aria-current", "true");
      home();
    }), spy);
    ["top", "about", "skills", "projects", "experience", "certificates", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const over = (e) => { const a = e.target.closest("a"); if (a && links.contains(a)) place(a); };
    links.addEventListener("pointerover", over);
    links.addEventListener("pointerleave", home);
    window.addEventListener("resize", home);
    return () => {
      io.disconnect();
      links.removeEventListener("pointerover", over);
      links.removeEventListener("pointerleave", home);
      window.removeEventListener("resize", home);
    };
  }, []);
  return null;
}

/* ------------------------------------------------------------------
   ShaderBG: full-screen WebGL background (domain-warped noise, "liquid
   aurora"). Reads --accent / --accent-2 / --bg so it follows the theme,
   ripples around the cursor, drifts with scroll, and renders at reduced
   resolution to stay cheap. No WebGL? The canvas simply stays empty and
   the neural background still shows.
------------------------------------------------------------------- */
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}";
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR, uM;
uniform float uT, uS, uI;
uniform vec3 uA, uB, uBg;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0.0,a=0.5;
  for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=0.5;}
  return v;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;
  vec2 p=(gl_FragCoord.xy-0.5*uR)/uR.y;
  vec2 m=(uM*uR-0.5*uR)/uR.y;
  vec2 d=p-m; float md=length(d);
  p+=d/(md+0.001)*0.07*exp(-md*3.0);
  p.y+=uS; p*=1.5;
  float t=uT*0.07;
  vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p+3.0*q+vec2(1.7,9.2)+t*1.3),fbm(p+3.0*q+vec2(8.3,2.8)-t*1.1));
  float f=fbm(p+3.0*r);
  vec3 col=uBg;
  col=mix(col,uA,smoothstep(0.30,0.85,f)*uI);
  col=mix(col,uB,smoothstep(0.35,1.0,length(q))*0.55*uI*f);
  col=mix(col,uA,pow(1.0-abs(2.0*f-1.0),7.0)*0.3*uI);
  col=mix(col,uA,exp(-md*md*14.0)*0.18*uI);
  col=mix(uBg,col,smoothstep(1.15,0.2,length(uv-0.5)*1.4));
  gl_FragColor=vec4(col,1.0);
}`;

const rgb = (hex, fallback) => {
  let s = (hex || "").trim().replace("#", "");
  if (s.length === 3) s = s.split("").map((x) => x + x).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return fallback;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
};

export function ShaderBG() {
  useEffect(() => {
    const c = document.getElementById("shader");
    const gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = mk(gl.VERTEX_SHADER, VERT), fs = mk(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const u = { R: U("uR"), M: U("uM"), T: U("uT"), S: U("uS"), I: U("uI"), A: U("uA"), B: U("uB"), Bg: U("uBg") };

    const root = document.documentElement;
    const colors = () => {
      const cs = getComputedStyle(root), light = root.dataset.theme === "light";
      gl.uniform3fv(u.A, rgb(cs.getPropertyValue("--accent"), [0.37, 0.88, 1]));
      gl.uniform3fv(u.B, rgb(cs.getPropertyValue("--accent-2"), [0.65, 0.54, 0.98]));
      gl.uniform3fv(u.Bg, rgb(cs.getPropertyValue("--bg"), light ? [0.95, 0.96, 0.99] : [0.03, 0.05, 0.09]));
      gl.uniform1f(u.I, light ? 0.26 : 0.4);
    };
    const size = () => {
      const sc = innerWidth < 760 ? 0.4 : 0.55;
      c.width = Math.max(2, Math.floor(innerWidth * sc));
      c.height = Math.max(2, Math.floor(innerHeight * sc));
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(u.R, c.width, c.height);
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tx = 0.5, ty = 0.5, mx = 0.5, my = 0.5, raf = 0;
    const draw = (now) => {
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      gl.uniform2f(u.M, mx, my);
      gl.uniform1f(u.T, still ? 20 : now / 1000);
      gl.uniform1f(u.S, scrollY / innerHeight * 0.15);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) raf = requestAnimationFrame(draw);
    };
    const move = (e) => { tx = e.clientX / innerWidth; ty = 1 - e.clientY / innerHeight; };
    const resize = () => { size(); if (still) draw(0); };

    colors(); size(); draw(0);
    if (!still) raf = requestAnimationFrame(draw);
    const mo = new MutationObserver(() => { colors(); if (still) draw(0); });
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf); mo.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas id="shader" aria-hidden="true" />;
}