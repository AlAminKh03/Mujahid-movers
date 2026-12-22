// Retake every screenshot in showcase/screenshots/ from the running site.
// Usage (from showcase/): node mockups/source/screenshots.js [baseUrl] [name...]
//   baseUrl defaults to http://localhost:3456. Names (e.g. "mobile/home") limit the run.
// Needs Microsoft Edge. Start the site first: npx next dev -p 3456
const { spawn } = require("child_process");
const fs = require("fs"); const os = require("os"); const path = require("path");

const args = process.argv.slice(2);
const BASE = (args[0] && args[0].startsWith("http") ? args.shift() : "http://localhost:3456").replace(/\/$/, "");
const only = args;
const OUT = path.resolve(__dirname, "../../screenshots");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9341;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DEVICES = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
};

// Runs in the page before capture.
const OPEN_MENU = `document.querySelector('[aria-controls="mobile-menu"]').click()`;
const QUOTE_STEP_2 = `(() => {
  const f = document.querySelector('form');
  f.querySelector('input[name="service"]').click();
  const from = f.querySelector('input[name="from"]'); from.value = "Al Sadd"; from.dispatchEvent(new Event("input", { bubbles: true }));
  [...f.querySelectorAll('button[type="button"]')].find((b) => b.classList.contains('btn-primary')).click();
  setTimeout(() => document.activeElement.blur(), 100); // hide the focus ring on the step title
})()`;
// Full-page phone captures hide the sticky bottom bar; all captures hide the Next dev badge.
const HIDE_DOCK = `document.querySelectorAll('.fixed.bottom-0.md\\\\:hidden').forEach((e) => e.style.display = 'none')`;

const pages = [
  ["home", "/"], ["ar-home", "/ar"], ["services", "/services"], ["buy-sell", "/buy-sell"], ["ar-buy-sell", "/ar/buy-sell"],
  ["about", "/about"], ["contact", "/contact"], ["quote", "/quote"], ["service-house-moving", "/services/house-villa-flat-moving"],
];
const shots = [];
for (const dev of ["desktop", "mobile"]) {
  for (const [name, url] of pages) shots.push({ name: `${dev}/${name}`, dev, url });
  for (const [name, url] of [["home", "/"], ["ar-home", "/ar"], ["services", "/services"], ["buy-sell", "/buy-sell"]])
    shots.push({ name: `${dev}/${name}-full`, dev, url, full: true });
}
shots.push({ name: "mobile/menu-open", dev: "mobile", url: "/", run: OPEN_MENU });
shots.push({ name: "mobile/ar-menu-open", dev: "mobile", url: "/ar", run: OPEN_MENU });
shots.push({ name: "mobile/quote-step-2", dev: "mobile", url: "/quote", run: QUOTE_STEP_2 });

(async () => {
  const prof = path.join(os.tmpdir(), `edge-shots-${Date.now()}`);
  const edge = spawn(EDGE, ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {}
    if (!target) await sleep(250);
  }
  if (!target) throw new Error("Edge did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pending = new Map(); const loads = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === "Page.loadEventFired") loads.splice(0).forEach((r) => r());
  });
  const timeout = (p, ms, what) => Promise.race([p, sleep(ms).then(() => { throw new Error(`timed out: ${what}`); })]);
  const send = (method, params = {}) => timeout(new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }), 60000, method);
  const js = async (x) => {
    const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || "page script failed");
    return r.result?.result?.value;
  };
  await send("Page.enable"); await send("Runtime.enable");
  // Turns off smooth scrolling and entrance animations, so nothing is captured mid-motion.
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

  let failed = 0;
  for (const s of shots) {
    if (only.length && !only.includes(s.name)) continue;
    try {
      const d = DEVICES[s.dev];
      await send("Emulation.setDeviceMetricsOverride", d);
      await send("Emulation.setTouchEmulationEnabled", { enabled: d.mobile });
      const loaded = new Promise((r) => loads.push(r));
      await send("Page.navigate", { url: BASE + s.url });
      await timeout(loaded, 60000, "page load");
      // Scroll through the page so lazy images load, then back to the top.
      await js(`(async () => { await document.fonts.ready;
        for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
        document.querySelectorAll('img[loading="lazy"]').forEach(i => i.loading = 'eager');
        const wait = Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); })));
        await Promise.race([wait, new Promise(r => setTimeout(r, 8000))]);
        scrollTo(0, 0);
        document.querySelectorAll('nextjs-portal').forEach(e => e.remove());
      })()`);
      if (s.run) { await js(s.run); await sleep(500); }
      if (s.full && s.dev === "mobile") await js(HIDE_DOCK);
      if (s.full) {
        // Save the y positions (CSS px) where a horizontal cut crosses no text, image or control,
        // so mockups.html can slice the page without cutting through anything.
        const cuts = await js(`(() => {
          const sel = 'h1,h2,h3,h4,p,li,a,button,img,label,input,select,textarea,summary,svg,span';
          const iv = [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect())
            .filter(r => r.width > 0 && r.height > 0 && r.height < 600).map(r => [r.top + scrollY, r.bottom + scrollY]).sort((a, b) => a[0] - b[0]);
          const out = []; let end = 0;
          for (const [t, b] of iv) { if (t - end >= 16) out.push(Math.round((t + end) / 2)); end = Math.max(end, b); }
          return out;
        })()`);
        fs.writeFileSync(path.join(OUT, s.name.replace(/-full$/, "-full.sections.json")), JSON.stringify(cuts));
      }
      await sleep(400);
      const broken = await js(`[...document.images].filter(i => !i.naturalWidth).length`);
      if (s.full) {
        // Grow the viewport to the whole page, then take a plain capture.
        // (captureBeyondViewport repeats tiles on long pages, and a clip ignores the scroll position.)
        // Above ~16k device pixels the browser repeats tiles, so lower the scale for very long pages.
        const h = await js(`document.documentElement.scrollHeight`);
        const deviceScaleFactor = Math.min(d.deviceScaleFactor, Math.floor((16000 / h) * 100) / 100);
        await send("Emulation.setDeviceMetricsOverride", { ...d, height: h, deviceScaleFactor });
        await js(`scrollTo(0, 0)`);
        await sleep(800);
      }
      const r = await send("Page.captureScreenshot", { format: "png" });
      const file = path.join(OUT, s.name + ".png");
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(r.result.data, "base64"));
      console.log(broken ? "WARN" : "ok  ", s.name, broken ? `(${broken} broken images)` : "");
      if (broken) failed++;
    } catch (e) { failed++; console.log("FAIL", s.name, e.message); }
  }
  await send("Browser.close").catch(() => {}); ws.close(); await sleep(300); try { edge.kill(); } catch {}
  process.exitCode = failed ? 1 : 0;
})();
