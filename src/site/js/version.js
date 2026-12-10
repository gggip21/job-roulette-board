// 맨 위 버전 한 줄 + 펼치면 이전 버전까지 (version.json, 현황판도 같은 파일로 새 버전을 확인함)
// 날짜 + 며칠 전 (HTML). 오늘·어제·n일 전을 주황 테두리로 강조
const ago=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||"");if(!m)return esc(d||"");const t=new Date(),n=Math.round((Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())-Date.UTC(+m[1],m[2]-1,+m[3]))/864e5);return d+" · "+'<em class="today">'+(n<=0?"오늘":n===1?"어제":n+"일 전")+'</em>';};
// log = 판이 읽는 내역(지금 정식 버전 + 그 버전의 마이너), history = 그 전 내역(사이트만 읽음)
// 마이너 패치는 사이트 내역에서 숨김(판의 새로 고침 안내에는 그대로 씀)
fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{const all=(j&&Array.isArray(j.log)?j.log.concat(Array.isArray(j.history)?j.history:[]):[]).filter(y=>y).map((y,n)=>({...y,title:y.siteTitle||y.title,items:y.siteItems||y.items,k:y.minor?"m":"f",n})).sort((p,q)=>String(q.date||"").localeCompare(String(p.date||""))||p.n-q.n),fm=all.filter(y=>y.k==="f");if(!fm.length)return;const x=fm[0],e=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  $("verV").textContent="v"+x.v+"";$("verT").textContent=""+(x.title||"");$("verD").innerHTML=ago(x.date);
  $("verLog").innerHTML=all.map(y=>`<div><h4>${y.v?`<b>v${e(y.v)}</b>`:""}<em class="mn ${y.k==="f"?"fm":""}">${y.k==="f"?(y.hotfix?"핫픽스":"정식 패치"):"마이너 패치"}</em>${e(y.title)}<small>${ago(y.date)}</small></h4><ul>${(y.items||[]).map(t=>`<li>${e(t)}</li>`).join("")}</ul>${/^img\/patch\/[\w.-]+$/.test(y.img||"")?`<img class="pimg" src="${y.img}" alt="" loading="lazy">`:""}${y.k==="m"?`<p class="mnote">다음 정식 업데이트 때 판에 자동으로 들어가요. 바로 받으려면 현황판의 <b>새로 고침</b>을 누르거나(2.0.2부터), 여기서 다시 받아 덮어쓰세요.</p>`:""}</div>`).join("");
  $("ver").classList.remove("hide");}).catch(()=>{});
// 방송 프로그램(OBS / 프릭샷)에 맞춰 안내 글을 바꿈. 고른 값은 이 브라우저에 기억
function setProg(p){p=p==="fs"?"fs":"obs";try{localStorage.setItem("mjrb.prog",p)}catch(e){}document.body.classList.toggle("fs",p==="fs");
  document.querySelectorAll(".pn").forEach(e=>e.textContent=p==="fs"?"프릭샷":"OBS");document.querySelectorAll(".progSw button").forEach(b=>b.classList.toggle("on",b.dataset.p===p));}
document.querySelectorAll(".progSw").forEach(s=>s.onclick=e=>{const b=e.target.closest("[data-p]");if(b)setProg(b.dataset.p);});
setProg((()=>{try{return localStorage.getItem("mjrb.prog")}catch(e){return null}})());
// 사용법: 시작 방법(바로 시작하기 / 파일 저장)에 따라 안내를 바꿈. 고른 값은 이 브라우저에 기억
function setHow(m){m=m==="file"?"file":"web";try{localStorage.setItem("mjrb.how",m)}catch(e){}document.querySelectorAll(".hm").forEach(e=>e.classList.toggle("hide",e.dataset.m!==m));document.querySelectorAll(".howSw button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));}
document.querySelectorAll(".howSw").forEach(s=>s.onclick=e=>{const b=e.target.closest("[data-m]");if(b)setHow(b.dataset.m);});
setHow((()=>{try{return localStorage.getItem("mjrb.how")}catch(e){return null}})());
// 2.0 소개 띠: 업데이트 방법 펼치기, 스킨 구경하기(스킨 칸으로 가서 하나씩 반짝)
// 3.0 소개 띠: 메일 아이콘을 누르면 주소를 복사하고 알림
$("v3mail").onclick=async()=>{const m="gggip21@gmail.com";let ok=false;try{await navigator.clipboard.writeText(m);ok=true;}catch(e){const i=document.createElement("textarea");i.value=m;document.body.appendChild(i);i.select();try{ok=document.execCommand("copy")}catch(x){}i.remove();}toast(ok?m+" 복사됨":"메일: "+m,2600);};
$("v2howBtn").onclick=e=>{const h=$("v2how"),o=h.classList.toggle("hide");e.currentTarget.setAttribute("aria-expanded",String(!o));};
const skinWow=()=>{const g=$("skins");g.scrollIntoView({behavior:"smooth",block:"center"});g.classList.remove("wow");[...g.children].forEach((b,i)=>b.style.animationDelay=(.25+i*.07)+"s");void g.offsetWidth;g.classList.add("wow");setTimeout(()=>g.classList.remove("wow"),2200);};
document.querySelectorAll('a[href="#skins"]').forEach(a=>a.onclick=e=>{e.preventDefault();skinWow();});
// 펼친 업데이트 내역은 바깥을 누르거나 Esc로 닫기
document.addEventListener("click",e=>{const v=$("ver");if(v.open&&!v.contains(e.target))v.open=false;});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("ver").open=false;});
$("onlyTop").onchange=e=>upd(()=>{F.page.only=e.target.checked;$("secRow").classList.toggle("off",e.target.checked);});
$("top").onchange=e=>upd(()=>F.page.top=+e.target.value);
$("sec").onchange=e=>upd(()=>F.page.sec=Math.min(60,Math.max(2,+e.target.value||6)),true);

