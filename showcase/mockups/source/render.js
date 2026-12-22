// Render the scenes in mockups.html to JPEG.
// Usage (from showcase/): node mockups/source/render.js mockups/source/mockups.html mockups [scene...]
// Needs Microsoft Edge and an internet connection (Google Fonts). Retake the screenshots first with screenshots.js.
const { spawn } = require("child_process");
const fs = require("fs"); const os = require("os"); const path = require("path");
const [html, out, ...only] = process.argv.slice(2);
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9339;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scenes = [
  ["hero", 1600, 1000, "01-hero"], ["mobile", 1600, 1000, "02-mobile-first"], ["bilingual", 1600, 1000, "03-bilingual"],
  ["pages", 1600, 1000, "04-pages"], ["fullpage", 1600, 1000, "05-full-home-page"],
  ["square", 1080, 1080, "06-social-square"], ["square-ar", 1080, 1080, "07-social-square-ar"],
];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const prof = path.join(os.tmpdir(), `edge-mock-${Date.now()}`);
  const edge = spawn(EDGE, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {}
    if (!target) await sleep(250);
  }
  if (!target) throw new Error("Edge did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send("Page.enable"); await send("Runtime.enable");
  const url = "file:///" + path.resolve(html).split(path.sep).join("/");
  let failed = 0;
  for (const [s, w, h, file] of scenes) {
    if (only.length && !only.includes(s)) continue;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: false });
    await send("Page.navigate", { url: `${url}?s=${s}` });
    let state;
    for (let i = 0; i < 80 && !state; i++) { await sleep(250); state = await js(`window.ready && Promise.race([window.ready, new Promise(r => setTimeout(r, 100))])`); }
    if (state !== "ok") { console.log("FAIL", file, "|", state || "never became ready"); failed++; continue; }
    await sleep(300);
    const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 90, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
    fs.writeFileSync(path.join(out, file + ".jpg"), Buffer.from(r.result.data, "base64"));
    console.log("saved", file);
  }
  await send("Browser.close").catch(() => {}); ws.close(); await sleep(300); try { edge.kill(); } catch {}
  process.exitCode = failed ? 1 : 0;
})();
