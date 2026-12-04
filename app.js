(function(){
  'use strict';
  var K = {prog:'atima-prog', bm:'atima-bm', last:'atima-last', theme:'atima-theme', fs:'atima-fs2'};
  function get(k, d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
  function set(k, v){try{localStorage.setItem(k, JSON.stringify(v));}catch(e){}}
  function del(k){try{localStorage.removeItem(k);}catch(e){}}
  var page = document.body.dataset.page;
  var $ = function(s){return document.querySelector(s);};
  var $$ = function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};

  function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},1800);}

  /* menu */
  var mb=$('#menuBtn');
  function closeNav(){document.body.classList.remove('nav-open');mb&&mb.setAttribute('aria-expanded','false');}
  mb&&mb.addEventListener('click',function(){var o=document.body.classList.toggle('nav-open');mb.setAttribute('aria-expanded',o);});
  $('#scrim').addEventListener('click',closeNav);
  var on=$('.side .on'); if(on) on.scrollIntoView({block:'center'});

  /* panels */
  function closePanels(){$$('.panel').forEach(function(p){p.hidden=true;});}
  function toggle(id){var p=$(id),h=p.hidden;closePanels();p.hidden=!h;if(!p.hidden&&id==='#bmPanel')renderBm();}
  $('#bmOpen').addEventListener('click',function(){toggle('#bmPanel');});
  $('#setBtn').addEventListener('click',function(){toggle('#setPanel');});
  $$('[data-close]').forEach(function(b){b.addEventListener('click',closePanels);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closePanels();closeNav();}});

  /* settings */
  $$('[data-fs]').forEach(function(b){b.addEventListener('click',function(){
    var cur=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs'))||18;
    var n=Math.max(14,Math.min(28,cur+parseInt(b.dataset.fs,10)));
    document.documentElement.style.setProperty('--fs',n+'px');set(K.fs,n);});});
  function isDark(){var t=document.documentElement.dataset.theme;if(t==='dark')return true;if(t==='light'||t==='sepia')return false;return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;}
  function setTheme(t){document.documentElement.dataset.theme=t;try{sessionStorage.setItem(K.theme,t);}catch(e){}paintTheme();}
  function paintTheme(){var d=isDark(),b=$('#themeBtn');if(!b)return;b.textContent=d?'☀':'☾';b.setAttribute('aria-label',d?'Passer en mode clair':'Passer en mode sombre');
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',d?'#141816':'#1f4b43');}
  $('#themeBtn').addEventListener('click',function(){setTheme(isDark()?'light':'dark');toast(isDark()?'Mode sombre':'Mode clair');});
  if(window.matchMedia)try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',paintTheme);}catch(e){}
  paintTheme();
  $$('[data-th]').forEach(function(b){b.addEventListener('click',function(){setTheme(b.dataset.th);});});
  var pending=null, msgs={prog:'Effacer toute la progression de lecture ?',bm:'Supprimer tous les marque-pages ?',all:'Tout réinitialiser (progression, marque-pages et réglages) ?'};
  $$('[data-reset]').forEach(function(b){b.addEventListener('click',function(){pending=b.dataset.reset;$('#confirmTxt').textContent=msgs[pending];$('#confirm').hidden=false;});});
  $('#confirmNo').addEventListener('click',function(){$('#confirm').hidden=true;pending=null;});
  $('#confirmYes').addEventListener('click',function(){
    if(pending==='prog'||pending==='all'){del(K.prog);del(K.last);}
    if(pending==='bm'||pending==='all'){del(K.bm);}
    if(pending==='all'){try{sessionStorage.removeItem(K.theme);}catch(e){}del(K.fs);document.documentElement.dataset.theme='auto';document.documentElement.style.removeProperty('--fs');paintTheme();}
    $('#confirm').hidden=true;pending=null;markNav();renderBm();toast('Réinitialisation effectuée');});

  /* reading progress */
  function markNav(){
    var pr=get(K.prog,{});
    $$('[data-f]').forEach(function(a){var v=pr[a.dataset.f]||0;a.classList.toggle('done',v>=0.97);a.classList.toggle('started',v>0.02&&v<0.97);
      var st=a.querySelector('.st');if(st)st.setAttribute('data-p',Math.round(v*100)+' %');});
    var last=get(K.last,null),cta=$('#cta');
    if(cta&&last){cta.href=last.f+'#reprise';cta.textContent='Reprendre la lecture';}
  }
  markNav();
  var heads=$$('main .mk');
  function currentHead(){var y=window.scrollY+90,c=null;for(var i=0;i<heads.length;i++){if(heads[i].offsetTop<=y)c=heads[i];else break;}return c;}
  var ticking=false;
  var userScrolled=false;
  function onScroll(){
    var h=document.documentElement.scrollHeight-window.innerHeight;var r=h>0?Math.min(1,window.scrollY/h):1;
    $('#progBar').style.width=(r*100)+'%';
    if(page==='index.html')return;
    var pr=get(K.prog,{});if(!pr[page]||r>pr[page]){pr[page]=r;set(K.prog,pr);}
    if(!userScrolled)return;
    var c=currentHead();set(K.last,{f:page,id:c?c.id:'',t:c?c.textContent.replace('🔖',''):'',y:window.scrollY,d:Date.now()});
  }
  ['wheel','touchmove','keydown','mousedown'].forEach(function(ev){window.addEventListener(ev,function(){userScrolled=true;},{passive:true});});
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll();});}},{passive:true});
  // ouvrir un chapitre depuis un titre = toujours au début ; la reprise se fait via les boutons « Reprendre »
  try{if('scrollRestoration' in history)history.scrollRestoration='manual';}catch(e){}
  function goStart(){if(location.hash==='#reprise'){var l=get(K.last,null);if(l&&l.f===page){window.scrollTo(0,l.y);toast('Lecture reprise');}else window.scrollTo(0,0);try{history.replaceState(null,'',location.pathname);}catch(e){}return;}
    if(!location.hash)window.scrollTo(0,0);else{var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView();}}
  goStart();window.addEventListener('pageshow',function(e){if(e.persisted)goStart();});
  onScroll();

  /* bookmarks */
  function bms(){return get(K.bm,[]);}
  function addBm(id,title){
    var b=bms();if(b.some(function(x){return x.f===page&&x.id===id;})){toast('Déjà dans vos marque-pages');return;}
    var sec=(document.title.split(' — ')[0]);
    b.unshift({f:page,id:id,t:title,s:sec,d:Date.now()});set(K.bm,b);toast('Marque-page ajouté');paintBm();
  }
  function paintBm(){var b=bms();$$('.bmk').forEach(function(x){x.classList.toggle('has',b.some(function(m){return m.f===page&&m.id===x.dataset.id;}));});}
  heads.forEach(function(h){var b=document.createElement('button');b.className='bmk';b.type='button';b.textContent='🔖';b.dataset.id=h.id;b.title='Ajouter un marque-page ici';b.setAttribute('aria-label','Marquer cette section');
    b.addEventListener('click',function(){addBm(h.id,h.textContent.replace('🔖','').trim());});h.appendChild(b);});
  paintBm();
  $('#bmAdd').addEventListener('click',function(){
    if(page==='index.html'){toggle('#bmPanel');return;}
    var c=currentHead();addBm(c?c.id:'',c?c.textContent.replace('🔖','').trim():document.title.split(' — ')[0]);});
  function renderBm(){
    var ul=$('#bmList'),b=bms(),l=get(K.last,null);ul.innerHTML='';
    $('#resume').innerHTML=l?'<a href="'+l.f+'#reprise">▶ Reprendre : '+esc(l.t||l.f)+'</a>':'';
    if(!b.length){ul.innerHTML='<li class="empty">Aucun marque-page pour l’instant. Touchez 🔖 pour marquer le passage en cours.</li>';return;}
    b.forEach(function(m,i){var li=document.createElement('li');
      li.innerHTML='<a href="'+m.f+(m.id?'#'+m.id:'')+'">'+esc(m.t)+'<small>'+esc(m.s)+' · '+new Date(m.d).toLocaleDateString('fr-FR')+'</small></a><button aria-label="Supprimer">✕</button>';
      li.querySelector('button').addEventListener('click',function(){var a=bms();a.splice(i,1);set(K.bm,a);renderBm();paintBm();});ul.appendChild(li);});
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  /* close nav on link click (mobile) */
  $$('.side a').forEach(function(a){a.addEventListener('click',closeNav);});
})();
/* === PWA === */
(function(){
  'use strict';
  var $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};
  function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},2400);}

  /* ---- service worker + état « hors connexion » ---- */
  var st=document.getElementById('offState');
  function showState(done,total,failed,complete){
    if(!st||!total)return;
    if(complete||done>=total){
      if(failed){st.className='off-state';st.textContent='⚠ '+failed+' fichier(s) non téléchargé(s) : rouvrez le site avec le réseau pour terminer.';}
      else{st.className='off-state ok';st.textContent='✓ Site entier disponible hors connexion';}
    }else{st.className='off-state';st.textContent='Téléchargement pour la lecture hors connexion… '+Math.floor(done*100/total)+' %';}
  }
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
    var sw=navigator.serviceWorker,hadCtl=!!sw.controller,reloaded=false,installing=false;
    sw.addEventListener('controllerchange',function(){if(hadCtl&&!reloaded){reloaded=true;location.reload();}});
    sw.addEventListener('message',function(e){var d=e.data||{};
      if(d.type==='sw-progress'){showState(d.done,d.total,d.failed,d.complete);if(d.complete)installing=false;}
      else if(d.type==='sw-status'&&!installing){showState(d.cached,d.total,d.total-d.cached,true);}});
    if(sw.startMessages)sw.startMessages();
    sw.register('sw.js').then(function(reg){
      if(reg.installing||reg.waiting){installing=true;showState(0,1);}
      var ask=function(){if(sw.controller)sw.controller.postMessage({type:'sw-status'});else if(reg.active)reg.active.postMessage({type:'sw-status'});};
      ask();sw.addEventListener('controllerchange',ask);
    }).catch(function(){if(st)st.textContent='';});
  }

  /* ---- bouton « Installer l'application » ---- */
  var btns=$$('[data-install]');
  var mq=function(m){return window.matchMedia&&matchMedia(m).matches;};
  function standalone(){return mq('(display-mode: standalone)')||mq('(display-mode: fullscreen)')||mq('(display-mode: minimal-ui)')||navigator.standalone===true;}
  var ua=navigator.userAgent||'';
  var isIOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var chromium=('BeforeInstallPromptEvent' in window)||('onbeforeinstallprompt' in window);
  var deferred=null,offered=false,installed=false;
  function refresh(){
    var show=!installed&&!standalone()&&(isIOS||!chromium||offered);
    btns.forEach(function(b){b.hidden=!show;});
    $$('.c-install').forEach(function(c){c.hidden=!show;});
  }
  function markInstalled(){
    installed=true;deferred=null;refresh();
    var box=document.querySelector('.c-install');
    if(box&&!document.querySelector('.pwa-done')){var p=document.createElement('p');p.className='pwa-done';p.textContent='✓ Application installée';box.parentNode.insertBefore(p,box.nextSibling);}
    toast('✓ Application installée');
  }
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;offered=true;installed=false;refresh();});
  window.addEventListener('appinstalled',markInstalled);
  if(window.matchMedia)try{matchMedia('(display-mode: standalone)').addEventListener('change',refresh);}catch(e){}

  var SHARE='<svg class="pwa-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1h-2"/><path d="M12 15V3M8 7l4-4 4 4"/></svg>';
  var ADD='<svg class="pwa-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
  var lastFocus=null;
  function closeDlg(){var o=document.querySelector('.pwa-ov');if(o)o.remove();document.removeEventListener('keydown',onKey,true);if(lastFocus)lastFocus.focus();}
  function onKey(e){if(e.key==='Escape'){e.stopPropagation();closeDlg();}}
  function openDlg(html){
    closeDlg();lastFocus=document.activeElement;
    var o=document.createElement('div');o.className='pwa-ov';
    o.innerHTML='<div class="pwa-dlg" role="dialog" aria-modal="true" aria-labelledby="pwaT">'+html+'<button type="button" class="pwa-ok">Compris</button></div>';
    o.addEventListener('click',function(e){if(e.target===o)closeDlg();});
    o.querySelector('.pwa-ok').addEventListener('click',closeDlg);
    document.body.appendChild(o);document.addEventListener('keydown',onKey,true);o.querySelector('.pwa-ok').focus();
  }
  function helpIOS(){openDlg('<h2 id="pwaT">Installer l’application</h2><p>Sur iPhone et iPad, l’installation se fait depuis le navigateur&nbsp;:</p><ol>'
    +'<li>Touchez l’icône <strong>Partager</strong> '+SHARE+' (carré avec une flèche vers le haut), en bas de l’écran sur iPhone, en haut sur iPad.</li>'
    +'<li>Choisissez <strong>« Sur l’écran d’accueil »</strong> '+ADD+' (faites défiler la liste si besoin).</li>'
    +'<li>Touchez <strong>« Ajouter »</strong>.</li></ol><p>L’application apparaît alors sur votre écran d’accueil et se lit hors connexion.</p>');}
  function helpOther(){openDlg('<h2 id="pwaT">Installer l’application</h2><p>Ouvrez le menu du navigateur (<strong>⋮</strong> ou <strong>☰</strong>), puis choisissez <strong>« Installer l’application »</strong>, <strong>« Installer »</strong> ou <strong>« Ajouter à l’écran d’accueil »</strong>.</p>'
    +'<p>Sur Safari pour Mac&nbsp;: menu <strong>Fichier › Ajouter au Dock</strong>.</p><p>Si votre navigateur ne propose aucune de ces options (par exemple Firefox sur ordinateur), ouvrez le site dans Chrome ou Edge pour l’installer.</p>');}
  btns.forEach(function(b){b.addEventListener('click',function(){
    if(deferred){var ev=deferred;deferred=null;ev.prompt();
      if(ev.userChoice)ev.userChoice.then(function(c){if(c&&c.outcome==='accepted')markInstalled();else refresh();}).catch(refresh);}
    else if(isIOS)helpIOS();
    else helpOther();
  });});
  refresh();
})();
