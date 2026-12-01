// 시작 표(F.init={text,id}): 핀볼 형식 글을 설정에 넣어 두면, 판이 처음 열릴 때 한 번만 그 표로 시작함(읽기는 미리보기 판의 impParse가 함)
(function(){
  const box=$("initBox"),txt=$("initTxt"),msg=$("initMsg"),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const say=(h,bad)=>{msg.innerHTML=h;msg.style.color=bad?"var(--bad,#ff8b96)":"var(--hi)";};
  const parse=t=>{try{const w=$("pv").contentWindow;return w&&w.impParse?w.impParse(t):null;}catch(e){return null;}};
  window.initRender=()=>{const on=!!(F.init&&F.init.text);$("initDel").style.display=on?"":"none";$("initOpen").classList.toggle("y",on);if(on&&!txt.value)txt.value=F.init.text;};
  $("initOpen").onclick=()=>{box.classList.toggle("hide");if(!box.classList.contains("hide"))txt.focus();};
  $("initApply").onclick=()=>{const t=txt.value.trim();if(!t){say("붙여넣은 내용이 없어요.",1);return;}
    F.init={text:t,id:Date.now().toString(36)};refresh();
    setTimeout(()=>{const r=parse(t);if(!r){say("저장했어요. 미리보기에서 확인해 주세요.");return;}
      const tot=r.list.reduce((a,[,v])=>a+v,0);
      if(!r.list.length){F.init=null;refresh();say("읽을 수 있는 직업이 없어요. 형식: 아란*6,에반*4",1);return;}
      if(r.bad.length){say(`${r.list.length}개 직업 ${tot}표로 시작해요. 못 읽은 것: ${esc(r.bad.join(", "))}`,1);return;}
      say("");box.classList.add("hide");toast(`시작표를 넣었어요 · ${r.list.length}개 직업 ${tot}표`);},700);};
  $("initDel").onclick=()=>{F.init=null;txt.value="";say("");box.classList.add("hide");refresh();toast("시작표를 뺐어요");};
  initRender();
})();
