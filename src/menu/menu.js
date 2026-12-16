/* 공용 메뉴 + 맨 위로 버튼. 모든 페이지가 이 파일 하나를 불러다 씀: <script src=".../menu.js"></script>
   (src/menu/menu.js에서 고치고 python tools/build.py. 메뉴 항목은 아래 MENU, 공략 글 목록은 src/guide/posts.json에서 옴)
   data-only="top" 이면 메뉴 없이 맨 위로 버튼만. */
(function () {
  var s = document.currentScript, B = s.src.replace(/[^\/]*([?#].*)?$/, "");
  var only = s.getAttribute("data-only");
  var CSS = /*@@CSS@@*/"";
  var POSTS = /*@@POSTS@@*/[];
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
