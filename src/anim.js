/* 움직이는 그림: 장면을 단계로 나눠 그린다. 화면에 들어오면 한 번 재생하고 마지막 장면에서 멈춘다.
   움직임 줄이기 설정에서는 자동 재생하지 않고, 단계 단추로 완성된 장면만 보여 준다. */
var ANIM=(function(){
'use strict';
var A={},RM=LAB.RM,esc=LAB.esc,C={m:'#c42a6e',i:'#1e55c8',g:'#13733a',r:'#c9302c',a:'#a35c00',k:'#16212b',s:'#5b6874',l:'#d5dbe2'};
function cl(x){return x<0?0:x>1?1:x;} function ez(x){x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;} function seg(p,a,b){return ez((p-a)/(b-a));} function mix(a,b,t){return a+(b-a)*t;}
function f1(n){return (+n).toFixed(1);}
function tw(s,z){var w=0;s=String(s);for(var i=0;i<s.length;i++)w+=s.charCodeAt(i)>255?z*.95:z*.56;return w;}
function txt(x,y,s,o){o=o||{};return '<text x="'+f1(x)+'" y="'+f1(y)+'" text-anchor="'+(o.at||'middle')+'" font-size="'+(o.z||15)+'" font-weight="'+(o.w||400)+'" fill="'+(o.c||C.k)+'" opacity="'+(o.o==null?1:f1(o.o*10)/10)+'"'+(o.halo?' style="paint-order:stroke;stroke:#fff;stroke-width:5px"':'')+'>'+esc(s)+'</text>';}
function pill(x,y,s,c,o){o=o||{};var z=o.z||15,w=o.wd||tw(s,z)+22,h=z*2;return '<g opacity="'+(o.o==null?1:o.o.toFixed(2))+'"><rect x="'+f1(x-w/2)+'" y="'+f1(y-h/2)+'" width="'+f1(w)+'" height="'+h+'" rx="'+(o.rx==null?h/2:o.rx)+'" fill="'+(o.f||'#fff')+'" stroke="'+c+'" stroke-width="'+(o.sw||2)+'"/>'+txt(x,y+z*.35,s,{z:z,w:o.w,c:o.tc})+'</g>';}
function arrow(x1,y1,x2,y2,p,o){o=o||{};if(p<=0)return '';var c=o.c||C.s,x=mix(x1,x2,p),y=mix(y1,y2,p),an=Math.atan2(y2-y1,x2-x1),h=9,s='<g opacity="'+(o.o==null?1:o.o.toFixed(2))+'"><line x1="'+f1(x1)+'" y1="'+f1(y1)+'" x2="'+f1(x-Math.cos(an)*6)+'" y2="'+f1(y-Math.sin(an)*6)+'" stroke="'+c+'" stroke-width="'+(o.sw||2.5)+'"'+(o.dash?' stroke-dasharray="6 5"':'')+'/><path d="M'+f1(x)+' '+f1(y)+'L'+f1(x-Math.cos(an-.45)*h)+' '+f1(y-Math.sin(an-.45)*h)+'L'+f1(x-Math.cos(an+.45)*h)+' '+f1(y-Math.sin(an+.45)*h)+'z" fill="'+c+'"/>';
  if(o.t)s+=txt((x1+x2)/2+(o.dx||0),(y1+y2)/2+(o.dy||-8),o.t,{z:13,c:c,o:cl(p*2-1),halo:1,w:600});return s+'</g>';}
function dot(x,y,r,c,o){return '<circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(r)+'" fill="'+c+'" opacity="'+(o==null?1:o.toFixed(2))+'"/>';}
function rect(x,y,w,h,c,o){o=o||{};return '<rect x="'+f1(x)+'" y="'+f1(y)+'" width="'+f1(Math.max(0,w))+'" height="'+f1(Math.max(0,h))+'" rx="'+(o.rx==null?6:o.rx)+'" fill="'+c+'"'+(o.st?' stroke="'+o.st+'" stroke-width="2"':'')+' opacity="'+(o.o==null?1:o.o.toFixed(2))+'"/>';}
function mount(id,S){var box=document.getElementById(id);if(!box)return;var n=S.steps.length,st=0,p=0,on=false,raf=0,last=0,auto=false;
  box.className='abox';box.innerHTML='<div class="ah">'+S.title+'</div><svg viewBox="0 0 420 '+S.h+'" role="img" aria-label="'+esc(S.title+'. '+S.steps.map(function(s){return s.t.replace(/<[^>]+>/g,'');}).join(' '))+'"></svg><p class="acap"></p><div class="actl"><button class="bt" type="button" data-p="1"></button><span class="adots">'+S.steps.map(function(s,i){return '<button type="button" data-k="'+i+'" aria-label="'+(i+1)+'번째 장면">'+(i+1)+'</button>';}).join('')+'</span></div>';
  var sv=box.querySelector('svg'),cap=box.querySelector('.acap'),pb=box.querySelector('[data-p]'),ds=box.querySelectorAll('[data-k]'),shown=-1;
  function draw(){sv.innerHTML=S.draw(st,p);if(shown!==st){shown=st;cap.innerHTML='<b>'+(st+1)+'</b> '+S.steps[st].t;[].forEach.call(ds,function(d,i){d.setAttribute('aria-pressed',i===st);});}pb.textContent=on?'❚❚ 멈춤':(st===n-1&&p>=1?'↻ 다시 보기':'▶ 재생');}
  function tick(t){if(!on)return;var dt=Math.min(60,t-(last||t));last=t;p+=dt/(S.steps[st].d||2200);if(p>=1){if(st<n-1){hold+=dt;p=1;if(hold>(S.steps[st].h||1300)){st++;p=0;hold=0;}}else{p=1;on=false;}}draw();if(on)raf=requestAnimationFrame(tick);}
  var hold=0;function play(){if(st===n-1&&p>=1){st=0;p=0;}hold=0;on=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);draw();}
  function stop(){on=false;cancelAnimationFrame(raf);draw();}
  function go(k,q){on=false;cancelAnimationFrame(raf);st=k;p=q==null?1:q;draw();}
  pb.onclick=function(){on?stop():play();};
  box.querySelector('.adots').onclick=function(e){var b=e.target.closest('[data-k]');if(!b)return;auto=true;if(RM)go(+b.dataset.k,1);else{st=+b.dataset.k;p=0;play();}};
  if(RM||!('IntersectionObserver' in window))go(n-1,1);else{draw();new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!auto){auto=true;play();}else if(!e.isIntersecting&&on&&e.intersectionRatio===0)stop();});},{threshold:[0,.55]}).observe(sv);}
  A[id]={go:go,n:n,play:play,stop:stop};}

/* ① 재료가 묶음으로 */
var IT=[['우유',0],['두유',1],['버터',0],['에스프레소',2],['코코넛밀크',1],['크림치즈',0],['말차',2],['귀리음료',1]],BX=[73,210,347],BN=['유제품','식물성 음료','카페인 재료'],BC=[C.m,C.g,C.a];
mount('an1',{title:'움직이는 그림 · 흩어진 재료가 묶음을 찾아간다',h:310,steps:[{t:'이름만 보면 두유와 우유가 나란히 있어도 이상하지 않습니다.',d:1200},{t:'무엇으로 만들었는지를 보고 제자리로 보냅니다.',d:4200},{t:'3 + 3 + 2 = 8. 빠지거나 겹친 재료가 없습니다.',d:1500}],
 draw:function(s,p){var h='',c=[0,0,0],done=[0,0,0];BN.forEach(function(b,i){var a=s?1:p*.6+.4;h+=rect(BX[i]-64,132,128,140,'#f6f8fa',{st:BC[i],o:a,rx:12})+txt(BX[i],155,b,{z:14,w:700,c:BC[i],o:a});});
  IT.forEach(function(t,i){var q=s===0?0:s===1?seg(p,i*.11,i*.11+.22):1,k=c[t[1]]++,x0=57+(i%4)*102,y0=30+(i>3?46:0),x=mix(x0,BX[t[1]],q),y=mix(y0,182+k*34,q)-Math.sin(q*Math.PI)*22;if(q>.98)done[t[1]]++;h+=pill(x,y,t[0],q>.5?BC[t[1]]:C.s,{z:14});});
  if(s>0)BX.forEach(function(x,i){h+=txt(x,299,done[i]+'개',{z:17,w:700,c:BC[i]});});if(s===2){h+=txt(141,299,'+',{z:17,w:700})+txt(278,299,'+',{z:17,w:700})+txt(394,299,'= 8',{z:17,w:700,o:seg(p,.3,.8)});}return h;}});

/* ② 세 조각이 맞물리고, 약속이 문장을 걸러 낸다 */
var R2=LAB.rng(5),ORD=[];(function(){for(var i=0;i<200;i++)ORD.push(i);for(i=199;i>0;i--){var j=Math.floor(R2()*(i+1)),t=ORD[i];ORD[i]=ORD[j];ORD[j]=t;}})();var KEEP={};ORD.slice(0,24).forEach(function(i){KEEP[i]=1;});var RANK={};ORD.slice(24).forEach(function(i,k){RANK[i]=k/176;});
mount('an2',{title:'움직이는 그림 · 세 조각이 모여 한 줄, 약속 두 개로 200문장이 24문장',h:270,steps:[{t:'앞 이름, 사이, 뒤 이름. 세 조각이 맞물리면 한 줄입니다.',d:1600},{t:'이름은 점이 되고, 사이는 화살표가 됩니다.',d:1500},{t:'이름 10개와 사이 2개로 아무렇게나 만들면 200문장입니다.',d:1500},{t:'‘어디에서 어디로’를 약속하자 말이 되는 24문장만 남습니다.',d:2600}],
 draw:function(s,p){var h='';if(s===0){var q=seg(p,0,.8),g=(1-q)*60;h+=rect(28-g,95,122,54,'#e7f5ec',{st:C.g,rx:8})+txt(89-g,128,'카페라떼',{z:18,w:700,c:C.g})+rect(150,95-g,122,54,'#e6eefb',{st:C.i,rx:0})+txt(211,128-g,'들어간다',{z:18,w:700,c:C.i})+rect(272+g,95,122,54,'#fdf3e1',{st:C.a,rx:8})+txt(333+g,128,'우유',{z:18,w:700,c:C.a});}
  else if(s===1){var a=1-seg(p,0,.35),b=seg(p,.15,.5);if(a>0)h+=rect(28,95,122,54,'#e7f5ec',{st:C.g,rx:8,o:a})+rect(150,95,122,54,'#e6eefb',{st:C.i,rx:0,o:a})+rect(272,95,122,54,'#fdf3e1',{st:C.a,rx:8,o:a});h+=arrow(138,122,303,122,seg(p,.4,.9),{c:C.i,t:'들어간다',sw:3})+pill(86,122,'카페라떼',C.g,{z:18,w:700,o:b})+pill(335,122,'우유',C.a,{z:18,w:700,o:b});}
  else{var n=200;for(var i=0;i<200;i++){var x=24+(i%20)*19.6,y=24+Math.floor(i/20)*19.6,o=s===2?cl(p*3-i/100):1;if(s===3&&!KEEP[i]){var z=cl((p-RANK[i]*.75)*8);o=1-z*.88;if(z>.5)n--;}h+=dot(x,y,s===3&&KEEP[i]?mix(6.5,8,seg(p,.75,1)):6.5,s===3&&KEEP[i]&&p>.4?C.g:'#8a94a3',o);}
   h+=txt(210,252,s===2?Math.round(cl(p*1.3)*200)+'문장':n+'문장',{z:24,w:700,c:s===3&&n===24?C.g:C.k});}return h;}});

/* ③ 화살표를 따라가면 새 줄이 생긴다 */
mount('an3',{title:'움직이는 그림 · 적은 줄 두 개에서 적지 않은 줄 하나가 나온다',h:250,steps:[{t:'첫째 줄을 적습니다. 치즈케이크에는 크림치즈가 들어갑니다.',d:1400},{t:'둘째 줄을 적습니다. 크림치즈는 유제품입니다.',d:1400},{t:'규칙을 따라 화살표를 이어 갑니다.',d:2200},{t:'아무도 적지 않은 줄이 생겼습니다. 치즈케이크에 유제품이 들어갑니다.',d:1600}],
 draw:function(s,p){var a=[82,60],b=[210,195],c=[342,60],h='';h+=arrow(103,80,184,174,s?1:seg(p,.2,.9),{t:'들어간다',dx:-42,dy:6});if(s>0)h+=arrow(236,174,322,80,s>1?1:seg(p,.2,.9),{t:'종류이다',dx:42,dy:6});
  if(s===3)h+=arrow(142,60,301,60,seg(p,.05,.6),{c:C.r,dash:1,sw:3.5,t:'들어간다'})+txt(222,86,'새로 알아낸 줄',{z:13,c:C.r,o:seg(p,.6,1),w:700});
  if(s===2){var q=ez(p)*2,x=q<1?mix(a[0],b[0],q):mix(b[0],c[0],q-1),y=q<1?mix(a[1],b[1],q):mix(b[1],c[1],q-1);h+=dot(x,y,17,'#f0b400',.35)+dot(x,y,8,'#f0b400');}
  var hot=function(k){return s===2?ez(p)*2>=k-.1:s===3;};
  h+=pill(a[0],a[1],'치즈케이크',C.m,{z:16,f:hot(0)?'#fdf3e1':'#fff'})+pill(b[0],b[1],'크림치즈',C.i,{z:16,o:cl((s?1:p*3)),f:hot(1)?'#fdf3e1':'#fff'})+pill(c[0],c[1],'유제품',C.g,{z:16,o:s?1:.25,f:hot(2)?'#fdf3e1':'#fff'});return h;}});

/* ③ 조건부 확률: 방향을 바꾸면 비율이 바뀐다 */
var MD=['카페라떼','말차라떼','치즈케이크','버터쿠키'];
mount('an3b',{title:'움직이는 차트 · 방향을 바꾸면 1이 0.5가 된다',h:300,steps:[{t:'우유가 든 메뉴만 모으면 2개입니다. 그중 유제품이 든 메뉴도 2개입니다.',d:2400},{t:'거꾸로 유제품이 든 메뉴를 모으면 4개입니다. 그중 우유가 든 메뉴는 2개뿐입니다.',d:2600}],
 draw:function(s,p){var h='';[[0,2,'우유가 든 메뉴 중 유제품이 든 메뉴','2 ÷ 2 = 1'],[1,4,'유제품이 든 메뉴 중 우유가 든 메뉴','2 ÷ 4 = 0.5']].forEach(function(r){var q=s>r[0]?1:s===r[0]?p:0,y=r[0]*150;if(q<=0)return;
   h+=txt(14,y+22,r[2],{z:15,w:700,at:'start'});for(var k=0;k<r[1];k++){var o=cl(q*6-k*.7),on=k<2&&q>.45;h+=pill(56+k*103,y+54,MD[k],on?C.g:C.s,{z:14,o:o,f:on?'#e7f5ec':'#fff',wd:96});}
   var v=seg(q,.5,.95)*(2/r[1]);h+=rect(14,y+84,290,24,'#eef2f6')+rect(14,y+84,290*v,24,r[0]?C.a:C.g)+txt(406,y+102,r[3],{z:16,w:700,at:'end',o:seg(q,.8,1)});});return h;}});

/* ④ 틀린 한 줄이 번지고, 고치면 답이 돌아온다 */
mount('an4',{title:'움직이는 그림 · 틀린 한 줄이 답까지 번진다',h:290,steps:[{t:'AI가 이름만 보고 짐작한 줄을 더했습니다. “두유는 유제품.”',d:1500},{t:'추론이 그 줄을 이어 받습니다. 두유라떼까지 ‘유제품 들었음’이 됩니다.',d:2400},{t:'사람이 줄을 지우고, 맞는 줄을 적습니다.',d:2200},{t:'한 줄을 고쳤을 뿐인데 손님에게 줄 답이 바뀌었습니다.',d:1500}],
 draw:function(s,p){var h='',bad=s===0?seg(p,.2,.9):1,er=s<2?0:s===2?seg(p,0,.4):1,ok=s<2?0:s===2?seg(p,.5,.95):1,sp=s===1?p*2:s>1?2:0;
  h+=arrow(124,60,186,60,1,{c:sp>1&&er<1?C.r:C.s})+arrow(234,60,312,60,bad,{c:C.r,dash:1,sw:3,o:1-er,t:'짐작',dy:-10})+arrow(228,78,300,136,ok,{c:C.g,sw:3});
  if(er>0&&s===2)h+=txt(273,72,'✕',{z:28,w:700,c:C.r,o:1-seg(p,.4,.6)});
  if(s===1&&p<.95){var q=ez(p)*2,x=q<1?mix(345,210,q):mix(210,76,q-1);h+=dot(x,60,20,C.r,.25);}
  var red=er<.5;h+=pill(76,60,'두유라떼',sp>1.6&&red?C.r:C.m,{z:16,f:sp>1.6&&red?'#fcebea':'#fff'})+pill(210,60,'두유',sp>.9&&red?C.r:C.i,{z:16,f:sp>.9&&red?'#fcebea':'#fff'})+pill(345,60,'유제품',C.g,{z:16})+pill(340,155,'식물성 음료',C.g,{z:16,o:mix(.3,1,ok)});
  var v=s===0?0:s===1?seg(p,.75,1):1,good=s===3?seg(p,0,.5):0;if(v>0)h+='<g opacity="'+v.toFixed(2)+'">'+rect(40,212,340,58,good>.5?'#e7f5ec':'#fcebea',{st:good>.5?C.g:C.r,rx:12})+txt(210,247,good>.5?'두유라떼 → 권해도 됩니다':'두유라떼 → 유제품 들었음 (틀린 답)',{z:17,w:700,c:good>.5?C.g:C.r})+'</g>';return h;}});

/* 대결: 질문이 늘 때 적을 줄 수 */
function sx(q){return 52+(q-1)/19*300;} function sy(v){return 236-v/2000*206;}
mount('an6',{title:'움직이는 차트 · 질문이 늘어나면 어느 쪽이 덜 적나 (메뉴 100, 재료 30)',h:290,steps:[{t:'정답표는 질문이 하나 늘 때마다 100줄씩 늘어납니다.',d:2000},{t:'온톨로지는 처음에 331줄로 시작하지만, 질문이 늘어도 한 줄씩만 늘어납니다.',d:2000},{t:'질문이 4개가 되는 순간 온톨로지가 더 적게 적습니다. 400줄 대 334줄입니다.',d:1600}],
 draw:function(s,p){var h='';[0,500,1000,1500,2000].forEach(function(v){h+='<line x1="52" x2="352" y1="'+f1(sy(v))+'" y2="'+f1(sy(v))+'" stroke="'+(v?'#eef2f6':'#8a94a3')+'"/>'+txt(46,sy(v)+4,v.toLocaleString(),{z:12,c:C.s,at:'end'});});[1,5,10,15,20].forEach(function(q){h+=txt(sx(q),254,q,{z:12,c:C.s});});h+=txt(202,276,'질문 수(개)',{z:13,c:C.s})+txt(8,14,'적을 줄 수',{z:13,c:C.s,at:'start'});
  var a=1+19*(s?1:ez(p)),b=s?1+19*(s>1?1:ez(p)):0,L=function(fn,q,c){return '<line x1="'+f1(sx(1))+'" y1="'+f1(sy(fn(1)))+'" x2="'+f1(sx(q))+'" y2="'+f1(sy(fn(q)))+'" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>'+dot(sx(q),sy(fn(q)),5,c);},T1=function(q){return 100*q;},O1=function(q){return 330+q;};
  h+=L(T1,a,'#0b7a86')+(a>19?txt(358,sy(2000)+5,'정답표',{z:14,w:700,c:'#0b7a86',at:'start'}):'');if(s)h+=L(O1,b,'#c93030')+(b>19?txt(358,sy(350)+5,'온톨로지',{z:14,w:700,c:'#c93030',at:'start'}):'');
  if(s===2){var o=seg(p,.1,.6);h+='<circle cx="'+f1(sx(3.33))+'" cy="'+f1(sy(333))+'" r="'+f1(9+6*Math.sin(p*9)*(1-p))+'" fill="none" stroke="'+C.a+'" stroke-width="3" opacity="'+o.toFixed(2)+'"/>'+txt(sx(3.33)+16,sy(333)+30,'여기서 뒤집힙니다',{z:14,w:700,c:C.a,at:'start',o:o});}return h;}});

/* 분야·관점·통로: 우유 한 점, 세 부서 */
var DP=[[210,66,'주방',C.m],[82,238,'구매',C.i],[338,238,'위생',C.g]],VW=[['어느 메뉴에','들어가나?'],['한 통에','얼마인가?'],['며칠까지','보관하나?']];
mount('an7',{title:'움직이는 그림 · 세 부서의 우유가 한 점에서 만난다',h:340,steps:[{t:'주방, 구매, 위생 부서가 저마다 ‘우유’를 적어 두었습니다. 서로 이어지지 않습니다.',d:1500},{t:'같은 우유이니 한 점으로 모읍니다. 이 점이 부서와 부서를 잇는 <b>통로</b>가 됩니다.',d:2200},{t:'같은 우유라도 부서마다 묻는 것이 다릅니다. 이것이 <b>관점</b>입니다.',d:2200},{t:'“우유 값이 오르면 어느 메뉴가 영향을 받나?” 통로가 있어야 구매에서 주방까지 갈 수 있습니다.',d:2800}],
 draw:function(s,p){var h='',q=s===0?0:s===1?seg(p,.1,.7):1,cx=210,cy=180;DP.forEach(function(d,i){h+='<circle cx="'+d[0]+'" cy="'+d[1]+'" r="58" fill="'+d[3]+'" opacity=".09"/><circle cx="'+d[0]+'" cy="'+d[1]+'" r="58" fill="none" stroke="'+d[3]+'" stroke-width="2"/>'+txt(d[0],d[1]-(i?-44:32),d[2],{z:16,w:700,c:d[3]});});
  if(q>.6)DP.forEach(function(d){var L=Math.hypot(d[0]-cx,d[1]-cy),t=(L-58)/L,x=mix(cx,d[0],t),y=mix(cy,d[1],t);h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+f1(mix(cx,x,(q-.6)/.4))+'" y2="'+f1(mix(cy,y,(q-.6)/.4))+'" stroke="'+C.a+'" stroke-width="5" opacity=".55"/>';});
  DP.forEach(function(d,i){var y0=d[1]+(i?-6:8);if(q<1)h+=pill(mix(d[0],cx,q),mix(y0,cy,q),'우유',d[3],{z:15,f:'#fff'});if(s>=2){var o=s>2?1:seg(p,i*.25,i*.25+.35);h+=txt(d[0],y0-3,VW[i][0],{z:14,o:o})+txt(d[0],y0+16,VW[i][1],{z:14,o:o});}});
  if(s===3){var r=ez(p)*2,a=DP[1],b=DP[0],u=r<1?mix(.45,1,r):0,w=r<1?0:mix(0,.5,r-1),x=r<1?mix(a[0],cx,u):mix(cx,b[0],w),y=r<1?mix(a[1],cy,u):mix(cy,b[1],w);if(p>.9)h+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="58" fill="none" stroke="#f0b400" stroke-width="6" opacity="'+seg(p,.9,1).toFixed(2)+'"/>';h+=dot(x,y,18,'#f0b400',.35)+dot(x,y,8,'#f0b400');}
  if(q>=1)h+=pill(cx,cy,'우유',C.a,{z:18,w:700,f:'#fdf3e1',sw:3});return h;}});

/* 실제 데이터: 분야 원형 */
if(typeof FIELDS!=='undefined')(function(){var F=FIELDS.fields,S=FIELDS.shared.slice().sort(function(a,b){return a[2]-b[2];}),n=F.length,cx=210,cy=208,R=128,mx=Math.max.apply(null,S.map(function(s){return s[2];})),mc=Math.max.apply(null,F.map(function(f){return f[1];})),P=F.map(function(f,i){var a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*R,cy+Math.sin(a)*R,a];}),top=S[S.length-1];
 function ring(s,p){var h='',top3=S.slice(-3);S.forEach(function(e,i){var a=P[e[0]],b=P[e[1]],q=s===0?0:s===1?seg(p,i/S.length*.6,i/S.length*.6+.4):1;if(q<=0)return;var hot=s>=2&&e===top3[4-s],o=s>=2?(hot?.9:.13):.45;h+='<path d="M'+f1(a[0])+' '+f1(a[1])+'Q'+cx+' '+cy+' '+f1(b[0])+' '+f1(b[1])+'" fill="none" stroke="#d07a00" stroke-width="'+f1(1+e[2]/mx*15)+'" stroke-linecap="round" opacity="'+o+'" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+f1((1-q)*100)/100+'"/>';
   if(hot){var mxx=(a[0]+2*cx+b[0])/4,myy=(a[1]+2*cy+b[1])/4;h+=txt(mxx,myy+5,e[2]+'개',{z:20,w:700,halo:1,o:seg(p,.2,.6)});}});
  F.forEach(function(f,i){var q=s===0?seg(p,i*.08,i*.08+.3):1,r=(7+Math.sqrt(f[1]/mc)*21)*q,x=P[i][0],y=P[i][1],c=Math.cos(P[i][2]),lx=x+(c>0?1:-1)*(r+5),ly=y+Math.sin(P[i][2])*(r+15);h+=dot(x,y,r,'#1e55c8',.9)+(q>.6?txt(Math.abs(c)<.35?x:lx,Math.abs(c)<.35?ly+(Math.sin(P[i][2])<0?-14:6):y-2,f[0],{z:13,w:700,at:Math.abs(c)<.35?'middle':c>0?'start':'end',halo:1})+txt(Math.abs(c)<.35?x:lx,Math.abs(c)<.35?ly+(Math.sin(P[i][2])<0?1:21):y+14,f[1].toLocaleString()+'개',{z:12,c:C.s,at:Math.abs(c)<.35?'middle':c>0?'start':'end',halo:1}):'');});return h;}
 mount('an8',{title:'움직이는 차트 · 연구실의 실제 지도: 아홉 분야와 통로',h:420,steps:[{t:'원 하나가 학문 분야 하나입니다. 원이 클수록 개념이 많습니다. 모두 '+FIELDS.concepts.toLocaleString()+'개입니다.',d:2200},{t:'두 분야에 함께 든 개념을 띠로 잇습니다. 굵을수록 함께 가진 개념이 많습니다. 여러 분야에 든 개념은 '+FIELDS.junction.toLocaleString()+'개입니다.',d:2800}].concat(S.slice(-3).reverse().map(function(e,i){return {t:['가장 굵은 통로는 ','그다음은 ','세 번째는 '][i]+'<b>'+F[e[0]][0]+'과 '+F[e[1]][0]+'</b> 사이입니다. '+e[2]+'개를 함께 가졌습니다.',d:1400};})),draw:ring});
 var V=FIELDS.persp.slice().sort(function(a,b){return b[2]-a[2];}),vm=V[0][2];
 mount('an9',{title:'움직이는 차트 · 개념을 어떤 관점으로 설명했나',h:V.length*37+12,steps:[{t:'‘'+V[0][0]+'’와 ‘'+V[1][0]+'’ 관점이 많고, ‘'+V[V.length-1][0]+'’은 '+V[V.length-1][2]+'개뿐입니다. 짧은 막대는 앞으로 더 써 볼 만한 관점입니다.',d:2200}],
  draw:function(s,p){return V.map(function(v,i){var q=seg(p,i*.07,i*.07+.45),y=i*37+8;return txt(112,y+17,v[0],{z:14,at:'end'})+rect(120,y,232,24,'#f6f8fa',{rx:4})+rect(120,y,232*v[2]/vm*q,24,'#1e55c8',{rx:4})+txt(414,y+17,Math.round(v[2]*q).toLocaleString(),{z:14,w:700,at:'end'});}).join('');}});
})();

/* 다섯 층 */
var LY=[['온톨로지','말의 뜻을 약속한다','“들어간다”, “종류이다”',C.m],['지식 그래프','늘 맞는 사실을 담는다','카페라떼 → 우유 → 유제품',C.i],['맥락 그래프','지금 필요한 것만 고른다','유제품 안 마심 · 두유 품절',C.a],['절차 그래프','다음에 할 일을 정한다','묻기 → 확인 → 권하기','#7a3fd6'],['에이전트와 기록','움직이고 적어 둔다','아메리카노, 캐모마일차를 권함',C.g]];
mount('an10',{title:'움직이는 그림 · 메모에서 AI의 행동까지 다섯 층',h:374,steps:LY.map(function(l,i){return {t:'<b>'+l[0]+'</b> — '+l[1]+'.'+(i===4?' 틀린 답이 있으면 기록해 두고 메모를 고칩니다.':''),d:i===4?2400:1400,h:900};}),
 draw:function(s,p){var h='';LY.forEach(function(l,i){var q=i<s?1:i===s?seg(p,0,i===4?.35:.6):0;if(q<=0)return;var y=8+i*74,x=(1-q)*40;h+='<g opacity="'+q.toFixed(2)+'">'+rect(14+x,y,352,54,i===s?'#fff':'#f6f8fa',{st:l[3],rx:10})+rect(14+x,y,9,54,l[3],{rx:3})+txt(34+x,y+23,l[0],{z:16,w:700,c:l[3],at:'start'})+txt(34+x,y+43,l[2],{z:14,at:'start'})+'</g>';if(i<s||(i===s&&i<4))h+=i<4&&i<s?arrow(190,y+56,190,y+72,1,{c:C.s}):'';});
  if(s===4){var q=seg(p,.45,1);h+='<path d="M368 331C412 331 412 109 372 109" fill="none" stroke="'+C.r+'" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-q).toFixed(3)+'"/>'+(q>.95?'<path d="M368 109l11 -6v12z" fill="'+C.r+'"/>'+txt(400,226,'고침',{z:13,w:700,c:C.r,halo:1}):'');}return h;}});
return A;})();
