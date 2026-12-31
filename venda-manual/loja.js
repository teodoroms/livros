(function(){
"use strict";
var menuBtn=document.querySelector(".menu-btn"),menu=document.querySelector(".menu");
if(menuBtn&&menu){menuBtn.addEventListener("click",function(){var a=menu.classList.toggle("aberto");menuBtn.setAttribute("aria-expanded",a);});}
var marca=document.querySelector(".marca");if(marca&&menuBtn&&menu){marca.addEventListener("click",function(e){var fs=parseFloat(getComputedStyle(marca).fontSize)||16;if(e.offsetX<fs*4.6){e.preventDefault();menuBtn.click();}});}
function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function dist(a,b){if(Math.abs(a.length-b.length)>2)return 99;var d=[],i,j;for(i=0;i<=b.length;i++)d[i]=[i];for(j=0;j<=a.length;j++)d[0][j]=j;for(i=1;i<=b.length;i++)for(j=1;j<=a.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[b.length][a.length];}
var SIN={"sacole":"geladinho","dindin":"geladinho","chupchup":"geladinho","docinho":"brigadeiro","mata":"mateiro bushcraft floresta","floresta":"mateiro bushcraft mata","sobrevivencia":"mateiro bushcraft","clt":"trabalho direitos","doce":"brigadeiro geladinho confeitaria","festa":"brigadeiro geladinho eventos","vender":"negocio lucro preco","preco":"custo lucro negocio"};
var input=document.getElementById("busca"),form=document.getElementById("form-busca")||(input&&input.form),btn=document.getElementById("btn-buscar"),grid=document.getElementById("grade"),res=document.getElementById("resultado");
if(!input||!grid)return;
var cards=[].slice.call(grid.querySelectorAll(".card")),categoria="todas",indice={},POR_PAGINA=12,limite=POR_PAGINA,btnMais=document.getElementById("btn-mais");
if(window.BUSCA_INDICE&&window.BUSCA_INDICE.itens){window.BUSCA_INDICE.itens.forEach(function(i){indice[i.codigo]=i.termos;});}
cards.forEach(function(c){var cod=c.dataset.codigo||"";c._texto=norm((indice[cod]||"")+" "+(c.dataset.busca||"")+" "+cod+" "+c.textContent);c._palavras=c._texto.split(" ");});
function casa(card,q){
 if(categoria!=="todas"&&card.dataset.categoria!==categoria)return false;
 var termos=norm(q).split(" ").filter(Boolean);if(!termos.length)return true;
 return termos.every(function(t){
  var alvos=[t];if(SIN[t])alvos=alvos.concat(SIN[t].split(" "));
  return alvos.some(function(a){
   if(card._texto.indexOf(a)>-1)return true;
   if(a.length<4)return false;
   return card._palavras.some(function(p){return p.length>3&&dist(a,p)<=(a.length>6?2:1);});
  });
 });
}
function aplicar(rolar){
 var q=input.value.trim(),vis=0,primeiro=null,mostrados=0;
 cards.forEach(function(c){var ok=casa(c,q);if(ok)vis++;var mostrar=ok&&mostrados<limite;if(mostrar)mostrados++;c.classList.toggle("oculto",!mostrar);c.hidden=!mostrar;if(mostrar&&!primeiro)primeiro=c;});
 if(btnMais){var restam=vis-mostrados;btnMais.hidden=restam<=0;btnMais.textContent="Mostrar mais livros ("+restam+" restantes)";}
 if(res)res.textContent=!q&&categoria==="todas"?("Mostrando "+mostrados+" de "+cards.length+" livros"):(vis?vis+" livro(s) encontrado(s)"+(q?' para "'+q+'"':"")+" — mostrando "+mostrados:'Nenhum livro encontrado para "'+q+'". Tente: geladinho, brigadeiro, arroz, mata ou o código do livro.');
 try{var url=new URL(location.href);if(q)url.searchParams.set("q",q);else url.searchParams.delete("q");history.replaceState(null,"",url);}catch(e){}
 if(rolar){var alvo=res||primeiro||grid;if(alvo)alvo.scrollIntoView({behavior:"smooth",block:"start"});}
 return vis;
}
input.addEventListener("input",function(){limite=POR_PAGINA;aplicar(false);});
if(btnMais)btnMais.addEventListener("click",function(){limite+=POR_PAGINA;aplicar(false);});
input.addEventListener("search",function(){aplicar(true);});
if(form)form.addEventListener("submit",function(e){e.preventDefault();aplicar(true);});
if(btn)btn.addEventListener("click",function(e){e.preventDefault();aplicar(true);});
document.querySelectorAll(".filtros button[data-cat]").forEach(function(b){b.addEventListener("click",function(){
 document.querySelectorAll(".filtros button[data-cat]").forEach(function(x){x.classList.remove("ativo");x.setAttribute("aria-pressed","false");});
 b.classList.add("ativo");b.setAttribute("aria-pressed","true");categoria=b.dataset.cat;limite=POR_PAGINA;aplicar(false);});});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&menu&&menu.classList.contains("aberto")){menu.classList.remove("aberto");if(menuBtn)menuBtn.setAttribute("aria-expanded","false");}
 if(e.key==="/"&&document.activeElement!==input&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();input.focus();}
});
var inicial=new URLSearchParams(location.search).get("q");if(inicial)input.value=inicial;
aplicar(false);
window.BUSCA_LOJA={aplicar:aplicar,total:cards.length,indexados:Object.keys(indice).length};
})();

/* Musica de fundo da Livraria do Theo (pedido 30/12): o navegador nao deixa
   tocar sozinho ao entrar; comeca no primeiro toque/clique/tecla da visita.
   O arquivo de audio (musica-dados.js) so e baixado nesse momento, entao a
   pagina abre leve. Botao flutuante silencia/liga e a escolha fica guardada. */
(function(){
"use strict";
var scriptAtual=document.currentScript;
var base=scriptAtual&&scriptAtual.src?scriptAtual.src.replace(/loja\.js(\?.*)?$/,""):"";
var audio=null,carregando=false,querTocar=false;
var silenciado=false;
try{silenciado=localStorage.getItem("theo-musica")==="off";}catch(e){}
var btn=document.createElement("button");
btn.type="button";btn.id="btn-musica";btn.className="btn-musica";
document.body.appendChild(btn);
function rotulo(){
  var tocando=audio&&!audio.paused;
  btn.textContent=tocando?"♪ Silenciar":"♪ Música";
  btn.setAttribute("aria-label",tocando?"Silenciar a música de fundo":"Ligar a música de fundo");
  btn.setAttribute("aria-pressed",tocando?"true":"false");
}
function fade(alvo){
  if(!audio)return;
  var passo=alvo>audio.volume?0.02:-0.04;
  var t=setInterval(function(){
    var v=audio.volume+passo;
    if((passo>0&&v>=alvo)||(passo<0&&v<=alvo)){audio.volume=Math.max(0,Math.min(1,alvo));clearInterval(t);}
    else audio.volume=v;
  },90);
}
function tocar(){
  if(!audio||silenciado)return;
  audio.volume=0;
  var p=audio.play();
  if(p&&p.then)p.then(function(){fade(0.35);rotulo();}).catch(function(){rotulo();});
  else{fade(0.35);rotulo();}
}
function carregar(cb){
  if(audio){cb();return;}
  if(carregando){querTocar=true;return;}
  carregando=true;querTocar=true;
  var s=document.createElement("script");
  s.src=base+"musica-dados.js";
  s.onload=function(){
    carregando=false;
    if(window.THEO_MUSICA){audio=new Audio(window.THEO_MUSICA);audio.loop=true;audio.preload="auto";}
    if(querTocar)cb();
  };
  s.onerror=function(){carregando=false;rotulo();};
  document.head.appendChild(s);
}
function primeiroToque(e){
  if(silenciado)return;
  if(e&&e.target===btn)return;
  carregar(tocar);
}
document.addEventListener("pointerdown",primeiroToque,{once:true});
document.addEventListener("keydown",primeiroToque,{once:true});
btn.addEventListener("click",function(){
  if(audio&&!audio.paused){
    silenciado=true;try{localStorage.setItem("theo-musica","off");}catch(e){}
    audio.pause();rotulo();
  }else{
    silenciado=false;try{localStorage.setItem("theo-musica","on");}catch(e){}
    carregar(tocar);
  }
});
document.addEventListener("visibilitychange",function(){
  if(!audio)return;
  if(document.hidden){if(!audio.paused){audio.dataset.retomar="1";audio.pause();}}
  else if(audio.dataset.retomar==="1"&&!silenciado){audio.dataset.retomar="";audio.play().catch(function(){});}
});
rotulo();
})();
