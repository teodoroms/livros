(function(){
 if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){});}
 var deferred=null;
 var standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone;
 if(standalone)return;
 var btn=document.createElement('button');
 btn.type='button';btn.id='btn-instalar-loja';
 btn.textContent='Instalar Livros do Teodoro na tela do celular';
 btn.setAttribute('style','position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#087f3f;color:#fff;border:0;border-radius:14px;padding:15px 16px;font-size:17px;font-weight:700;box-shadow:0 6px 24px rgba(0,0,0,.28);cursor:pointer');
 btn.hidden=true;document.body.appendChild(btn);
 function show(){btn.hidden=false;}
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;show();});
 setTimeout(show,2500);
 btn.addEventListener('click',function(){
   if(deferred){deferred.prompt();deferred.userChoice.then(function(c){if(c.outcome==='accepted')btn.hidden=true;deferred=null;});}
   else{window.location.href='instalar.html';}
 });
 window.addEventListener('appinstalled',function(){btn.hidden=true;});
})();
