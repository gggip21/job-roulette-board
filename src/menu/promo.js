/* 맨 위 공략 배너: 공략글 중 무작위 두 개. 모든 페이지가 이 파일 하나를 불러다 씀: <script src=".../promo.js"></script>
   (src/menu/promo.js·promo.css에서 고치고 python tools/build.py. 글 목록은 src/guide/posts.json에서 옴.
   posts.json 글에 "banner"(영상 배너 문구)가 있으면 영상 배너 모양, 없으면 공략글 카드 모양) */
(function () {
  var s = document.currentScript, B = s.src.replace(/[^\/]*([?#].*)?$/, "");
  if (document.body.classList.contains("cus")) return;
  var POSTS = /*@@POSTS@@*/[];
  if (!POSTS.length) return;
  var st = document.createElement("style"); st.textContent = /*@@CSS@@*/""; document.head.appendChild(st);
  var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var abs = function (u) { return /^(https?:)?\/\//.test(u) ? u : B + u; };
  var pool = POSTS.slice(), pick = [];
  while (pick.length < 2 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  var sec = document.createElement("section"); sec.className = "promo"; sec.id = "promo";
  sec.innerHTML = '<div class="in' + (pick.length < 2 ? " one" : "") + '">' + pick.map(function (p) {
    var href = B + "guide-" + p.slug + ".html", bn = p.banner;
    if (bn) return '<a class="pb gd" href="' + href + '"><div class="bg"><video src="' + abs(bn.video) + '" poster="' + abs(bn.poster) + '" autoplay muted loop playsinline aria-hidden="true"></video></div><div class="tx"><div class="s1">' + esc(bn.kick) + '</div><div class="h">' + bn.title + "</div></div></a>";
    return '<a class="pb pc" href="' + href + '"><div class="th" style="background-image:url(' + abs(p.thumb) + ')"></div><div class="bd"><span class="tg">' + esc(p.cat) + '</span><div class="h">' + esc(p.title) + "</div><p>" + esc(p.desc) + '</p><div class="mt">' + esc(p.date) + "</div></div></a>";
  }).join("") + "</div>";
  document.body.insertBefore(sec, document.body.firstChild);
  Array.prototype.forEach.call(sec.querySelectorAll(".pb"), function (a, i) {
    a.addEventListener("click", function () { document.dispatchEvent(new CustomEvent("mjrb-promo", { detail: { slug: pick[i].slug, pos: i } })); });
  });
})();
