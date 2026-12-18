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

      v += (scrollY - last - v) * 0.12;
      last = scrollY;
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
  return null;
}