import { useEffect, useRef } from "react";

/* Photo in the middle, tech badges orbiting in 3D around it.
   Move the mouse to tilt it, drag to spin it, click for sparks, double-click for a warp. */
export default function OrbitProfile({ photo, items }) {
  const root = useRef(null), orbit = useRef(null), fx = useRef(null);

  useEffect(() => {
    const el = root.current, o = orbit.current, c = fx.current, g = c.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const L = [...o.querySelectorAll("li")];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const start = performance.now();
    let spin = 0, speed = 0.006, drag = null, hover = false, warp = 0, vis = true, raf = 0;
    let W = 0, H = 0, stars = [], shoot = [];

    const size = () => {
      W = c.clientWidth; H = c.clientHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 140 }, () => ({ a: Math.random() * 6.283, r: (Math.random() * Math.hypot(W, H)) / 2 }));
    };

    /* spokes from the photo to every badge, a dot travelling along each, warp stars, shooting stars */
    const drawFx = (t) => {
      g.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, hue = (190 + t / 40) % 360;
      g.lineCap = "round";
      if (warp > 0) {
        warp--;
        for (const s of stars) {
          g.strokeStyle = `hsla(${hue},90%,75%,.8)`; g.lineWidth = 2;
          g.beginPath();
          g.moveTo(cx + Math.cos(s.a) * s.r, cy + Math.sin(s.a) * s.r);
          s.r += 8 + s.r * 0.06;
          g.lineTo(cx + Math.cos(s.a) * s.r, cy + Math.sin(s.a) * s.r);
          g.stroke();
          if (s.r > Math.hypot(W, H) / 1.5) s.r = 20;
        }
      }
      const cr = c.getBoundingClientRect();
      L.forEach((l, i) => {
        const r = l.firstElementChild.getBoundingClientRect();
        const px = r.x + r.width / 2 - cr.x, py = r.y + r.height / 2 - cr.y;
        g.strokeStyle = `hsla(${hue},90%,65%,.45)`; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
        const k = (t / 1400 + i / L.length) % 1;
        g.fillStyle = "#fff";
        g.beginPath(); g.arc(cx + (px - cx) * k, cy + (py - cy) * k, 2.5, 0, 7); g.fill();
      });
      if (Math.random() < 0.015) shoot.push({ x: Math.random() * W, y: Math.random() * H * 0.5, l: 1 });
      shoot = shoot.filter((s) => s.l > 0);
      for (const s of shoot) {
        g.strokeStyle = `rgba(255,255,255,${s.l})`;
        g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - 70, s.y - 30); g.stroke();
        s.x += 11; s.y += 5; s.l -= 0.02;
      }
    };

    const frame = (t) => {
      if (!still) raf = requestAnimationFrame(frame);
      if (!vis) return;
      const R = o.clientWidth * 0.41;
      const intro = still ? 1 : Math.min(1, Math.max(0, (t - start) / 1600));
      const ease = 1 - (1 - intro) ** 3;
      if (drag === null) { speed += ((hover || still ? 0 : 0.006) - speed) * 0.05; spin += speed; }
      L.forEach((l, i) => {
        const a = spin + (i / L.length) * 6.283, z = Math.sin(a), k = 0.8 + (0.3 * (z + 1)) / 2;
        const x = Math.cos(a) * R * ease, y = (z * R * 0.55 + Math.cos(a) * R * 0.3) * ease;
        l.style.transform = `translate(${x}px,${y}px) scale(${k * ease})`;
        l.style.zIndex = z > 0 ? 60 : 10;
        l.style.opacity = 0.55 + (0.45 * (z + 1)) / 2;
      });
      if (!still) drawFx(t);
    };

    const burst = (px, py) => {
      if (still) return;
      for (let i = 0; i < 24; i++) {
        const s = document.body.appendChild(document.createElement("i"));
        s.className = "op-spark"; s.style.left = px + "px"; s.style.top = py + "px";
        const a = (i / 24) * 6.283, r = 60 + Math.random() * 110;
        s.animate(
          [{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0 }],
          { duration: 800, easing: "ease-out" }
        ).onfinish = () => s.remove();
      }
    };

    const tilt = (e) => {
      if (still || !vis) return;
      o.style.setProperty("--ry", `${((e.clientX / innerWidth - 0.5) * 30).toFixed(1)}deg`);
      o.style.setProperty("--rx", `${((0.5 - e.clientY / innerHeight) * 30).toFixed(1)}deg`);
    };
    const down = (e) => { drag = e.clientX; el.setPointerCapture?.(e.pointerId); burst(e.clientX, e.clientY); };
    const move = (e) => { if (drag !== null) { speed = (e.clientX - drag) * 0.003; spin += speed; drag = e.clientX; } };
    const up = () => { drag = null; };
    const dbl = () => { if (!still) warp = 180; };
    const on = () => { hover = true; }, off = () => { hover = false; };

    size();
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(el);
    const ro = new ResizeObserver(() => { size(); if (still) frame(0); });
    ro.observe(c);

    window.addEventListener("pointermove", tilt, { passive: true });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("dblclick", dbl);
    L.forEach((l) => { l.firstElementChild.addEventListener("pointerenter", on); l.firstElementChild.addEventListener("pointerleave", off); });

    frame(performance.now());

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener("pointermove", tilt);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("dblclick", dbl);
      L.forEach((l) => { l.firstElementChild.removeEventListener("pointerenter", on); l.firstElementChild.removeEventListener("pointerleave", off); });
    };
  }, []);

  return (
    <figure className="op" ref={root} aria-label="Dhanush M with the technologies he works with orbiting his portrait">
      <canvas className="op-fx" ref={fx} aria-hidden="true" />
      <div className="op-orbit" ref={orbit}>
        <div className="op-comet" /><div className="op-comet two" />
        <div className="op-wave" /><div className="op-wave two" />
        <div className="op-ring" /><div className="op-arc" />
        <img className="op-photo" src={photo} alt="Portrait of Dhanush M" width="320" height="320" draggable="false" />
        <div className="op-scan" />
        <ul className="op-items">
          {items.map((it) => (
            <li key={it.name}><span title={it.name} style={{ color: it.color }}>{it.node}</span></li>
          ))}
        </ul>
      </div>
      <figcaption className="op-hint" aria-hidden="true">drag to spin · double-click for warp</figcaption>
    </figure>
  );
}