/* 바로 시작하기(BETA)용 오프라인 저장.
   현황판(roulette-board.html)은 인터넷이 되면 항상 새로 받고, 안 되면 마지막으로 받은 것을 씀.
   글꼴(구글 글꼴)은 한 번 받으면 저장해 둔 것을 씀. 나머지 요청(설정 페이지 등)은 건드리지 않음 */
const C = "mjrb-web-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && /\/roulette-board\.html$/.test(u.pathname)) e.respondWith(board(u));
  else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(font(e.request));
});

async function board(u) {
  const key = u.origin + u.pathname, c = await caches.open(C);
  // 사이트 오류(404·500 등)일 때도 저장해 둔 판이 있으면 그걸 씀
  const net = fetch(key, { cache: "no-cache" }).then(async r => {
    if (r.ok) { c.put(key, r.clone()); return r; }
    return (await c.match(key)) || r;
  });
  net.catch(() => {});
  // 인터넷이 느리면 5초까지만 기다리고 저장해 둔 판을 씀
  const late = new Promise(res => setTimeout(res, 5000)).then(() => c.match(key));
  try {
    const r = await Promise.race([net, late.then(h => h || net)]);
    return r;
  } catch (err) {
    const h = await c.match(key);
    if (h) return h;
    throw err;
  }
}

async function font(req) {
  const c = await caches.open(C), h = await c.match(req);
  if (h) return h;
  const r = await fetch(req);
  if (r.ok || r.type === "opaque") c.put(req, r.clone());
  return r;
}
