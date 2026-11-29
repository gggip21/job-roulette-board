// top banners
(function(){const live=b=>b&&b.url&&(!b.until||Date.now()<Date.parse(b.until));let any=false;
  const show=e=>{e.querySelectorAll("[data-src]").forEach(x=>{if(x.dataset.poster)x.poster=x.dataset.poster;x.src=x.dataset.src;});e.classList.remove("hide");};
  const A=BANNERS.awards,G=BANNERS.guide;
  if(live(A)){any=true;$("pbAw").href=A.url;$("awMeta").textContent=A.meta;if(A.bubble)$("awBubble").innerHTML=A.bubble;else $("awBubble").remove();show($("pbAw"));}
  if(live(G)){any=true;$("pbGd").href=G.url;$("gdKick").textContent=G.kick;$("gdTitle").innerHTML=G.title;$("gdMeta").innerHTML=G.meta;show($("pbGd"));}
  if(any)$("promo").classList.remove("hide");
  if(!(live(A)&&live(G)))document.querySelector(".promo .in").style.gridTemplateColumns="1fr";
})();
