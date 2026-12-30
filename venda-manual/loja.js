(function(){
"use strict";
var menuBtn=document.querySelector(".menu-btn"),menu=document.querySelector(".menu");
if(menuBtn&&menu){menuBtn.addEventListener("click",function(){var aberto=menu.classList.toggle("aberto");menuBtn.setAttribute("aria-expanded",aberto);});}
function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function dist(a,b){if(Math.abs(a.length-b.length)>2)return 99;var d=[],i,j;for(i=0;i<=b.length;i++)d[i]=[i];for(j=0;j<=a.length;j++)d[0][j]=j;for(i=1;i<=b.length;i++)for(j=1;j<=a.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[b.length][a.length];}
var input=document.getElementById("busca"),grid=document.getElementById("grade"),res=document.getElementById("resultado"),ordem=document.getElementById("ordem");
if(!input||!grid)return;
var cards=[].slice.call(grid.querySelectorAll(".card")),categoria="todas";
function casa(card,q){
 if(categoria!=="todas"&&card.dataset.categoria!==categoria)return false;
 if(!q)return true;
 var texto=norm(card.dataset.busca+" "+card.textContent),palavras=texto.split(/[^a-z0-9]+/);
 return norm(q).split(/\s+/).filter(Boolean).every(function(termo){
  if(texto.indexOf(termo)>-1)return true;
  return palavras.some(function(p){return p.length>3&&dist(termo,p)<=(termo.length>6?2:1);});
 });
}
function aplicar(){
 var q=input.value.trim(),visiveis=0;
 cards.forEach(function(c){var ok=casa(c,q);c.classList.toggle("oculto",!ok);if(ok)visiveis++;});
 if(res)res.textContent=visiveis===cards.length?cards.length+" livros":visiveis+" livro(s) encontrado(s)"+(q?' para "'+q+'"':"");
 var url=new URL(location.href);if(q)url.searchParams.set("q",q);else url.searchParams.delete("q");history.replaceState(null,"",url);
}
input.addEventListener("input",aplicar);
document.querySelectorAll(".filtros button[data-cat]").forEach(function(b){b.addEventListener("click",function(){
 document.querySelectorAll(".filtros button[data-cat]").forEach(function(x){x.classList.remove("ativo");});
 b.classList.add("ativo");categoria=b.dataset.cat;aplicar();});});
if(ordem)ordem.addEventListener("change",function(){
 var v=ordem.value,ordenados=cards.slice();
 if(v==="menor")ordenados.sort(function(a,b){return a.dataset.preco-b.dataset.preco;});
 if(v==="maior")ordenados.sort(function(a,b){return b.dataset.preco-a.dataset.preco;});
 if(v==="nome")ordenados.sort(function(a,b){return a.dataset.titulo.localeCompare(b.dataset.titulo,"pt-BR");});
 ordenados.forEach(function(c){grid.appendChild(c);});});
var inicial=new URLSearchParams(location.search).get("q");if(inicial)input.value=inicial;
aplicar();
})();
