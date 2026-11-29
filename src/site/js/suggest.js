// 건의하기: 구글 폼으로 보내고, 웹에 게시한 시트("공개" 탭 CSV: 날짜·닉네임·내용·답변)를 읽어 목록으로 보여줌
const SUGGEST={form:"https://docs.google.com/forms/d/e/1FAIpQLSdI-HoDqe6KhqFZQgyf_pJXx3OuFVUAkTEGGIvBpJWptTs9bg/formResponse",name:"entry.87368860",text:"entry.973596111",csv:"https://docs.google.com/spreadsheets/d/e/2PACX-1vQv4nff7TxCXuAEhgQQblfyFEjQd0Aucp8QjNkL9NPtPW_0JfFswh5bRlGfH62z5c0Mw0YKf_2QqDv_/pub?gid=394649396&single=true&output=csv"};
(function(){
  const M=$("sug"),MK="mjrb.sug.mine",NK="mjrb.sug.name";
  const mine=()=>{try{return JSON.parse(localStorage.getItem(MK)||"[]").filter(x=>Date.now()-x.t<864e5)}catch(e){return[]}};
  const csv=t=>{const rows=[];let r=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===","){r.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;r.push(f);rows.push(r);r=[];f=""}else f+=c}
    if(f||r.length){r.push(f);rows.push(r)}return rows;};
  const day=s=>{const m=String(s).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?`${+m[2]}/${+m[3]}`:""};
  const item=(n,d,t,rep,cls)=>`<div class="sit${cls?" "+cls:""}"><div class="h"><b>${esc(n)}</b><span>${esc(d)}</span>${cls?"<em>올라가는 중</em>":""}</div><p>${esc(t)}</p>${rep?`<div class="rep"><small>만든 사람 답변</small>${esc(rep)}</div>`:""}</div>`;
  let rows=null,loading=false;
  function list(){
    const all=rows||[],keyOf=(n,t)=>n.trim()+"\u0001"+t.trim(),have=new Set(all.map(r=>keyOf(r[1]||"",r[2]||"")));
    const mm=mine().filter(x=>!have.has(keyOf(x.n,x.s)));
    const html=mm.map(x=>item(x.n,"방금",x.s,"","mine")).join("")+all.slice(0,100).map(r=>item(r[1]||"",day(r[0]),r[2]||"",r[3]||"")).join("");
    $("sugList").innerHTML=`<h4>다른 분들의 건의${all.length?` (${all.length})`:""}</h4>`+(html||`<p class="hint">${!SUGGEST.csv?"목록은 곧 열려요.":loading?"불러오는 중…":"아직 올라온 건의가 없어요."}</p>`);
  }
  function load(){ if(!SUGGEST.csv){list();return;} loading=true;list();
    fetch(SUGGEST.csv+(SUGGEST.csv.includes("?")?"&":"?")+"t="+Date.now()).then(r=>{if(!r.ok)throw 0;return r.text()})
      .then(t=>{rows=csv(t).slice(1).filter(r=>r[2]&&r[2].trim());}).catch(()=>{rows=rows||[];}).finally(()=>{loading=false;list();}); }
  const open=()=>{M.classList.remove("hide");document.body.style.overflow="hidden";$("sugName").value=localStorage.getItem(NK)||"";load();setTimeout(()=>($("sugName").value?$("sugText"):$("sugName")).focus(),30);};
  const close=()=>{M.classList.add("hide");document.body.style.overflow="";};
  $("sugOpen").onclick=open;$("sugClose").onclick=close;M.onclick=e=>{if(e.target===M)close();};
  addEventListener("keydown",e=>{if(e.key==="Escape"&&!M.classList.contains("hide"))close();});
  $("sugText").oninput=e=>$("sugCnt").textContent=`${e.target.value.length} / 1000`;
  $("sugForm").onsubmit=e=>{e.preventDefault();const n=$("sugName").value.trim(),t=$("sugText").value.trim();
    if(!n||!t)return toast("닉네임과 내용을 적어 주세요");
    const b=$("sugSend");b.disabled=true;b.textContent="보내는 중…";
    fetch(SUGGEST.form,{method:"POST",mode:"no-cors",body:new URLSearchParams({[SUGGEST.name]:n,[SUGGEST.text]:t})})
      .then(()=>{try{localStorage.setItem(NK,n);localStorage.setItem(MK,JSON.stringify([{n,s:t,t:Date.now()},...mine()].slice(0,10)))}catch(err){}
        $("sugText").value="";$("sugCnt").textContent="0 / 1000";toast("고마워요, 잘 받았어요");list();
        b.textContent="보냈어요";setTimeout(()=>{b.disabled=false;b.textContent="보내기"},20000);})
      .catch(()=>{toast("보내지 못했어요. 인터넷 연결을 확인해 주세요");b.disabled=false;b.textContent="보내기";});};
})();

