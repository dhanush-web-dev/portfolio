import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./App.css";
import FX, { swapTheme, ShaderBG } from "./fx.jsx";
import "./fx.css";
import OrbitProfile from "./OrbitProfile.jsx";
import "./OrbitProfile.css";
import photo from "./assets/DHANUSH.png";
import {
  FaReact, FaNodeJs, FaJs, FaHtml5, FaCss3Alt, FaBootstrap, FaGithub,
  FaLinux, FaWindows, FaRaspberryPi, FaMobileAlt, FaExchangeAlt,
  FaHeartbeat, FaFlask, FaLinkedinIn, FaEnvelope, FaArrowRight, FaDownload, FaMapMarkerAlt, FaEye,
} from "react-icons/fa";
import {
  SiExpress, SiSocketdotio, SiMysql, SiMariadb, SiPostman, SiFigma,
  SiClaude, SiGooglegemini, SiDeepseek,
} from "react-icons/si";
import { RiOpenaiFill } from "react-icons/ri";
import { VscCode } from "react-icons/vsc";

// Certificate images load optionally, so a missing file never crashes the page
const certImages = import.meta.glob("./assets/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" });
const certImg = (...names) => names.map((n) => certImages[`./assets/${n}`]).find(Boolean);
const slaCert = certImg("SLA.png");
const ibmCert = certImg("IBM.jpg");

// Resume: uses any PDF found in src/assets, otherwise /public/Dhanush_M_Frontend_Developer.pdf
const pdfFiles = import.meta.glob("./assets/*.pdf", { eager: true, import: "default" });
const resumeUrl = Object.values(pdfFiles)[0] || "/Dhanush_M_Frontend_Developer.pdf";

/* ---------- CONTENT (from your resume) ---------- */
const me = {
  name: "Dhanush M",
  roles: ["Frontend Developer", "React.js Developer", "Node.js developer","Software developer"],
  intro:
    "I build responsive, component-based interfaces with React.js, and connect them to live backend data through REST APIs and Socket.IO.",
  email: "dhanushdhanush1467@gmail.com",
  phone: "+91 8838789813",
  location: "Chennai, Tamil Nadu, India",
  github: "https://github.com/dhanush-web-dev",
  linkedin: "https://linkedin.com/in/dhanush-m-774b2b286",
  resume: resumeUrl,
};

const about = [
  "I'm a frontend-focused software developer with 2+ years of experience building responsive, component-based interfaces in React.js, JavaScript, HTML, CSS and Bootstrap.",
  "At Health Sensei I work on hospital dashboards, where the screen has to show live patient data from ICU monitors without lag. That taught me to care about real-time updates, clear alerts and reliable production support.",
  "I'm now looking for a Frontend / React.js Developer role, where I can bring that real-time, production-ready mindset to user-facing products.",
];

const keywords = ["React.js", "live patient data", "real-time updates", "clear alerts", "reliable production support", "Frontend / React.js Developer"];
function Rich({ text }) {
  const parts = text.split(new RegExp(`(${keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})`, "g"));
  return parts.map((t, i) => (keywords.includes(t) ? <mark key={i}>{t}</mark> : t));
}

const roleCards = [
  {
    tag: "01 · ICU",
    title: "ICU Remote Monitoring Dashboard",
    stack: "Node.js · Express.js · Socket.IO · REST APIs · HL7 · TCP/IP · Bluetooth · MySQL · Raspberry Pi",
    points: [
      "Integrated multiple ICU monitor types with the Hospital Information System (HIS) over HL7 and TCP/IP for real-time data transfer.",
      "Integrated Central Monitoring Systems (CNS) to display multiple ICU beds on a single screen.",
      "Streamed live ECG, SpO2, NIBP, respiration, pulse rate and temperature data to dashboards using Node.js, Socket.IO and REST APIs.",
      "Built configurable alerts for abnormal vital signs.",
      "Developed user management that lets a single user ID view multiple wards.",
      "Added IP configuration settings to set up devices and wards without code changes.",
      "Controlled which ward and patient data is stored in the live database and included in reports.",
      "Customized the frontend to give doctors and nurses clear, readable views.",
      "Built Bluetooth glucometer integration with automatic export of readings to Excel.",
      "Managed Raspberry Pi devices used to collect and transmit healthcare data.",
      "Implemented error handling and auto-reconnection, and handled hospital deployment and production support.",
    ],
  },
  {
    tag: "02 · LAB",
    title: "Laboratory Machine Interface",
    stack: "Node.js · REST APIs · HL7 · ASTM · RS232 Serial · LAN / TCP · Batch Scripts · MySQL",
    points: [
      "Interfaced a range of laboratory analyzers with HIS/LIS using ASTM and HL7.",
      "Connected analyzers through RS232-to-USB serial or LAN (IP and port).",
      "Wrote custom Node.js parser classes with conditional parameter mapping and QC sample handling.",
      "Automated lab report transfer to hospital workflows through REST APIs.",
      "Designed simple daily workflows for lab technicians.",
      "Created batch files to restart the script server automatically after a system or power shutdown.",
      "Built queue-based delivery that stores pending results and sends them after restart, preventing data loss.",
      "Added logging, retries, validation and exception handling.",
      "Provided live debugging, issue resolution and production support.",
    ],
  },
  {
    tag: "03 · DASHBOARD",
    title: "Lab Data Dashboard (In Progress)",
    stack: "Node.js · REST APIs · MySQL",
    points: [
      "Developing a dashboard that collects and displays data from interfaced lab analyzers.",
      "Extending the lab interface so dashboard screens use real analyzer data from hospital workflows.",
    ],
  },
  {
    tag: "04 · E-COMMERCE",
    title: "E-commerce Clothing Website (In Progress)",
    stack: "React · React Router · Axios · Node.js · Express.js · MySQL · JWT · bcrypt · Multer · Chart.js · Recharts",
    points: [
      "Developing a full-stack online clothing store with a customer website, admin panel and seller panel.",
      "Built product listing, product details, related products, reviews, wishlist and cart features in React.",
      "Developed REST APIs with Node.js, Express.js and MySQL for users, products, cart, orders, brands and banners.",
      "Implemented secure authentication with JWT and bcrypt, login attempt limits and admin-only route protection.",
      "Built a Cash on Delivery checkout with coupons, shipping fee calculation and database transactions.",
      "Added order tracking and cancellation, with stock and coupon usage restored on cancel.",
      "Developed admin and seller screens to manage products, orders, brands and view sales analytics.",
      "Added image uploads with file type validation using Multer, and secured HTTP headers with Helmet.",
    ],
  },
];

const howIWork = ["Problem solving and debugging", "Troubleshooting", "Analytical thinking", "Production support", "Team collaboration", "Communication", "Time management", "Quick learning", "AI-assisted development"];

const skills = {
  Frontend: ["React.js", "JavaScript (ES6+)", "HTML5", "CSS3", "Bootstrap", "Responsive design"],
  "Frontend–backend": ["REST API consumption", "Socket.IO", "Postman"],
  "Backend basics": ["Node.js", "Express.js", "MySQL", "MariaDB"],
  Tools: ["VS Code", "Figma", "GitHub", "Linux (Ubuntu)", "Windows"],
  Healthcare: ["HL7", "ASTM", "Raspberry Pi"],
  "AI tools": ["ChatGPT", "Claude", "Gemini", "DeepSeek"],
};

const projects = [
  {
    title: "E-Commerce Web Application",
    type: "In Progress",
    desc: "Developing a responsive multi-vendor e-commerce platform with product listings, shopping cart, product management and separate buyer, seller and admin dashboards. Building reusable React components and integrating backend APIs for smooth application functionality.",
    stack: ["React.js", "JavaScript", "HTML5", "CSS3", "Node.js", "Express.js", "MySQL"],
    code: "https://github.com/dhane2e/WEB-FILES",
  },
  {
    title: "ICU Remote Monitoring Dashboard",
    type: "Healthcare",
    desc: "Developed a real-time ICU monitoring solution to collect and display patient vital signs, including ECG, SpO2, NIBP, heart rate, respiration and temperature. Integrated medical devices with hospital systems using HL7 and TCP/IP, with real-time updates and abnormal-value alerts.",
    stack: ["Node.js", "Express.js", "Socket.IO", "REST APIs", "HL7", "TCP/IP", "MySQL"],
    note: "Company Project",
  },
  {
    title: "Laboratory Reporting Interface",
    type: "Healthcare",
    desc: "Developed a laboratory analyzer integration system to automate test result transfers to HIS/LIS applications. Implemented ASTM and HL7 message parsing, RS232 serial communication, dynamic parameter mapping, data validation and error handling for reliable laboratory reporting.",
    stack: ["Node.js", "Express.js", "REST APIs", "HL7", "ASTM", "RS232", "MySQL"],
    note: "Company Project",
  },
];

const timeline = [
  { when: "May 2024 – now", what: "Software Developer, Health Sensei India Pvt. Ltd.", note: "Chennai. Built REST APIs and real-time ICU dashboards, integrated monitors and lab analyzers with hospital systems, and handled deployment and production support." },
  { when: "Aug 2023", what: "JavaScript course, IBM Developer Skills Network", note: "Issued by Etrain Education. Completed with a passing grade." },
  { when: "Feb – Aug 2023", what: "Web Development Certification, SLA Institute", note: "HTML, CSS, JavaScript and Bootstrap. Completed with Grade A." },
  { when: "2019 – 2022", what: "B.Sc. Zoology, Ramakrishna Mission Vivekananda College", note: "Chennai. CGPA 6.09." },
];

const nav = ["about", "skills", "projects", "experience", "certificates", "contact"];

/* ---------- HOOKS ---------- */
function useTyped(words) {
  const [text, setText] = useState("");
  useEffect(() => {
    let w = 0, i = 0, del = false, t;
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      setText(word.slice(0, i));
      let wait = del ? 40 : 90;
      if (!del && i === word.length) { del = true; wait = 1400; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      t = setTimeout(tick, wait);
    };
    tick();
    return () => clearTimeout(t);
  }, [words]);
  return text;
}

function NeuralBG() {
  useEffect(() => {
    const c = document.getElementById("neural");
    const ctx = c.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, pts, raf, mouse = { x: -999, y: -999 };
    const init = () => {
      w = c.width = window.innerWidth; h = c.height = window.innerHeight;
      pts = Array.from({ length: Math.min(90, Math.floor((w * h) / 16000)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4,
      }));
    };
    const draw = () => {
      const col = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#5ee1ff";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = col; ctx.strokeStyle = col;
      pts.forEach((a, i) => {
        if (!still) { a.x += a.vx; a.y += a.vy; }
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 7); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .35; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const m = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (m < 170) { ctx.globalAlpha = (1 - m / 170) * .6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      });
      if (!still) raf = requestAnimationFrame(draw);
    };
    const move = (e) => { mouse = { x: e.clientX, y: e.clientY }; };
    init(); draw();
    window.addEventListener("resize", init); window.addEventListener("mousemove", move);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", init); window.removeEventListener("mousemove", move); };
  }, []);
  return <canvas id="neural" aria-hidden="true" />;
}

const tilt = {
  onMouseMove: (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    e.currentTarget.style.setProperty("--rx", `${(-y * 10).toFixed(1)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(x * 12).toFixed(1)}deg`);
    e.currentTarget.style.setProperty("--gx", `${(x + .5) * 100}%`);
    e.currentTarget.style.setProperty("--gy", `${(y + .5) * 100}%`);
  },
  onMouseLeave: (e) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); },
};

/* ---------- SKILL ICONS ---------- */
// [Icon component, brand color]. "currentColor" follows the theme text color,
// so dark logos (GitHub, Express, Socket.IO) stay visible in light and dark mode.
const skillIcons = {
  "React.js": [FaReact, "#61dafb"],
  "JavaScript (ES6+)": [FaJs, "#f7df1e"],
  HTML5: [FaHtml5, "#e34f26"],
  CSS3: [FaCss3Alt, "#1572b6"],
  Bootstrap: [FaBootstrap, "#7952b3"],
  "Responsive design": [FaMobileAlt, "#5ee1ff"],
  "REST API consumption": [FaExchangeAlt, "#5ee1ff"],
  "Socket.IO": [SiSocketdotio, "currentColor"],
  Postman: [SiPostman, "#ff6c37"],
  "Node.js": [FaNodeJs, "#68a063"],
  "Express.js": [SiExpress, "currentColor"],
  MySQL: [SiMysql, "#4479a1"],
  MariaDB: [SiMariadb, "#c0765a"],
  "VS Code": [VscCode, "#007acc"],
  Figma: [SiFigma, "#f24e1e"],
  GitHub: [FaGithub, "currentColor"],
  "Linux (Ubuntu)": [FaLinux, "#e95420"],
  Windows: [FaWindows, "#00a4ef"],
  HL7: [FaHeartbeat, "#ff4d6d"],
  ASTM: [FaFlask, "#9b87f5"],
  "Raspberry Pi": [FaRaspberryPi, "#c51a4a"],
  ChatGPT: [RiOpenaiFill, "#10a37f"],
  Claude: [SiClaude, "#d97757"],
  Gemini: [SiGooglegemini, "#8ab4f8"],
  DeepSeek: [SiDeepseek, "#4d6bfe"],
};

function SkillIcon({ name }) {
  const [Icon, color] = skillIcons[name] || [FaJs, "#5ee1ff"];
  return <Icon className="sk-icon" style={{ color }} aria-hidden="true" />;
}

/* ---------- FUTURISTIC EXTRAS ---------- */
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sections = ["top", "about", "skills", "projects", "experience", "certificates", "contact"];

function Cursor() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const dot = document.getElementById("cur-dot"), ring = document.getElementById("cur-ring");
    let x = -100, y = -100, rx = -100, ry = -100, raf;
    const move = (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; };
    const over = (e) => ring.classList.toggle("big", !!e.target.closest("a,button,input,textarea,.card"));
    const loop = () => { rx += (x - rx) * 0.16; ry += (y - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px)`; raf = requestAnimationFrame(loop); };
    loop();
    window.addEventListener("mousemove", move); window.addEventListener("mouseover", over);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove", move); window.removeEventListener("mouseover", over); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  return <><div id="cur-ring" aria-hidden="true" /><div id="cur-dot" aria-hidden="true" /></>;
}

function Boot({ done }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPct((v) => { if (v >= 100) { clearInterval(t); done(); return 100; } return v + 4; }), 35);
    return () => clearInterval(t);
  }, [done]);
  return (
    <div className="boot" role="status" aria-label="Loading">
      <p>Initializing portfolio</p>
      <div className="boot-bar"><span style={{ width: `${pct}%` }} /></div>
      <small>{pct}%</small>
    </div>
  );
}

function H({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, text = children, chars = "01<>/{}[]#$%&";
    if (reduce()) return;
    let timer;
    const run = () => {
      let f = 0;
      timer = setInterval(() => {
        el.textContent = [...text].map((c, i) => (c === " " || i < f / 2 ? c : chars[(Math.random() * chars.length) | 0])).join("");
        if (++f / 2 >= text.length) { clearInterval(timer); el.textContent = text; }
      }, 32);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } });
    io.observe(el);
    return () => { clearInterval(timer); io.disconnect(); };
  }, [children]);
  return <h2 ref={ref}>{children}</h2>;
}

function Stat({ n, suffix, label }) {
  const [v, setV] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduce()) return setV(n);
      let start = null;
      const step = (t) => { start ??= t; const k = Math.min(1, (t - start) / 1300); setV(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [n]);
  return <div className="stat" ref={ref}><strong>{v}{suffix}</strong><span>{label}</span></div>;
}

function Stats() {
  return (
    <section className="stats reveal" aria-label="Quick facts">
      <Stat n={2} suffix="+" label="Years of experience" />
      <Stat n={3} suffix="" label="Projects featured" />
      <Stat n={6} suffix="" label="Live vitals streamed" />
      <Stat n={2} suffix="" label="Healthcare protocols" />
      <Stat n={2} suffix="" label="Certificates earned" />
    </section>
  );
}

function Marquee() {
  const words = Object.values(skills).flat();
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">
        {[...words, ...words].map((w, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: ".5rem" }}>
            <SkillIcon name={w} />{w}
          </span>
        ))}
      </div>
    </div>
  );
}

function SideDots() {
  const [active, setActive] = useState("top");
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="dots" aria-label="Section navigation">
      {sections.map((id) => <a key={id} href={`#${id}`} className={active === id ? "on" : ""} aria-label={id}><span>{id}</span></a>)}
    </nav>
  );
}

function StatusBar() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return <div className="statusbar" aria-hidden="true"><i />CHENNAI · {t} IST · ONLINE</div>;
}

function Palette({ open, close, dark, toggle, onResume }) {
  const [q, setQ] = useState("");
  const go = (id) => () => { window.location.hash = id; };
  const cmds = [
    ...nav.map((n) => ({ label: `Go to ${n}`, run: go(n) })),
    { label: "View resume", run: onResume },
    { label: "Download resume", run: () => window.open(me.resume) },
    { label: "Open GitHub", run: () => window.open(me.github, "_blank") },
    { label: "Open LinkedIn", run: () => window.open(me.linkedin, "_blank") },
    { label: "Send an email", run: () => { window.location.href = `mailto:${me.email}`; } },
    { label: dark ? "Switch to light theme" : "Switch to dark theme", run: toggle },
  ];
  const list = cmds.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  const exec = (c) => { c.run(); setQ(""); close(); };
  if (!open) return null;
  return (
    <div className="palette-wrap" onClick={close}>
      <div className="palette" role="dialog" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
        <input autoFocus placeholder="Type a command…" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape") close(); if (e.key === "Enter" && list[0]) exec(list[0]); }} />
        <ul>{list.map((c) => <li key={c.label}><button onClick={() => exec(c)}>{c.label}</button></li>)}{!list.length && <li className="none">No match</li>}</ul>
        <small>Enter to run · Esc to close</small>
      </div>
    </div>
  );
}

function ResumeViewer({ open, close }) {
  const [ok, setOk] = useState(null); // null = checking, true = found, false = missing
  useEffect(() => {
    if (!open) return;
    setOk(null);
    fetch(me.resume)
      .then((r) => setOk(r.ok && (r.headers.get("content-type") || "").includes("pdf")))
      .catch(() => setOk(false));
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [open, close]);
  if (!open) return null;
  return createPortal(
    <div className="rv-wrap" onClick={close}>
      <div className="rv" role="dialog" aria-modal="true" aria-label="Resume preview" onClick={(e) => e.stopPropagation()}>
        <header>
          <strong>Resume</strong>
          <span>{me.name}</span>
          <div className="rv-actions">
            <a className="btn" href={me.resume} target="_blank" rel="noreferrer">Open in new tab</a>
            <a className="btn primary" href={me.resume} download>Download</a>
            <button type="button" className="rv-close" onClick={close} aria-label="Close resume">×</button>
          </div>
        </header>
        {ok === false ? (
          <div className="rv-missing">
            <h3>Resume file not found</h3>
            <p>Put your PDF in the project's <b>public</b> folder named <b>Dhanush_M_Frontend_Developer.pdf</b>, or drop it into <b>src/assets</b> with any name. Then restart <b>npm run dev</b>.</p>
          </div>
        ) : (
          <iframe src={`${me.resume}#toolbar=0&navpanes=0&view=FitH`} title="Resume PDF preview" />
        )}
        <p className="rv-fallback">
          Preview not showing on your device? <a href={me.resume} target="_blank" rel="noreferrer">Open the PDF</a>
        </p>
      </div>
    </div>,
    document.body
  );
}

/* ---------- COMPONENTS ---------- */
function Navbar({ dark, toggle, onPalette, onResume }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a href="#top" className="logo">{me.name}</a>
      <button className="burger" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={open ? "links open" : "links"}>
        {nav.map((n) => (
          <a key={n} href={`#${n}`} onClick={() => setOpen(false)}>{n}</a>
        ))}
        <button className="theme" onClick={() => { setOpen(false); onResume(); }}>Resume</button>
        <button className="theme" onClick={onPalette} aria-label="Open command palette">Ctrl K</button>
        <button className="theme" onClick={toggle}>{dark ? "Light" : "Dark"}</button>
      </nav>
    </header>
  );
}

const orbitIcons = ["React.js", "Node.js", "Socket.IO", "JavaScript (ES6+)", "MySQL", "HTML5"];
const orbitBadges = [
  { name: "HTML", node: "HTML", color: "#e96a3a" },
  { name: "React", node: "React", color: "#61dafb" },
  { name: "Node", node: "Node", color: "#6cc24a" },
  { name: "Socket", node: "Socket", color: "#ffffff" },
  { name: "JS", node: "JS", color: "#f7df1e" },
  { name: "MySQL", node: "MySQL", color: "#7fb4d8" },
];

// function LiveVitals() {
//   const [v, setV] = useState({ hr: 74, spo2: 98, bp: "118/76" });
//   useEffect(() => {
//     if (reduce()) return;
//     const r = (min, max) => min + Math.round(Math.random() * (max - min));
//     const id = setInterval(() => setV({ hr: r(70, 78), spo2: r(97, 99), bp: `${r(116, 122)}/${r(74, 78)}` }), 1200);
//     return () => clearInterval(id);
//   }, []);
//   return (
//     <aside className="vitals-card" aria-label="Live vitals demo">
//       <header><span className="vc-live"><i />Live demo</span><span>ICU monitor</span></header>
//       <div className="vc-row">
//         <div><small>HR</small><strong>{v.hr}</strong><em>bpm</em></div>
//         <div><small>SpO₂</small><strong>{v.spo2}</strong><em>%</em></div>
//         <div><small>NIBP</small><strong>{v.bp}</strong><em>mmHg</em></div>
//       </div>
//       <svg className="vc-ecg" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
//         <path className="base" d="M0 15 H45 l4 -9 l5 19 l4 -14 l3 4 H100 l4 -9 l5 19 l4 -14 l3 4 H200" />
//         <path className="beat" pathLength="100" d="M0 15 H45 l4 -9 l5 19 l4 -14 l3 4 H100 l4 -9 l5 19 l4 -14 l3 4 H200" />
//       </svg>
//     </aside>
//   );
// }

function Hero({ onResume }) {
  const typed = useTyped(me.roles);
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <section id="top" className="hero" onMouseMove={onMove}>
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-text">
        <p className="badge"><span className="dot" />Open to frontend roles</p>
        <p className="role"><span className="prompt">&gt;</span>{typed}<span className="caret" aria-hidden="true" /></p>
        <h1 className="big-name" aria-label={me.name}>
          {[...me.name].map((ch, i) => (
            <span key={i} className="letter" aria-hidden="true" style={{ "--i": i }}>{ch === " " ? "\u00A0" : ch}</span>
          ))}
          <span className="name-inv" aria-hidden="true">
            {[...me.name].map((ch, i) => (
              <span key={i} className="letter" style={{ "--i": i }}>{ch === " " ? "\u00A0" : ch}</span>
            ))}
          </span>
        </h1>
        <p className="intro" aria-label={me.intro}>{me.intro.split(" ").map((w, i) => [<span key={i} className="w" aria-hidden="true" style={{ "--i": i }}>{w}</span>, " "])}</p>
        <ul className="hero-facts">
          <li><FaHeartbeat aria-hidden="true" />2+ years, healthcare software</li>
          <li><FaReact aria-hidden="true" />React.js and Socket.IO</li>
          <li><FaMapMarkerAlt aria-hidden="true" />Chennai, India</li>
        </ul>
        <div className="actions">
          <a className="btn primary" href="#projects">See my work <FaArrowRight aria-hidden="true" /></a>
          <button type="button" className="btn" onClick={onResume}>View resume <FaEye aria-hidden="true" /></button>
          <a className="btn" href={me.resume} download>Download resume <FaDownload aria-hidden="true" /></a>
        </div>
        <div className="hero-bottom">
          <div className="hero-social">
            <a href={me.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
            <a href={me.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
            <a href={`mailto:${me.email}`} aria-label="Email"><FaEnvelope /></a>
          </div>
          <a href="#about" className="scroll-cue" aria-label="Scroll to about"><i />Scroll</a>
        </div>
      </div>

      <OrbitProfile photo={photo} items={orbitBadges} />

      <svg className="ecg" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="100" d="M0 40 H300 l20 -28 l22 56 l20 -44 l14 16 H640 l20 -28 l22 56 l20 -44 l14 16 H1200" />
      </svg>
    </section>
  );
}

const features = [
  ["01", "Real-time UI", "Live ICU data on screen with Socket.IO, with alerts for abnormal values."],
  ["02", "Responsive React", "Reusable components that work on desktop and mobile."],
  ["03", "Production support", "Deployment, debugging and auto-reconnection in hospital environments."],
];

const vitals = [
  ["Experience", "2+", "years"],
  ["Base", "Chennai", "India"],
  ["Languages", "Tamil, English", ""],
  ["Status", "Open", "to work"],
];

/* Slot-machine style text: every letter spins through other letters and lands on the right one */
const reel = (ch, c) => {
  const code = ch.charCodeAt(0);
  const pick = (k) => {
    if (code >= 48 && code <= 57) return String((code - 48 + 3 + k * 3) % 10);
    if (code >= 65 && code <= 90) return String.fromCharCode(65 + ((code - 65 + 5 + k * 7) % 26));
    if (code >= 97 && code <= 122) return String.fromCharCode(97 + ((code - 97 + 5 + k * 7) % 26));
    return ch;
  };
  return Array.from({ length: 6 }, (_, k) => pick(k + c)).concat(ch);
};

function Roll({ text }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setK((x) => x + 1), 9000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="roll" key={k}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {[...text].map((ch, c) =>
          /[A-Za-z0-9]/.test(ch) ? (
            <span key={c} className="rc" style={{ "--c": c }}>
              <i>{ch}</i>
              <b>{reel(ch, c).map((x, j) => <u key={j}>{x}</u>)}</b>
            </span>
          ) : (
            <span key={c}>{ch === " " ? "\u00A0" : ch}</span>
          )
        )}
      </span>
    </span>
  );
}

/* Roles scroll upward like a ticker, looping without a visible jump */
function RollRoles({ roles }) {
  const [i, setI] = useState(0);
  const [snap, setSnap] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { setSnap(false); setI((x) => x + 1); }, 2600);
    return () => clearInterval(t);
  }, []);
  const items = [...roles, roles[0]];
  return (
    <span className="rr">
      <span
        className={"rr-in" + (snap ? " snap" : "")}
        style={{ "--i": i }}
        onTransitionEnd={() => { if (i >= roles.length) { setSnap(true); setI(0); } }}
      >
        {items.map((r, j) => <span key={j}>{r}</span>)}
      </span>
    </span>
  );
}

function About() {
  const [tab, setTab] = useState(0);
  const role = roleCards[tab];
  return (
    <section id="about" className="section reveal ab">
      <H>About me</H>

      <div className="ab-top">
        <figure className="ab-monitor" {...tilt}>
          <span className="ab-scan" aria-hidden="true" />
          <div className="ab-head">
            <span className="ab-live"><i />Live</span>
            <span>Developer profile</span>
          </div>
          <div className="ab-who">
            <span className="ab-ring"><img src={photo} alt="Portrait of Dhanush M" width="96" height="96" /></span>
            <div>
              <h3>{me.name}</h3>
              <p><RollRoles roles={me.roles} /></p>
            </div>
          </div>
          <svg className="ab-ecg" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
            <path className="base" d="M0 30 H90 l8 -18 l10 38 l9 -28 l6 8 H200 l8 -18 l10 38 l9 -28 l6 8 H400" />
            <path className="beat" pathLength="100" d="M0 30 H90 l8 -18 l10 38 l9 -28 l6 8 H200 l8 -18 l10 38 l9 -28 l6 8 H400" />
          </svg>
          <dl className="ab-vitals">
            {vitals.map(([k, v, u]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd><Roll text={v} />{u && <small>{u}</small>}</dd>
              </div>
            ))}
          </dl>
        </figure>

        <div className="ab-copy">
          {about.map((p, i) => <p key={i} className={i === 0 ? "lead" : ""}><Rich text={p} /></p>)}
          <ul className="ab-feats">
            {features.map(([n, t, d]) => (
              <li key={n}>
                <strong>{t}</strong>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ab-work">
        <h3>Role and responsibilities</h3>
        <p className="ab-sub">Software Developer, Healthcare Systems and Device Integration · Health Sensei India Pvt. Ltd. · May 2024 – Present</p>

        <div className="ab-tabs" role="tablist" aria-label="Projects at work">
          {roleCards.map((c, i) => (
            <button key={c.title} role="tab" aria-selected={tab === i} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>
              {c.tag.split(" · ")[1]}
            </button>
          ))}
        </div>

        <article className="ab-panel" key={tab} role="tabpanel">
          <header>
            <h4>{role.title}</h4>
            <ul className="ab-stack">{role.stack.split(" · ").map((t, i) => <li key={t} style={{ "--n": i }}>{t}</li>)}</ul>
          </header>
          <ul className="ab-points">
            {role.points.map((pt, i) => <li key={pt} style={{ "--n": i }}>{pt}</li>)}
          </ul>
        </article>

        <h3 className="ab-how-title">How I work</h3>
        <ul className="ab-how">
          {howIWork.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </div>
    </section>
  );
}

const usedIn = {
  "React.js": "E-commerce app", "JavaScript (ES6+)": "E-commerce app", HTML5: "E-commerce app", CSS3: "E-commerce app", "Responsive design": "E-commerce app",
  "Socket.IO": "ICU dashboard", "Express.js": "ICU dashboard", "Node.js": "ICU and lab systems", MySQL: "All three projects",
  "REST API consumption": "ICU and lab systems", HL7: "ICU and lab systems", ASTM: "Lab interface", "Raspberry Pi": "ICU devices",
  Postman: "API testing", Bootstrap: "Web certification",
  ChatGPT: "Debugging and learning", Claude: "Code review and refactoring",
  Gemini: "Research and ideas", DeepSeek: "Problem solving",
};

function Skills() {
  const cats = ["All", ...Object.keys(skills)];
  const all = Object.entries(skills).flatMap(([cat, items]) => items.map((name) => ({ cat, name })));
  const [tab, setTab] = useState("All");
  const list = all.filter((x) => tab === "All" || x.cat === tab);
  return (
    <section id="skills" className="section reveal skillsec">
      <H>Skills</H>
      <div className="tabs" role="tablist" aria-label="Skill categories">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={tab === c} className={tab === c ? "tab on" : "tab"} onClick={() => setTab(c)}>
            {c}<em>{c === "All" ? all.length : skills[c].length}</em>
          </button>
        ))}
      </div>
      <div className="skill-grid" key={tab}>
        {list.map((x, i) => (
          <div key={x.name} className="skill" style={{ "--i": i }} {...tilt} tabIndex="0">
            <span className="sk-abbr"><SkillIcon name={x.name} /></span>
            <strong>{x.name}</strong>
            <small>{x.cat}</small>
            {usedIn[x.name] && <em className="used">↳ {usedIn[x.name]}</em>}
          </div>
        ))}
      </div>
      <p className="skill-note">Showing {list.length} of {all.length} skills. Hover a card to see where I used it.</p>
    </section>
  );
}

function Projects() {
  // loads projects from the database API; falls back to the list above if the API is offline
  const [items, setItems] = useState(projects);
  useEffect(() => {
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length) setItems(rows.map((r) => ({ title: r.title, type: r.type, desc: r.description, stack: r.stack, code: r.code_url, note: r.note })));
      })
      .catch(() => {});
  }, []);
  const types = ["All", ...new Set(items.map((p) => p.type))];
  const [filter, setFilter] = useState("All");
  const shown = items.filter((p) => filter === "All" || p.type === filter);
  return (
    <section id="projects" className="section reveal">
      <H>Projects</H>
      <div className="filters" role="group" aria-label="Filter projects">
        {types.map((t) => (
          <button key={t} className={t === filter ? "chip active" : "chip"} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>
      <div className="grid">
        {shown.map((p, i) => (
          <article key={p.title} className="card" style={{ "--i": i }} {...tilt}>
            <h3>{p.title}</h3>
            <p className="muted">{p.type}</p>
            <p>{p.desc}</p>
            <ul className="chips small">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            <div className="card-links">
              {p.code ? <a href={p.code}>Source code</a> : <span className="muted">{p.note}</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="section two-col reveal">
      <H>Experience and education</H>
      <ol className="timeline">
        {timeline.map((e, i) => (
          <li key={e.what} style={{ "--i": i }}>
            <span className="when">{e.when}</span>
            <strong>{e.what}</strong>
            <p>{e.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const certs = [
  {
    title: "Web Development", grade: "Grade A", img: slaCert,
    issuer: "SLA Institute, an IBM authorised certification partner",
    date: "15 Aug 2023", id: "SLAWD03032023",
    skills: ["HTML", "CSS", "JavaScript", "Bootstrap"],
  },
  {
    title: "JavaScript", grade: "Passed", img: ibmCert,
    issuer: "IBM Developer Skills Network, issued by Etrain Education",
    date: "11 Aug 2023", id: "CEJS1IN",
    skills: ["JavaScript"],
    verify: "https://courses.etrain.skillsnetwork.site/certificates/81b24d7f4ae644a98a3804f3088ac8d7",
  },
];

function Certificates() {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (open === null) return;
    const key = (e) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  return (
    <section id="certificates" className="section reveal">
      <H>Certificates</H>
      <div className="cert-grid">
        {certs.map((c, i) => (
          <article key={c.id} className="cert" style={{ "--i": i }} {...tilt}>
            <button type="button" className="cert-img" onClick={() => c.img && setOpen(i)} aria-label={`View the ${c.title} certificate full size`}>
              {c.img ? <img src={c.img} alt={`${c.title} certificate for Dhanush M`} loading="lazy" /> : <div style={{ display: "grid", placeItems: "center", height: "100%", padding: "1rem", textAlign: "center", color: "#555" }}>Certificate image not added yet</div>}
              {c.img && <span>View full size</span>}
            </button>
            <div className="cert-body">
              <span className="cert-grade">{c.grade}</span>
              <h3>{c.title}</h3>
              <p className="cert-issuer">{c.issuer}</p>
              <dl>
                <div><dt>Issued</dt><dd>{c.date}</dd></div>
                <div><dt>ID</dt><dd>{c.id}</dd></div>
              </dl>
              <ul className="cert-skills">{c.skills.map((k) => <li key={k}>{k}</li>)}</ul>
              {c.verify && <a className="cert-verify" href={c.verify} target="_blank" rel="noreferrer">Verify online</a>}
            </div>
          </article>
        ))}
      </div>
      {open !== null && createPortal(
        <div className="lightbox" role="dialog" aria-label="Certificate preview" onClick={() => setOpen(null)}>
          <img src={certs[open].img} alt={`${certs[open].title} certificate for Dhanush M`} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="lb-close" onClick={() => setOpen(null)}>Close</button>
        </div>,
        document.body
      )}
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error | invalid
  const [copied, setCopied] = useState("");
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const copy = async (key, value) => {
    try { await navigator.clipboard.writeText(value); setCopied(key); setTimeout(() => setCopied(""), 1800); } catch { /* ignore */ }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 10) return setStatus("invalid");
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  const info = [
    { key: "email", label: "Email", value: me.email, href: `mailto:${me.email}` },
    { key: "phone", label: "Phone", value: me.phone, href: `tel:${me.phone.replace(/\s/g, "")}` },
    { key: "loc", label: "Location", value: me.location },
  ];

  return (
    <section id="contact" className="section reveal">
      <H>Let's work together</H>
      <p className="contact-lead">I'm open to Frontend and React.js roles. Send a message and I'll reply as soon as I can.</p>
      <div className="contact-grid">
        <div className="info">
          {info.map((i) => (
            <div key={i.key} className="info-card">
              <div>
                <span className="info-label">{i.label}</span>
                {i.href ? <a href={i.href}>{i.value}</a> : <span>{i.value}</span>}
              </div>
              {i.href && (
                <button type="button" className="copy" onClick={() => copy(i.key, i.value)}>
                  {copied === i.key ? "Copied" : "Copy"}
                </button>
              )}
            </div>
          ))}
          <div className="socials">
            <a className="btn" href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="btn" href={me.github} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>

        <div className="panel">
          {status === "sent" ? (
            <div className="success" role="status">
              <svg viewBox="0 0 52 52" width="72" height="72" aria-hidden="true">
                <circle className="check-circle" cx="26" cy="26" r="24" fill="none" />
                <path className="check-mark" d="M14 27l8 8 16-17" fill="none" />
              </svg>
              <h3>Message sent</h3>
              <p>Thanks for reaching out. I'll get back to you soon.</p>
              <button type="button" className="btn" onClick={() => setStatus("idle")}>Send another</button>
            </div>
          ) : (
            <form className="form" onSubmit={submit} noValidate>
              <div className="field"><input id="c-name" name="name" placeholder=" " value={form.name} onChange={change} autoComplete="name" /><label htmlFor="c-name">Your name</label></div>
              <div className="field"><input id="c-email" name="email" type="email" placeholder=" " value={form.email} onChange={change} autoComplete="email" /><label htmlFor="c-email">Your email</label></div>
              <div className="field"><textarea id="c-msg" name="message" rows="5" maxLength="600" placeholder=" " value={form.message} onChange={change} /><label htmlFor="c-msg">Your message</label>
                <span className="count">{form.message.length}/600</span></div>
              <button className={`btn primary send ${status === "sending" ? "busy" : ""}`} disabled={status === "sending"}>
                {status === "sending" ? <><span className="spinner" />Sending</> : "Send message"}
              </button>
              <p className={`status ${status}`} role="status">
                {status === "invalid" && "Enter your name, a valid email and a message of at least 10 characters."}
                {status === "error" && `Couldn't send right now. Email me at ${me.email} instead.`}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const move = (e) => {
    const f = e.currentTarget, w = f.querySelector(".ft-word").getBoundingClientRect();
    f.style.setProperty("--fx", `${e.clientX - w.left}px`);
    f.style.setProperty("--fy", `${e.clientY - w.top}px`);
  };
  return (
    <footer className="footer ft" onMouseMove={move}>
      <svg className="ft-ecg" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
        <path className="base" d="M0 30 H420 l12 -22 l14 44 l12 -32 l8 10 H760 l12 -22 l14 44 l12 -32 l8 10 H1200" />
        <path className="beat" pathLength="100" d="M0 30 H420 l12 -22 l14 44 l12 -32 l8 10 H760 l12 -22 l14 44 l12 -32 l8 10 H1200" />
      </svg>
      <p className="ft-word" aria-hidden="true">DHANUSH</p>
      <div className="ft-row">
        <p className="ft-status"><i />Open to Frontend and React.js roles</p>
        <nav className="ft-links" aria-label="Footer links">
          <a href={me.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={`mailto:${me.email}`}>Email</a>
        </nav>
        <button type="button" className="ft-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top</button>
      </div>
      <small className="ft-copy">© {new Date().getFullYear()} {me.name}. Designed and built in Chennai.</small>
    </footer>
  );
}

export default function App() {
  const [dark, setDark] = useState(true);
  const [booted, setBooted] = useState(false);
  const [palette, setPalette] = useState(false);
  const [resume, setResume] = useState(false);
  const openResume = () => setResume(true);

  // count one page view per visit (ignored if the API is offline)
  useEffect(() => {
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "view", path: "/" }) }).catch(() => {});
  }, []);

  useEffect(() => {
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); } };
    const mag = (e) => {
      const el = e.target.closest(".btn, .copy");
      if (!el || reduce()) return;
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    const unmag = (e) => { const el = e.target.closest(".btn, .copy"); if (el) el.style.transform = ""; };
    window.addEventListener("keydown", key); document.addEventListener("mousemove", mag); document.addEventListener("mouseout", unmag);
    return () => { window.removeEventListener("keydown", key); document.removeEventListener("mousemove", mag); document.removeEventListener("mouseout", unmag); };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  // scroll progress bar + reveal sections as they enter the screen
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      h.style.setProperty("--p", p.toFixed(3));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    // safety net: never leave a section hidden
    const safety = setTimeout(() => els.forEach((el) => el.classList.add("in")), 4000);
    return () => { clearTimeout(safety); window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  return (
    <>
      {!booted && <Boot done={() => setTimeout(() => setBooted(true), 650)} />}
      <Cursor />
      <FX />
      <ShaderBG />
      <NeuralBG />
      <div className="aurora" aria-hidden="true" />
      <div className="progress" aria-hidden="true" />
      <Navbar dark={dark} toggle={(e) => swapTheme(e, () => setDark((d) => !d))} onPalette={() => setPalette(true)} onResume={openResume} />
      <SideDots />
      <StatusBar />
      <Palette open={palette} close={() => setPalette(false)} dark={dark} toggle={(e) => swapTheme(e, () => setDark((d) => !d))} onResume={openResume} />
      <ResumeViewer open={resume} close={() => setResume(false)} />
      <main>
        <Hero onResume={openResume} />
        <Marquee />
        <Stats />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Certificates />
        <Contact />
      </main>
      <Footer />
    </>
  );
}