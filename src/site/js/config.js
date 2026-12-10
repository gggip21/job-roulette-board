/* ===== 상단 배너 설정 (url이 비어 있거나 until이 지나면 그 배너는 숨겨져요) ===== */
const BANNERS={
  aran:  { url:"https://www.inven.co.kr/board/maple/2294/477874?category=%EC%95%84%EB%9E%80", kick:"아란 공략 포스트",
           title:"2027 아란가이드<br>완전판!", meta:"", until:"" },
  guide: { url:"https://www.inven.co.kr/board/maple/2304/48419", kick:"보스 공략 포스트",
           title:"흉성,<br>배율대로 잡아보자", meta:"메이플 인벤 팁과노하우<br>조회 3.6만+ · 추천 69+ · 댓글 177+", until:"" }
};
/* ================================================================================== */
/* 현황판 setup.js의 DEF(기본 설정)와 똑같이 둘 것 (tools/check.py가 비교). 바로 시작하기 주소에 기본값과 다른 항목만 넣어 짧게 만들 때 씀 */
const BOARD_DEF={title:"직업 룰렛 현황",sub:"",avatarText:"룰",avatarImg:"",theme:{acc:"#ff8a1f",hi:"#ffe08a",pt:"#8fd3ff",bg:"#22180f"},opacity:100,rowOpacity:50,txtBg:50,grad:true,currency:"원",unit:2000,spJobs:[],spUnit:4000,spMore:[],banned:[],liked:[],banG:{},
  meso:{on:false,unit:1,u:"억",nm:"메소"},reroll:{on:false,n:3,costs:[50000,100000,200000]},dday:{on:false,date:"",label:"마감"},show:{total:false,banned:true,banPage:false,liked:true,reroll:true,credit:true,abbr:true,fx:true},page:{top:10,sec:6,only:false},skin:"",chz:null,soop:null,init:null,yt:null,decM:"fix",decN:1,cmd:{vote:["룰렛","핀볼"],rr:["리롤"],dec:["감소"],pick:["스트리머픽"]}};
