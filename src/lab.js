/* 온톨로지 편이 함께 쓰는 코드: 점선 낱말 풀이, 읽은 만큼 막대, 확인 퀴즈, 픽셀 표지, 작은 그래프 도구 */
var LAB=(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
// 낱말 풀이
(function(){var tip=$('tip'); if(!tip) return;
  function show(e){var t=e.target.closest('.jt'); if(!t) return; tip.textContent=t.dataset.tip; tip.style.display='block';
    var r=t.getBoundingClientRect(), w=Math.min(280,innerWidth-20); tip.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left))+'px'; tip.style.top=(r.bottom+8)+'px';}
  function hide(){tip.style.display='none';}
  document.addEventListener('mouseover',show); document.addEventListener('mouseout',function(e){if(e.target.closest('.jt'))hide();});
  document.addEventListener('click',function(e){ if(e.target.closest('.jt')) show(e); else hide(); });
  addEventListener('scroll',hide,{passive:true});})();
// 읽은 만큼
(function(){var p=$('prog'); if(!p) return; addEventListener('scroll',function(){var h=document.documentElement; p.style.width=(100*h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))+'%';},{passive:true});})();
// 확인 퀴즈: <div class="quiz" data-q="1"></div> + window.QUIZ
function quiz(Q){ [].forEach.call(document.querySelectorAll('.quiz[data-q]'),function(box){ var q=Q[box.dataset.q]; if(!q) return;
  box.innerHTML='<h4>확인 퀴즈</h4><div class="qq">'+q.q+'</div><div class="opts"></div><div class="fb" aria-live="polite"></div>';
  var opts=box.querySelector('.opts'), fb=box.querySelector('.fb');
  q.o.forEach(function(t,i){ var b=document.createElement('button'); b.className='bt'; b.type='button'; b.textContent=t;
    b.onclick=function(){ [].forEach.call(opts.children,function(x){x.classList.remove('sel');}); b.classList.add('sel');
      fb.innerHTML=(i===q.a?'<b style="color:var(--gfp)">맞아요.</b> ':'<b style="color:var(--eye)">다시 볼까요?</b> ')+q.why; }; opts.appendChild(b); }); }); }
// 픽셀 표지: 작은 해상도로 그린 뒤 매끈하게 하지 않고 키워 픽셀 느낌을 낸다
function pixelCover(cv,paint){ if(!cv) return; var off=document.createElement('canvas'), o=off.getContext('2d'), c=cv.getContext('2d'), t0=performance.now(), vis=true;
  function size(){ var r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d);
    off.width=Math.max(160,Math.round(r.width/3)); off.height=Math.round(off.width*r.height/r.width); }
  function frame(t){ if(!vis){ return; } o.clearRect(0,0,off.width,off.height); paint(o,off.width,off.height,(t-t0)/1000);
    c.imageSmoothingEnabled=false; c.clearRect(0,0,cv.width,cv.height); c.drawImage(off,0,0,cv.width,cv.height); if(!RM) requestAnimationFrame(frame); }
  size(); addEventListener('resize',size);
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ var v=es[0].isIntersecting; if(v&&!vis){vis=true;requestAnimationFrame(frame);} vis=v; }).observe(cv);
  requestAnimationFrame(frame); }
// 씨앗 있는 난수(열 때마다 같은 그림)
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
// 2D/3D 힘 배치(작은 그래프용). fixZ(i)가 숫자를 돌려주면 그 노드의 높이를 고정한다
function force(n,edges,opt){ opt=opt||{}; var R=rng(opt.seed||7), P=[], it=opt.iter||260, dim=opt.dim||2;
  for(var i=0;i<n;i++) P.push([R()*2-1,R()*2-1,dim===3?R()*2-1:0]);
  for(var k=0;k<it;k++){ var cool=1-k/it, F=P.map(function(){return [0,0,0];});
    for(var a=0;a<n;a++) for(var b=a+1;b<n;b++){ var dx=P[a][0]-P[b][0],dy=P[a][1]-P[b][1],dz=P[a][2]-P[b][2],d2=dx*dx+dy*dy+dz*dz+1e-4,f=.012/d2;
      F[a][0]+=dx*f;F[a][1]+=dy*f;F[a][2]+=dz*f;F[b][0]-=dx*f;F[b][1]-=dy*f;F[b][2]-=dz*f; }
    edges.forEach(function(e){ var a=e[0],b=e[1],dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],dz=P[b][2]-P[a][2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-4,f=(d-(opt.len||.32))*.08/d;
      F[a][0]+=dx*f;F[a][1]+=dy*f;F[a][2]+=dz*f;F[b][0]-=dx*f;F[b][1]-=dy*f;F[b][2]-=dz*f; });
    for(i=0;i<n;i++){ for(var j=0;j<3;j++){ var v=Math.max(-.08,Math.min(.08,F[i][j]))*cool; P[i][j]+=v; P[i][j]-=P[i][j]*.004; }
      if(dim===2) P[i][2]=0; if(opt.fixZ){ var z=opt.fixZ(i); if(z!=null) P[i][2]=z; } } }
  return P; }
return {quiz:quiz,pixelCover:pixelCover,rng:rng,force:force,esc:esc,RM:RM};
})();
