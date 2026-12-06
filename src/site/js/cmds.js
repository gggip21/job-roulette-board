// 후원 명령어 편집(F.cmd): 투표(기본 !룰렛·!핀볼)·리롤(기본 !리롤)을 각각 추가·삭제. 앞의 "!"와 띄어쓰기는 판에서 무시
(function(){
  const DEF={vote:["룰렛","핀볼"],rr:["리롤"],dec:["감소"],pick:["스트리머픽"]},KS=["vote","dec","pick","rr"],ID={vote:"Vote",rr:"Rr",dec:"Dec",pick:"Pick"},esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const norm=(a,d)=>Array.isArray(a)?[...new Set(a.map(x=>String(x==null?"":x).replace(/^[!！\s]+/,"").replace(/\s+/g,"")).filter(x=>x&&x.length<=12))].slice(0,10):d.slice();
  const cur=()=>{const o={};KS.forEach(k=>o[k]=norm((F.cmd||{})[k],DEF[k]));F.cmd=o;return o;};
  window.cmdRender=()=>{
    const c=cur(),chip=k=>c[k].map((x,i)=>`<code>!${esc(x)}<button type="button" class="cx" data-k="${k}" data-i="${i}" title="빼기" aria-label="${esc(x)} 빼기">×</button></code>`).join("");
    KS.forEach(k=>$("cmd"+ID[k]).innerHTML=chip(k));
    $("cmdReset").style.display=JSON.stringify(c)===JSON.stringify(DEF)?"none":"";
    const multi=spG().some(g=>g.jobs.length&&g.unit!==(+F.unit||2000)),m=multi&&F.decM==="grp"?"grp":"fix",nn=+F.decN>0?+F.decN:2,cu=F.currency||"원",un=+F.unit||2000;
    $("decFix").style.display=$("decGrp").style.display=multi?"":"none";$("decFix").style.outline=m==="fix"?"2px solid currentColor":"";$("decGrp").style.outline=m==="grp"?"2px solid currentColor":"";if(document.activeElement!==$("decNIn"))$("decNIn").value=nn;
    $("decHint").textContent=m==="fix"?`감소 후원 ${fmt(Math.round(un*nn))}${cu}(일반 1표 ${fmt(un)}${cu} × ${nn})당 1표를 빼요.`:`감소 후원 그 직업이 속한 금액 그룹의 1표 금액 × ${nn}당 1표를 빼요.`;
    const d=$("dsm");if(d)d.textContent="!"+(c.vote[0]||"룰렛")+" 아란";
  };
  const add=k=>{const inp=$("cmd"+ID[k]+"In");let v=norm([inp.value],[])[0];if(!v)return;if(k==="pick"&&!/픽$/.test(v))v+="픽";const c=cur();
    if(c[k].includes(v))return toast("이미 있는 명령어예요");if(c[k].length>=10)return toast("명령어는 10개까지예요");
    c[k].push(v);inp.value="";refresh();};
  KS.forEach(k=>{$("cmd"+ID[k]+"Add").onclick=()=>add(k);$("cmd"+ID[k]+"In").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add(k);}};
    $("cmd"+ID[k]).onclick=e=>{const b=e.target.closest(".cx");if(!b)return;cur()[b.dataset.k].splice(+b.dataset.i,1);refresh();};});
  $("cmdReset").onclick=()=>{F.cmd={vote:DEF.vote.slice(),rr:DEF.rr.slice(),dec:DEF.dec.slice(),pick:DEF.pick.slice()};refresh();};
  $("decFix").onclick=()=>{F.decM="fix";refresh();};
  $("decGrp").onclick=()=>{F.decM="grp";refresh();};
  $("decNIn").onchange=()=>{const v=Math.round(+$("decNIn").value*10)/10;if(!(v>0)){toast("0보다 큰 숫자로 적어 주세요");cmdRender();return;}F.decN=Math.min(100,v);refresh();};
  cmdRender();
})();
