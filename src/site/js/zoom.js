// 사용법 그림 확대: 마우스를 올리면 큰 미리보기, 누르면 화면 가운데에 크게(다시 누르거나 Esc로 닫기)
(function(){
  const tip=document.createElement("div");tip.id="zoomTip";tip.className="zoomTip";tip.innerHTML="<img alt=''>";document.body.appendChild(tip);
  const box=document.createElement("div");box.id="zoomBox";box.className="zoomBox hide";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.innerHTML="<figure><img alt=''><figcaption>누르거나 Esc로 닫기</figcaption></figure>";document.body.appendChild(box);
  const tImg=tip.firstChild,bImg=box.querySelector("img");
  const fine=()=>matchMedia("(hover:hover) and (pointer:fine)").matches;
  const wOf=(im,max,hmax)=>{const nw=im.naturalWidth||400,nh=im.naturalHeight||300;return Math.max(120,Math.min(nw*2,max,innerWidth-24,(hmax||innerHeight-40)*nw/nh));};
  const showTip=im=>{if(!fine()||!box.classList.contains("hide"))return;tImg.src=im.currentSrc||im.src;tImg.alt=im.alt;tip.style.width=wOf(im,720,innerHeight-60)+"px";tip.classList.add("on");place(im);(tImg.decode?tImg.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(tip.classList.contains("on"))place(im)});};
  const place=im=>{const r=im.getBoundingClientRect(),h=tip.offsetHeight,w=tip.offsetWidth;let x=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12),y=r.bottom+10;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-10);tip.style.left=x+"px";tip.style.top=y+"px";};
  const hideTip=()=>tip.classList.remove("on");
  const openBox=im=>{hideTip();bImg.src=im.currentSrc||im.src;bImg.alt=im.alt;bImg.style.width=wOf(im,900,innerHeight-90)+"px";box.classList.remove("hide");document.body.style.overflow="hidden";};
  const closeBox=()=>{box.classList.add("hide");document.body.style.overflow="";};
  document.querySelectorAll(".cshot img").forEach(im=>{
    im.addEventListener("mouseenter",()=>showTip(im));im.addEventListener("mouseleave",hideTip);
    im.addEventListener("load",()=>{if(tip.classList.contains("on"))place(im)});
    const a=im.closest("a");if(a)a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();openBox(im);});
  });
  box.addEventListener("click",closeBox);
  addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.classList.contains("hide"))closeBox();});
  addEventListener("scroll",hideTip,{passive:true});
})();
