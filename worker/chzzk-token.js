// 치지직 토큰 교환용 Cloudflare Worker.
// 비밀 키는 코드에 넣지 않고 Worker의 Variables and Secrets에만 둠:
//   CHZZK_CLIENT_ID (텍스트), CHZZK_CLIENT_SECRET (Secret)
// 하는 일은 두 가지뿐: POST /token (로그인 코드 → 토큰), POST /refresh (토큰 갱신).
// 후원 내용은 이 함수를 거치지 않음(판이 치지직에 직접 연결).

// "null" = 파일(더블클릭)로 연 현황판. 요청에는 로그인 코드나 사용자 토큰이 있어야 해서 주소 확인은 남용 방지용
const ALLOWED = ["https://gggip21.github.io", "http://localhost:8766", "http://127.0.0.1:8766", "null"];
const GETS = { "/session-auth": "https://openapi.chzzk.naver.com/open/v1/sessions/auth", "/me": "https://openapi.chzzk.naver.com/open/v1/users/me" };
const API = "https://openapi.chzzk.naver.com/auth/v1/token";

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = ALLOWED.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ok ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin",
    };
    const send = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const path = new URL(req.url).pathname;
    const isGet = path in GETS;
    if (req.method !== (isGet ? "GET" : "POST")) return send({ error: "method" }, 405);
    if (!ok) return send({ error: "origin" }, 403);

    // 치지직 서버가 브라우저 직접 호출(CORS)을 막아서, 후원 연결에 필요한 두 호출만 대신 전달함.
    // 사용자 토큰(Authorization)은 그대로 전달만 하고 저장·기록하지 않음.
    if (isGet || path === "/subscribe-donation") {
      const auth = req.headers.get("Authorization") || "";
      if (!auth.startsWith("Bearer ")) return send({ error: "auth" }, 401);
      let url, init = { headers: { Authorization: auth } };
      if (isGet) url = GETS[path];
      else {
        const key = new URL(req.url).searchParams.get("sessionKey");
        if (!key) return send({ error: "params" }, 400);
        url = "https://openapi.chzzk.naver.com/open/v1/sessions/events/subscribe/donation?sessionKey=" + encodeURIComponent(key);
        init.method = "POST";
      }
      const r = await fetch(url, init);
      return new Response(await r.text(), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
    }
    let b;
    try { b = await req.json(); } catch (e) { return send({ error: "json" }, 400); }

    // SOOP: 로그인 코드·갱신 토큰을 비밀 키와 함께 SOOP에 전달(form 형식). 변수: SOOP_CLIENT_ID, SOOP_CLIENT_SECRET
    if (path === "/soop-token" || path === "/soop-refresh") {
      const f = new URLSearchParams({ client_id: env.SOOP_CLIENT_ID, client_secret: env.SOOP_CLIENT_SECRET });
      if (path === "/soop-token") {
        if (!b.code) return send({ error: "params" }, 400);
        f.set("grant_type", "authorization_code"); f.set("code", String(b.code));
      } else {
        if (!b.refreshToken) return send({ error: "params" }, 400);
        f.set("grant_type", "refresh_token"); f.set("refresh_token", String(b.refreshToken));
      }
      const r = await fetch("https://openapi.sooplive.com/auth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: f });
      return new Response(await r.text(), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
    }

    // 유튜브(구글): 로그인 코드·갱신 토큰 교환. 변수: YT_CLIENT_ID, YT_CLIENT_SECRET, 코드 교환 때 쓴 리디렉션 주소와 같아야 함
    if (path === "/yt-token" || path === "/yt-refresh") {
      const f = new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET });
      if (path === "/yt-token") {
        if (!b.code) return send({ error: "params" }, 400);
        f.set("grant_type", "authorization_code"); f.set("code", String(b.code)); f.set("redirect_uri", "https://gggip21.github.io/job-roulette-board/");
      } else {
        if (!b.refreshToken) return send({ error: "params" }, 400);
        f.set("grant_type", "refresh_token"); f.set("refresh_token", String(b.refreshToken));
      }
      const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: f });
      return new Response(await r.text(), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
    }

    let body;
    if (path === "/token") {
      if (!b.code || !b.state) return send({ error: "params" }, 400);
      body = { grantType: "authorization_code", clientId: env.CHZZK_CLIENT_ID, clientSecret: env.CHZZK_CLIENT_SECRET, code: String(b.code), state: String(b.state) };
    } else if (path === "/refresh") {
      if (!b.refreshToken) return send({ error: "params" }, 400);
      body = { grantType: "refresh_token", refreshToken: String(b.refreshToken), clientId: env.CHZZK_CLIENT_ID, clientSecret: env.CHZZK_CLIENT_SECRET };
    } else return send({ error: "path" }, 404);

    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const t = await r.text();
    return new Response(t, { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
  },
};
