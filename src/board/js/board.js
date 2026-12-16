const opt=k=>S[k]!==undefined?S[k]:(k==="scale"?1:CFG.page[k]);
const $=id=>document.getElementById(id);
const fmt=n=>(+n||0).toLocaleString("ko-KR");
let tt; function toast(t,bad){const e=$("toast");e.textContent=t;e.classList.toggle("bad",!!bad);e.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("show"),2400);}

let noFx=false; // 판에서 직접 −/+ 누를 때는 들어오는 표 연출을 건너뜀
let fxQ=[],fxBusy=false,fxHold={},fxOrd={},fxShow=[],fxKick=null,fxPos=null; // fxHold: 연출 중 판에 보여 줄 득표수(올라가기 전/끝난 뒤), fxOrd: 연출이 모두 끝날 때까지 순위·순서를 정하는 이전 득표수, fxShow: 지금 떠 있는 칩
// 편집창·자동 후원으로 표가 들어올 때(D63): 판이 어두워지고 가운데 "직업 +n표" 칩 → 같은 페이지에 들어가는 표는 칩이 한꺼번에 떠서 그 페이지로 이동 → 칩이 작아져 칸으로 들어가며 득표수가 올라감.
// 순위·순서 변화는 연출이 모두 끝난 뒤에 한 번에 반영
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function runFx(){
  if(fxBusy)return;fxBusy=true;const bd=$("board");let dim=null;const sc=opt("scale")||1,dl=it=>{const d=it.nw-it.old;return d<0?d:Math.max(1,d);},sg=n=>n<0?"−":"+";
  try{while(fxQ.length){
    const batch=fxQ.splice(0),ord=ordered(),groups=new Map();
    batch.forEach(it=>{const i=ord.findIndex(x=>x[0]===it.job);it.np=i>=0?Math.floor(i/opt("top")):page;if(!groups.has(it.np))groups.set(it.np,[]);groups.get(it.np).push(it);});
    const G=[...groups];
    for(let gi=0;gi<G.length;gi++){
      const [np,items]=G[gi];
      if(!dim){dim=document.createElement("div");dim.className="fxdim";bd.appendChild(dim);}
      dim.animate([{opacity:+getComputedStyle(dim).opacity||0},{opacity:1}],{duration:250,fill:"forwards"});
      const box=document.createElement("div");box.className="fxchips"+(items.length>6?" m2":items.length>2?" m":"");bd.appendChild(box);
      items.forEach(it=>{const chip=document.createElement("div");chip.className="fxcol";const draw=()=>{chip.innerHTML=`<div class="fxchip${dl(it)<0?" neg":""}"><b>${esc(disp(it.job))}</b><span>${sg(dl(it))}${fmt(Math.abs(dl(it)))}표</span></div>`+Object.entries(it.opts||{}).slice(0,4).map(([t,n])=>`<div class="fxchip opt"><b>${esc(t)}</b><span>${fmt(+n.toFixed(1))}표</span></div>`).join("");};draw();box.appendChild(chip);
        it.chip=chip;it.show=true;it.upd=()=>{draw();[...chip.children].forEach(c=>c.style.opacity=1);};fxShow.push(it);}); // 떠 있는 동안 같은 직업이 들어오면 여기에 합쳐짐
      const pops=items.map(it=>it.chip.animate([{transform:"scale(.85)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:380,easing:"ease-out",fill:"forwards"}).finished);
      // 칩이 떠 있는 동안 뒤에서(어두운 판 아래) 미리 그 페이지로 넘어가 둠. 표시는 올라가기 전 득표수로
      const pg0=page;
      if(np!==pg0){$("list").classList.add("fade");await sleep(350);page=np;restartTimer();} // 다른 페이지면 자동 넘김과 같은 페이지 넘김 애니메이션
      render();if(np!==pg0){$("list").classList.remove("fade");await sleep(350);}
      await Promise.all(pops);do{items.forEach(it=>it.touched=false);await sleep(np!==pg0?300:650);}while(items.some(it=>it.touched)); // 마지막 입력 뒤 잠깐 더 머문 다음 날아감
      items.forEach(it=>it.show=false);fxShow=fxShow.filter(x=>!items.includes(x));
      const rows=items.map(it=>{const pk=it.job===PICK,row=pk?($("pickBox").classList.contains("hide")?null:$("pickBox")):[...document.querySelectorAll("#list .row")].find(r=>r.dataset.j===it.job);return{it,row,c:pk?(row&&$("pickN")):row&&row.querySelector(".val .c")}});
      rows.forEach(o=>{if(o.c)o.c.textContent=fmt(o.it.old)+"표";});
      dim.animate([{opacity:1},{opacity:0}],{duration:560,fill:"forwards"}); // 칩이 들어갈 때부터는 화면을 밝게(다음 칩이 뜰 때 다시 어두워짐)
      // 모든 칩이 동시에 자기 칸으로 날아감
      await Promise.all(rows.map(o=>{let dx=0,dy=0;if(o.row){const cr=o.it.chip.getBoundingClientRect(),rr=o.row.getBoundingClientRect();dx=(rr.left+rr.width/2-cr.left-cr.width/2)/sc;dy=(rr.top+rr.height/2-cr.top-cr.height/2)/sc;}
        return o.it.chip.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.42)`,opacity:1,offset:.85},{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:0}],{duration:560,easing:"cubic-bezier(.5,0,.3,1)",fill:"forwards"}).finished;}));
      box.remove();
      // 모든 칸이 동시에 득표수가 올라감 (각각 최대 1초)
      await Promise.all(rows.map(async o=>{const it=o.it,dlt=dl(it),ad=Math.abs(dlt),sn=sg(dlt);
        if(o.row&&o.row.isConnected){o.row.classList.add("flash","dl");if(o.c){const t0=performance.now(),D=Math.min(1000,ad*150);
          await new Promise(res=>{const f=t=>{const k=Math.min(1,(t-t0)/D),st=Math.floor(ad*k);o.c.innerHTML=`${fmt(it.old+(dlt<0?-st:st))}표${st?` <small>(${sn}${st})</small>`:""}`;k<1?requestAnimationFrame(f):res();};f(t0);});
          o.c.innerHTML=`${fmt(it.nw)}표 <small>(${sn}${ad})</small>`;}if(dlt>0&&it.job!==PICK)burst(it.job,dlt);}}));
      await sleep(1000); // 표가 들어간 뒤 1초 동안 괄호를 보여 주며 멈춤(%는 숨김)
      rows.forEach(o=>{fxHold[o.it.job]=o.it.nw;if(o.row){o.row.classList.remove("dl");if(o.c&&o.row.isConnected)o.c.textContent=fmt(o.it.nw)+"표";}});
    }
  }}finally{fxShow=[];fxHold={};fxOrd={};fxPos=null;if(dim)dim.remove();document.querySelectorAll(".fxchips").forEach(e=>e.remove());fxBusy=false;render();} // 순위·페이지 변화는 여기서 한 번에
}
// 최근 입력의 "같은 입력"(D65): 같은 연출 칩에 합쳐진 입력(편집창·자동)과 같은 연출 세션의 판 직접 입력은 한 칸, 연출이 끝난 뒤 들어온 입력은 새 칸
let inpSeq=0,cpInp=null;const newInp=()=>"i"+Date.now().toString(36)+(inpSeq++).toString(36);
let addSrc=null; // 자동 후원이 넣는 표에 붙는 출처({n:닉네임,p:플랫폼}). 입력 기록에 남겨 자동 탭에서 그 후원만 되돌림
// 직접(수동) 뺀 표: 판에 바로 반영하고, 화면을 어둡게 하며 회색 칩을 가운데 잠깐 띄움(토스트처럼). 같은 순간에 뺀 것은 한 줄에 모음
let dfList=[],dfT=null,dfBox=null,dfDim=null;
function decFlash(job,amt,kind){
  const n=amt/(kind==="m"?MU:unitOf(job)),e=dfList.find(x=>x.job===job);if(e)e.n+=n;else dfList.push({job,n});
  const bd=$("board");
  if(!dfBox){dfDim=document.createElement("div");dfDim.className="fxdim";bd.appendChild(dfDim);dfDim.animate([{opacity:0},{opacity:1}],{duration:200,fill:"forwards"});
    dfBox=document.createElement("div");dfBox.className="fxchips";bd.appendChild(dfBox);}
  dfBox.className="fxchips"+(dfList.length>6?" m2":dfList.length>2?" m":"");
  dfBox.innerHTML=dfList.map(x=>`<div class="fxchip neg" style="opacity:1"><b>${esc(disp(x.job))}</b><span>−${fmt(+x.n.toFixed(1))}표</span></div>`).join("");
  clearTimeout(dfT);dfT=setTimeout(()=>{const b=dfBox,d=dfDim;dfBox=dfDim=null;dfList=[];
    [b,d].forEach(el=>{if(el){const an=el.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});an.onfinish=()=>el.remove();}});},1100);
}
// 감소(!감소)로 뺀 표·금액: 직업 표는 줄어도 총 득표·후원 합계·총액에는 그대로 더해 둠(S.gh). 취소·되돌리기·다시 입력도 같이 맞춤
const GH=()=>{if(!S.gh||typeof S.gh!=="object"){S.gh={c:0,v:0,mc:0,mv:0};S.log.forEach(l=>ghAdj(l,1));}return S.gh;}; // 이 기능 전에 감소를 받은 판: 처음 한 번 최근 입력 기록(최대 300건)에서 감소 합계를 되살림
function ghAdj(l,sg){if(!(l[1]<0&&(l[4]||l[7])&&(l[2]==="c"||l[2]==="m")))return;const g=GH(),a=-l[1],m=l[2]==="m",kc=m?"mc":"c",kv=m?"mv":"v",un=m?MU:unitOf(l[0]),pr=+l[8]>0?+l[8]:un;
  g[kc]=Math.max(0,(g[kc]||0)+sg*(a+a*pr/un));if(l[0]!==PICK)g[kv]=Math.max(0,(g[kv]||0)+sg*2*a/un);} // 감소표도 들어온 표라 총 득표·합계는 줄지 않고(빠진 만큼 되살림) 감소로 들어온 표만큼 오히려 늘어남. 금액은 되살림 + 낸 금액(l[8]=감소 1표 금액). 자동 감소(!감소)와 편집창 후원 입력의 −만, 판 줄의 −버튼은 제외
let ghMark=0,ghPr=0;
// 자동 후원 기록: 자동으로 반영한 후원은 전부 직업별로 남김(S.msg={직업:[[닉네임,표(감소는 −),글,시각,x]]}, x=1은 명령어·직업 말고 다른 말(성별·색 등)이 있는 후원). 직업 칸 창에는 x인 것만, 전체 로그에는 전부.
// 입력 기록 l[9]에 글을 남겨 취소·되돌리기와 맞춤. 자동으로 지우거나 자르지 않음(지워지는 건 그 후원 취소·되돌리기와 투표 전체 초기화뿐)
let optText="";
function optAdj(l,sg){if(!(l[4]&&l[9]&&l[1]&&(l[2]==="c"||l[2]==="m")))return;const o=S.msg&&typeof S.msg==="object"?S.msg:(S.msg={}),a=o[l[0]]||(o[l[0]]=[]),n=l[4].n||"익명",v=+(l[1]/(l[2]==="m"?MU:unitOf(l[0]))).toFixed(1);
  if(sg>0)a.push([n,v,l[9],l[3],v>0&&optOf(l[9],l[0])?1:0]);else{for(let i=a.length-1;i>=0;i--)if(a[i][0]===n&&a[i][1]===v&&a[i][2]===l[9]&&a[i][3]===l[3]){a.splice(i,1);break;}}
  if(!a.length)delete o[l[0]];}
GH();
function add(job,amt,silent,kind){
  kind=kind||"c"; amt=Math.round(+amt||0); if(!job||!amt) return;
  if(amt>0&&EX.includes(job)) return toast(`${disp(job)}는 투표 불가 ${WD}`,1);
  if(amt>0&&!JOBS.includes(job)&&job!==PICK) return toast(`'${job}' ${WD}을 못 찾았어요`,1);
  const fxAllow=!noFx&&!PREVIEW&&(amt>0||(amt<0&&!!addSrc)); // 연출: 들어오는 표, 그리고 자동 후원이 빼는 표(감소)
  if(!fxPos&&fxAllow){fxPos={};sorted(true).forEach((x,i)=>fxPos[x[0]]=i);} // 연출이 끝날 때까지 지금 순서를 고정(동점 순서까지)
  if(typeof redoStack!=="undefined"&&redoStack.length&&amt>0)redoStack=[]; // 새 입력이 들어오면 다시 입력할 것은 비움
  const fxOn=fxAllow;let inp;
  if(fxOn){const q0=fxShow.find(x=>x.job===job)||fxQ.find(x=>x.job===job);if(q0&&amt>0&&!q0.id)q0.id=newInp();inp=q0&&amt>0?q0.id:newInp();if(addGrp)inp=undefined;} // 감소(음수)는 같은 칩의 +표와 합치지 않고 따로 한 칸 // 여러 개 고르기 묶음은 입력 번호 없이 묶음 번호로만 구분(되돌리기가 서로 안 엮이게)
  else if(amt>0&&noFx&&job!==PICK){inp=cpJ===job&&cpInp?cpInp:newInp();cpInp=inp;}
  const oldV=vOf(job),box=kind==="m"?S.meso:S.data;
  box[job]=(box[job]||0)+amt; if(box[job]<=0) delete box[job];
  ghAdj([job,amt,kind,0,addSrc,0,0,ghMark||undefined,ghPr||undefined],1);
  const now=Date.now();optAdj([job,amt,kind,now,addSrc,0,0,0,0,optText],1);
  S.log.push([job,amt,kind,now,addSrc,addGrp||undefined,inp,ghMark||undefined,ghPr||undefined,optText||undefined]); S.log=S.log.slice(-300); save();
  const fx=fxAllow;if(fx)msgJ=null; // 후원이 들어와 연출이 시작되면 메시지 창은 닫음(연출을 가리지 않게)
  if(fx){// 연출 중인 칩(날아가기 전)이 같은 직업이면 그 칩에 합쳐서 +n표를 올림. 아직 시작 안 한 같은 직업 대기도 합침
  const q=fxShow.find(x=>x.job===job)||fxQ.find(x=>x.job===job);
  const ot=optText&&amt>0?optOf(optText,job):"",ov=ot?vOf(job)-oldV:0,addO=o=>{if(ov>0)o[ot]=(o[ot]||0)+ov;return o;}; // 연출 칩 아래 옵션 칩
  if(q){q.nw=vOf(job);q.opts=addO(q.opts||{});q.touched=true;if(q.upd)q.upd();}else{if(!(job in fxHold))fxHold[job]=oldV;if(!(job in fxOrd))fxOrd[job]=oldV;fxQ.push({job,old:oldV,nw:vOf(job),id:inp,opts:addO({})});}
  render();clearTimeout(fxKick);fxKick=setTimeout(runFx,30);} // 한꺼번에(여러 개) 들어온 표를 묶어서 시작
  else{const idx=ordered().findIndex(x=>x[0]===job); if(idx>=0){page=Math.floor(idx/opt("top")); restartTimer();}
  render(job); if(amt>0&&job!==PICK) burst(job,vOf(job)-oldV);}
  if(amt<0&&!addSrc&&!noFx&&!PREVIEW)decFlash(job,-amt,kind);
  if(!silent&&amt>0&&!fx&&!noFx) toast(`${disp(job)} +${kind==="m"?Math.floor(amt/MU):Math.floor(amt/unitOf(job))}표`);
}
// 편집창 "최근 입력": 입력 기록(S.log)에서 바로 계산. 지금 득표수가 아니라 그때 넣은 표만, 같은 직업을 RC_GAP 안에 연달아 누른 건 한 칸으로 합침(타이머·별도 저장 없음)
const RC_GAP=4000;
function recentIn(){
  const out=[],byId=new Map();let cur=null,grp=null;
  for(let i=S.log.length-1;i>=0&&out.length<8;i--){const l=S.log[i],j=l[0];if((!JOBS.includes(j)&&j!==PICK)||EX.includes(j))continue; // 스트리머 픽도 최근 입력에 나옴
    const x=l[2]==="x",m=l[2]==="m",t=+(x?l[5]:l[3])||0,v=x?l[1]:m?l[1]/MU:l[1]/unitOf(j),g=!x&&typeof l[5]==="string"?l[5]:null,id=!x&&l[6]?l[6]:null;
    if(g){ // 여러 개 고르기로 한 번에 넣은 것: 한 묶음(테두리 박스). 입력마다 따로 처리
      if(grp&&grp.g===g){const f=grp.list.find(o=>o.j===j&&o.m===m);if(f)f.v+=v;else grp.list.push({j,m,v});}else{grp={g,list:[{j,m,v}]};out.push(grp);}
      cur=null;continue;}
    grp=null;
    // 같은 입력 번호(같은 연출에 합쳐진 것)는 사이에 다른 직업이 끼어 있어도 한 칸. 번호 없는 예전 기록은 예전처럼 4초 안에 연달아 누른 것만
    if(id){const k=id+"|"+j+"|"+m,f=byId.get(k);if(f){f.v+=v;continue;}cur={j,m,v,t};byId.set(k,cur);out.push(cur);continue;}
    if(cur&&cur.noid&&cur.j===j&&cur.m===m&&cur.t&&t&&cur.t-t<=RC_GAP){cur.v+=v;cur.t=t;}else{cur={j,m,v,t,noid:true};out.push(cur);}}
  const fin=g=>{const a=Math.abs(g.v),n=a>=1?Math.floor(a+1e-9):+a.toFixed(1);return {j:g.j,m:g.m,n:g.v<0?-n:n};}; // 음수(감소)도 −n으로
  return out.map(g=>g.list?{list:g.list.filter(o=>o.v!==0).map(fin)}:(g.v!==0?fin(g):null)).filter(g=>g&&(!g.list||g.list.length));
}
let page=0,timer=null;
const cV=j=>Math.floor((S.data[j]||0)/unitOf(j)), mV=j=>MESO?Math.floor((S.meso[j]||0)/MU):0, vOf=j=>cV(j)+mV(j);
const sorted=real=>[...new Set([...Object.keys(S.data),...Object.keys(S.meso),...(real?[]:Object.keys(fxOrd))])].filter(j=>!EX.includes(j)&&JOBS.includes(j)) // 0표로 빠지는 직업도 연출이 끝날 때까지 칸을 남김(fxOrd)
  .map(j=>[j,!real&&j in fxOrd?fxOrd[j]:vOf(j)]).sort((a,b)=>(!real&&fxPos?(fxPos[a[0]]??1e9)-(fxPos[b[0]]??1e9):0)||b[1]-a[1]||(S.data[b[0]]||0)-(S.data[a[0]]||0));
// 핀볼(추첨) 입력 형식: 아란*6,에반*4 — 1표 이상, 투표 불가 직업 제외
// 마우스가 판 위에 있는 동안은 순서와 순위 숫자를 고정(누르는 줄이 움직이지 않게). 마우스를 치우면 다시 정렬
let frozen=null;
const ordered=()=>{const a=sorted();if(!frozen)return a;const pos=j=>j in frozen?frozen[j]:1e9;return a.slice().sort((x,y)=>pos(x[0])-pos(y[0]));};
const pinText=()=>sorted(true).filter(x=>x[1]>0).map(([j,v])=>`${full(j)}*${v}`).join(",");
// 후원 글 핀볼: 자동 후원 한 건의 글(명령어 뺀 말)이 공 이름, 그 후원의 표 수가 개수. 직업별 표가 판과 같아지게 맞춤: 감소·직접 뺀 표는 가장 최근 글부터 줄이고, 글이 없는 표(직접 입력·예전 표)는 직업 이름 공으로
const pinMsgAny=()=>Object.values(S.msg||{}).some(a=>a.some(x=>x[1]>0));
function pinMsgText(){const m=S.msg||{},o=new Map(),nm=(t,j)=>{const r=cmdRx("vote",true),x=r&&r.exec(String(t||"")),s=(x?x[1]:String(t||"")).replace(/[,*|]/g," ").replace(/\s+/g," ").replace(/^[\s.~!?·\-\/]+|[\s.~!?·\-\/]+$/g,"").slice(0,30).trim();return s||full(j);};
  for(const [j,v] of sorted(true)){if(v<=0)continue;
    const b=(m[j]||[]).filter(x=>x[1]>0).slice().sort((a,c)=>(a[3]||0)-(c[3]||0)).map(x=>[nm(x[2],j),Math.floor(x[1]+1e-9)]).filter(x=>x[1]>0);
    let d=v-b.reduce((n,x)=>n+x[1],0);
    for(let i=b.length-1;i>=0&&d<0;i--){const t=Math.min(b[i][1],-d);b[i][1]-=t;d+=t;}
    if(d>0)b.push([full(j),d]);
    b.forEach(([n,c])=>{if(c>0)o.set(n,(o.get(n)||0)+c);});}
  return [...o].map(([n,c])=>`${n}*${c}`).join(",");}
const rankOf=(arr,i)=>{const v=arr[i][1];let r=i;while(r>0&&arr[r-1][1]===v)r--;return r+1;};
const pages=()=>opt("only")?1:Math.max(1,Math.ceil(sorted().length/opt("top")))+(banPage()?1:0);
function restartTimer(){clearInterval(timer);timer=setInterval(()=>{if(pages()<2||overBoard||fxBusy)return;
  $("list").classList.add("fade");setTimeout(()=>{page=(page+1)%pages();render();$("list").classList.remove("fade");},350);},Math.max(2,opt("sec"))*1000);}
const HEART='<svg class="lk" width="13" height="13" viewBox="0 0 24 24" fill="#ff6fa3"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.9 1.3 5.3 3.1 1.4-1.8 3.1-3.1 5.3-3.1 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>';
const BAN='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4d5e" stroke-width="2.6"><circle cx="12" cy="12" r="9.5"/><path d="M5.5 5.5l13 13"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let picked=null,popI=-1,hovJ=null;
// 여러 개 고르기: multi가 켜지면 msel(고른 직업들)에 +표/−표/금액이 한꺼번에 들어가고, 한 번에 넣은 기록은 같은 묶음 번호(addGrp)로 남아 되돌리기 한 번에 같이 취소됨
let multi=false,allLock=false,msel=new Set(),addGrp=null; // allLock: "모두 선택"에 잠긴 상태(직업을 하나 눌러 풀면 여러 개 고르기로 바뀜). 둘 다 한 번 수행하면 선택·모드가 풀림
// "최근 입력" 칩은 아래 직업 고르기와 따로 고름(한 개만, 여러 개 고르기 없음). 마지막으로 누른 쪽(ract)이 지금 대상
let rpicked=null,rpickedI=-1,ract=false; // rpickedI: 최근 입력에서 고른 칩 번호(같은 직업이어도 칩마다 따로 고름)
const effMulti=()=>!ract&&multi,effPicked=()=>ract?rpicked:picked;
const targets=()=>ract?(rpicked?[rpicked]:[]):multi?[...msel]:picked?[picked]:[];
const selOn=j=>multi?msel.has(j):j===picked;
function addMany(js,amtOf,kind){
  if(js.length===1)add(js[0],amtOf(js[0]),false,kind);
  else{addGrp="g"+Date.now();let n=0;js.forEach(j=>{const a=amtOf(j);if(a){add(j,a,true,kind);n++;}});addGrp=null;if(n)toast(`${n}개 ${WD}에 입력했어요`);}
  if(multi){multi=false;allLock=false;msel=new Set();render();} // 여러 개 고르기·모두 선택 모두 한 번 수행하면 선택과 모드가 함께 풀림
}

function renderDday(){
  const d=CFG.dday,has=d.on&&d.date; $("dday").classList.toggle("done",S.draw);
  if(S.draw){$("dday").classList.remove("hide","today");const [,m,dd]=has?d.date.split("-").map(Number):[];
    $("ddayD").textContent=has?`${m}/${dd} ${d.label||""}`.trim():"투표 마감";$("ddayN").textContent="집계 완료";return;}
  $("dday").classList.toggle("hide",!has); if(!has) return;
  const [y,m,dd]=d.date.split("-").map(Number),t=new Date();
  const diff=Math.round((Date.UTC(y,m-1,dd)-Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()))/864e5);
  $("ddayN").textContent=diff===0?"D-DAY":diff>0?`D-${diff}`:`D+${-diff}`;
  $("ddayD").textContent=`${m}/${dd} ${d.label||""}`.trim(); $("dday").classList.toggle("today",diff===0);
}
// 직업 칸(−/+ 버튼 말고)을 누르면 그 직업의 후원 메시지 창. 복사: 이 직업 글 · 현재까지 현황(득표 + 자동 후원 전체 로그)
let msgJ=null,msgHtml="";
const msgDay=t=>{const d=new Date(t);return t?`${d.getMonth()+1}/${d.getDate()} (${"일월화수목금토"[d.getDay()]})`:"";};
const msgOf=(j,all)=>((S.msg||{})[j]||[]).filter(m=>all||m[4]);
// 날짜 구간: 최근 것이 위, 날짜가 바뀌는 자리마다 머리줄. 되돌렸다 다시 넣은 것도 시각 순서로
function msgList(j,all){const out=[];let day=null,g=null;msgOf(j,all).slice().reverse().sort((a,b)=>(b[3]||0)-(a[3]||0)).forEach(m=>{const d=msgDay(m[3]);if(d!==day){day=d;g={d,a:[]};out.push(g);}g.a.push(m);});return out;}
const msgText=(j,all)=>msgList(j,all).map(g=>[`[${g.d}] ${g.a.length}건`,...g.a.map(([n,v,t])=>`${n} (${v<0?"감소 ":""}${fmt(Math.abs(v))}표): ${String(t).replace(/\s+/g," ")}`)].join(String.fromCharCode(10))).join(String.fromCharCode(10,10));
async function copyText(t){const i=document.createElement("textarea");i.value=t;document.body.appendChild(i);i.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}i.remove();
  if(!ok){try{await navigator.clipboard.writeText(t);ok=true}catch(e){}}return ok;}
const stamp=what=>{const d=new Date();return `${WD} 룰렛 ${what} · ${msgDay(d.getTime())} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`;};
// 현재까지 현황: 득표를 핀볼 형식 한 줄로, 그 뒤에 자동 후원 전체 로그(모든 직업, 득표 순. 표가 0이 된 직업·스트리머 픽 포함)
function nowText(){const nl=String.fromCharCode(10),m=S.msg||{},v=sorted(true).map(x=>x[0]),js=[...v.filter(j=>m[j]),...Object.keys(m).filter(j=>!v.includes(j))];
  return [stamp("현황"),"",pinText()||"(표 없음)","","[자동 후원 전체 로그]",js.length?js.map(j=>`== ${j===PICK?"스트리머 픽":full(j)} (${m[j].length}건)${nl}${msgText(j,true)}`).join(nl+nl):"(기록 없음)"].join(nl);}
const MSG_COPY={job:[`이 ${WD} 메시지 복사`,()=>msgText(msgJ)],now:["전체 득표·후원 기록 복사",nowText]};
async function msgCopy(b){const k=b.dataset.mc;if(!msgJ||!MSG_COPY[k])return;const ok=await copyText(MSG_COPY[k][1]());b.textContent=ok?"복사했어요":"복사 실패";clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent=MSG_COPY[k][0]},1500);}
function msgDraw(){let p=$("msgPop");if(!msgJ){msgHtml="";if(p)p.remove();return;}
  if(!p){p=document.createElement("div");p.id="msgPop";p.className="msgPop";msgHtml="";p.onclick=e=>{e.stopPropagation();if(e.target.closest("[data-mx]")){msgJ=null;msgDraw();return;}const c=e.target.closest("[data-mc]");if(c)msgCopy(c);};$("board").appendChild(p);}
  const g=msgList(msgJ),n=msgOf(msgJ).length,h=`<div class="mh"><b>${esc(disp(msgJ))}</b><span>후원 메시지 ${n}건</span><button data-mx="1">닫기</button></div><div class="ml">${n?g.map(g=>`<h4>${g.d} · ${g.a.length}건</h4>`+g.a.map(([n,v,t])=>`<div><small>${esc(n)} · ${fmt(v)}표</small>${esc(t)}</div>`).join("")).join(""):`<p>다른 말이 적힌 후원이 아직 없어요</p>`}</div><div class="mf">${Object.entries(MSG_COPY).map(([k,[t]])=>`<button data-mc="${k}">${t}</button>`).join("")}</div>`;
  if(h!==msgHtml){msgHtml=h;p.innerHTML=h;}}
// 리롤 타이머(추첨 모드, 제목 옆): S.rrT={d:전체 초,left:멈춰 있을 때 남은 초,end:흐를 때 끝나는 시각,u:그때까지 쓴 리롤 수,from·ask:성공 알림에 담은 첫·마지막 회차}. 눌러서 시작·멈춤, 리롤을 하나 쓰면 처음으로 멈추고 성공 알림 → 확인을 누르면 다음 회차 시간이 흐름. 끝나면 리롤 후원은 대기로
const rrT=()=>S.rrT&&typeof S.rrT==="object"?S.rrT:(S.rrT={d:RRSEC,left:RRSEC,end:0,u:S.rr.slice(0,RRN).filter(Boolean).length,cfg:RRSEC}); // 업데이트 전에 이미 쓴 리롤은 알리지 않음
// 설정의 리롤 타임을 바꾸면 다음 회차부터(아직 대기 중이면 바로) 새 시간
if(S.rrT&&typeof S.rrT==="object"&&S.rrT.cfg!==RRSEC){const t=S.rrT;if(!t.end&&t.left===t.d)t.d=t.left=RRSEC;t.cfg=RRSEC;save();}
const rrTmLeft=()=>{const t=rrT();return t.end?Math.max(0,Math.ceil((t.end-Date.now())/1000)):t.left;};
const rrTmOver=()=>S.draw&&rrTmLeft()<=0;
function rrTmReset(){const t=rrT();t.left=t.d;t.end=0;}
function rrTmBegin(){const t=rrT();t.d=t.left=t.cfg=RRSEC;t.u=t.ask=t.end=0;t.start=1;} // 추첨을 시작하면 핀볼 창을 닫은 뒤 안내 → "타이머 시작"을 눌러야 1회차가 흐름
// 성공 알림·시작 안내의 버튼: 시작할 타이머가 있으면 재생 아이콘, 다 썼으면 확인
function rrAskBtn(done){const b=$("rrAsk").querySelector("button");if(b.dataset.end!==String(done)){b.dataset.end=done;b.innerHTML=done?"확인":`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>타이머 시작`;}}
// 성공 알림은 아래 리롤 칸(모금액)을 가리지 않게: 항목이 적어 칸이 위로 올라오면 알림도 위로
function rrAskPlace(){const a=$("rrAsk"),b=$("rrBox");if(a.classList.contains("hide")||b.classList.contains("hide"))return;a.classList.remove("s1","s2","s3");for(const c of ["s1","s2","s3"])if(a.offsetHeight>b.offsetTop-12)a.classList.add(c); // 그래도 안 들어가면 작게, 더 작게(안내 문장 숨김)
  a.style.top=Math.max(6,Math.min(104,b.offsetTop-a.offsetHeight-6))+"px";}
function rrTmDraw(){const el=$("rrTm"),on=S.draw&&RR;el.classList.toggle("hide",!on);$("board").classList.toggle("tm",on);if(!on){$("rrAsk").classList.add("hide");$("rrFail").classList.add("hide");return;}const t=rrT(),used=S.rr.slice(0,RRN).filter(Boolean).length;
  if(t.u!==used){if(used>t.u){if(!t.ask)t.from=t.u+1;t.ask=used;t.start=0;t.carry=Math.max(0,+S.rrAmt||0);$("pinPop").classList.add("hide");}else t.ask=0;t.u=used;t.d=RRSEC;rrTmReset();save();} // 사용 처리를 취소하면 알림도 닫음
  const done=used>=RRN,l=rrTmLeft();
  $("rrAsk").classList.toggle("hide",!t.ask);if(t.ask){const f=Math.min(t.from||t.ask,t.ask),n=t.ask-f+1,how=n>1?`${n}번 추첨`:"추첨";$("rrAskT").textContent=`${Array.from({length:n},(_,i)=>f+i).join("·")}회차 리롤 추첨 진행중`;$("rrAskP").textContent=done?`마지막 리롤이에요. ${how}한 뒤 확인을 눌러 주세요.`:`${how}한 뒤 타이머 시작을 누르면 ${used+1}회차 리롤 타임이 흘러요.`;$("rrAskC").classList.toggle("hide",done);$("rrAskK").textContent=t.carry?`마지막 후원 ${fmt(t.carry)}${CUR} 이월 완료`:"";$("rrAskN").textContent=`${used+1}회차 리롤 후원도 집계중`;rrAskBtn(done);}
  const go=!t.ask&&!!t.start&&!done&&$("pinPop").classList.contains("hide");$("rrAsk").classList.toggle("go",go);if(go){$("rrAsk").classList.remove("hide");$("rrAskT").textContent="추첨 진행중";$("rrAskP").textContent=`추첨한 뒤 타이머 시작을 누르면 ${used+1}회차 리롤 타임이 흘러요.`;$("rrAskC").classList.remove("hide");$("rrAskK").textContent="";$("rrAskN").textContent=`${used+1}회차 리롤 후원도 집계중`;rrAskBtn(false);}
  if(t.ask||go){const m=`리롤 후원 명령어 ${cmdCfg().rr.map(c=>`<em>!${esc(c)}</em>`).join("")}`;if($("rrAskM").dataset.h!==m){$("rrAskM").dataset.h=m;$("rrAskM").innerHTML=m;}} // 시청자가 칠 명령어(지금 설정)
 el.classList.toggle("over",!done&&l<=0);el.classList.toggle("done",done);el.classList.toggle("last",!!t.end&&l>0&&l<=10);el.classList.toggle("stop",!done&&(!t.end||l<=0));
  // 흐르던 시간이 다 되면 실패 화면을 6초 동안(눌러서 바로 닫기). 지난 지 오래면(OBS를 다시 켠 경우) 띄우지 않음
  const fail=!done&&!!t.end&&l<=0&&Date.now()-t.end<6000&&t.seen!==t.end;if(fail)$("pinPop").classList.add("hide");$("rrFail").classList.toggle("hide",!fail);
  const ic=done||t.ask||t.start?"":t.end&&l>0?"pause":"play",o=$("rrTmO");
  if(o.dataset.ic!==ic){o.dataset.ic=ic;o.innerHTML=ic?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic==="pause"?"M6 4h4v16H6zM14 4h4v16h-4z":"M7 4l13 8-13 8z"}"/></svg>`:""}
  $("rrTmL").textContent=done?"리롤 끝":t.ask?"추첨 중":l<=0?"리롤 마감":t.end?"리롤 타임":l<t.d?"멈춤":"대기";$("rrTmT").textContent=done?"추첨 끝내기":[Math.floor(l/3600),Math.floor(l/60)%60,l%60].map(n=>String(n).padStart(2,"0")).join(":");rrAskPlace();}
// 시·분 −/+: 지금 남은 시간의 시·분에서 더하거나 빼고 초는 0으로(흐르던 중이면 새 시간부터 계속). 1분~23시간 59분. 꾹 누르면 빨라짐
function rrTmStep(sec,k){if(sec<0&&rrTmLeft()<=60)return; // 1분 아래에서 −가 시간을 늘리지 않게
  const t=rrT(),run=!!t.end&&rrTmLeft()>0,v=Math.min(86340,Math.max(60,Math.floor(rrTmLeft()/60)*60+sec*k));t.d=t.left=v;t.end=run?Date.now()+v*1000:0;save();rrTmDraw();}
let tmHold=null;const tmHoldEnd=()=>{clearTimeout(tmHold);tmHold=null;};
document.querySelectorAll("#rrTm .tc button").forEach(b=>{const sec=+b.dataset.tm;if(!sec)return;
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();tmHoldEnd();let i=0;const tick=()=>{rrTmStep(sec,Math.abs(sec)>60||i<8?1:i<20?5:10);tmHold=setTimeout(tick,i++?120:400);};tick();};
  b.onpointerup=b.onpointerleave=b.onpointercancel=tmHoldEnd;b.oncontextmenu=e=>e.preventDefault();b.onclick=e=>{if(!e.detail)rrTmStep(sec,1);};});
window.addEventListener("pointerup",tmHoldEnd);window.addEventListener("blur",tmHoldEnd);
// 알림의 버튼(타이머 시작·확인): 남은 회차가 있으면 바로 흐름. 알림이 떠 있는 동안 타이머를 눌러도 시작하지 않음
function rrTmNext(){const t=rrT();t.ask=t.start=0;if(S.rr.slice(0,RRN).indexOf(false)>=0){if(t.left<=0)rrTmReset();t.end=Date.now()+t.left*1000;}save();rrTmDraw();}
$("rrFail").onclick=e=>{e.stopPropagation();const t=rrT();t.seen=t.end;save();rrTmDraw();};
$("rrAsk").onclick=e=>{e.stopPropagation();if(e.target.closest("button"))rrTmNext();};
$("rrTm").onclick=e=>{e.stopPropagation();const t=rrT(),c=e.target.closest("[data-tm]");if(!c&&e.target.closest(".tc"))return;
  if(c){if(+c.dataset.tm)return;t.d=RRSEC;rrTmReset();}else if(S.rr.slice(0,RRN).indexOf(false)<0)return $("drawBtn").click();else if(t.ask||t.start)return; // 다 쓰면 타이머 자리가 "추첨 끝내기" 버튼
  else if(rrTmLeft()<=0)rrTmReset();else if(t.end){t.left=rrTmLeft();t.end=0;}else t.end=Date.now()+t.left*1000;
  save();rrTmDraw();};
setInterval(()=>{if(S.draw&&RR&&S.rrT&&S.rrT.end)rrTmDraw();},250);
let rrDotN=1;setInterval(()=>{if(!$("rrAsk").classList.contains("hide"))$("rrDots").textContent=".".repeat(rrDotN=rrDotN%3+1);},200); // 성공 알림의 "후원 진행중" 점: 0.2초마다 1→2→3→1
function render(flash){
  const top=opt("top");
  $("wrap").style.transform=`scale(${opt("scale")})`;
  $("board").classList.toggle("drawing",S.draw);
  $("title").textContent=S.draw?"추첨 시작":curTitle(); $("sub").textContent=curSub(); $("sub").classList.toggle("hide",!curSub());
  $("ava").style.backgroundImage=CFG.avatarImg?`url(${CFG.avatarImg})`:""; $("ava").textContent=CFG.avatarImg?"":(CFG.avatarText||"");
  const rrA=S.rr.slice(0,RRN),used=rrA.filter(Boolean).length,nextI=rrA.indexOf(false);
  $("rule").innerHTML=`<span class="pill"><b>${fmt(UNIT)}</b>${esc(CUR)}${MESO?` · <b>${fmt(MU)}${esc(MUN)}</b> ${esc(MNM)}`:""} = 1표</span>`+
    SPG.filter(g=>g.unit!==UNIT).map(g=>`<span class="pill y"><b>${g.jobs.map(disp).join("·<wbr>")}</b> <b>${fmt(g.unit)}</b>${esc(CUR)}</span>`).join("")+
    (rrShow()?`<span class="pill m">리롤 <b>${RRN-used}</b>회 남음</span>`:"");
  const arr=ordered(); if(page>=pages()) page=0;
  const total=Object.entries(S.data).filter(([j])=>!EX.includes(j)).reduce((s,x)=>s+x[1],0);
  const mesoTotal=Object.entries(S.meso).filter(([j])=>!EX.includes(j)).reduce((s,x)=>s+x[1],0);
  const votes=arr.reduce((s,x)=>s+x[1],0), max=arr.length&&arr[0][1]?arr[0][1]:1;
  const pv=PICK in fxHold?fxHold[PICK]:vOf(PICK);$("pickBox").classList.toggle("hide",!pv&&!(PICK in fxHold)); // 0표에서 들어오는/0표로 빠지는 연출 중에는 칸을 보여 둠
  $("pickN").textContent=fmt(pv)+"표";
  msgDraw();
  $("votes").textContent=fmt(votes+Math.floor(GH().v+1e-9)+Math.floor((GH().mv||0)+1e-9))+"표";
  const T=curShow("total"), sumRow=(c,k,v,t)=>`<span class="k ${c}">${esc(k)}</span><span class="v ${c}">${fmt(v)}표</span>${T?`<span>${t}</span>`:""}`;
  $("sum").classList.toggle("amt3",T);
  $("sum").innerHTML=!T&&!MESO?`<span>참여 ${WD}</span><span class="v">${arr.filter(x=>x[1]>0).length}개</span>`:sumRow("","후원",arr.reduce((n,x)=>n+cV(x[0]),0)+Math.floor(GH().v+1e-9),fmt(total+GH().c)+CUR)+(MESO?sumRow("m",MNM,arr.reduce((n,x)=>n+mV(x[0]),0)+Math.floor((GH().mv||0)+1e-9),fmt(mesoTotal+(GH().mc||0))+MUN):"");
  const off=page*top, more=opt("only")?arr.slice(top-1):[], moreN=more.filter(x=>x[1]>0).length, hasMore=opt("only")&&arr.slice(top).some(x=>x[1]>0), moreV=more.reduce((n,x)=>n+x[1],0), shown=hasMore?arr.slice(0,top-1):arr.slice(off,off+top), rows=Math.ceil(top/2), isBan=banPage()&&page===pages()-1;
  $("list").style.setProperty("--rows",rows); $("list").style.height=Math.max(rows*42+(rows-1)*5,banPage()?banSecs().reduce((n,s)=>n+27+Math.ceil(s.js.length/5)*27,0):0)+"px"; // 불가·선호 페이지: 칸이 22px 아래로는 안 줄게
  $("list").classList.toggle("banpage",!!isBan);
  if(isBan) $("list").innerHTML=banSecs().map(s=>`<div class="bhead${s.lk?" lk":""}">${s.ic} ${s.t} ${WD}${s.sub?` <small>${s.sub}</small>`:""}</div><div class="bgrid ban${s.lk?" lk":""}">${s.js.map(j=>`<span>${s.ic}${!s.lk&&exG(j)?`<b class="bg">${exG(j)}</b>`:""}<em>${disp(j)}</em></span>`).join("")}</div>`).join("");
  else $("list").innerHTML=shown.length?shown.map(([j,vt],k)=>{const rk=frozen&&frozenR[j]?frozenR[j]:rankOf(arr,off+k),pct=votes?(vt/votes*100).toFixed(1):"0.0";
    return `<div class="row${rk===1&&vt?" first":""}${j===flash?" flash":""}${j===hovJ?" hv":""}" data-j="${j}"><div class="bar" style="width:${vt/max*100}%"></div>
      <div class="rank">${rk}</div><div class="name">${disp(j)}${LKROW.includes(j)?HEART:""}</div>
      <div class="val"><span class="c">${fmt(j in fxHold?fxHold[j]:vt)}표</span><span class="hbw"><button class="hb" data-hj="${j}" data-hd="-1" title="1표 빼기">−</button><button class="hb" data-hj="${j}" data-hd="1" title="1표 더하기">+</button></span><span class="p">${pct}%</span></div></div>`;}).join("")+(hasMore?`<div class="row more"><div class="rank">…</div><div class="name">외 ${moreN}개</div><div class="val"><span class="p">${votes?(moreV/votes*100).toFixed(1):"0.0"}%</span></div></div>`:"")
    :`<div class="empty">아직 투표가 없어요<br><b>${fmt(UNIT)}${esc(CUR)}</b>${MESO?` 또는 <b>${fmt(MU)}${esc(MUN)} ${esc(MNM)}</b>`:""} 후원 + 원하는 ${WD}으로 참여!<button class="eAdd" data-open="1" title="편집창 열기 (E)" aria-label="편집창 열기">+</button></div>`;
  const P=pages();
  $("pager").innerHTML=(P>1?Array.from({length:P},(_,i)=>`<i class="${i===page?"on":""}"></i>`).join(""):"")+
    `<span>${isBan?[...new Set(banSecs().map(s=>s.pt||s.t))].join(" · ")+" "+WD:arr.length?`${rankOf(arr,off)}~${rankOf(arr,hasMore?top-2:Math.min(off+top,arr.length)-1)}위 / ${arr.length}개 ${WD}`:"투표 현황"}</span>`;
  $("rr").style.setProperty("--rrn",RRN);$("rr").style.setProperty("--rrw",RRN>=3?"1fr":RRN===2?"calc((100% - 12px)/3)":"calc((100% - 6px)/2)");
  const rrGot=S.draw&&nextI>=0?Math.max(0,+S.rrAmt||0):0,rrCost=nextI>=0?Math.max(0,+CFG.reroll.costs[nextI]||0):0;
  $("rr").innerHTML=rrA.map((u,i)=>`<div class="${u?"used":(i===nextI?"next":"")}${i===popI?" pop":""}">${i===nextI&&rrGot?`<i class="fill" style="width:${rrCost?Math.min(100,rrGot/rrCost*100):0}%"></i>`:""}<div class="n">${i+1}회${i===nextI&&S.draw?`<span class="got"> 집계중<i class="ing">.</i><i class="ing">.</i><i class="ing">.</i></span>`:""}</div><div class="a${i===nextI&&rrGot?" two":""}">${i===nextI&&rrGot?`<span class="got">${fmt(rrGot)}</span>/`:""}${fmt(CFG.reroll.costs[i]||0)}${esc(CUR)}</div></div>`).join("");
  $("rrAdd").classList.toggle("on",S.draw&&nextI>=0); $("rrAddV").textContent=fmt(rrGot);
  // 모금 버튼은 지금 모으는 회차 칸 바로 아래에(위에 뜨는 알림 창과 겹치지 않게)
  const rc=nextI>=0&&$("rr").children[nextI]; if(rc){const a=$("rrAdd");a.style.left=rc.offsetLeft+"px";a.style.width=rc.offsetWidth+"px";a.style.top=(rc.offsetTop+rc.offsetHeight-1)+"px";}
  $("rr").classList.toggle("click",S.draw);
  rrTmDraw();
  $("rrBox").classList.toggle("hide",!rrShow());
  $("liked").innerHTML=LK.map(j=>`<span>${HEART}${disp(j)}</span>`).join("");
  $("lkBox").classList.toggle("hide",!curShow("liked")||!LK.length);
  $("excl").innerHTML=EX.map(j=>`<span>${BAN}${exG(j)?`<b class="bg">${exG(j)}</b>`:""}${disp(j)}</span>`).join("");
  $("exBox").classList.toggle("hide",!curShow("banned")||!EX.length);
  $("credit").classList.toggle("hide",!curShow("credit"));$("cver").textContent=typeof BOARD_VER!=="undefined"?"v"+BOARD_VER:"";
  renderDday();
  // editor
  $("curLbl").textContent=CUR; renderAmt();
  $("pinTxt").value=pinText(); $("pinCopy").disabled=!pinText();
  $("undo").disabled=!S.log.length;{const rs=redoStack.length,show=Math.min(rs,5);$("redoBar").classList.toggle("hide",!rs);
    $("redoBar").innerHTML=(rs>show?`<span class="redoMore">… ${rs-show}</span>`:"")+Array.from({length:show},(_,k)=>{const i=rs-show+k;return `<span class="redoBox"><button class="btn s redoB" data-rd="${i}" data-tip="누르면 이 입력을 다시 넣어요"><svg class="i flip" aria-hidden="true"><use href="#i-undo"/></svg><span class="redoTxt">${esc(entrySummary(redoStack[i],1,true))}</span></button></span>`;}).join("")+`<button class="btn y redoOk" id="redoOk" data-tip="되돌리기를 확정하고 이 창을 닫아요">확인</button>`;} // 취소한 입력이 한 줄 칩으로 쌓임(최근 것이 맨 오른쪽)
  // 직업 버튼: 맨 위에 최근 입력한 직업(최신순, 지금 표가 있는 직업만) → 그 아래 직업군별 전체
  const jb=j=>{const vt=vOf(j);return `<button data-pick="${j}" class="${selOn(j)?"on":""}">${full(j)}${LK.includes(j)?HEART:""}${vt?`<span class="v">${vt}</span>`:""}</button>`};
  const pkv=vOf(PICK),pkC=`<div class="g pk">스트리머 픽 <small>"원하는 ${WD}" 후원을 모아 두는 칸</small></div><div class="chips pk"><button data-pick="${PICK}" class="pkb${picked===PICK?" on":""}">스트리머 픽${pkv?`<span class="v">${pkv}</span>`:""}</button></div>`;
  const rcJ=recentIn(),rcFlat=rcJ.flatMap(g=>g.list?g.list.slice(0,6):[g]);
  if(rpickedI>=0&&!(rcFlat[rpickedI]&&rcFlat[rpickedI].j===rpicked)){rpicked=null;rpickedI=-1;ract=false;} // 목록이 바뀌어 그 칩이 없어졌으면 선택 해제
  let rci=0;const rcB=g=>{const k=rci++;return `<button data-rpick="${g.j}" data-ri="${k}" class="${rpickedI===k?"on":""}" title="${g.m?esc(MNM)+" ":""}${g.n}표 입력">${full(g.j)}${LK.includes(g.j)?HEART:""}<span class="v${g.n<0?" neg":""}">${g.n<0?"−"+(-g.n):"+"+g.n}${g.m?esc(MUN):""}</span></button>`;};
  $("rcBox").innerHTML=(rcJ.length?`<div class="g rc">최근 입력</div><div class="chips rc">${rcJ.map(g=>g.list?`<span class="rbox">${g.list.slice(0,6).map(rcB).join("")}${g.list.length>6?`<span class="more">외 ${g.list.length-6}개</span>`:""}</span>`:rcB(g)).join("")}</div>`:"");
  const hasSel=!!targets().length,selC=`<div class="line selBar" id="selBar"><button class="btn ${multi&&!allLock?"y":"s"}" data-sel="multi">여러 개 고르기</button><button class="btn ${allLock?"y":"s"}" data-sel="all">모두 선택</button><button class="btn s" data-sel="clr"${hasSel?"":" disabled"}>선택 해제</button><span class="selN">${multi?msel.size+"개 선택":""}</span></div>`;
  $("rcBox").classList.toggle("idle",!ract);$("jg").classList.toggle("idle",ract);
  $("jg").innerHTML=pkC+selC+GROUPS.map(([g,l])=>`<div class="g">${g}</div><div class="chips">${l.map(jb).join("")}</div>`).join("");
  $("rrEdBox").classList.toggle("hide",!RR||!S.draw);
  $("drawBtn").textContent=S.draw?"추첨 끝내기":"집계 완료 · 추첨 시작"; $("drawBtn").classList.toggle("y",!S.draw); $("drawBtn").classList.toggle("s",S.draw);
  $("drawCap").textContent=S.draw?"추첨을 끝낼 때 눌러요":"D-day에 눌러 주세요";$("drawTip").innerHTML=S.draw&&RR?"리롤 후원이 오면 판의 리롤 칸을 누르세요.":"";$("drawTip").classList.toggle("hide",!$("drawTip").innerHTML);
  $("rrEdit").innerHTML=rrA.map((u,i)=>`<button class="btn ${u?"g":"s"}" data-rr="${i}">${i+1}회 ${u?"사용됨":"미사용"}</button>`).join("");
  $("sTop").value=top;$("sSec").value=opt("sec");$("sSec").disabled=!!opt("only");$("sOnly").checked=!!opt("only");$("sScale").value=opt("scale");$("sOp").value=curOp();$("sOpV").textContent=curOp()+"%";$("sRowOp").value=curRowOp();$("sRowOpV").textContent=curRowOp()+"%";$("sTxtBg").value=curTxtBg();$("sTxtBgV").textContent=curTxtBg()+"%";
  $("sBanBox").classList.toggle("hide",!EX.length);$("sBanPageBox").classList.toggle("hide",!EX.length&&!LK.length);$("sLkBox").classList.toggle("hide",!LK.length);$("sRrBox").classList.toggle("hide",!RR);$("sRrShow").checked=curShow("reroll");$("sLiked").checked=curShow("liked");$("sBanned").checked=curShow("banned");$("sBanPage").checked=curShow("banPage");$("sTotal").checked=curShow("total");$("sCredit").checked=curShow("credit");document.querySelectorAll("#sAbbrSeg [data-ab]").forEach(b=>b.classList.toggle("on",(b.dataset.ab==="1")===curShow("abbr")));$("sFx").checked=curShow("fx");document.querySelectorAll("#sSkin [data-sk]").forEach(b=>{const on=b.dataset.sk===curSkin();b.classList.toggle("on",on);b.setAttribute("aria-checked",on);});
  if(document.activeElement!==$("sTitle"))$("sTitle").value=curTitle();if(document.activeElement!==$("sSub"))$("sSub").value=curSub();
  {const lk=curSkin()!==""&&!evActive();$("sColBox").classList.toggle("hide",lk);$("sGradBox").classList.toggle("hide",lk);document.querySelectorAll("#sGradBox [data-gr]").forEach(b=>b.classList.toggle("on",(b.dataset.gr==="1")===!!curGrad()));$("sColLock").classList.toggle("hide",!lk);const cur=JSON.stringify(S.theme&&S.theme.t?S.theme.t:null);$("sCols").innerHTML=`<button class="sk${cur==="null"?" on":""}" data-col="skin">파일 색</button>`+PRESETS.map(([n,t],i)=>`<button data-col="${i}" title="${n}" class="${JSON.stringify(t)===cur?"on":""}" style="background:linear-gradient(135deg,${t.acc} 50%,${t.bg} 50%)"></button>`).join("");}
  $("evLine").classList.toggle("hide",!evActive());$("evLine").innerHTML=`<span>${EVENT.n} 스킨 적용 중</span><button id="evOff">끄기</button>`;$("list").classList.toggle("flip",pages()>1);
  fitRows(); rrAskPlace(); renderSize(); fitEditor();
}
// 마지막 페이지(선호 → 투표 불가 순서로 한 화면에): 칸은 모두 같은 크기, 최대는 투표 칸 크기. 많으면 열을 늘려 글씨가 가장 크게 나오는 배치를 고름
const banSecs=()=>[{js:LK,ic:HEART,t:"선호",lk:1},{js:EX,ic:BAN,t:"투표 불가",sub:`이 ${WD}들은 투표할 수 없어요`}].filter(s=>s.js.length); // 투표 불가는 한 구역(그룹 이름은 칩 안에)
function fitBan(){const L=$("list");if(!L.classList.contains("banpage"))return;const W=L.clientWidth,H=parseFloat(L.style.height),S2=banSecs(),names=[...L.querySelectorAll(".bgrid em")];if(!W||!names.length)return;
  const len=Math.max(3,...names.map(e=>e.textContent.length+(e.previousElementSibling&&e.previousElementSibling.classList.contains("bg")?e.previousElementSibling.textContent.length*.8+.5:0)));let best=null;
  for(let n=2;n<=6;n++){const R=S2.reduce((a,s)=>a+Math.ceil(s.js.length/n),0),h=Math.min(42,Math.floor((H-S2.length*22-(R+S2.length-1)*5)/R)),w=(W-(n-1)*6)/n,f=Math.min(20,h*.55,(w-26)/len);
    if(!best||f>best.f+.4)best={n,h,f};}
  L.style.setProperty("--bn",best.n);L.style.setProperty("--bh",best.h+"px");L.style.setProperty("--bf",Math.max(9,best.f)+"px");
  names.forEach(e=>{e.style.fontSize="";const box=e.parentNode;let f=parseFloat(getComputedStyle(e).fontSize);while(box.scrollWidth>box.clientWidth&&f>8){f-=.5;e.style.fontSize=f+"px";}});}
// 이름이 잘리지 않게: 이름 글자 줄이기 → 이 페이지 표·퍼센트 글자를 조금 줄이기 → 그래도 안 되는 줄만 두 줄
// 제목·부제: 정해진 크기(스킨별)보다 길면 칸에 맞게 글자를 줄임. 너무 길면 최소 크기에서 …
function fitTitle(){[["title",12],["sub",9]].forEach(([id,min])=>{const e=$(id);e.style.fontSize="";if(!e.clientWidth)return;let f=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&f>min){f-=.5;e.style.fontSize=f+"px";}});}
function fitRows(){
  fitBan();
  fitTitle();
  // 줄 나누기(D57): 직업 이름 칸 = 한글 3글자 폭으로 고정, 남는 폭은 득표·확률 칸. 득표·확률 글씨는 "99표 99.9%"(표가 더 많으면 그 수)가
  // 그 칸에 꽉 차는 크기로 모든 줄이 똑같이 씀. 3글자보다 긴 이름은 이름 칸 안에서 글씨만 줄어듦(끝까지 안 맞으면 …)
  const L=$("list"),rows=[...L.querySelectorAll(".row")],nm=r=>r.querySelector(".name"),cut=r=>{const n=nm(r),g=document.createRange();g.selectNodeContents(n);return g.getBoundingClientRect().width>n.getBoundingClientRect().width-.3;};
  const FSK={},mul=FSK[curSkin()]||1;
  const big=Math.round(20*mul*2)/2;
  L.classList.remove("sm","fit");L.classList.toggle("ab",curShow("abbr"));rows.forEach(r=>r.classList.remove("two"));
  if(!rows.length)return;
  // 이름 칸: 한글 3글자(스킨 글꼴·기본 크기) 폭, 줄 안쪽 폭의 45%까지
  const r0=rows[0],n0=nm(r0),pr=document.createElement("span");pr.textContent="가나다";pr.style.cssText=`position:absolute;visibility:hidden;white-space:nowrap;font-size:${big}px`;
  n0.appendChild(pr);const w3=pr.getBoundingClientRect().width;pr.remove();
  const inner=r0.clientWidth-parseFloat(getComputedStyle(r0).paddingLeft)-parseFloat(getComputedStyle(r0).paddingRight);
  const lkW=0; // 하트가 있어도 이름 칸·득표 칸 폭은 그대로(이름 글씨가 줄어서 하트 자리를 만듦)
  L.style.setProperty("--nmw",Math.ceil(Math.min(w3+2+lkW,inner*.45))+"px");L.classList.add("fit");
  // 득표·확률: 가장 긴 경우(999표 또는 지금 가장 큰 표 수, 99.9%)가 칸에 꽉 차는 배율. 줄 높이에 맞게 위쪽 제한
  const hv0=r0.classList.contains("hv");r0.classList.remove("hv"); // 마우스 올림(−/+ 표시, % 숨김)이 크기 재기에 섞이지 않게
  const v0=r0.querySelector(".val"),most=Math.max(99,...rows.map(r=>parseInt((r.querySelector(".val .c")?.textContent||"").replace(/[^\d]/g,""))||0));
  const pv=document.createElement("div");pv.className="val";pv.style.cssText="position:absolute;visibility:hidden;left:0;top:0;--vc:13px;--vp:13px";pv.innerHTML=`<span class="c">${fmt(most)}표</span><span class="p">99.9%</span>`;
  r0.appendChild(pv);const W0=pv.getBoundingClientRect().width;pv.remove();
  const avail=v0.getBoundingClientRect().width;if(hv0)r0.classList.add("hv");const rh=r0.clientHeight,k=Math.max(.6,Math.min((avail+lkW)/W0,(rh-8)/13/1.15));
  // 이름(20px)과 득표(13px)의 비율은 그대로 두고 같이 줄임: 기본 크기(1배)를 넘지 않고, 칸에 들어가는 가장 큰 배율
  const nm1=Math.ceil(Math.min(w3+2+lkW,inner*.45)),sc=Math.max(.5,Math.min(1,(avail+nm1-2-lkW)/(W0+w3),(rh-8)/13/1.15));
  L.style.setProperty("--nmw",Math.ceil(Math.min(w3*sc+2+lkW,inner*.45))+"px");L.style.setProperty("--vc",(13*sc).toFixed(1)+"px");L.style.setProperty("--vp",(13*sc).toFixed(1)+"px");
  // 이름: 기본 크기에서 시작해 이름 칸에 맞을 때까지 줄임
  const big2=Math.max(10,Math.round(big*sc*2)/2);rows.forEach(r=>{const n=nm(r);n.style.fontSize=big2+"px";for(let f=big2-.5;cut(r)&&f>=10;f-=.5)n.style.fontSize=f+"px";});
}
// 지금 설정에서 필요한 OBS 소스 크기 (표가 아주 많아져 아래쪽이 두 줄이 되는 경우까지 포함)
function needSize(){
  const v=$("votes"),s=$("sum"),a=v.textContent,h=s.innerHTML,k=opt("scale"),up=n=>Math.ceil(n*k/10-1e-6)*10;
  v.textContent="99,999표"; s.querySelectorAll(".v").forEach(e=>e.textContent="99,999표"); s.querySelectorAll("span:not(.k):not(.v)").forEach(e=>{if(curShow("total"))e.textContent=e.textContent.replace(/[\d,]+/,"99,999,999");});
  const pb=$("pickBox"),ph=pb.classList.contains("hide"),pT=$("pickN").textContent;pb.classList.remove("hide");$("pickN").textContent="999표";
  const rb=$("rrBox"),rh=RR&&rb.classList.contains("hide"),dd=$("dday"),dh=dd.classList.contains("hide"),dT=[$("ddayD").textContent,$("ddayN").textContent];
  if(rh) rb.classList.remove("hide"); if(dh){dd.classList.remove("hide");$("ddayD").textContent="투표 마감";$("ddayN").textContent="집계 완료";}
  const dw=S.draw; if(dw) $("board").classList.remove("drawing");
  const dmo=[DEMO_EX&&$("exBox"),DEMO_LK&&$("lkBox")].filter(e=>e&&!e.classList.contains("hide")); dmo.forEach(e=>e.classList.add("hide"));
  const H=$("board").offsetHeight; dmo.forEach(e=>e.classList.remove("hide")); if(dw) $("board").classList.add("drawing"); if(rh) rb.classList.add("hide"); if(dh){dd.classList.add("hide");$("ddayD").textContent=dT[0];$("ddayN").textContent=dT[1];}
  v.textContent=a; s.innerHTML=h; if(ph)pb.classList.add("hide"); $("pickN").textContent=pT;
  return {w:up(460),h:up(Math.max(500,H+30))};
}
// 편집창 크기: 기본 1.3배, 판 크기 배율을 올리면 같이 커짐. 창(소스) 안에 맞게 너비·높이를 나눠 잡음
// 넓은 소스(너비 wideW() 이상 = 판 오른쪽에 편집창이 들어감): 판은 왼쪽 위 그대로, 편집창은 판 오른쪽에 고정 (D58)
const ED_BASE=1.3,ED_W=460,ED_GAP=8;
const sideX=()=>Math.round(440*opt("scale"))+ED_GAP;           // 판(바깥 여백 포함) 오른쪽 끝 + 틈
const edScale=()=>Math.max(ED_BASE,ED_BASE*opt("scale"));
const wideW=()=>Math.ceil((sideX()+ED_W+8)/10)*10;              // 편집창 1배가 들어가는 너비(이보다 좁으면 예전처럼 판 위에 뜸)
function fitEditor(){const e=$("editor"),k=edScale();if(!(innerWidth>40&&innerHeight>40))return; // 창 크기를 아직 모르면 다음 기회에
  const wide=!PREVIEW&&innerWidth>=wideW();document.body.classList.toggle("wide",wide);
  e.style.boxSizing="border-box";e.style.transformOrigin="0 0";e.style.right=e.style.bottom="auto";
  if(!wide){e.style.transform=`scale(${k})`;e.style.left=e.style.top="";e.style.width=Math.min(460,(innerWidth-16)/k)+"px";e.style.height=Math.max(120,(innerHeight-16)/k)+"px";e.classList.toggle("stick",(innerHeight-16)/k>=560);return;}
  const x=sideX(),kw=Math.min(k,(innerWidth-x-8)/ED_W);e.style.transform=`scale(${kw})`;e.style.width=ED_W+"px";e.style.height=Math.max(120,(innerHeight-16)/kw)+"px";
  e.style.left=x+"px";e.style.top="8px";e.classList.toggle("stick",(innerHeight-16)/kw>=560);}
// 권장 크기: 편집창이 판 오른쪽에 제 크기(1.3배)로 뜨는 너비, 높이 800 이상이면 입력 묶음이 아래에 붙음
const recSize=z=>({w:Math.ceil((sideX()+ED_W*edScale()+8)/10)*10,h:Math.max(z.h,800)});
function renderSize(){const z=needSize(),r=recSize(z),bad=!PREVIEW&&(innerWidth<z.w||innerHeight<z.h),wide=innerWidth>=wideW();
  $("sizeTip").innerHTML=`OBS 소스 크기 <b>너비 ${r.w} · 높이 ${r.h}</b>`+
    (bad?` <em>지금 ${innerWidth}×${innerHeight}라 잘려요</em>`:"");}
const need=()=>{if(!targets().length){toast(`먼저 ${WD}을 눌러주세요`,1);return false}return true};
// 표 넣기(D64): +1·+5·+10(원/메소)·−1·−5·−10 버튼은 바로 넣지 않고 직업 옆 빈칸(stg)에 표수를 만든 뒤 "확인"을 눌러야 들어감
let stg={c:0,m:0},stgKey="";
function stgRender(){const el=$("stg"),parts=[];
  if(stg.c)parts.push(`<span>${esc(CUR)}</span><b class="${stg.c<0?"neg":""}">${stg.c>0?"+":"−"}${fmt(Math.abs(stg.c))}표</b>`);
  if(stg.m)parts.push(`<span>${esc(MNM)}</span><b class="m${stg.m<0?" neg":""}">${stg.m>0?"+":"−"}${fmt(Math.abs(stg.m))}표</b>`);
  el.innerHTML=parts.length?parts.join(""):"버튼으로 표수를 만들어요";el.classList.toggle("on",!!parts.length);
  $("stgOk").disabled=!stg[curKind()];$("stgClr").disabled=!parts.length;} // 확인은 지금 고른 재화(원/메소) 표수만 넣음
function stgCheck(){const k=ract?"r:"+(rpicked||""):multi?[...msel].sort().join(","):picked||"";if(k!==stgKey){stgKey=k;stg={c:0,m:0};}stgRender();} // 고른 직업이 바뀌면 만들던 표수는 지움(엉뚱한 직업에 들어가지 않게)
const curKind=()=>kind==="m"&&MESO?"m":"c"; // +1·+5·+10 / 확인은 아래 원·메소 선택에서 고른 재화 하나만
document.querySelectorAll(".editor [data-v]").forEach(b=>b.onclick=()=>{if(need()){stg[curKind()]+=+b.dataset.v;stgRender();}});
$("stgClr").onclick=()=>{stg={c:0,m:0};stgRender();};
const stgGo=which=>{if(!need())return;const T=targets(),c=which==="c"?stg.c:0,m=which==="m"?stg.m:0;if(!c&&!m)return;
  addGrp=T.length>1?"g"+Date.now():null;let n=0;const rm=[];ghMark=1;try{
  T.forEach(j=>{
    const ac=c>0?c*unitOf(j):c<0?(S.data[j]?-Math.min(S.data[j],-c*unitOf(j)):0):0,am=m>0?m*MU:m<0?(S.meso[j]?-Math.min(S.meso[j],-m*MU):0):0;
    if(ac){add(j,ac,true,"c");n++;if(ac<0)rm.push(`${full(j)} −${+(-ac/unitOf(j)).toFixed(1)}표`);}if(am&&MESO){add(j,am,true,"m");n++;if(am<0)rm.push(`${full(j)} −${+(-am/MU).toFixed(1)}${MUN}`);}});}finally{ghMark=0;}
  if(rm.length)toast(rm.length>1?(T.length>1?`${T.length}개 ${WD}에서 뺐어요`:rm.join(", ")):rm[0]); // 표를 뺄 때는 오른쪽 위 토스트로 알림
  addGrp=null;if(which==="c")stg.c=0;else stg.m=0;if(n&&T.length>1&&!rm.length)toast(`${T.length}개 ${WD}에 입력했어요`);
  picked=null;rpicked=null;rpickedI=-1;ract=false;multi=false;allLock=false;msel=new Set();stg={c:0,m:0};render();}; // 확인을 누르면 직업 선택도 풀림(다음 입력은 직업을 새로 고름)
$("stgOk").onclick=()=>stgGo(curKind());
