// 후원 명령어 편집(F.cmd): 투표(기본 !룰렛·!핀볼)·리롤(기본 !리롤)을 각각 추가·삭제. 앞의 "!"와 띄어쓰기는 판에서 무시
(function(){
  const DEF={vote:["룰렛","핀볼"],rr:["리롤"]},esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const norm=(a,d)=>Array.isArray(a)?[...new Set(a.map(x=>String(x==null?"":x).replace(/^[!！\s]+/,"").replace(/\s+/g,"")).filter(x=>x&&x.length<=12))].slice(0,10):d.slice();
  const cur=()=>{F.cmd={vote:norm((F.cmd||{}).vote,DEF.vote),rr:norm((F.cmd||{}).rr,DEF.rr)};return F.cmd;};
  window.cmdRender=()=>{
    const c=cur(),chip=(k,suf)=>c[k].map((x,i)=>`<code>!${esc(x)}${suf}<button type="button" class="cx" data-k="${k}" data-i="${i}" title="빼기" aria-label="${esc(x)} 빼기">×</button></code>`).join("");
    $("cmdVote").innerHTML=chip("vote"," 직업");$("cmdRr").innerHTML=chip("rr","");
    $("cmdReset").style.display=JSON.stringify(c)===JSON.stringify(DEF)?"none":"";
    const d=$("dsm");if(d)d.textContent="!"+(c.vote[0]||"룰렛")+" 아란";
  };
  const add=k=>{const inp=$(k==="vote"?"cmdVoteIn":"cmdRrIn"),v=norm([inp.value],[])[0];if(!v)return;const c=cur();
    if(c[k].includes(v))return toast("이미 있는 명령어예요");if(c[k].length>=10)return toast("명령어는 10개까지예요");
    c[k].push(v);inp.value="";refresh();};
  $("cmdVoteAdd").onclick=()=>add("vote");$("cmdRrAdd").onclick=()=>add("rr");
  [["cmdVoteIn","vote"],["cmdRrIn","rr"]].forEach(([id,k])=>$(id).onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add(k);}});
  $("cmdVote").onclick=$("cmdRr").onclick=e=>{const b=e.target.closest(".cx");if(!b)return;cur()[b.dataset.k].splice(+b.dataset.i,1);refresh();};
  $("cmdReset").onclick=()=>{F.cmd={vote:DEF.vote.slice(),rr:DEF.rr.slice()};refresh();};
  cmdRender();
})();
