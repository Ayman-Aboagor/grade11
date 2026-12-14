(function(){
'use strict';
var CSS='.vp{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;visibility:hidden;pointer-events:none;font:15px/1.5 system-ui,sans-serif;color:#fff}'+
'.vp.on{visibility:visible;pointer-events:auto}'+
'.vp-bg{position:absolute;inset:0;background:#050a22e6;opacity:0;transition:opacity .22s ease}'+
'.vp-box{position:relative;width:min(960px,100%);border-radius:18px;overflow:hidden;background:linear-gradient(160deg,#1d2a78,#0b1437 70%);border:1px solid #ffffff30;box-shadow:0 20px 60px #000a;opacity:0;transform:translateY(18px) scale(.97);transition:opacity .22s ease,transform .22s ease;will-change:transform,opacity}'+
'.vp.on .vp-bg{opacity:1}.vp.on .vp-box{opacity:1;transform:none}'+
'.vp-head{display:flex;align-items:center;gap:10px;padding:12px 14px 12px 18px;background:#0b1437cc;border-bottom:1px solid #ffffff22}'+
'.vp-tag{flex:none;background:#ffffff2e;border:1px solid #ffffff55;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;letter-spacing:.04em}'+
'.vp-title{flex:1;min-width:0;margin:0;font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.vp-x{flex:none;width:44px;height:44px;border-radius:999px;border:0;background:#ffd166;color:#0b1437;font-size:22px;font-weight:700;line-height:1;cursor:pointer}'+
'.vp-x:focus-visible,.vp-ext:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
'.vp-stage{position:relative;width:100%;aspect-ratio:16/9;background:#000}'+
'.vp-stage iframe,.vp-stage video{position:absolute;inset:0;width:100%;height:100%;border:0}'+
'.vp-foot{padding:10px 18px;font-size:13px;color:#c9d3ff}.vp-ext{color:#ffd166;font-weight:600}'+
'html.vp-lock,html.vp-lock body{overflow:hidden}'+
'@media (max-width:600px){.vp{padding:8px}.vp-title{font-size:14px}}'+
'@media (prefers-reduced-motion:reduce){.vp-bg,.vp-box{transition:none}}';
var root,stage,titleEl,tagEl,extEl,closeBtn,last,styled;
function yt(id,extra){return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1'+(extra||'');}
function parse(href){
  var u;try{u=new URL(href,location.href);}catch(e){return null;}
  var h=u.hostname.replace(/^www\.|^m\./,''),m,id;
  if(h==='youtu.be'){id=u.pathname.slice(1).split('/')[0];if(id)return{k:'f',src:yt(id)};}
  if(h==='youtube.com'||h==='youtube-nocookie.com'){
    if(u.pathname==='/playlist'&&u.searchParams.get('list'))return{k:'f',src:yt('videoseries','&list='+encodeURIComponent(u.searchParams.get('list'))).replace('embed/videoseries?autoplay=1','embed/videoseries?autoplay=1')};
    if(u.pathname==='/watch'&&(id=u.searchParams.get('v')))return{k:'f',src:yt(id)};
    if((m=u.pathname.match(/^\/(shorts|embed|live)\/([\w-]+)/)))return{k:'f',src:yt(m[2])};
  }
  if(h==='drive.google.com'&&(m=u.pathname.match(/\/file\/d\/([\w-]+)/)))return{k:'f',src:'https://drive.google.com/file/d/'+m[1]+'/preview'};
  if(/\.(mp4|webm|ogv|m4v)$/i.test(u.pathname))return{k:'v',src:u.href};
  return null;
}
function build(){
  if(!styled){var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);styled=1;}
  root=document.createElement('div');root.className='vp';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','vp-t');
  root.innerHTML='<div class="vp-bg"></div><div class="vp-box"><div class="vp-head"><span class="vp-tag"></span><h2 class="vp-title" id="vp-t"></h2><button type="button" class="vp-x" aria-label="Close video">\u00d7</button></div><div class="vp-stage"></div><div class="vp-foot">Trouble playing? <a class="vp-ext" target="_blank" rel="noreferrer">Open on YouTube</a></div></div>';
  document.body.appendChild(root);
  stage=root.querySelector('.vp-stage');titleEl=root.querySelector('.vp-title');tagEl=root.querySelector('.vp-tag');extEl=root.querySelector('.vp-ext');closeBtn=root.querySelector('.vp-x');
  root.querySelector('.vp-bg').addEventListener('click',close);closeBtn.addEventListener('click',close);
}
function onKey(e){
  if(!root||!root.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();close();}
  else if(e.key==='Tab'){var f=[closeBtn,extEl];var i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+2)%2].focus();}
}
document.addEventListener('keydown',onKey);
var ORDER=['polynomials','rational','permutations','binomial','probability','friction','wep','workenergy','conservation','power'];
function badge(){
  var m=location.hash.match(/\/lo\/([a-z]+)/),i=m?ORDER.indexOf(m[1]):-1;
  return i<0?'Concept':'Concept '+(i+1);
}
function open(href,title,a){
  var p=parse(href);if(!p)return false;
  if(!root)build();
  last=a;titleEl.textContent=title;tagEl.textContent=badge();extEl.href=href;extEl.textContent=p.k==='v'?'Open the file in a new tab':'Open on YouTube';
  stage.textContent='';
  var el;
  if(p.k==='v'){el=document.createElement('video');el.controls=true;el.autoplay=true;el.playsInline=true;el.src=p.src;}
  else{el=document.createElement('iframe');el.title=title;el.loading='lazy';el.allow='autoplay; fullscreen; picture-in-picture';el.allowFullscreen=true;el.referrerPolicy='strict-origin-when-cross-origin';el.src=p.src;}
  stage.appendChild(el);
  document.documentElement.classList.add('vp-lock');
  root.classList.add('on');
  requestAnimationFrame(function(){closeBtn.focus();});
  return true;
}
function close(){
  if(!root||!root.classList.contains('on'))return;
  var el=stage.firstChild;
  if(el){if(el.pause)el.pause();el.removeAttribute('src');if(el.src!==undefined)el.src='about:blank';}
  stage.textContent='';
  root.classList.remove('on');document.documentElement.classList.remove('vp-lock');
  if(last&&last.focus)last.focus();
}
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||(root&&root.contains(a)))return;
  var inMain=a.classList.contains('g11-vcard')||(a.closest('.g11-soon')&&/youtube\.com\/playlist/.test(a.href))||a.hasAttribute('data-video');
  if(!inMain)return;
  var t=a.classList.contains('g11-vcard')?((a.querySelector('b')||{}).textContent||'Video'):(a.hasAttribute('data-video')?(a.getAttribute('data-title')||a.textContent.trim()):'Full Concept playlist');
  var n=a.querySelector('.g11-vnum');if(n)t=n.textContent.trim()+': '+t;
  if(open(a.href,t,a))e.preventDefault();
},false);
})();
