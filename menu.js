/* 공용 메뉴 + 맨 위로 버튼. 모든 페이지가 이 파일 하나를 불러다 씀: <script src=".../menu.js"></script>
   (src/menu/menu.js에서 고치고 python tools/build.py. 메뉴 항목은 아래 MENU, 공략 글 목록은 src/guide/posts.json에서 옴)
   data-only="top" 이면 메뉴 없이 맨 위로 버튼만. */
(function () {
  var s = document.currentScript, B = s.src.replace(/[^\/]*([?#].*)?$/, "");
  var only = s.getAttribute("data-only");
  var CSS = "/* 왼쪽 위 메뉴: 직업판 ↔ 커스텀 */\n.mbtn{position:fixed;top:0;left:0;z-index:95;width:60px;height:60px;border:0;background:rgba(40,38,52,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;backdrop-filter:blur(4px)}\n.mbtn span{display:block;width:26px;height:3px;border-radius:1px;background:#fff}\n.mbtn:hover{background:rgba(70,66,92,.95)}\n.mback{position:fixed;inset:0;z-index:96;background:rgba(0,0,0,.55)}\n.mnav{position:fixed;top:0;left:0;bottom:0;z-index:97;width:280px;max-width:84vw;background:#222;overflow:auto;box-shadow:6px 0 24px rgba(0,0,0,.5)}\n.mnav[hidden],.mback[hidden]{display:none}\n.mnav .mx{position:absolute;top:0;left:280px;width:46px;height:46px;border:0;background:#333;cursor:pointer;display:none}\n.mnav .mx svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round}\n.mnav.open .mx{display:block;position:fixed;left:min(280px,84vw)}\n.mlogo{padding:34px 24px 26px;font-size:22px;font-weight:900;color:#fff;border-bottom:1px solid #333}\n.mlogo b{color:var(--acc,#ff8a1f)}\n.mnav a{display:flex;align-items:center;gap:14px;padding:22px 20px;border-bottom:1px solid #333;color:#9a9aa4;text-decoration:none;font-weight:800;font-size:15.5px;line-height:1.35}\n.mnav a:hover{background:#2c2c30;color:#fff}\n.mnav a.cur{background:#3a3a40;color:#fff}\n.mth{flex:none;width:52px;height:52px;border-radius:6px;background:#3b3b3f;display:grid;place-items:center;overflow:hidden}\n.mth img{width:34px;height:34px;filter:grayscale(1);opacity:.85}\n.mth svg{width:30px;height:30px;fill:none;stroke:#9a9aa4;stroke-width:1.8}\n.mnav a:hover .mth img,.mnav a.cur .mth img{filter:none;opacity:1}\n.mnav a:hover .mth svg,.mnav a.cur .mth svg{stroke:var(--hi,#ffe08a)}\n.mlogo small{display:block;margin-top:4px;font-size:12px;font-weight:600;color:#7d7d86}\n.mgrp{display:flex;align-items:center;gap:8px;width:100%;padding:14px 20px;border:0;border-bottom:1px solid #333;background:#262628;font:inherit;font-size:13px;font-weight:800;letter-spacing:.04em;color:#b8b8c2;text-align:left;cursor:pointer}\n.mgrp:hover{background:#2c2c30;color:#fff}\n.mgrp img{height:16px}\n.mgrp .chev{margin-left:auto;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}\n.mgrp[aria-expanded=false] .chev{transform:rotate(-90deg)}\n.mgrp.none{padding:0;border:0;border-top:1px solid #333;margin-top:10px;background:none;cursor:default;height:0}\n.mgl[hidden]{display:none}\n.mnav .mgl a{padding-left:40px;background:#1d1d1f}\n.mnav .mgl a:hover{background:#2c2c30}\n.mnav .mgl a.cur{background:#3a3a40}\n.mtx small{display:block;margin-top:3px;font-size:12px;font-weight:600;color:#7d7d86}\n.mtx em{font-style:normal;margin-left:6px;padding:1px 6px;border-radius:999px;background:var(--acc,#ff8a1f);color:#111;font-size:10.5px;font-weight:900;vertical-align:1px}\n.mbtn .mn{position:absolute;top:6px;right:6px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ff4d5e;color:#fff;font:900 11px/18px sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px rgba(40,38,52,.9);animation:mnp 1.6s ease-in-out infinite}\n@keyframes mnp{50%{transform:scale(1.18)}}\n.mbtn .mn.hide{display:none}\n\n/* 공략 포스팅 접힘 메뉴 */\n.mnav .mgh,.mnav .mgs{display:flex;align-items:center;gap:14px;width:100%;border:0;border-bottom:1px solid #333;background:none;color:#9a9aa4;font:inherit;font-weight:800;font-size:15.5px;line-height:1.35;text-align:left;cursor:pointer}\n.mnav .mgh{padding:22px 20px 22px 40px;background:#1d1d1f}\n.mnav .mgh:hover,.mnav .mgs:hover{background:#2c2c30;color:#fff}\n.mnav .mgh .mtx{flex:1}\n.mnav .mgh:hover .mth svg{stroke:var(--hi,#ffe08a)}\n.mnav .chev{flex:none;width:9px;height:9px;border:solid #9a9aa4;border-width:0 2.5px 2.5px 0;transform:rotate(45deg);margin-right:4px;transition:transform .15s}\n.mnav [aria-expanded=true]>.chev{transform:rotate(-135deg)}\n.mnav .mgb{background:#161618}\n.mnav .mgb[hidden],.mnav .mgc[hidden]{display:none}\n.mnav .mgl .mgb .mga{padding:15px 20px 15px 70px;font-size:14.5px;font-weight:700}\n.mnav .mgs{padding:15px 20px 15px 70px;font-size:14.5px;position:relative}\n.mnav .mgs::after{content:\"\";margin-left:auto;width:7px;height:7px;border:solid #9a9aa4;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .15s}\n.mnav .mgs[aria-expanded=true]::after{transform:rotate(-135deg)}\n.mnav .mgl .mgc .mga{padding-left:92px;font-weight:600}\n.totop{position:fixed;right:18px;bottom:18px;z-index:90;width:48px;height:48px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(40,38,52,.92);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45)}\n.totop:hover{background:rgba(70,66,92,.97)}\n.totop svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}\n.mnav,.mnav *{box-sizing:border-box}.mnav button{font-family:inherit}\n";
  var POSTS = [{"slug": "heungseong", "cat": "보스", "name": "찬란한 흉성"}, {"slug": "aran", "cat": "직업", "name": "아란"}];
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  var $ = function (id) { return document.getElementById(id); };

  var top = document.createElement("button");
  top.type = "button"; top.className = "totop"; top.title = "맨 위로"; top.setAttribute("aria-label", "맨 위로");
  top.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>';
  top.onclick = function () { var h = document.documentElement, o = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, 0); h.style.scrollBehavior = o; };
  document.body.appendChild(top);
  if (only === "top") return;

  /* ===== 메뉴 항목 ===== */
  var IC_KEY = '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>';
  var IC_BOOK = '<svg viewBox="0 0 24 24"><path d="M5 17.2V6.5A2.5 2.5 0 0 1 7.5 4H19v16H7.8A2.8 2.8 0 0 1 5 17.2a2.8 2.8 0 0 1 2.8-2.7H19"/></svg>';
  var IC_CUS = '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.5v7M13.5 17h7"/></svg>';
  var KEY_URL = "https://gggip21.github.io/maple-key-overlay/";
  var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var item = function (id, href, th, name, sub, neu) { return '<a href="' + href + '" id="' + id + '"><span class="mth">' + th + '</span><span class="mtx">' + name + (neu ? "<em>NEW</em>" : "") + "<small>" + sub + "</small></span></a>"; };

  var cats = [];
  POSTS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
  var guideHtml = '<div class="mpost" id="mGrp"><button type="button" class="mgh" id="mGH" aria-expanded="false"><span class="mth">' + IC_BOOK + '</span><span class="mtx">공략 포스팅<small>보스·직업 공략글 모음</small></span><i class="chev"></i></button><div class="mgb" id="mGB" hidden>' +
    cats.map(function (c) {
      return '<button type="button" class="mgs" aria-expanded="false">' + esc(c) + '</button><div class="mgc" hidden>' +
        POSTS.filter(function (p) { return p.cat === c; }).map(function (p) { return '<a class="mga" href="' + B + "guide-" + p.slug + '.html" data-slug="' + p.slug + '">' + esc(p.name) + "</a>"; }).join("") + "</div>";
    }).join("") + '<a class="mga" href="' + B + 'guide.html" id="mGuide">모두 보기</a></div></div>';

  var back = document.createElement("div"); back.className = "mback"; back.hidden = true;
  var nav = document.createElement("nav"); nav.className = "mnav"; nav.hidden = true; nav.setAttribute("aria-label", "메뉴");
  nav.innerHTML = '<button type="button" class="mx" aria-label="메뉴 닫기"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
    '<div class="mlogo">메이플 도구 모음<small>방송용 팬메이드 도구</small></div>' +
    '<button type="button" class="mgrp" id="mG1" aria-expanded="true" aria-controls="mL1"><img src="' + B + 'img/leaf.png" alt="">메이플스토리<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
    '<div class="mgl" id="mL1">' +
    item("mHome", B + "index.html", '<img src="' + B + 'img/leaf.png" alt="">', "직업 룰렛 현황판", "메이플 직업 투표 · 기본") +
    item("mKey", KEY_URL, IC_KEY, "키 입력 오버레이", "방송용 키 입력 표시", 1) + guideHtml +
    '</div><div class="mgrp none"></div>' +
    item("mCus", B + "custom.html", IC_CUS, "커스텀 후원 집계 대시보드", "다른 게임·콘텐츠 · 내가 정한 항목으로 후원 집계", 1);
  var btn = document.createElement("button"); btn.type = "button"; btn.className = "mbtn"; btn.setAttribute("aria-label", "메뉴 열기"); btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = '<span></span><span></span><span></span><i class="mn">N</i>';
  document.body.appendChild(back); document.body.appendChild(nav); document.body.appendChild(btn);

  var nw = btn.querySelector(".mn"), NK = "mjrb.menu.seen2";
  try { if (localStorage.getItem(NK)) nw.classList.add("hide"); } catch (e) { }
  var set = function (o) { nav.hidden = back.hidden = !o; nav.classList.toggle("open", o); btn.setAttribute("aria-expanded", o); };
  btn.onclick = function () { set(true); nw.classList.add("hide"); try { localStorage.setItem(NK, "1"); } catch (e) { } };
  back.onclick = nav.querySelector(".mx").onclick = function () { set(false); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });

  var g = $("mG1"), l = $("mL1"), GK = "mjrb.menu.g1";
  var fold = function (o) { l.hidden = !o; g.setAttribute("aria-expanded", o); };
  try { if (localStorage.getItem(GK) === "0") fold(false); } catch (e) { }
  g.onclick = function () { var o = l.hidden; fold(o); try { localStorage.setItem(GK, o ? "1" : "0"); } catch (e) { } };
  var tg = function (b, box) { b.onclick = function () { var o = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", o); box.hidden = !o; }; };
  tg($("mGH"), $("mGB"));
  Array.prototype.forEach.call(nav.querySelectorAll(".mgs"), function (x) { tg(x, x.nextElementSibling); });

  /* 지금 페이지 표시 */
  var path = location.pathname, cur;
  if (/\/maple-key-overlay\//.test(path)) cur = $("mKey");
  else if (/\/custom\.html$/.test(path)) cur = $("mCus");
  else if (/\/guide-([\w-]+)\.html$/.test(path)) cur = nav.querySelector('.mga[data-slug="' + RegExp.$1 + '"]');
  else if (/\/guide\.html$/.test(path)) cur = $("mGuide");
  else cur = $("mHome");
  if (cur) {
    cur.classList.add("cur");
    if (cur.classList.contains("mga")) { $("mGH").click(); fold(true); var c = cur.closest(".mgc"); if (c) c.previousElementSibling.click(); }
  }
})();
