"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Calendar, Camera, FastForward, LayoutGrid, Lock, NotebookPen, Play, Sun, Terminal, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import type { Box, Edge, Levels, Plan, mountPaper } from "@/lib/paper";
import { sea } from "@/lib/sea";

const REPO = "https://github.com/KirtanUgreja/eave";
const DMG = `${REPO}/releases/latest/download/Eave.dmg`;
const INSTALL = "curl -fsSL https://raw.githubusercontent.com/KirtanUgreja/eave/main/install.sh | sh";
const APPS: [string, LucideIcon][] = [["Notes", NotebookPen], ["Calendar", Calendar], ["Terminal", Terminal], ["Screenshot", Camera], ["Lock Screen", Lock]];
const EDGE: Record<Edge, { name: string; icon: LucideIcon; up: boolean }> = { top: { name: "Open an app", icon: LayoutGrid, up: false }, right: { name: "Volume", icon: Volume2, up: true }, bottom: { name: "Skip video", icon: FastForward, up: false }, left: { name: "Brightness", icon: Sun, up: true } };
const ORDER: Edge[] = ["right", "left", "top", "bottom"];
const CORNERS: [string, string, LucideIcon][] = [["Top left", "Notes opened", NotebookPen], ["Top right", "Sound muted", VolumeX], ["Bottom left", "Screenshot taken", Camera], ["Bottom right", "Screen locked", Lock]];
const START: Levels = { top: 0.1, right: 0.55, bottom: 0.3, left: 1 };
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const clock = (x: number) => `${Math.floor(x * 10)}:${String(Math.floor((x * 600) % 60)).padStart(2, "0")}`;
const app = (x: number) => Math.min(4, Math.floor(x * 5));
const at = (b: Box): CSSProperties => ({ left: b.x, top: b.y, width: b.w, height: b.h });
const read = (e: Edge, v: number) => (e === "top" ? APPS[app(v)][0] : e === "bottom" ? `${clock(v)} of 10:00` : `${Math.round(v * 100)}%`);

const Mark = ({ i }: { i: number }) => { const Icon = CORNERS[i][2]; return <Icon aria-hidden />; };

function Copy() {
  const [note, setNote] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(INSTALL); setNote("Copied. Paste in Terminal"); }
    catch { setNote("Copy the line below"); document.getElementById("line")?.scrollIntoView({ block: "center" }); }
    setTimeout(() => setNote(""), 3500);
  };
  return <button type="button" onClick={copy} className="copy"><span aria-live="polite">{note || "Copy install line"}</span></button>;
}

/** The way to the download goes past the steps, because macOS blocks the first launch. */
const Get = () => <a className="cta" href="#install">Get Eave for Mac</a>;

const CC = "https://creativecommons.org/licenses/by/4.0/";
const FILMS = [
  { src: "/film-2.mp4", poster: "/film-2.webp", time: "0:59", long: "59 seconds", other: "Watch the short one, 0:31", song: "Home Was You", by: "Scott Buckley", href: "https://www.scottbuckley.com.au/library/home-was-you/", about: "A story in 59 seconds. At night, a loud advert on a laptop wakes a baby. Then the scene rewinds, and a finger on the edge of the trackpad turns the volume down, skips back and dims the screen. The baby sleeps until morning." },
  { src: "/film.mp4", poster: "/film.webp", time: "0:31", long: "31 seconds", other: "Watch the story, 0:59", song: "Boulevard", by: "JMHBM", href: "https://freemusicarchive.org/music/beat-mekanik/single/boulevard-1/", about: "Eave in 31 seconds: a finger slides along each edge of a trackpad to change the volume and brightness, skip ahead and open an app, then double-taps a corner to mute." },
];

/** The two launch films, one at a time. Nothing but a poster loads until someone presses play. */
function Film() {
  const video = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false), [pick, setPick] = useState(0), film = FILMS[pick];
  const play = () => { setOn(true); video.current?.focus({ preventScroll: true }); video.current?.play().catch(() => {}); };
  const swap = () => { setPick(1 - pick); setOn(true); };
  useEffect(() => { if (on) video.current?.play().catch(() => {}); }, [pick]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="film" aria-label="The Eave films">
      <div className="reel">
        <video key={film.src} ref={video} src={film.src} poster={film.poster} preload="none" playsInline controls={on} tabIndex={on ? 0 : -1} width={1920} height={1080} aria-label={film.about} />
        {!on && <button type="button" className="cta play" onClick={play} aria-label={`Play the film, ${film.long}`}><Play aria-hidden /><b>Play the film</b><span>{film.time}</span></button>}
      </div>
      <div className="under">
        <button type="button" onClick={swap}>{film.other}</button>
        <p>Music: “<a href={film.href}>{film.song}</a>” by {film.by}, <a href={CC}>CC BY 4.0</a>, edited.</p>
      </div>
    </section>
  );
}

export default function Page() {
  const canvas = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof mountPaper> | null>(null), levels = useRef<Levels>({ ...START });
  const [plan, setPlan] = useState<Plan | null>(null), [level, setLevel] = useState<Levels>(START), [edge, setEdge] = useState<Edge>("right"), [corner, setCorner] = useState(-1);
  const [state, setState] = useState<"loading" | "ready" | "settled" | "flat">("loading");
  const show = useRef(0), last = useRef<{ e: Edge; v: number } | null>(null), tap = useRef({ c: -1, t: 0 });

  const put = useCallback((e: Edge, v: number, user = true) => {
    levels.current = { ...levels.current, [e]: clamp(v) };
    setLevel(levels.current); setEdge(e); setCorner(-1); paper.current?.set(e, clamp(v));
    if (user) { cancelAnimationFrame(show.current); paper.current?.hurry(); }
  }, []);

  /** Slides every edge once, so that the page explains itself before anyone touches it. */
  const demo = useCallback(() => {
    const path: [Edge, number][] = [["right", 0.95], ["right", 0.35], ["left", 0.25], ["left", 1], ["top", 0.9], ["top", 0.3], ["bottom", 0.85], ["bottom", 0.45], ["right", 0.6]];
    let i = -1, began = 0, from = 0, wait = 0;
    const step = (t: number) => {
      if (i < 0 || t - began > 1000 + wait) { i++; if (i >= path.length) return; began = t; from = levels.current[path[i][0]]; wait = 0; if (i && path[i][0] !== path[i - 1][0]) wait = 520; if (wait) put(path[i][0], from, false); }
      const k = clamp((t - began - wait) / 900);
      if (t - began > wait) put(path[i][0], from + (path[i][1] - from) * k * k * (3 - 2 * k), false);
      show.current = requestAnimationFrame(step);
    };
    show.current = requestAnimationFrame(step);
  }, [put]);

  useEffect(() => {
    let gone = false;
    import("@/lib/paper").then(({ mountPaper }) => {
      if (gone) return;
      paper.current = mountPaper(canvas.current!, { plan: setPlan, ready: () => setState("ready"), settled: () => setTimeout(() => { if (gone) return; setState("settled"); if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !last.current) demo(); }) });
    }).catch(() => { if (!gone) setState("flat"); });
    return () => { gone = true; cancelAnimationFrame(show.current); paper.current?.dispose(); paper.current = null; };
  }, [demo]);

  const along = (e: Edge, ev: PointerEvent) => { const r = ev.currentTarget.getBoundingClientRect(); return EDGE[e].up ? clamp(1 - (ev.clientY - r.top) / r.height) : clamp((ev.clientX - r.left) / r.width); };
  const slide = (e: Edge, ev: PointerEvent, start = false) => {
    if (ev.pointerType !== "mouse" && !start && !ev.currentTarget.hasPointerCapture(ev.pointerId)) return;
    if (start) { ev.currentTarget.setPointerCapture(ev.pointerId); paper.current?.press(); }
    const v = along(e, ev); last.current = { e, v }; put(e, v);
    if (e === "right") sea(v, start || ev.buttons > 0);
  };
  const key = (e: Edge, ev: KeyboardEvent) => {
    const by = e === "top" ? 0.2 : 0.05, v = levels.current[e], to = ({ ArrowUp: v + by, ArrowRight: v + by, ArrowDown: v - by, ArrowLeft: v - by, Home: 0, End: 1 } as Record<string, number>)[ev.key];
    if (to === undefined) return;
    ev.preventDefault(); put(e, to); if (e === "right") sea(clamp(to), true);
  };
  const hit = (c: number) => { cancelAnimationFrame(show.current); setCorner(c); if (c === 1) sea(0, false); };
  const tapped = (c: number, detail: number) => { const now = performance.now(); if (detail === 0 || (tap.current.c === c && now - tap.current.t < 500)) hit(c); tap.current = { c, t: now }; };

  const Sign = corner < 0 ? EDGE[edge].icon : CORNERS[corner][2];
  const pitch = <><p>Eave turns them into sliders. Try one here, or double-tap a corner.</p><Get /></>;
  return (
    <main className={`is-${state}`}>
      <section className={`pad ${plan?.tall ? "is-tall" : ""}`} style={{ "--s": plan?.s ?? 1, "--p": `${plan?.pad.h ?? 400}px` } as CSSProperties} aria-label="Try Eave">
        <canvas ref={canvas} role="img" aria-label="A Mac keyboard and trackpad made of cut paper, with a strip along each edge of the trackpad. A paper hand slides on one of them, and a paper Mac responds." />
        {plan && <>
          <div className="words" style={at(plan.words)}>
            <p className="name"><img src="/icon.webp" width={44} height={44} alt="" />Eave</p>
            <h1>Your trackpad has edges</h1>
            {!plan.aside && pitch}
          </div>
          {plan.aside && <div className="words aside" style={at(plan.aside)}>{pitch}</div>}
          {ORDER.map((e) => { const { name, up } = EDGE[e]; return (
            <div key={e} className={`edge edge-${e} ${edge === e && corner < 0 ? "is-on" : ""}`} style={at(plan.edge[e])} role="slider" tabIndex={0} aria-label={name} aria-orientation={up ? "vertical" : "horizontal"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level[e] * 100)} aria-valuetext={read(e, level[e])}
              onPointerDown={(ev) => slide(e, ev, true)} onPointerMove={(ev) => slide(e, ev)} onKeyDown={(ev) => key(e, ev)} />); })}
          {plan.corner.map((b, i) => <button key={i} type="button" className={`corner ${corner === i ? "is-on" : ""}`} style={at(b)} aria-label={`${CORNERS[i][0]} corner, double tap`} onClick={(ev) => tapped(i, ev.detail)}><Mark i={i} /></button>)}
          <div className="screen" style={at(plan.screen)} aria-hidden>
            {corner < 0 && edge === "top" ? <div className="hud apps">{APPS.map(([name, Icon], i) => <span key={name} className={app(level.top) === i ? "is-on" : ""}><Icon /></span>)}<b>{APPS[app(level.top)][0]}</b></div>
              : corner < 0 ? <div className="hud"><Sign /><i><i style={{ width: `${level[edge] * 100}%` }} /></i><b>{edge === "bottom" ? clock(level.bottom) : `${Math.round(level[edge] * 100)}%`}</b></div>
              : <div className="hud" key={corner}><Sign /><b>{CORNERS[corner][1]}</b></div>}
          </div>
        </>}
        {state === "flat" && <div className="words"><h1>Your trackpad has edges</h1><p>Eave turns them into sliders for volume, brightness, video and apps.</p><Get /></div>}
      </section>

      <Film />

      <section className="more" id="install">
        <h2>Get Eave for your Mac</h2>
        <div className="note">
          <p>macOS blocks Eave the first time, because Apple hasn’t checked it. You allow it once.</p>
          <ol>
            <li>Open the download and drag Eave to <b>Applications</b>.</li>
            <li>Open your Applications folder and double-click Eave. When macOS blocks it, press <b>Done</b>, not Move to Trash.</li>
            <li>Now go to <b>System Settings → Privacy &amp; Security</b>, scroll down to Security and press <b>Open Anyway</b>.</li>
            <li>Enter your Mac’s password. If macOS asks once more, press <b>Open</b>.</li>
          </ol>
          <p className="small"><b>No Open Anyway button?</b> It only appears after you try to open Eave and macOS blocks it, and it goes away after about an hour. Do step 2 again, then look again.</p>
          <a className="cta" href={DMG}>Download Eave.dmg</a>
          <details>
            <summary>Use Terminal instead</summary>
            <p>Paste this line and press Return. It skips the steps above, but newer versions of macOS may warn you about pasting.</p>
            <code id="line">{INSTALL.split("/").map((part, i) => <Fragment key={i}>{i > 0 && <>/<wbr /></>}{part}</Fragment>)}</code>
            <Copy />
          </details>
          <p className="small">Free and open source, for Macs with Apple silicon and macOS 15 or later. Intel Macs are coming soon, and Windows is planned.</p>
        </div>
        <ul>
          <li><b>The middle stays normal.</b> Only the edges change, and you choose what each one does. A double tap on a corner can do something too.</li>
          <li><b>It’s a 2.5 MB download.</b> Rimlet, the app that inspired it, is 14.9 MB. Rimlet also runs on Intel Macs, which accounts for some of that. Checked on 1 January 2027.</li>
          <li><b>It’s written in Blood.</b> <a href="https://blood-lang.org">Blood</a> is a new language from the makers of OpenCode. Eave is about 3,100 lines of it, with some Objective-C to reach the trackpad.</li>
          <li><b>It asks for Accessibility.</b> That lets a slide press the volume, brightness and arrow keys for you. Newer versions of macOS may call it System &amp; App Protection Override.</li>
          <li><b>Eave never goes online.</b> It asks macOS to block its internet access. A separate helper checks GitHub for updates once a day, and you can turn that off. Shortcuts you add run in Apple’s app and can go online.</li>
          <li><b>Apple hasn’t checked it.</b> That needs a paid developer account. You can <a href={REPO}>read all of its code</a> first.</li>
          <li><b>A macOS update could break it.</b> Eave reads touches through a private part of macOS.</li>
          <li><b>Help me make more free apps.</b> I want them to open like any other app, without a trip to System Settings. One Apple developer account, $99 a year, would cover every app I make. To sponsor it, email <a href="mailto:ugrejakirtan0@gmail.com">ugrejakirtan0@gmail.com</a>.</li>
        </ul>
        <footer>
          <img src="/icon.webp" width={44} height={44} alt="Eave" />
          <a href={REPO}>GitHub</a><a href={`${REPO}/blob/main/docs/using.md`}>User guide</a><a href={`${REPO}/issues`}>Report a problem</a>
          <span>Inspired by <a href="https://www.rimlet.app">Rimlet</a>, and not affiliated with it.</span>
        </footer>
      </section>
    </main>
  );
}
