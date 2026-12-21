import { useEffect, useRef, useState } from "react";
import { FiBell, FiHeart, FiSettings, FiSend, FiActivity, FiServer } from "react-icons/fi";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* auto-advancing index; clicking a card can also set it */
function useCycle(n, ms) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still()) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms]);
  return [i, setI];
}

/* sliding-number counter: every digit is a column that rolls to its value */
function Odo({ value }) {
  const s = value.toLocaleString("en-US");
  return (
    <span className="odo" role="text" aria-label={s}>
      {[...s].map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={`d${s.length - i}`} className="od" aria-hidden="true" style={{ "--d": ch }}>
            <b>{"0123456789".split("").map((d) => <i key={d}>{d}</i>)}</b>
          </span>
        ) : (
          <span key={`c${s.length - i}`} aria-hidden="true">{ch}</span>
        )
      )}
    </span>
  );
}

const L = {
  toast:    { l: 17, t: 14, z: 40,  ry: 14,  rx: -4,  rz: -3, f: 6 },
  progress: { l: 37, t: 9,  z: -30, ry: 8,   rx: 6,   rz: 1,  f: 7 },
  sw:       { l: 63, t: 8,  z: -50, ry: -8,  rx: 6,   rz: 2,  f: 8 },
  tabs:     { l: 84, t: 18, z: 20,  ry: -16, rx: -3,  rz: 3,  f: 6.5 },
  icons:    { l: 14, t: 46, z: 70,  ry: 16,  rx: -5,  rz: -4, f: 7.5 },
  acc:      { l: 87, t: 48, z: 60,  ry: -16, rx: -4,  rz: 2,  f: 7 },
  radio:    { l: 30, t: 75, z: 30,  ry: 10,  rx: -8,  rz: -3, f: 8.5 },
  num:      { l: 52, t: 76, z: 90,  ry: -2,  rx: -10, rz: 1,  f: 6 },
  check:    { l: 74, t: 70, z: 40,  ry: -12, rx: -6,  rz: 3,  f: 9 },
};
const pos = (k, n) => ({
  left: `${L[k].l}%`, top: `${L[k].t}%`,
  "--z": `${L[k].z}px`, "--ry": `${L[k].ry}deg`, "--rx": `${L[k].rx}deg`, "--rz": `${L[k].rz}deg`,
  "--f": `${L[k].f}s`, "--n": n,
});
const Card = ({ k, n, title, children, onClick }) => (
  <div className="dc" style={pos(k, n)} onClick={onClick}>
    <h4>{title}</h4>
    {children}
  </div>
);

function Toast() {
  const msgs = ["Critical alert sent", "Lab result received", "Device reconnected", "Report pushed to HIS"];
  const [i, setI] = useCycle(msgs.length, 2600);
  return (
    <Card k="toast" n={0} title="Toast" onClick={() => setI((i + 1) % msgs.length)}>
      <div className="toast-box"><div className="toast" key={i}><i />{msgs[i]}</div></div>
    </Card>
  );
}

function Progress() {
  const [p, setP] = useState(still() ? 64 : 0);
  useEffect(() => {
    if (still()) return;
    const t = setInterval(() => setP((x) => (x >= 100 ? -25 : x + 1.6)), 70);
    return () => clearInterval(t);
  }, []);
  const v = Math.max(0, Math.min(100, Math.round(p)));
  return (
    <Card k="progress" n={1} title="Progress">
      <div className="row"><span>Syncing to HIS</span><span>{v}%</span></div>
      <div className="bar"><u style={{ width: `${v}%` }} /></div>
    </Card>
  );
}

function Switches() {
  const items = ["Auto-reconnect", "Queue push", "Live alerts"];
  const [i, setI] = useCycle(4, 1800);
  return (
    <Card k="sw" n={2} title="Switch" onClick={() => setI((i + 1) % 4)}>
      {items.map((t, k) => (
        <div className="row sw" key={t}>
          <span>{t}</span>
          <span className={"tg" + (k < i ? " on" : "")}><u /></span>
        </div>
      ))}
    </Card>
  );
}

function Tabs() {
  const tabs = ["ICU", "Lab", "Dashboard"];
  const text = ["Live vitals to ward dashboards", "Analyzer results to HIS/LIS", "Lab data collected in one view"];
  const [i, setI] = useCycle(3, 2800);
  return (
    <Card k="tabs" n={3} title="Tabs">
      <div className="tabs-in" style={{ "--i": i }}>
        {tabs.map((t, k) => (
          <button key={t} type="button" className={k === i ? "on" : ""} onClick={() => setI(k)}>{t}</button>
        ))}
      </div>
      <p className="tab-text" key={i}>{text[i]}</p>
    </Card>
  );
}

function Icons() {
  const icons = [FiBell, FiHeart, FiSettings, FiSend, FiActivity, FiServer];
  const [i, setI] = useCycle(icons.length, 900);
  return (
    <Card k="icons" n={4} title="Icons">
      <div className="ic-grid">
        {icons.map((Ic, k) => (
          <button key={k} type="button" aria-hidden="true" tabIndex={-1} className={k === i ? "on" : ""} onClick={() => setI(k)}>
            <Ic />
          </button>
        ))}
      </div>
    </Card>
  );
}

function Accordion() {
  const qa = [
    ["What if power fails?", "Batch files restart the server and queued values are pushed, so no lab data is lost."],
    ["Which protocols?", "HL7 and ASTM, over RS232 serial, LAN or Bluetooth."],
    ["Who sees the data?", "Doctors and nurses, on live dashboards in each ward."],
  ];
  const [i, setI] = useCycle(qa.length, 3600);
  return (
    <Card k="acc" n={5} title="Accordion">
      {qa.map(([q, a], k) => (
        <div className={"ac" + (k === i ? " open" : "")} key={q}>
          <button type="button" onClick={() => setI(k)}>{q}<span>⌃</span></button>
          <div className="ac-a"><div>{a}</div></div>
        </div>
      ))}
    </Card>
  );
}

function Radio() {
  const opts = ["RS232 Serial", "LAN · TCP/IP", "Bluetooth"];
  const [i, setI] = useCycle(opts.length, 2200);
  return (
    <Card k="radio" n={6} title="Connection">
      {opts.map((t, k) => (
        <div className={"rd" + (k === i ? " on" : "")} key={t} onClick={(e) => { e.stopPropagation(); setI(k); }}>
          <i />{t}
        </div>
      ))}
    </Card>
  );
}

function Counter() {
  const [n, setN] = useState(16400);
  useEffect(() => {
    if (still()) return;
    const t = setInterval(() => setN((x) => x + 3 + Math.floor(Math.random() * 12)), 1100);
    return () => clearInterval(t);
  }, []);
  return (
    <Card k="num" n={7} title="Sliding number">
      <div className="big"><Odo value={n} /></div>
      <small>readings streamed (live demo)</small>
    </Card>
  );
}

function Checks() {
  const items = ["Parse HL7", "Validate values", "Push to HIS"];
  const [i, setI] = useCycle(4, 1500);
  return (
    <Card k="check" n={8} title="Checklist" onClick={() => setI((i + 1) % 4)}>
      {items.map((t, k) => (
        <div className={"ck" + (k < i ? " on" : "")} key={t}>
          <i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3.5" /></svg></i>
          <span>{t}</span>
        </div>
      ))}
    </Card>
  );
}

export default function Deck() {
  const sec = useRef(null), stage = useRef(null);

  useEffect(() => {
    const el = sec.current, st = stage.current;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, vis = false;

    const io = new IntersectionObserver(([e]) => {
      vis = e.isIntersecting;
      if (vis) el.classList.add("in");
    }, { threshold: 0.12 });
    io.observe(el);

    const fit = () => el.style.setProperty("--s", Math.max(0.42, Math.min(1, el.clientWidth / 1100)).toFixed(3));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    const move = (e) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const leave = () => { tx = 0; ty = 0; };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);

    const loop = (now) => {
      if (vis) {
        const sway = still() ? 0 : Math.sin(now / 2600) * 0.25;
        x += (tx + sway - x) * 0.06;
        y += (ty - y) * 0.06;
        st.style.setProperty("--prx", `${(-y * 7).toFixed(2)}deg`);
        st.style.setProperty("--pry", `${(x * 10).toFixed(2)}deg`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section className="deck" ref={sec} aria-label="Live UI demo">
      <div className="deck-wrap">
        <div className="deck-stage" ref={stage}>
          <div className="dlogo"><div><span>DM</span></div></div>
          <Toast /><Progress /><Switches /><Tabs /><Icons />
          <Accordion /><Radio /><Counter /><Checks />
        </div>
      </div>
      <div className="deck-copy">
        <h2>Interfaces that feel alive.</h2>
        <p>
          Every card here is running: live numbers, toggles, tabs and progress, the same kind of
          real-time UI I build for hospital dashboards. Move your mouse to tilt the scene.
        </p>
        <a className="btn" href="#projects">See my projects</a>
      </div>
    </section>
  );
}