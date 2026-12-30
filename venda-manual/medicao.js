/* Medição privada, sem cookies. Ativa quando houver código Umami/GoatCounter.
   Preencher UMAMI_WEBSITE_ID ou GOATCOUNTER_CODIGO após criar conta gratuita.
   Sem código, nada sai do aparelho. Cliques marcados com data-medicao. */
(function(){"use strict";
var UMAMI_WEBSITE_ID="",GOATCOUNTER_CODIGO="";
if(navigator.doNotTrack==="1")return;
function evento(nome){try{
 if(window.umami&&UMAMI_WEBSITE_ID)window.umami.track(nome);
 if(window.goatcounter&&GOATCOUNTER_CODIGO)window.goatcounter.count({path:"evento/"+nome,event:true});
}catch(e){}}
if(UMAMI_WEBSITE_ID){var s=document.createElement("script");s.defer=true;s.src="https://cloud.umami.is/script.js";s.dataset.websiteId=UMAMI_WEBSITE_ID;document.head.appendChild(s);}
if(GOATCOUNTER_CODIGO){var g=document.createElement("script");g.async=true;g.src="//gc.zgo.at/count.js";g.dataset.goatcounter="https://"+GOATCOUNTER_CODIGO+".goatcounter.com/count";document.head.appendChild(g);}
document.addEventListener("click",function(e){var a=e.target.closest("a");if(!a)return;
 var nome=a.dataset.medicao||(a.href.indexOf("pag.ae")>-1?"clique-comprar":a.href.indexOf("wa.me")>-1?"clique-whatsapp":"");
 if(nome)evento(nome);});
})();
