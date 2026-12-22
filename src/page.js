var QUIZ={
1:{q:'묶음을 정하기 전에 가장 먼저 할 일은 무엇일까요?',o:['재료 이름을 가나다순으로 세운다','어떤 질문에 답할지 적는다','점과 선으로 그림을 그린다'],a:1,why:'질문이 있어야 어떤 묶음이 필요한지 정해집니다.'},
2:{q:'“버터 — 종류이다 — 카페인 재료”는 어떤 줄일까요?',o:['모양도 사실도 틀렸다','모양은 맞지만 사실이 아니다','모양이 틀려 적을 수 없다'],a:1,why:'재료에서 묶음으로 가니 모양은 맞습니다. 사실인지는 사람이 확인해야 합니다.'},
3:{q:'‘오늘의 쿠키’에 재료가 하나도 적혀 있지 않습니다. 유제품이 들었나요?',o:['안 들었다','들었다','아직 모른다'],a:2,why:'적지 않은 것은 “없다”가 아니라 “모른다”입니다.'},
4:{q:'AI 초안을 볼 때 가장 알맞은 방법은 무엇일까요?',o:['점선부터 보고 실선도 확인한다','실선은 믿고 넘어간다','점선은 모두 지운다'],a:0,why:'점선이 더 위험하지만, 이 실험에서는 실선에도 틀린 줄이 하나 있었습니다.'},
5:{q:'그래프에서 아무것과도 이어지지 않은 점은 무슨 신호일까요?',o:['가장 중요한 개념','아직 적지 않은 지식','지워야 할 오류'],a:1,why:'빠진 줄이 있다는 신호입니다. 지우기 전에 이을 곳이 있는지 먼저 봅니다.'},
6:{q:'재료 하나의 묶음이 바뀌었습니다. 온톨로지에서는 몇 줄을 고칠까요?',o:['그 재료가 든 메뉴 수만큼','질문 수만큼','한 줄'],a:2,why:'재료와 묶음 사이의 한 줄만 고치면 메뉴의 답은 추론으로 따라 바뀝니다.'},
8:{q:'구매 부서와 주방 부서가 함께 쓰는 ‘우유’처럼, 여러 분야를 잇는 개념을 무엇이라고 불렀나요?',o:['관점','통로','역량 질문'],a:1,why:'통로입니다. 관점은 같은 개념을 두고 무엇을 묻는지를 말합니다.'},
7:{q:'“오늘 두유 품절”은 어디에 두는 것이 알맞을까요?',o:['“두유 — 종류이다 — 식물성 음료” 줄을 지운다','지금 상황을 담는 맥락에 둔다','메뉴판에서 두유라떼를 영영 뺀다'],a:1,why:'오늘만 맞는 사실이라 맥락에 둡니다. 두유가 식물성 음료라는 지식은 품절이어도 그대로입니다.'}};
(function(){
'use strict';
var $=function(i){return document.getElementById(i);}, esc=LAB.esc;
LAB.quiz(QUIZ);
function T(id,s){var e=$(id);if(e)e.textContent=s;}
function on(id,f){$(id).onclick=f;}
function has(a,x){return a.indexOf(x)>=0;}
// 받침에 따라 조사 고르기
function jo(w,a,b){var c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b);}

/* ── 예시 카페 ── */
var IN='들어간다', IS='종류이다', DAIRY='유제품';
var KIND={'에스프레소':'카페인 재료','우유':DAIRY,'두유':'식물성 음료','말차':'카페인 재료','크림치즈':DAIRY,'버터':DAIRY,'캐모마일':'허브'};
var MENU={'아메리카노':['에스프레소'],'카페라떼':['에스프레소','우유'],'두유라떼':['에스프레소','두유'],'말차라떼':['말차','우유'],'치즈케이크':['크림치즈'],'버터쿠키':['버터'],'캐모마일차':['캐모마일'],'오늘의 쿠키':[]};
var GROUPS=[DAIRY,'식물성 음료','카페인 재료','허브'];
function lines(menu,kind){var L=[];Object.keys(menu).forEach(function(m){menu[m].forEach(function(i){L.push([m,IN,i]);});});
  Object.keys(kind).forEach(function(i){if(kind[i])L.push([i,IS,kind[i]]);});
  GROUPS.forEach(function(g){if(Object.keys(kind).some(function(i){return kind[i]===g;}))L.push([g,IS,'재료']);});return L;}
// 적은 줄에 없는 새 줄: 메뉴에 든 묶음 + 재료가 '재료' 묶음에 속함
function derived(menu,kind){var D=[];Object.keys(menu).forEach(function(m){var s=[];menu[m].forEach(function(i){var k=kind[i];if(k&&!has(s,k)){s.push(k);D.push([m,IN,k]);}});});
  Object.keys(kind).forEach(function(i){if(kind[i])D.push([i,IS,'재료']);});return D;}
function dairy(m,menu,kind){var I=menu[m]; if(!I.length) return {v:'u',why:'‘'+m+'’에는 재료가 적혀 있지 않습니다. 없는 게 아니라 아직 모르는 것입니다.'};
  for(var j=0;j<I.length;j++) if(kind[I[j]]===DAIRY) return {v:'y',why:m+' → 들어간다 → '+I[j]+' → 종류이다 → 유제품. 그래서 유제품이 들었습니다.'};
  var un=I.filter(function(i){return !kind[i];}); if(un.length) return {v:'u',why:m+' → 들어간다 → '+un[0]+' → ? '+jo(un[0],'이','가')+' 어느 묶음인지 적혀 있지 않아 답할 수 없습니다.'};
  return {v:'n',why:m+'의 재료는 '+I.map(function(i){return i+'('+kind[i]+')';}).join(', ')+'. 유제품으로 가는 길이 없습니다.'};}
var baseL=lines(MENU,KIND), names=[];
Object.keys(MENU).concat(Object.keys(KIND),GROUPS,['재료']).forEach(function(n){names.push(n);});
T('kN',names.length);T('kE',baseL.length);T('kD',derived(MENU,KIND).length);

/* ── SVG 그래프 ── */
function svg(el,P,E,opt){opt=opt||{};var C=opt.color||function(){return '#1e55c8';},id=el.id,h='<defs><marker id="'+id+'a" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L8 4L0 8z" fill="#5b6874"/></marker><marker id="'+id+'b" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L8 4L0 8z" fill="#c9302c"/></marker></defs>';
  var hiN=opt.hiN,hiE=opt.hiE;
  function wd(n){var w=20;for(var i=0;i<n.length;i++)w+=n.charCodeAt(i)>255?14:8;return w;}
  E.forEach(function(e,i){var a=P[e[0]],b=P[e[2]];if(!a||!b)return;var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,
    cut=function(n){var hw=wd(n)/2+2,hh=16;return Math.min(Math.abs(dx)<.01?1e9:hw/Math.abs(dx)*d,Math.abs(dy)<.01?1e9:hh/Math.abs(dy)*d);},s=cut(e[0]),t=cut(e[2])+2;
    var hot=hiE&&hiE(e,i),dim=(hiE||hiN)&&!hot;
    h+='<line x1="'+(a[0]+dx/d*s).toFixed(1)+'" y1="'+(a[1]+dy/d*s).toFixed(1)+'" x2="'+(b[0]-dx/d*t).toFixed(1)+'" y2="'+(b[1]-dy/d*t).toFixed(1)+'" stroke="'+(hot?'#c9302c':'#5b6874')+'" stroke-width="'+(hot?3:1.4)+'" opacity="'+(dim?.25:1)+'" marker-end="url(#'+id+(hot?'b':'a')+')"/>';
    if(opt.label)h+='<text x="'+((a[0]+b[0])/2).toFixed(1)+'" y="'+((a[1]+b[1])/2-5).toFixed(1)+'" text-anchor="middle" style="font-size:12px;fill:#5b6874;paint-order:stroke;stroke:#fff;stroke-width:4px">'+esc(e[1])+'</text>';});
  Object.keys(P).forEach(function(n){var p=P[n],hot=hiN&&hiN(n),dim=(hiN||hiE)&&!hot,w=wd(n);
    h+='<g class="nd" data-n="'+esc(n)+'" opacity="'+(dim?.38:1)+'"><rect x="'+(p[0]-w/2).toFixed(1)+'" y="'+(p[1]-14)+'" width="'+w+'" height="28" rx="14" fill="'+(hot?'#fdf3e1':'#fff')+'" stroke="'+C(n)+'" stroke-width="'+(hot?3.5:2)+'"/><text x="'+p[0].toFixed(1)+'" y="'+(p[1]+5)+'" text-anchor="middle">'+esc(n)+'</text></g>';});
  el.innerHTML=h;}
var P5={};
Object.keys(MENU).forEach(function(n,i){P5[n]=[72,28+i*53];});Object.keys(KIND).forEach(function(n,i){P5[n]=[270,42+i*57];});GROUPS.forEach(function(n,i){P5[n]=[448,70+[0,2,1,3][i]*92];});P5['재료']=[590,205];
function col(n){return MENU[n]||n==='귀리라떼'?'#c42a6e':KIND[n]?'#1e55c8':'#13733a';}

/* ── 실험 1 ── */
var ITEMS=[['우유',0],['두유',1],['버터',0],['에스프레소',2],['코코넛밀크',1],['크림치즈',0],['말차',2],['귀리음료',1]],G1=['유제품','식물성 음료','카페인 재료'],a1={};
var W1={'두유':'콩으로 만듭니다. 이름에 ‘유’가 있어도 유제품이 아니에요.','버터':'우유의 지방을 모아 만듭니다.','코코넛밀크':'코코넛 과육에서 얻습니다. ‘밀크’는 이름일 뿐이에요.','크림치즈':'우유와 크림으로 만듭니다.','우유':'유제품의 대표입니다.','에스프레소':'커피라 카페인이 있습니다.','말차':'찻잎 가루라 카페인이 있습니다.','귀리음료':'귀리로 만듭니다.'};
function draw1(){ $('p1list').innerHTML=ITEMS.map(function(t){var c=a1[t[0]];return '<div class="row1"><b>'+t[0]+'</b><span class="group">'+G1.map(function(g,j){return '<button class="bt'+(c===j?(j===t[1]?' good':' bad'):'')+'" data-i="'+t[0]+'" data-g="'+j+'" aria-pressed="'+(c===j)+'">'+g+'</button>';}).join('')+'</span><span class="r">'+(c==null?'':c===-1?'<span style="color:var(--eye)">글자로는 갈 곳을 못 찾았어요.</span>':(c===t[1]?'맞아요. ':'다시 볼까요? ')+W1[t[0]])+'</span></div>';}).join('');
  var k=Object.keys(a1),ok=ITEMS.filter(function(t){return a1[t[0]]===t[1];}).length,c=[0,1,2].map(function(j){return k.filter(function(x){return a1[x]===j;}).length;});
  T('p1done',k.length+' / 8');T('p1ok',ok);T('p1sum',c.join(' + '));
  if(k.length===8) T('p1msg',ok===8?'모두 맞았습니다. 3 + 3 + 2 = 8, 빠지거나 겹친 재료가 없습니다.':'8개를 모두 살폈고 '+ok+'개가 맞았습니다. 빨간 버튼을 다시 골라 보세요.'); }
$('p1list').onclick=function(e){var b=e.target.closest('button');if(!b)return;a1[b.dataset.i]=+b.dataset.g;if(Object.keys(a1).length<8)T('p1msg','글자가 아니라 무엇으로 만들었는지를 떠올려 보세요.');draw1();};
on('p1name',function(){a1={'우유':0,'두유':0,'코코넛밀크':0,'버터':-1,'크림치즈':-1,'에스프레소':-1,'말차':-1,'귀리음료':-1};draw1();T('p1msg','‘유’나 ‘밀크’가 든 이름만 유제품으로 보냈습니다. 3개를 보냈지만 맞은 건 우유 하나뿐이고, 진짜 유제품인 버터와 크림치즈는 놓쳤습니다.');});
on('p1reset',function(){a1={};draw1();T('p1msg','재료마다 묶음 하나를 눌러 보세요.');});draw1();

/* ── 실험 2 ── */
var M2=['아메리카노','카페라떼','두유라떼'],I2=['에스프레소','우유','두유','버터'],K2=['유제품','식물성 음료','카페인 재료'],P2={},L2=[],bad2=0;
M2.forEach(function(n,i){P2[n]=[80,50+i*75];});I2.forEach(function(n,i){P2[n]=[320,32+i*62];});K2.forEach(function(n,i){P2[n]=[550,50+i*75];});
var all2=M2.concat(I2,K2);
$('p2s').innerHTML=$('p2o').innerHTML=all2.map(function(n){return '<option>'+n+'</option>';}).join('');$('p2r').innerHTML='<option>'+IN+'</option><option>'+IS+'</option>';
$('p2s').value='카페라떼';$('p2o').value='두유라떼';
function type2(n){return has(M2,n)?'메뉴':has(I2,n)?'재료':'묶음';}
function goal2(){return L2.some(function(e){return e[0]==='카페라떼'&&e[1]===IN&&L2.some(function(f){return f[0]===e[2]&&f[1]===IS&&f[2]===DAIRY;});});}
function draw2(){var g=goal2();svg($('g2'),P2,L2,{color:function(n){return has(M2,n)?'#c42a6e':has(I2,n)?'#1e55c8':'#13733a';},label:1});T('p2n',L2.length);T('p2x',bad2);T('p2m',g?'성공':'아직');}
on('p2add',function(){var s=$('p2s').value,r=$('p2r').value,o=$('p2o').value,A=type2(s),B=type2(o),want=r===IN?['메뉴','재료']:['재료','묶음'];
  if(A!==want[0]||B!==want[1]){bad2++;draw2();T('p2msg','막혔습니다. ‘'+r+'’는 '+want[0]+' → '+want[1]+' 방향인데, 고른 것은 '+A+' → '+B+'입니다.');return;}
  if(L2.some(function(e){return e[0]===s&&e[1]===r&&e[2]===o;})){T('p2msg','이미 적은 줄입니다.');return;}
  L2.push([s,r,o]);draw2();var truth=r===IN?has(MENU[s],o):KIND[s]===o,q='“'+s+' — '+r+' — '+o+'” ';
  T('p2msg',!truth?q+'모양은 맞아서 적혔습니다. 그런데 사실인가요? 컴퓨터는 여기까지만 확인해 줍니다.':goal2()?q+'적었습니다. 이제 카페라떼 → 우유 → 유제품으로 화살표가 이어졌어요!':q+'적었습니다. 모양도 맞고 사실도 맞습니다.');});
on('p2reset',function(){L2=[];bad2=0;draw2();T('p2msg','세 조각을 고르고 ‘한 줄 적기’를 눌러 보세요.');});draw2();

/* ── 실험 3 ── */
var m3,k3,off3,sel3,TG=['우유','크림치즈','버터','두유'];
function reset3(){m3=JSON.parse(JSON.stringify(MENU));k3=JSON.parse(JSON.stringify(KIND));off3={};sel3=null;}
function draw3(msg){var k={};Object.keys(k3).forEach(function(i){k[i]=off3[i]?null:k3[i];});
  $('p3tog').innerHTML='<span class="glabel">적어 둔 줄</span>'+TG.map(function(i){return '<button class="bt" data-i="'+i+'" aria-pressed="'+!off3[i]+'">'+i+' → '+KIND[i]+'</button>';}).join('');
  var n=0,u=0;$('p3menus').innerHTML=Object.keys(m3).map(function(m){var r=dairy(m,m3,k);if(r.v==='n')n++;if(r.v==='u')u++;return '<button class="'+r.v+(sel3===m?' on':'')+'" data-m="'+m+'"><b>'+m+'</b><span>'+{y:'유제품 들었음',n:'안 들었음 · 권해도 됨',u:'모름 · 확인 필요'}[r.v]+'</span></button>';}).join('');
  T('p3w',lines(m3,k).length);T('p3d',derived(m3,k).length);T('p3no',n);T('p3un',u);
  $('p3new').disabled=!!m3['귀리라떼'];$('p3cookie').disabled=!!m3['오늘의 쿠키'].length;
  T('p3msg',msg||(sel3?dairy(sel3,m3,k).why:'메뉴를 누르면 왜 그렇게 답했는지 길을 보여 줍니다.'));}
$('p3tog').onclick=function(e){var b=e.target.closest('button');if(!b)return;var i=b.dataset.i;off3[i]=!off3[i];sel3=null;draw3(off3[i]?'“'+i+' → '+KIND[i]+'” 줄을 껐습니다. '+jo(i,'이','가')+' 든 메뉴의 답이 어떻게 바뀌었나요?':'“'+i+' → '+KIND[i]+'” 줄을 다시 적었습니다.');};
$('p3menus').onclick=function(e){var b=e.target.closest('button');if(!b)return;sel3=b.dataset.m;draw3();};
on('p3new',function(){m3['귀리라떼']=['에스프레소','귀리음료'];k3['귀리음료']='식물성 음료';sel3='귀리라떼';draw3('재료 두 줄과 “귀리음료는 식물성 음료” 한 줄만 적었습니다. 유제품 여부는 적지 않았는데 “안 들었음”이 나왔습니다.');});
on('p3cookie',function(){m3['오늘의 쿠키']=['버터'];sel3='오늘의 쿠키';draw3('“오늘의 쿠키 — 들어간다 — 버터” 한 줄을 적자, ‘모름’이 ‘유제품 들었음’으로 바뀌었습니다.');});
on('p3reset',function(){reset3();draw3();});reset3();draw3();

/* ── 실험 3-2 확인서: 줄마다 앞선 줄과 규칙으로 결론을 다시 만들어 비교한다 ── */
function join(rule,a,b){if(!a||!b||a[2]!==b[0]||b[1]!==IS)return null;return rule==='가'?(a[1]===IN?[a[0],IN,b[2]]:null):(a[1]===IS?[a[0],IS,b[2]]:null);}
function cert(mode){var g=mode==='wrong'?'식물성 음료':DAIRY,
  L=[{t:['치즈케이크',IN,'크림치즈']},{t:['크림치즈',IS,g]},{t:[g,IS,'재료']},{t:['치즈케이크',IN,g],r:'가',p:[0,1]},{t:['크림치즈',IS,'재료'],r:'나',p:[1,2]},{t:['치즈케이크',IN,'재료'],r:'가',p:[3,2]}];
  if(mode==='forge')L[3].t=['치즈케이크',IN,'식물성 음료'];
  L.forEach(function(x,i){if(!x.r){x.ok=null;return;}var c=x.p.every(function(k){return k<i;})?join(x.r,L[x.p[0]].t,L[x.p[1]].t):null;x.ok=!!c&&c.join('|')===x.t.join('|');x.c=c;});return L;}
function drawCert(mode){var L=cert(mode),bad=L.map(function(x,i){return x.ok===false?i+1:0;}).filter(Boolean),b=L[bad[0]-1];
  [].forEach.call($('p3b').querySelectorAll('[data-c]'),function(x){x.setAttribute('aria-pressed',x.dataset.c===mode);});
  $('p3bt').innerHTML='<tr><th>줄</th><th>내용</th><th>근거</th><th>다시 이어 본 결과</th></tr>'+L.map(function(x,i){return '<tr'+(x.ok===false?' style="background:var(--eye-soft)"':'')+'><td>'+(i+1)+'</td><td><b>'+x.t.join(' — ')+'</b></td><td>'+(x.r?x.p.map(function(k){return (k+1)+'번';}).join(' + ')+' · 규칙 '+x.r:'사람이 적음')+'</td><td>'+(x.ok===null?'<span style="color:var(--amber)">확인 대상 아님 · 사람 몫</span>':x.ok?'<span style="color:var(--gfp)">맞음</span>':'<b style="color:var(--eye)">맞지 않음</b>')+'</td></tr>';}).join('');
  $('p3bm').innerHTML=mode==='ok'?'결론 세 줄을 앞줄에서 다시 만들어 보니 모두 같습니다. 답을 만든 쪽을 믿지 않고도 확인했습니다.':
   mode==='forge'?'<span class="r">'+bad[0]+'번 줄에서 걸렸습니다.</span> '+b.p.map(function(k){return (k+1)+'번';}).join('과 ')+'을 규칙 '+b.r+'로 이으면 “'+b.c.join(' — ')+'”이어야 합니다. 그 줄을 근거로 쓴 '+bad.slice(1).join(', ')+'번도 함께 무너졌습니다.':
   '<span class="r">모두 통과했습니다. 그런데 크림치즈는 식물성 음료가 아닙니다.</span> 확인서는 잇는 과정만 봅니다. 사람이 처음 적은 2번 줄이 사실인지는 알려 주지 않습니다.';}
$('p3b').onclick=function(e){var b=e.target.closest('[data-c]');if(b)drawCert(b.dataset.c);};drawCert('ok');

/* ── 실험 4 ── T 맞음 F 틀림 Q 확인 필요 */
var D4=[['카페라떼',IN,'에스프레소',1,'T','첫 문장에 있습니다.'],['카페라떼',IN,'우유',1,'T','첫 문장에 있습니다.'],['두유라떼',IN,'두유',1,'T','둘째 문장에 있습니다.'],['두유라떼',IN,'우유',1,'F','“우유 대신”이라고 했으니 우유는 들어가지 않습니다.'],['말차라떼',IN,'말차',1,'T','셋째 문장에 있습니다.'],['말차라떼',IN,'우유',1,'T','셋째 문장에 있습니다.'],['버터쿠키',IN,'버터',1,'T','넷째 문장에 있습니다.'],['우유',IS,DAIRY,1,'T','마지막 문장에 있습니다.'],['버터',IS,DAIRY,1,'T','마지막 문장에 있습니다.'],
 ['두유',IS,DAIRY,0,'F','글에 없는 말이고, 두유는 콩으로 만듭니다.'],['말차라떼',IN,'에스프레소',0,'F','메모에는 말차와 우유로 만든다고 되어 있습니다.'],['버터쿠키',IN,'우유',0,'Q','맞을 수도 있지만 메모에 없습니다. 사장님께 물어봅니다.']],a4={};
var N4={T:'맞음',F:'틀림',Q:'확인 필요'};
function rec4(){var L=D4.filter(function(d,i){return a4[i]!=='F';});return ['카페라떼','두유라떼','말차라떼','버터쿠키'].filter(function(m){return !L.some(function(d){return d[0]===m&&d[1]===IN&&L.some(function(f){return f[0]===d[2]&&f[1]===IS&&f[2]===DAIRY;});});});}
function draw4(){ $('p4list').innerHTML=D4.map(function(d,i){var c=a4[i];return '<div class="row1"><span class="kd'+(d[3]?'':' dot')+'">'+(d[3]?'실선 · 글에서 뽑음':'점선 · AI 짐작')+'</span><b>'+d[0]+' — '+d[1]+' — '+d[2]+'</b><span class="group">'+['T','F','Q'].map(function(x){return '<button class="bt'+(c===x?(x===d[4]?' good':' bad'):'')+'" data-i="'+i+'" data-x="'+x+'" aria-pressed="'+(c===x)+'">'+N4[x]+'</button>';}).join('')+'</span>'+(c?'<span class="r">'+(c===d[4]?'좋아요. ':'다시 볼까요? ')+d[5]+'</span>':'')+'</div>';}).join('');
  var k=Object.keys(a4),ok=k.filter(function(i){return a4[i]===D4[i][4];}).length,r=rec4();T('p4done',k.length+' / 12');T('p4ok',ok);T('p4rec',r.length+'개');
  T('p4msg','지금 초안으로 “유제품이 안 든 메뉴는?”에 답하면 → '+(r.length?r.join(', ')+'.':'권할 메뉴가 없습니다. 정말 그럴까요?')+(k.length===12&&ok===12?' 채점을 마쳤습니다. 정밀도는 8 ÷ 12 = 0.67입니다.':'')); }
$('p4list').onclick=function(e){var b=e.target.closest('button');if(!b)return;a4[b.dataset.i]=b.dataset.x;draw4();};
on('p4all',function(){D4.forEach(function(d,i){a4[i]=d[4];});draw4();});on('p4reset',function(){a4={};draw4();});draw4();

/* ── 그래프 계산 ── */
function comps(N,E,skip){var A={},s={},c=[];N.forEach(function(n){A[n]=[];});E.forEach(function(e,i){if(i===skip)return;A[e[0]].push(e[2]);A[e[2]].push(e[0]);});
  N.forEach(function(n){if(s[n])return;var q=[n],g=[];s[n]=1;while(q.length){var x=q.pop();g.push(x);A[x].forEach(function(y){if(!s[y]){s[y]=1;q.push(y);}});}c.push(g);});return c;}
function deg(N,E){var d={};N.forEach(function(n){d[n]=0;});E.forEach(function(e){d[e[0]]++;d[e[2]]++;});return d;}
function cycle(N,E){var A={},st={},r=null;N.forEach(function(n){A[n]=[];});E.forEach(function(e){A[e[0]].push(e[2]);});
  function f(n,p){st[n]=1;p.push(n);for(var i=0;i<A[n].length&&!r;i++){var y=A[n][i];if(st[y]===1)r=p.slice(p.indexOf(y)).concat(y);else if(!st[y])f(y,p);}p.pop();st[n]=2;}
  N.forEach(function(n){if(!st[n]&&!r)f(n,[]);});return r;}

/* ── 실험 5 ── */
var Q5=[['near','1 이웃'],['path','2 길'],['hub','3 중심'],['bridge','4 다리'],['gap','5 빈 곳']],q5='near',s5='유제품';
$('p5q').innerHTML='<span class="glabel">질문</span>'+Q5.map(function(q){return '<button class="bt" data-q="'+q[0]+'">'+q[1]+'</button>';}).join('');
function draw5(){[].forEach.call($('p5q').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.dataset.q===q5);});var hn,he,msg,D=deg(names,baseL);
  if(q5==='near'){var nb=[];baseL.forEach(function(e){if(e[0]===s5)nb.push(e[2]);if(e[2]===s5)nb.push(e[0]);});hn=function(n){return n===s5||has(nb,n);};he=function(e){return e[0]===s5||e[2]===s5;};msg='“'+jo(s5,'은','는')+' 무엇과 이어졌나?” → '+(nb.length?nb.join(', ')+' ('+nb.length+'개)':'아무것과도 이어지지 않았습니다');}
  if(q5==='path'){var p=['치즈케이크','크림치즈',DAIRY,'재료'];hn=function(n){return has(p,n);};he=function(e){var i=p.indexOf(e[0]);return i>=0&&p[i+1]===e[2];};msg='“치즈케이크에서 유제품으로 어떻게 가나?” → 치즈케이크 → 크림치즈 → 유제품. 끝까지 가면 재료에 닿습니다.';}
  if(q5==='hub'){var o=names.slice().sort(function(a,b){return D[b]-D[a];}),mx=D[o[0]],top=o.filter(function(n){return D[n]===mx;}),sec=o.filter(function(n){return D[n]===D[o[top.length]];});hn=function(n){return has(top,n);};he=function(e){return has(top,e[0])||has(top,e[2]);};msg='“연결이 가장 많은 점은?” → '+top.join(', ')+' ('+mx+'개). 다음은 '+sec.join(', ')+' ('+D[sec[0]]+'개).';}
  if(q5==='bridge'){var c0=comps(names,baseL).length,br=baseL.filter(function(e,i){return comps(names,baseL,i).length>c0;});he=function(e){return has(br,e);};hn=function(n){return br.some(function(e){return e[0]===n||e[2]===n;});};msg='“끊기면 갈라지는 선은?” → '+br.length+'개: '+br.map(function(e){return e[0]+'→'+e[2];}).join(', ')+'.';}
  if(q5==='gap'){var is=names.filter(function(n){return !D[n];});hn=function(n){return has(is,n);};he=function(){return false;};msg='“비어 있는 곳은?” → '+is.join(', ')+'. 재료를 아직 적지 않았습니다.';}
  svg($('g5'),P5,baseL,{color:col,hiN:hn,hiE:he});T('p5msg',msg);}
$('p5q').onclick=function(e){var b=e.target.closest('button');if(!b)return;q5=b.dataset.q;draw5();};
var t5=0;function stop5(){clearInterval(t5);t5=0;$('p5auto').textContent='▶ 다섯 질문 차례로 보기';}
on('p5auto',function(){if(t5){stop5();return;}var k=0;q5=Q5[0][0];draw5();$('p5auto').textContent='❚❚ 멈춤';t5=setInterval(function(){k++;if(k>=Q5.length){stop5();return;}q5=Q5[k][0];draw5();},3200);});
$('p5q').addEventListener('click',function(){if(t5)stop5();});
$('g5').onclick=function(e){if(t5)stop5();var g=e.target.closest('.nd');if(!g)return;q5='near';s5=g.dataset.n;draw5();};draw5();

/* ── 2편 실험 1: 통로 후보를 사람이 가려낸다 ── */
var D8=[['주방의 ‘우유’','구매의 ‘우유’',1,'같은 우유입니다. 이으면 값과 메뉴가 연결됩니다.',1],['주방의 ‘차’ (마시는 차)','배송의 ‘차’ (트럭)',0,'이름만 같습니다. 이으면 트럭이 메뉴에 들어갑니다.',1],['주방의 ‘콜드브루’','구매의 ‘더치커피’',1,'이 카페에서는 같은 커피를 두 이름으로 부릅니다. 이름이 달라도 이어야 합니다.',0],['주방의 ‘크림’ (생크림)','위생의 ‘크림’ (손에 바르는 크림)',0,'이름만 같습니다. 섞이면 위험한 답이 나옵니다.',1]],a8={};
function draw8(m){$('p8list').innerHTML=D8.map(function(d,i){var c=a8[i];return '<div class="row1"><b>'+d[0]+' — '+d[1]+'</b><span class="group">'+[1,0].map(function(x){return '<button class="bt'+(c===x?(x===d[2]?' good':' bad'):'')+'" data-i="'+i+'" data-x="'+x+'" aria-pressed="'+(c===x)+'">'+(x?'잇는다':'떼어 둔다')+'</button>';}).join('')+'</span>'+(c==null?'':'<span class="r">'+(c===d[2]?'좋아요. ':'다시 볼까요? ')+d[3]+'</span>')+'</div>';}).join('');
  var k=Object.keys(a8),ok=k.filter(function(i){return a8[i]===D8[i][2];}).length;T('p8msg',m||(k.length<4?'이름이 아니라 정체를 떠올려 보세요.':ok===4?'네 쌍 모두 가려냈습니다. 진짜 통로는 우유와 콜드브루, 두 개입니다.':ok+'쌍이 맞았습니다. 빨간 버튼을 다시 골라 보세요.'));}
$('p8list').onclick=function(e){var b=e.target.closest('button');if(!b)return;a8[b.dataset.i]=+b.dataset.x;draw8();};
on('p8bot',function(){D8.forEach(function(d,i){a8[i]=d[4];});draw8('이름이 같은 세 쌍을 이었지만 맞은 건 우유 하나입니다. 이름이 다른 콜드브루와 더치커피는 놓쳤습니다.');});
on('p8reset',function(){a8={};draw8();});draw8();

/* ── 2편 실험 2: 조건과 이어진 점만 남긴다(맥락 그래프) ── */
var C7=[['유제품은 안 마셔요','kind',DAIRY],['카페인도 피해요','kind','카페인 재료'],['오늘 두유 품절','out','두유'],['오늘 캐모마일 품절','out','캐모마일']],c7={0:1};
$('p7c').innerHTML='<span class="glabel">지금 상황</span>'+C7.map(function(c,i){return '<button class="bt" data-i="'+i+'">'+c[0]+'</button>';}).join('');
function draw7(){var on7=C7.filter(function(c,i){return c7[i];}),keep=[],put=function(n){if(!has(keep,n))keep.push(n);},ok=[],ask=[],no=[];
  [].forEach.call($('p7c').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',!!c7[b.dataset.i]);});
  on7.forEach(function(c){put(c[2]);Object.keys(KIND).forEach(function(i){if(i===c[2]||KIND[i]===c[2])put(i);});});
  Object.keys(MENU).forEach(function(m){if(!MENU[m].length){ask.push(m);return;}var why=null;MENU[m].forEach(function(i){on7.forEach(function(c){if(!why&&(c[1]==='out'?i===c[2]:KIND[i]===c[2]))why=c[1]==='out'?i+' 품절':jo(i,'은','는')+' '+c[2];});if(on7.some(function(c){return i===c[2]||KIND[i]===c[2];}))put(m);});if(why)no.push(m+'('+why+')');else ok.push(m);});
  var any=on7.length>0;svg($('g7'),P5,baseL,any?{color:col,hiN:function(n){return has(keep,n);},hiE:function(e){return has(keep,e[0])&&has(keep,e[2]);}}:{color:col});
  T('p7n',any?keep.length:names.length);T('p7ok',ok.length);T('p7q',ask.length);
  T('p7msg',any?'권할 메뉴 → '+(ok.length?ok.join(', '):'없음')+'. 뺀 메뉴 → '+no.join(', ')+'. '+ask.join(', ')+'는 재료를 몰라 주방에 물어봅니다.':'조건이 없으면 무엇이 중요한지 정할 수 없습니다. 위에서 지금 상황을 골라 보세요.');}
$('p7c').onclick=function(e){var b=e.target.closest('button');if(!b)return;c7[b.dataset.i]=!c7[b.dataset.i];draw7();};draw7();

/* ── 대결 ── */
function cost(m,i,q){return {f:3*m+i+q,r:m*q};}
function bars(id,c){var mx=Math.max(c.f,c.r);$(id).innerHTML=[['온톨로지',c.f,'--c-fly'],['정답표',c.r,'--c-robo']].map(function(x){return '<div class="bars"><span>'+x[0]+'</span><div class="bar"><i style="width:'+(100*x[1]/mx)+'%;background:var('+x[2]+')"></i></div><b class="val">'+x[1].toLocaleString()+'</b></div>';}).join('');}
var guess=null;[].forEach.call(document.querySelectorAll('[data-g][class=bt]'),function(b){if(!b.closest('.duel'))return;b.onclick=function(){guess=b.dataset.g;[].forEach.call(document.querySelectorAll('.duel [data-g]'),function(x){x.setAttribute('aria-pressed',x===b);});};});
function free(){var m=+$('dM').value,i=+$('dI').value,q=+$('dQ').value,c=cost(m,i,q);T('dMv',m);T('dIv',i);T('dQv',q);bars('dC',c);T('dmsg',c.f<c.r?'온톨로지가 '+(c.r-c.f).toLocaleString()+'줄 덜 적습니다.':c.f>c.r?'정답표가 '+(c.f-c.r).toLocaleString()+'줄 덜 적습니다. 질문이 3개 이하이면 정답표가 늘 유리합니다.':'똑같이 적습니다.');}
['dM','dI','dQ'].forEach(function(i){$(i).oninput=free;});
on('dgo',function(){var A=cost(8,10,1),B=cost(100,30,10);$('dres').hidden=false;bars('dA',A);bars('dB',B);free();$('dRobo').src=SPRITE.robo_e14;
  $('dv').innerHTML='<b style="color:var(--c-doc)">박사의 판정 — 1 대 1 무승부.</b> 작은 가게에서는 정답표('+A.r+')가 온톨로지('+A.f+')보다 적고, 큰 가게에서는 온톨로지('+B.f+')가 정답표('+B.r.toLocaleString()+')보다 적습니다. 규모와 질문 수가 답을 정합니다.'+(guess?(guess==='n'?' 예상이 맞았어요!':' 예상과 달랐네요. 아래에서 조건을 바꿔 보세요.'):'');});

/* ── 내 것 만들기 ── */
function parse(){var E=[],N=[],w=[];$('mt').value.split('\n').forEach(function(l,i){l=l.trim();if(!l)return;var p=l.split(',').map(function(x){return x.trim();}).filter(Boolean);
  if(p.length===1){if(!has(N,p[0]))N.push(p[0]);}else if(p.length===3){if(E.some(function(e){return e.join('|')===p.join('|');})){w.push((i+1)+'번째 줄은 앞에 적은 줄과 같습니다.');return;}E.push(p);[p[0],p[2]].forEach(function(n){if(!has(N,n))N.push(n);});}else w.push((i+1)+'번째 줄은 세 조각이 아닙니다. 쉼표 두 개로 나눠 주세요.');});return {N:N,E:E,w:w};}
function drawMine(){var g=parse(),N=g.N.slice(0,40),ix={},P={};N.forEach(function(n,i){ix[n]=i;});var E=g.E.filter(function(e){return ix[e[0]]!=null&&ix[e[2]]!=null&&e[0]!==e[2];});
  if(!N.length){$('g6').innerHTML='';$('mres').innerHTML='<div class="insight"><p>한 줄 이상 적어 주세요.</p></div>';return;}
  // 겹치지 않게: 층(왼→오른쪽)은 ‘종류이다’와 나머지 화살표 방향으로 정한다
  var lv={},it=0,ch=true;N.forEach(function(n){lv[n]=0;});while(ch&&it++<N.length){ch=false;E.forEach(function(e){if(lv[e[2]]<lv[e[0]]+1&&lv[e[0]]<5){lv[e[2]]=lv[e[0]]+1;ch=true;}});}
  var cols=[];N.forEach(function(n){(cols[lv[n]]=cols[lv[n]]||[]).push(n);});cols=cols.filter(Boolean);var rows=Math.max.apply(null,cols.map(function(c){return c.length;})),H=Math.max(200,rows*62+30);$('g6').setAttribute('viewBox','0 0 640 '+H);
  cols.forEach(function(c,x){c.forEach(function(n,y){P[n]=[cols.length===1?320:85+x*(470/(cols.length-1)),H*(y+.5)/c.length+(x%2?9:-9)];});});
  svg($('g6'),P,E,{color:function(){return '#1e55c8';},label:1});
  var D=deg(N,E),iso=N.filter(function(n){return !D[n];}),cy=cycle(g.N,g.E.filter(function(e){return e[1]===IS;})),rel=[];g.E.forEach(function(e){if(!has(rel,e[1]))rel.push(e[1]);});
  var nk={},dup=[];g.N.forEach(function(n){var k=n.replace(/\s/g,'').toLowerCase();if(nk[k]&&nk[k]!==n)dup.push(nk[k]+' / '+n);nk[k]=n;});
  var mx=Math.max.apply(null,N.map(function(n){return D[n];})),top=N.filter(function(n){return D[n]===mx;}),R=[];
  R.push(['점과 줄','점 '+g.N.length+'개, 줄 '+g.E.length+'개, 사이 이름 '+rel.length+'가지'+(rel.length>4?' — 뜻이 겹치는 이름이 없는지 보세요.':'')]);
  R.push(['중심',mx?(top.length>4?'뚜렷한 중심이 없습니다. 가장 많은 연결이 '+mx+'개로 같은 점이 '+top.length+'개입니다.':top.join(', ')+' ('+mx+'개와 이어짐)'):'아직 없습니다']);
  R.push(['빈 곳',iso.length?iso.join(', ')+' — 이어 줄 한 줄이 필요합니다.':'없습니다']);
  R.push(['되돌아오는 고리',cy?cy.join(' → ')+' — ‘종류이다’가 제자리로 돌아옵니다. 한 줄을 고쳐야 합니다.':'없습니다']);
  R.push(['비슷한 이름',dup.length?dup.join(', ')+' — 같은 것이면 하나로 합치세요.':'없습니다']);
  g.w.forEach(function(x){R.push(['고칠 줄',x]);});if(g.N.length>40)R.push(['참고','그림에는 앞의 40개만 그렸습니다.']);
  $('mres').innerHTML='<div class="tw" style="margin-top:10px"><table class="tb">'+R.map(function(r){return '<tr><td style="white-space:nowrap"><b>'+r[0]+'</b></td><td>'+esc(r[1])+'</td></tr>';}).join('')+'</table></div><div class="insight"><p><b>마지막 확인</b> — 그림에서 화살표를 따라가며 “'+esc($('mq').value||'내 질문')+'”에 답해 보세요. 길이 끊기면 그 자리가 다음에 적을 줄입니다.</p></div>';}
on('mgo',drawMine);
on('mcsv',function(){var q=function(s){return '"'+s.replace(/"/g,'""')+'"';};KGX.download(new Blob(['\ufeff주어,서술어,목적어\n'+parse().E.map(function(e){return e.map(q).join(',');}).join('\n')],{type:'text/csv;charset=utf-8'}),'my_ontology.csv');});
on('mai',function(){var b=$('mai'),t='아래에 붙이는 글을 읽고 온톨로지 초안을 만들어 주세요.\n\n답하고 싶은 질문: '+$('mq').value+'\n\n규칙\n1. 한 줄에 하나씩 "앞 이름, 사이, 뒤 이름" 형식으로 적습니다.\n2. 사이 이름은 '+(parse().E.map(function(e){return e[1];}).filter(function(x,i,a){return a.indexOf(x)===i;}).join(', ')||'종류이다, 들어간다')+' 중에서만 고릅니다. 더 필요하면 먼저 물어봅니다.\n3. 글에 있는 내용은 줄 끝에 [글]과 근거 문장을, 짐작한 내용은 [짐작]을 붙입니다.\n4. "대신", "제외", "없이" 같은 말이 있는 문장은 뜻을 뒤집어 읽지 않았는지 다시 확인합니다.\n5. 질문에 답하는 데 필요 없는 줄은 적지 않습니다.\n\n[여기에 글 붙이기]';
  function done(ok){b.textContent=ok?'복사했습니다':'복사하지 못했습니다';setTimeout(function(){b.textContent='AI에게 초안 부탁하는 글 복사';},1800);}
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){done(1);},function(){done(0);});else done(0);});
drawMine();

/* ── 표지: 커피잔의 김이 지도가 된다 ── */
var NET=[[.62,.42,'#c42a6e'],[.70,.30,'#1e55c8'],[.79,.38,'#1e55c8'],[.74,.16,'#13733a'],[.86,.22,'#13733a'],[.92,.36,'#a35c00'],[.60,.22,'#a35c00'],[.84,.08,'#c42a6e']],NE=[[0,1],[0,2],[1,3],[2,4],[2,5],[1,6],[3,7],[4,7],[3,4]];
if(window.PART===2){NET=[[.52,.40,'#a35c00'],[.62,.14,'#c42a6e'],[.55,.08,'#c42a6e'],[.70,.09,'#c42a6e'],[.70,.21,'#c42a6e'],[.83,.40,'#1e55c8'],[.92,.32,'#1e55c8'],[.93,.47,'#1e55c8'],[.80,.54,'#1e55c8'],[.40,.55,'#13733a'],[.31,.49,'#13733a'],[.30,.60,'#13733a']];NE=[[0,1],[1,2],[1,3],[1,4],[3,4],[0,5],[5,6],[5,7],[5,8],[7,8],[0,9],[9,10],[9,11],[10,11]];}
LAB.pixelCover($('cvCover'),function(o,w,h,t){var R=function(x,y,a,b,c){o.fillStyle=c;o.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)));};
  R(0,0,w,h,'#fbfaf7');for(var i=0;i<w;i+=16)R(i,0,1,h*.7,'#f1eee7');
  R(0,h*.7,w,h*.05,'#b98654');R(0,h*.7,w,2,'#d8a873');R(0,h*.75,w,h*.25,'#8a5d3b');for(i=0;i<w;i+=22)R(i,h*.76,1,h*.24,'#754c2f');
  if(window.PART!==2){// 선반과 잔
  R(w*.05,h*.52,w*.34,3,'#b98654');for(i=0;i<6;i++){var x=w*(.07+i*.053);R(x,h*.52-11,10,11,['#c42a6e','#1e55c8','#13733a','#a35c00','#7a3fd6','#0b7a86'][i]);R(x+10,h*.52-8,3,5,'#d5dbe2');R(x+2,h*.52-9,2,6,'#ffffff88');}
  }
  if(window.PART!==2){
  // 커피잔
  var cx=w*.52,cy=h*.7;R(cx-17,cy-20,34,17,'#ffffff');R(cx-17,cy-20,34,1,'#16212b');R(cx-18,cy-20,1,14,'#16212b');R(cx+17,cy-20,1,14,'#16212b');R(cx-14,cy-4,28,1,'#16212b');R(cx-14,cy-18,28,3,'#6b4226');R(cx+18,cy-16,6,2,'#16212b');R(cx+23,cy-15,2,7,'#16212b');R(cx+18,cy-8,6,2,'#16212b');R(cx-22,cy-2,44,2,'#d5dbe2');
  for(i=0;i<26;i++){var u=((i/26)+t*.06)%1,sx=cx+(w*.62-cx)*u*u+Math.sin(u*9+t*1.4)*5*(1-u*.4),sy=cy-22-(h*.28-22)*u;o.globalAlpha=.75*(1-u*.5);R(sx,sy,3,3,'#b9b3c9');}o.globalAlpha=1;
  }
  var S=NET.map(function(n,i){return [n[0]*w+Math.sin(t*.9+i)*2,n[1]*h+Math.cos(t*.8+i*2)*2];});
  NE.forEach(function(e,i){var a=S[e[0]],b=S[e[1]],n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])));for(var k=0;k<=n;k++)R(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,1,1,'#8a94a3');var p=(t*.35+i*.21)%1;R(a[0]+(b[0]-a[0])*p-1,a[1]+(b[1]-a[1])*p-1,3,3,'#f0b400');});
  S.forEach(function(p,i){var r=5+(i%3);R(p[0]-r,p[1]-r+2,r*2,r*2-4,NET[i][2]);R(p[0]-r+2,p[1]-r,r*2-4,r*2,NET[i][2]);R(p[0]-r+3,p[1]-r+3,2,2,'#ffffffcc');});});
})();
