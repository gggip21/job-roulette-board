// 투표 불가(해방 / 285렙 / 유챔 / 주보)·선호: 위에서 붓(종류)을 고르고 직업을 누름. 같은 걸 다시 누르면 해제
let banBrush="b";
const banCustom=()=>!!(F.groups&&F.groups.length);
const banBrushes=()=>banCustom()?[["b","투표 불가"],["l","선호"]]:[["b","일반"]].concat(BANG.map(g=>[g,g]),[["l","선호"]]);
const banSt=j=>F.liked.includes(j)?"l":F.banned.includes(j)?(banCustom()?"b":(BANG.includes(F.banG[j])?F.banG[j]:"b")):"";
function banChips(){
  if(!Array.isArray(F.liked)) F.liked=[]; F.liked=F.liked.filter(j=>!F.banned.includes(j));
  if(!F.banG||typeof F.banG!=="object") F.banG={};
  if(!banBrushes().some(x=>x[0]===banBrush)) banBrush=banBrushes()[0][0];
  $("banBrush").innerHTML=banBrushes().map(([k,t])=>(k==="l"?`<i class="nl"></i>`:"")+`<button type="button" data-k="${k}" class="${k===banBrush?"on":""}">${k==="l"?IC_HEART:IC_BAN}${t}</button>`).join("")+`<button type="button" class="clr" id="banClear">모두 해제</button>`;
  $("banJobs").innerHTML=GROUPS.map(([g,l])=>`<div class="g">${g}</div><div class="chips">${l.map(j=>{const s=banSt(j),b=s&&s!=="l";
    return `<button type="button" data-j="${j}" class="${b?"on":s==="l"?"lk":""}" title="${b?"투표 불가"+(s!=="b"?" · "+s:""):s==="l"?"선호":"누르면 "+(banBrush==="l"?"선호":"투표 불가")}">${b?IC_BAN:s==="l"?IC_HEART:""}${disp(j)}${b&&s!=="b"?`<i>${s}</i>`:""}</button>`}).join("")}</div>`).join("");
}
function chips(box,sel,disabledSet){
  box.innerHTML=GROUPS.map(([g,l])=>`<div class="g">${g}</div><div class="chips">${l.map(j=>
    `<button type="button" data-j="${j}" class="${sel.includes(j)?"on":""}" ${disabledSet&&disabledSet.includes(j)?"disabled":""}>${disp(j)}</button>`).join("")}</div>`).join("");
}
// 표 금액이 다른 직업 그룹: 첫 그룹은 spJobs·spUnit(예전 파일 호환), 나머지는 spMore
const SP_MAX=6; let spA=0;
const spG=()=>[{jobs:F.spJobs,unit:F.spUnit},...(Array.isArray(F.spMore)?F.spMore:[]).map(g=>({jobs:Array.isArray(g&&g.jobs)?g.jobs:[],unit:Math.max(1,+(g&&g.unit)||1)}))];
const setG=l=>{const a=l.length?l:[{jobs:[],unit:4000}];F.spJobs=a[0].jobs;F.spUnit=a[0].unit;F.spMore=a.slice(1);};
function fillSp(){
  const g=spG(); spA=Math.min(spA,g.length-1);
  $("spTabs").innerHTML=g.map((x,i)=>`<button type="button" data-g="${i}" class="${i===spA?"on":""}">그룹 ${i+1} · ${fmt(x.unit)}${esc(F.currency)} (${x.jobs.filter(j=>!F.banned.includes(j)).length})</button>`).join("")+(g.length<SP_MAX?`<button type="button" class="add" data-add="1">+ 그룹 추가</button>`:"");
  $("spUnit").value=g[spA].unit; $("spDel").classList.toggle("hide",g.length<2);
  chips($("spJobs"),g[spA].jobs,F.banned);
  g.forEach((x,i)=>{if(i!==spA)x.jobs.forEach(j=>{const b=$("spJobs").querySelector(`[data-j="${j}"]`);if(b&&!b.disabled&&!b.classList.contains("on")){b.classList.add("oth");b.insertAdjacentHTML("beforeend",`<sup>${i+1}</sup>`);}});});
}
function fill(){
  if(window.listSync)listSync();
  $("title").value=F.title;$("sub").value=F.sub;$("avatarText").value=F.avatarText;
  $("avaPv").style.backgroundImage=F.avatarImg?`url(${F.avatarImg})`:"";$("avaPv").textContent=F.avatarImg?"":F.avatarText;$("avaPv").style.borderColor=F.theme.acc;
  $("avaTxtBox").classList.toggle("hide",!!F.avatarImg);$("avatarDel").classList.toggle("hide",!F.avatarImg);
  $("skins").innerHTML=SKINS.filter(x=>!x[3]||x[0]===(F.skin||"")).map(([id,n,t])=>{const c=t||PRESETS[0][1];return `<button type="button" data-skin="${id}" class="${(F.skin||"")===id?"on":""}"><svg class="skIc" viewBox="0 0 24 24" aria-hidden="true">${SKIN_IC[id]||""}</svg>${n}</button>`;}).join("");
  $("colorBox").classList.toggle("hide",!!F.skin);$("gradRow").classList.toggle("hide",!!F.skin);$("colorLock").classList.toggle("hide",!F.skin);
  $("presets").innerHTML=PRESETS.map(([n,t],i)=>`<button type="button" data-p="${i}" class="${JSON.stringify(t)===JSON.stringify(F.theme)?"on":""}"><i style="background:linear-gradient(135deg,${t.acc} 50%,${t.bg} 50%)"></i>${n}</button>`).join("");
  ["acc","hi","pt","bg"].forEach(k=>$("c_"+k).value=F.theme[k]); $("opacity").value=F.opacity;$("opacityV").textContent=F.opacity+"%";$("rowOpacity").value=F.rowOpacity;$("rowOpacityV").textContent=F.rowOpacity+"%";$("txtBg").value=F.txtBg;$("txtBgV").textContent=F.txtBg+"%"; document.querySelectorAll("#grad button").forEach(b=>b.classList.toggle("on",(b.dataset.g==="1")===(F.grad!==false)));
  const std=["원","치즈","별풍선"].includes(F.currency); $("curSel").value=std?F.currency:"_"; $("curTxt").value=std?"":F.currency; $("curTxt").classList.toggle("hide",std);
  $("unit").value=F.unit; document.querySelectorAll(".curE").forEach(e=>e.textContent=F.currency); $("curEcho").textContent=F.currency;
  $("spOn").checked=spG().some(g=>g.jobs.length)||!!F._spOpen; $("spOpts").classList.toggle("off",!$("spOn").checked); fillSp(); banChips();
  $("banCnt").textContent=[F.banned.length?`투표 불가 ${F.banned.length}개${banCustom()?"":BANG.map(g=>[g,F.banned.filter(j=>F.banG[j]===g).length]).filter(x=>x[1]).map(x=>` · ${x[0]} ${x[1]}`).join("")}`:"투표 불가 없음",F.liked.length?`선호 ${F.liked.length}개`:"선호 없음"].join(" · ");
  $("mesoOn").checked=F.meso.on;$("mesoOpts").classList.toggle("off",!F.meso.on);$("mesoUnit").value=F.meso.unit;$("mesoU").value=F.meso.u;$("mesoNm").value=F.meso.nm;$("mesoUTxt").textContent=" "+F.meso.u;
  $("rrOn").checked=F.reroll.on;$("rrOpts").classList.toggle("off",!F.reroll.on);$("rrN").value=F.reroll.n;$("rrTime").value=F.reroll.time||30;
  $("rrCosts").innerHTML=Array.from({length:F.reroll.n},(_,i)=>`<div class="row"><label class="k">${i+1}회 금액</label><input type="number" data-rc="${i}" min="0" value="${F.reroll.costs[i]||0}" style="max-width:160px"> <span class="curE">${F.currency}</span></div>`).join("");
  $("ddOn").checked=F.dday.on;$("ddOpts").classList.toggle("off",!F.dday.on);$("ddDate").value=F.dday.date;$("ddLabel").value=F.dday.label;
  $("showTotal").checked=F.show.total;$("showBanned").checked=F.show.banned;$("showLiked").checked=F.show.liked;$("rrShowE").checked=F.show.reroll;$("showBanPage").checked=F.show.banPage;$("showCredit").checked=F.show.credit;document.querySelectorAll("#abbrSeg [data-ab]").forEach(b=>b.classList.toggle("on",(b.dataset.ab==="1")===(F.show.abbr!==false)));$("showFx").checked=F.show.fx!==false;
  $("top").value=F.page.top;$("onlyTop").checked=!!F.page.only;$("secRow").classList.toggle("off",!!F.page.only);$("sec").value=F.page.sec;$("secE").textContent=F.page.sec;
}
/* 미리보기 현황판에서 필요한 크기를 재서 표시 */
let SIZE={w:460,h:500};
$("pv").onload=async()=>{try{const w=$("pv").contentWindow;if(!w.needSize)return;await w.document.fonts.ready;SIZE=w.needSize();const bd=w.document.getElementById("board");if(bd)PVH=Math.max(PVH,Math.ceil(bd.getBoundingClientRect().bottom)+80);showSize();}catch(e){}};
// 미리보기 칸 높이 = 판 높이에 맞춤(저장 버튼과 함께 화면 안에 들어오도록)
let PVH=680; // 기본을 넉넉히, 판이 길어지면 늘고 짧아져도 줄이지 않음
function showSize(){document.querySelector(".pv").style.setProperty("--pvh",PVH+"px");document.querySelectorAll(".obsSize").forEach(e=>e.textContent=`너비 ${SIZE.w} · 높이 ${SIZE.h}`);
  // 권장 = 편집창이 판 오른쪽에 뜨는 크기 (현황판 recSize()와 같은 계산: 너비 = 판 440 + 틈 8 + 편집창 460×1.3 + 8, 높이 800 이상)
  document.querySelectorAll(".obsRec").forEach(e=>e.textContent=`너비 ${Math.ceil((SIZE.w-20+8+460*1.3+8)/10)*10} · 높이 ${Math.max(SIZE.h,800)}`);}
showSize();
// 미리보기 예시 직업: 한 번이라도 직업을 고르면 "처음 설정으로" 전까지 다시 안 띄움
const DEMO_KEY="mjrb.demoOff";let demoOff=false;try{demoOff=!!localStorage.getItem(DEMO_KEY)}catch(e){}
let rt; function refresh(){ try{localStorage.setItem(KEY,JSON.stringify(F))}catch(e){}
  if(window.webShown)setWeb(true);
  if(window.chzRender)chzRender();
  if(window.cmdRender)cmdRender();
  if(window.initRender)initRender();
  if(!demoOff&&(F.banned.length||(F.liked||[]).length)){demoOff=true;try{localStorage.setItem(DEMO_KEY,"1")}catch(e){}}
  clearTimeout(rt); rt=setTimeout(()=>{ if(!TEMPLATE) return; $("pv").srcdoc=build({...F,chz:null,soop:null,yt:null,_preview:true,_demo:true,_demoChz:(F.chz||F.soop||F.yt)?{mode:(F.chz||F.soop||F.yt).mode,p:[F.chz&&"치지직",F.soop&&"SOOP",F.yt&&"YouTube"].filter(Boolean)}:null,_demoEx:!demoOff}).replace("<body>",'<body style="background:transparent">'); },200); }
const upd=(fn,refill)=>{fn();if(refill)fill();refresh();};

// listeners
$("title").oninput=e=>upd(()=>F.title=e.target.value);
$("sub").oninput=e=>upd(()=>F.sub=e.target.value);
$("avatarText").oninput=e=>upd(()=>{F.avatarText=e.target.value;$("avaPv").textContent=F.avatarImg?"":F.avatarText;});
$("avatarFile").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader(),img=new Image();
  r.onload=()=>{img.onload=()=>{const c=document.createElement("canvas");c.width=c.height=160;const x=c.getContext("2d"),s=Math.min(img.width,img.height);
    x.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160);upd(()=>F.avatarImg=c.toDataURL("image/jpeg",.85),true);};img.src=r.result;};r.readAsDataURL(f);e.target.value="";};
$("avatarDel").onclick=()=>upd(()=>F.avatarImg="",true);
$("avaPv").onclick=()=>$("avatarFile").click();
$("avaPv").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("avatarFile").click();}};
$("presets").onclick=e=>{const b=e.target.closest("[data-p]");if(b)upd(()=>F.theme={...PRESETS[+b.dataset.p][1]},true);};
["acc","hi","pt","bg"].forEach(k=>$("c_"+k).oninput=e=>upd(()=>{F.theme={...F.theme,[k]:e.target.value};document.querySelectorAll("#presets button").forEach(b=>b.classList.remove("on"));}));
$("grad").onclick=e=>{const b=e.target.closest("[data-g]");if(b)upd(()=>F.grad=b.dataset.g==="1",true);};
$("opacity").oninput=e=>upd(()=>{F.opacity=+e.target.value;$("opacityV").textContent=F.opacity+"%";});
$("rowOpacity").oninput=e=>upd(()=>{F.rowOpacity=+e.target.value;$("rowOpacityV").textContent=F.rowOpacity+"%";});
$("txtBg").oninput=e=>upd(()=>{F.txtBg=+e.target.value;$("txtBgV").textContent=F.txtBg+"%";});
$("curSel").onchange=e=>upd(()=>{F.currency=e.target.value==="_"?($("curTxt").value||"포인트"):e.target.value;},true);
$("curTxt").oninput=e=>upd(()=>{F.currency=e.target.value||"포인트";document.querySelectorAll(".curE").forEach(x=>x.textContent=F.currency);$("curEcho").textContent=F.currency;});
$("unit").onchange=e=>upd(()=>F.unit=Math.max(1,+e.target.value||1),true);
$("spOn").onchange=e=>upd(()=>{F._spOpen=e.target.checked;if(!e.target.checked){F.spJobs=[];F.spMore=[];spA=0;}},true);
$("spTabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;const g=spG();
  if(b.dataset.add){upd(()=>{F._spOpen=true;setG([...g,{jobs:[],unit:Math.max(...g.map(x=>x.unit))+Math.max(1,+F.unit||1)}]);spA=g.length;},true);}else{spA=+b.dataset.g;fillSp();}};
$("spDel").onclick=()=>upd(()=>{F._spOpen=true;setG(spG().filter((x,i)=>i!==spA));spA=Math.max(0,spA-1);},true);
$("spUnit").onchange=e=>upd(()=>{const g=spG();g[spA].unit=Math.max(1,Math.round(+e.target.value)||1);setG(g);},true);
$("spJobs").onclick=e=>{const b=e.target.closest("[data-j]");if(!b||b.disabled)return;const j=b.dataset.j;
  upd(()=>{const g=spG(),on=g[spA].jobs.includes(j);g.forEach(x=>x.jobs=x.jobs.filter(y=>y!==j));if(!on)g[spA].jobs.push(j);F._spOpen=true;setG(g);},true);};
$("banBrush").onclick=e=>{if(e.target.closest("#banClear"))return upd(()=>{F.banned=[];F.liked=[];F.banG={};},true);const b=e.target.closest("[data-k]");if(!b)return;banBrush=b.dataset.k;banChips();};
$("banJobs").onclick=e=>{const b=e.target.closest("[data-j]");if(!b)return;const j=b.dataset.j;
  upd(()=>{const had=banSt(j)===banBrush;F.banned=F.banned.filter(x=>x!==j);F.liked=F.liked.filter(x=>x!==j);delete F.banG[j];
    if(had)return;if(banBrush==="l")F.liked.push(j);else{F.banned.push(j);if(banBrush!=="b")F.banG[j]=banBrush;}},true);};
$("mesoOn").onchange=e=>upd(()=>F.meso.on=e.target.checked,true);
$("mesoU").onchange=e=>upd(()=>F.meso.u=e.target.value.trim().slice(0,6),true);
$("mesoNm").onchange=e=>upd(()=>F.meso.nm=e.target.value.trim().slice(0,8)||"메소",true);
$("mesoUnit").onchange=e=>upd(()=>F.meso.unit=Math.max(1,+e.target.value||1),true);
$("rrOn").onchange=e=>upd(()=>F.reroll.on=e.target.checked,true);
$("rrTime").onchange=e=>{const v=Math.min(1439,Math.max(1,Math.round(+e.target.value)||30));e.target.value=v;upd(()=>{if(v===30)delete F.reroll.time;else F.reroll.time=v;});};
$("rrN").onchange=e=>upd(()=>F.reroll.n=+e.target.value,true);
$("rrCosts").onchange=e=>{const i=e.target.dataset.rc;if(i==null)return;upd(()=>F.reroll.costs[+i]=Math.max(0,+e.target.value||0));};
$("ddOn").onchange=e=>upd(()=>F.dday.on=e.target.checked,true);
$("ddDate").onchange=e=>upd(()=>F.dday.date=e.target.value);
$("ddLabel").oninput=e=>upd(()=>F.dday.label=e.target.value);
$("showTotal").onchange=e=>upd(()=>F.show.total=e.target.checked);
$("showBanned").onchange=e=>upd(()=>F.show.banned=e.target.checked);
$("showBanPage").onchange=e=>upd(()=>F.show.banPage=e.target.checked);
$("showLiked").onchange=e=>upd(()=>F.show.liked=e.target.checked);
$("rrShowE").onchange=e=>upd(()=>F.show.reroll=e.target.checked);
$("showCredit").onchange=e=>upd(()=>F.show.credit=e.target.checked);
$("abbrSeg").onclick=e=>{const b=e.target.closest("[data-ab]");if(b)upd(()=>F.show.abbr=b.dataset.ab==="1",true);};
$("showFx").onchange=e=>upd(()=>F.show.fx=e.target.checked);
$("skins").onclick=e=>{const b=e.target.closest("[data-skin]");if(!b)return;const s=SKINS.find(x=>x[0]===b.dataset.skin);upd(()=>{F.skin=s[0];F.theme={...(s[2]||PRESETS[0][1])};},true);};
