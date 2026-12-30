"use strict";
const CHAVE="brigadeiro-studio-v1";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const moeda=v=>"R$ "+(Number(v)||0).toFixed(2).replace(".",",");
const hoje=()=>new Date().toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const diasAte=d=>Math.round((new Date(d+"T12:00")-new Date(hoje()+"T12:00"))/864e5);

const MODULOS=[
 ["receitas","Receitas","Fichas, rendimento e ponto perfeito"],
 ["producao","Produção","Lotes, tarefas e padronização"],
 ["decoracao","Decoração","Coberturas, forminhas e caixas"],
 ["estoque","Estoque","Ingredientes, mínimo e compras"],
 ["validade","Validade","Lotes, vencimento e alertas"],
 ["encomendas","Encomendas","Pedidos, datas e entregas"],
 ["clientes","Clientes","Contatos e preferências"],
 ["financeiro","Financeiro","Entradas, saídas e lucro"],
 ["etiquetas","Etiquetas","Rótulo para imprimir"],
 ["catalogo","Catálogo","Produtos para divulgar"],
 ["marketing","Marketing","Textos e datas de campanha"],
 ["conservacao","Conservação","Geladeira, freezer e transporte"],
 ["problemas","Problemas","Massa mole, dura, açucarada…"]
];

function vazio(){return{receitas:[],producao:[],estoque:[],lotes:[],encomendas:[],clientes:[],financeiro:[],catalogo:[],decoracoes:[]};}
let db;
try{db=Object.assign(vazio(),JSON.parse(localStorage.getItem(CHAVE)||"{}"));}catch(e){db=vazio();}
function salvar(){localStorage.setItem(CHAVE,JSON.stringify(db));resumo();}
function add(col,obj){obj.id=uid();db[col].unshift(obj);salvar();}
function remover(col,id){db[col]=db[col].filter(x=>x.id!==id);salvar();abrir(atual);}

function exemplos(){
 db.receitas=[{id:uid(),nome:"Brigadeiro tradicional",rendimento:"25 un de 15 g",ingredientes:"395 g leite condensado\n30 g chocolate 50%\n20 g manteiga",preparo:"Mexer em fogo baixo até desgrudar do fundo. Esfriar, enrolar e passar no granulado.",ponto:"Enrolar"},
 {id:uid(),nome:"Brigadeiro de pistache",rendimento:"25 un de 15 g",ingredientes:"395 g leite condensado\n40 g pasta de pistache\n20 g manteiga\n100 g pistache picado",preparo:"Ponto de enrolar, descansar 6 h, enrolar no pistache picado.",ponto:"Enrolar"}];
 db.estoque=[{id:uid(),item:"Leite condensado 395 g",qtd:12,un:"un",minimo:6,preco:6.5},
 {id:uid(),item:"Chocolate 50% 500 g",qtd:2,un:"pacote",minimo:2,preco:18},
 {id:uid(),item:"Forminha nº 5",qtd:80,un:"un",minimo:200,preco:0.08}];
 db.lotes=[{id:uid(),produto:"Brigadeiro tradicional",fabricacao:hoje(),validade:new Date(Date.now()+5*864e5).toISOString().slice(0,10),qtd:50}];
 db.clientes=[{id:uid(),nome:"Maria (exemplo)",whats:"",preferencia:"Caixa de 12, pistache e tradicional"}];
 db.encomendas=[{id:uid(),cliente:"Maria (exemplo)",produto:"Caixa 12 brigadeiros",qtd:2,entrega:new Date(Date.now()+2*864e5).toISOString().slice(0,10),valor:70,status:"Confirmada"}];
 db.financeiro=[{id:uid(),tipo:"Entrada",descricao:"Venda caixa 12 (exemplo)",valor:35,data:hoje()},
 {id:uid(),tipo:"Saída",descricao:"Leite condensado (exemplo)",valor:39,data:hoje()}];
 db.catalogo=[{id:uid(),nome:"Caixa 12 brigadeiros gourmet",preco:35,descricao:"Sabores a escolher, forminha dourada, caixa presenteável."},
 {id:uid(),nome:"Cento tradicional 15 g",preco:120,descricao:"Para festa, encomenda com 3 dias de antecedência."}];
 db.producao=[{id:uid(),tarefa:"Produzir 100 tradicionais 15 g",data:hoje(),status:"A fazer"}];
 salvar();abrir(atual);
 $("#msgBackup").textContent="Exemplos carregados. Apague os que não quiser.";
}

function resumo(){
 const vencendo=db.lotes.filter(l=>diasAte(l.validade)<=2);
 const baixo=db.estoque.filter(e=>Number(e.qtd)<=Number(e.minimo));
 const abertas=db.encomendas.filter(e=>e.status!=="Entregue"&&e.status!=="Cancelada");
 const entradas=db.financeiro.filter(f=>f.tipo==="Entrada").reduce((s,f)=>s+Number(f.valor||0),0);
 const saidas=db.financeiro.filter(f=>f.tipo==="Saída").reduce((s,f)=>s+Number(f.valor||0),0);
 $("#resumo").innerHTML=[
  [abertas.length,"encomendas abertas"],[db.receitas.length,"receitas salvas"],
  [baixo.length,"itens em falta no estoque"],[vencendo.length,"lotes vencendo"],
  [moeda(entradas-saidas),"saldo registrado"]
 ].map(x=>`<div class="resumo-item"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("");
 let a="";
 vencendo.forEach(l=>{const d=diasAte(l.validade);a+=`<div class="alerta ${d<0?"ruim":""}">⚠ Lote <b>${esc(l.produto)}</b> ${d<0?"venceu há "+(-d)+" dia(s)":d===0?"vence hoje":"vence em "+d+" dia(s)"} (${esc(l.validade)}).</div>`;});
 baixo.forEach(e=>a+=`<div class="alerta">🛒 Estoque baixo: <b>${esc(e.item)}</b> — tem ${esc(e.qtd)} ${esc(e.un)}, mínimo ${esc(e.minimo)}.</div>`);
 abertas.filter(e=>diasAte(e.entrega)<=1).forEach(e=>a+=`<div class="alerta">📦 Entrega próxima: <b>${esc(e.cliente)}</b> — ${esc(e.produto)} em ${esc(e.entrega)}.</div>`);
 $("#alertas").innerHTML=a;
}

function campo(rotulo,nome,tipo="text",extra=""){return `<label>${rotulo}<input name="${nome}" type="${tipo}" ${extra}></label>`;}
function area(rotulo,nome){return `<label>${rotulo}<textarea name="${nome}"></textarea></label>`;}
function selecao(rotulo,nome,ops){return `<label>${rotulo}<select name="${nome}">${ops.map(o=>`<option>${esc(o)}</option>`).join("")}</select></label>`;}
function form(id,campos,botao){return `<form class="grade" id="${id}">${campos}<div><button type="submit">${botao}</button></div></form>`;}
function ligarForm(id,fn){const f=$("#"+id);if(f)f.onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(f)));};}
function lista(col,render){
 if(!db[col].length)return `<p class="dica">Nada cadastrado ainda.</p>`;
 return `<div class="lista">`+db[col].map(x=>`<div class="item">${render(x)}<div class="acoes"><button class="perigo" data-del="${col}:${x.id}">Apagar</button></div></div>`).join("")+`</div>`;
}
const PONTOS={"Colher":"Cai da colher em fita grossa, ainda mole. Tire do fogo antes de desgrudar.","Copinho":"Um pouco mais firme que colher: forma montinho e não escorre.","Recheio":"Desgruda levemente do fundo e cai em blocos macios.","Enrolar":"Desgruda totalmente do fundo, massa lisa e brilhante. Descansar antes de enrolar.","Cobertura de bolo":"Ponto de colher firme: escorre devagar e cobre sem escorrer todo."};

const TELAS={
receitas(){return `<img class="foto-modulo" src="imagens/ingredientes.svg" alt="Ingredientes de brigadeiro" loading="lazy">
<h2>Receitas e ponto perfeito</h2>
<label>Qual ponto você quer?<select id="pontoSel">${Object.keys(PONTOS).map(p=>`<option>${p}</option>`).join("")}</select></label>
<p class="alerta" id="pontoTxt"></p>
${form("fReceita",campo("Nome da receita","nome","text","required")+campo("Rendimento","rendimento")+selecao("Ponto","ponto",Object.keys(PONTOS))+area("Ingredientes (um por linha)","ingredientes")+area("Modo de preparo","preparo"),"Salvar receita")}
${lista("receitas",r=>`<h3>${esc(r.nome)}</h3><span class="selo">${esc(r.ponto)}</span> <span class="selo">${esc(r.rendimento)}</span><p><b>Ingredientes:</b><br>${esc(r.ingredientes).replace(/\n/g,"<br>")}</p><p><b>Preparo:</b> ${esc(r.preparo)}</p>`)}`;},
producao(){return `<h2>Produção e padronização</h2>
<p class="dica">Planeje lotes e tarefas. Peso padrão: festa 15 g, gourmet 20 g, presente 25 g. Use balança: mesmo peso, mesmo tamanho.</p>
${form("fProd",campo("Tarefa / lote","tarefa","text","required")+campo("Data","data","date")+selecao("Status","status",["A fazer","Fazendo","Pronto"]), "Adicionar tarefa")}
${lista("producao",p=>`<h3>${esc(p.tarefa)}</h3><span class="selo ${p.status==="Pronto"?"verde":""}">${esc(p.status)}</span> <span class="selo">${esc(p.data)}</span>`)}`;},
decoracao(){const massas=["Tradicional","Branco","Pistache","Café","Limão","Maracujá","Paçoca","Churros","Caramelo salgado","Doce de leite"];
const cob=["Granulado belga","Raspas de chocolate","Pistache picado","Coco queimado","Açúcar cristal colorido","Confeito perolado","Castanha triturada","Pó dourado comestível","Flor comestível"];
const forminhas=["Papel nº 5 branca","Dourada metalizada","Prata metalizada","Rosé gold","Pétalas colorida","Estampada festa"];
return `<img class="foto-modulo" src="imagens/gourmet.svg" alt="Brigadeiros gourmet decorados" loading="lazy">
<h2>Decoração, forminhas e caixas</h2>
<form class="grade" id="fDecora">${selecao("Massa","massa",massas)}${selecao("Cobertura","cobertura",cob)}${selecao("Forminha","forminha",forminhas)}${selecao("Caixa","caixa",["4 doces","6 doces","9 doces","12 doces","24 doces","Cento festa"])}<div><button type="submit">Montar combinação</button></div></form>
<p class="alerta" id="decoraTxt">Escolha e toque em montar. Combinação boa: contraste de cor entre massa, cobertura e forminha.</p>
${lista("decoracoes",d=>`<h3>${esc(d.massa)} + ${esc(d.cobertura)}</h3><p>Forminha ${esc(d.forminha)} • Caixa ${esc(d.caixa)}</p>`)}`;},
estoque(){return `<h2>Estoque e compras</h2>
${form("fEstoque",campo("Item","item","text","required")+campo("Quantidade","qtd","number","step=any min=0")+campo("Unidade","un")+campo("Estoque mínimo","minimo","number","step=any min=0")+campo("Preço pago (R$)","preco","number","step=0.01 min=0"),"Salvar item")}
<div class="acoes"><button id="btnCompras" class="claro">Gerar lista de compras</button></div>
<p class="alerta" id="comprasTxt" hidden></p>
${lista("estoque",e=>`<h3>${esc(e.item)}</h3><span class="selo ${Number(e.qtd)<=Number(e.minimo)?"vermelho":"verde"}">${esc(e.qtd)} ${esc(e.un)}</span> <span class="selo">mínimo ${esc(e.minimo)}</span> <span class="selo">${moeda(e.preco)}</span>`)}`;},
validade(){return `<h2>Validade e lotes</h2>
<p class="dica">Validade depende da receita, higiene, embalagem e temperatura. Defina por teste próprio e boas práticas — não só pelo cheiro.</p>
${form("fLote",campo("Produto","produto","text","required")+campo("Fabricação","fabricacao","date")+campo("Validade","validade","date","required")+campo("Quantidade","qtd","number","min=0"),"Salvar lote")}
${lista("lotes",l=>{const d=diasAte(l.validade);return `<h3>${esc(l.produto)}</h3><span class="selo ${d<0?"vermelho":d<=2?"":"verde"}">${d<0?"vencido":d===0?"vence hoje":"faltam "+d+" dia(s)"}</span><p>Fabricado ${esc(l.fabricacao)} • validade ${esc(l.validade)} • ${esc(l.qtd)} un</p>`;})}`;},
encomendas(){return `<img class="foto-modulo" src="imagens/caixas.svg" alt="Caixas de brigadeiros para entrega" loading="lazy">
<h2>Encomendas</h2>
${form("fEnc",campo("Cliente","cliente","text","required")+campo("Produto","produto","text","required")+campo("Quantidade","qtd","number","min=1 value=1")+campo("Entrega","entrega","date")+campo("Valor (R$)","valor","number","step=0.01 min=0")+selecao("Status","status",["Confirmada","Produzindo","Pronta","Entregue","Cancelada"]),"Salvar encomenda")}
${lista("encomendas",e=>`<h3>${esc(e.cliente)} — ${esc(e.produto)}</h3><span class="selo ${e.status==="Entregue"?"verde":""}">${esc(e.status)}</span> <span class="selo">${esc(e.qtd)}x</span> <span class="selo">${moeda(e.valor)}</span><p>Entrega: ${esc(e.entrega)}</p>`)}`;},
clientes(){return `<h2>Clientes</h2>
${form("fCli",campo("Nome","nome","text","required")+campo("WhatsApp (só números com DDD)","whats","tel")+area("Preferências e observações","preferencia"),"Salvar cliente")}
${lista("clientes",c=>`<h3>${esc(c.nome)}</h3><p>${esc(c.preferencia)}</p>${c.whats?`<div class="acoes"><a class="botao claro" target="_blank" rel="noopener" href="https://wa.me/55${esc(c.whats.replace(/\D/g,""))}">Chamar no WhatsApp</a></div>`:""}`)}`;},
financeiro(){const en=db.financeiro.filter(f=>f.tipo==="Entrada").reduce((s,f)=>s+Number(f.valor||0),0);
const sa=db.financeiro.filter(f=>f.tipo==="Saída").reduce((s,f)=>s+Number(f.valor||0),0);
const max=Math.max(en,sa,1);
return `<h2>Financeiro</h2>
<p>Entradas <b>${moeda(en)}</b></p><div class="barra"><i style="width:${en/max*100}%"></i></div>
<p>Saídas <b>${moeda(sa)}</b></p><div class="barra"><i style="width:${sa/max*100}%;background:#a11"></i></div>
<p>Saldo: <b>${moeda(en-sa)}</b> <span class="dica">(custo e preço do cento: use a <a href="../calculadora-brigadeiros/">calculadora</a>)</span></p>
${form("fFin",selecao("Tipo","tipo",["Entrada","Saída"])+campo("Descrição","descricao","text","required")+campo("Valor (R$)","valor","number","step=0.01 min=0 required")+campo("Data","data","date"),"Lançar")}
${lista("financeiro",f=>`<h3>${esc(f.descricao)}</h3><span class="selo ${f.tipo==="Entrada"?"verde":"vermelho"}">${esc(f.tipo)} ${moeda(f.valor)}</span> <span class="selo">${esc(f.data)}</span>`)}`;},
etiquetas(){return `<h2>Etiquetas para imprimir</h2>
<form class="grade" id="fEtiq">${campo("Nome do produto","nome","text","required value='Brigadeiro gourmet'")+campo("Ingredientes","ingredientes")+campo("Alergênicos","alergenicos","text","value='Contém leite. Pode conter castanhas.'")+campo("Fabricação","fabricacao","date")+campo("Validade","validade","date")+campo("Peso líquido","peso")+campo("Quem fez / contato","contato")}<div><button type="submit">Montar etiqueta</button> <button type="button" class="claro" onclick="window.print()">Imprimir</button></div></form>
<div class="etiqueta" id="etiq"><b>Brigadeiro gourmet</b><p>Preencha e toque em montar.</p></div>`;},
catalogo(){return `<h2>Catálogo para divulgar</h2>
${form("fCat",campo("Produto","nome","text","required")+campo("Preço (R$)","preco","number","step=0.01 min=0")+area("Descrição","descricao"),"Salvar produto")}
<div class="acoes"><button id="btnCatalogo" class="claro">Copiar catálogo para WhatsApp</button></div>
<p class="dica" id="catMsg"></p>
${lista("catalogo",c=>`<h3>${esc(c.nome)}</h3><span class="selo">${moeda(c.preco)}</span><p>${esc(c.descricao)}</p>`)}`;},
marketing(){const datas=[["Páscoa","Caixa presenteável e sabores de chocolate nobre"],["Dia das Mães","Caixa de luxo com cartão"],["Dia dos Namorados","Caixa 9 doces romântica"],["Festa Junina","Paçoca, amendoim e churros"],["Dia das Crianças","Coloridos e mini brigadeiros"],["Natal","Caixa dourada e sabores de especiarias"],["Ano Novo","Branco, dourado e prata"]];
return `<h2>Marketing e datas doces</h2>
<form class="grade" id="fMkt">${selecao("Data / campanha","data",datas.map(d=>d[0]))}${campo("Produto em destaque","produto","text","value='Caixa 12 brigadeiros gourmet'")}${campo("Preço (R$)","preco","number","step=0.01")}<div><button type="submit">Gerar texto de divulgação</button></div></form>
<p class="alerta" id="mktTxt">O texto sai pronto para copiar e colar no WhatsApp, Instagram ou Facebook.</p>
<table><tr><th>Data</th><th>Ideia</th></tr>${datas.map(d=>`<tr><td>${esc(d[0])}</td><td>${esc(d[1])}</td></tr>`).join("")}</table>`;},
conservacao(){return `<h2>Conservação e segurança</h2>
<label>Onde vai guardar?<select id="consSel"><option>Temperatura ambiente</option><option>Geladeira</option><option>Freezer</option><option>Transporte em dia quente</option></select></label>
<p class="alerta" id="consTxt"></p>
<ul>
<li>Caixa fechada, longe de sol e de cheiro forte (absorve odor).</li>
<li>Geladeira resseca e condensa: retire 30 min antes de servir, caixa ainda fechada.</li>
<li>Fruta fresca e recheio cremoso pedem geladeira e validade menor.</li>
<li>Higiene: mãos, bancada, luvas para enrolar, utensílios limpos.</li>
<li>Validade real só com teste da sua receita, embalagem e temperatura.</li>
</ul>`;},
problemas(){const probs={
"Massa mole, não enrola":"Cozinhou pouco ou creme de leite demais. Volte ao fogo baixo mexendo até desgrudar; na próxima, reduza líquido.",
"Massa dura e seca":"Passou do ponto. Misture 1 colher de creme de leite morno; na próxima tire antes e descanse coberta.",
"Açucarada / cristalizada":"Fogo alto ou mexeu depois de fria. Use fogo baixo, glucose ajuda, não raspe cristal da borda para dentro.",
"Grudando na mão":"Massa morna ou ponto mole. Esfrie bem, unte levemente a mão ou use luva; pese com balança.",
"Rachando depois de enrolar":"Massa seca ou cobertura fina. Ajuste creme de leite e enrole com cobertura generosa.",
"Sem brilho":"Chocolate fraco ou cozimento curto. Chocolate 50%+ e ponto certo dão brilho; manteiga no fim ajuda.",
"Empelotou":"Ingrediente frio de uma vez. Peneire o chocolate e misture antes de ir ao fogo.",
"Queimou no fundo":"Panela fina e fogo alto. Panela de fundo grosso, fogo baixo, mexer sem parar raspando o fundo."};
return `<h2>Problemas: diagnóstico rápido</h2>
<label>Qual o problema?<select id="probSel">${Object.keys(probs).map(p=>`<option>${esc(p)}</option>`).join("")}</select></label>
<p class="alerta" id="probTxt"></p>
<p class="dica">Erros que mais prejudicam: fogo alto, panela fina, não pesar, tirar antes do ponto e enrolar morno.</p>`;}
};

const PROBS={
"Massa mole, não enrola":"Cozinhou pouco ou creme de leite demais. Volte ao fogo baixo mexendo até desgrudar; na próxima, reduza líquido.",
"Massa dura e seca":"Passou do ponto. Misture 1 colher de creme de leite morno; na próxima tire antes e descanse coberta.",
"Açucarada / cristalizada":"Fogo alto ou mexeu depois de fria. Use fogo baixo, glucose ajuda, não raspe cristal da borda para dentro.",
"Grudando na mão":"Massa morna ou ponto mole. Esfrie bem, unte levemente a mão ou use luva; pese com balança.",
"Rachando depois de enrolar":"Massa seca ou cobertura fina. Ajuste creme de leite e enrole com cobertura generosa.",
"Sem brilho":"Chocolate fraco ou cozimento curto. Chocolate 50%+ e ponto certo dão brilho; manteiga no fim ajuda.",
"Empelotou":"Ingrediente frio de uma vez. Peneire o chocolate e misture antes de ir ao fogo.",
"Queimou no fundo":"Panela fina e fogo alto. Panela de fundo grosso, fogo baixo, mexer sem parar raspando o fundo."};
const CONS={
"Temperatura ambiente":"Caixa fechada em local fresco: em geral 3 a 5 dias para tradicional bem feito. Calor encurta muito.",
"Geladeira":"Até cerca de 7 dias bem embalado. Retire 30 min antes, caixa fechada, para não condensar.",
"Freezer":"Massa ou doces prontos bem vedados: até cerca de 30 dias. Descongele na geladeira, sem abrir a caixa.",
"Transporte em dia quente":"Caixa térmica com gelo reciclável sem contato direto, sombra, entrega rápida e avisar o cliente para refrigerar."};

let atual="receitas";
function abrir(mod,rolar=true){
 atual=mod;
 document.querySelectorAll("[data-mod]").forEach(b=>b.classList.toggle("ativo",b.dataset.mod===mod));
 const barra=$("#barraModulos"),chip=barra&&barra.querySelector(`[data-mod="${mod}"]`);
 if(barra&&chip)barra.scrollTo({left:chip.offsetLeft-barra.clientWidth/2+chip.offsetWidth/2,behavior:"smooth"});
 $("#area").innerHTML=TELAS[mod]();
 ligar(mod);
 if(rolar)$("#area").scrollIntoView({behavior:"smooth",block:"start"});
}
function ligar(mod){
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const[c,id]=b.dataset.del.split(":");if(confirm("Apagar este item?"))remover(c,id);});
 if(mod==="receitas"){const s=$("#pontoSel");const t=()=>$("#pontoTxt").textContent=s.value+": "+PONTOS[s.value];s.onchange=t;t();
  ligarForm("fReceita",d=>{add("receitas",d);abrir(mod);});}
 if(mod==="producao")ligarForm("fProd",d=>{add("producao",d);abrir(mod);});
 if(mod==="decoracao")ligarForm("fDecora",d=>{add("decoracoes",d);abrir(mod);});
 if(mod==="estoque"){ligarForm("fEstoque",d=>{add("estoque",d);abrir(mod);});
  $("#btnCompras").onclick=()=>{const falta=db.estoque.filter(e=>Number(e.qtd)<=Number(e.minimo));
   const el=$("#comprasTxt");el.hidden=false;
   el.textContent=falta.length?"Comprar: "+falta.map(e=>e.item+" (tem "+e.qtd+" "+e.un+")").join("; "):"Nada em falta. Estoque acima do mínimo.";};}
 if(mod==="validade")ligarForm("fLote",d=>{add("lotes",d);abrir(mod);});
 if(mod==="encomendas")ligarForm("fEnc",d=>{add("encomendas",d);abrir(mod);});
 if(mod==="clientes")ligarForm("fCli",d=>{add("clientes",d);abrir(mod);});
 if(mod==="financeiro")ligarForm("fFin",d=>{add("financeiro",d);abrir(mod);});
 if(mod==="catalogo"){ligarForm("fCat",d=>{add("catalogo",d);abrir(mod);});
  $("#btnCatalogo").onclick=async()=>{const txt="🍫 *Catálogo de brigadeiros*\n"+db.catalogo.map(c=>`\n*${c.nome}* — ${moeda(c.preco)}\n${c.descricao}`).join("\n")+"\n\nEncomendas pelo WhatsApp.";
   try{await navigator.clipboard.writeText(txt);$("#catMsg").textContent="Catálogo copiado. Cole no WhatsApp.";}
   catch(e){$("#catMsg").textContent=txt;}};}
 if(mod==="etiquetas")ligarForm("fEtiq",d=>{
  $("#etiq").innerHTML=`<b>${esc(d.nome)}</b><p>${esc(d.ingredientes)}</p><p>${esc(d.alergenicos)}</p><p>Fabricação: ${esc(d.fabricacao)} • Validade: ${esc(d.validade)}</p><p>Peso líquido: ${esc(d.peso)}</p><p>${esc(d.contato)}</p><p>Conservar em local fresco e seco.</p>`;});
 if(mod==="marketing")ligarForm("fMkt",d=>{
  $("#mktTxt").textContent=`🍫 ${d.data} chegando! ${d.produto} por ${moeda(d.preco)}. Feito sob encomenda, com ingredientes de qualidade e apresentação caprichada. Garanta o seu pelo WhatsApp — vagas limitadas por dia de produção.`;});
 if(mod==="conservacao"){const s=$("#consSel");const t=()=>$("#consTxt").textContent=s.value+": "+CONS[s.value];s.onchange=t;t();}
 if(mod==="problemas"){const s=$("#probSel");const t=()=>$("#probTxt").textContent=PROBS[s.value];s.onchange=t;t();}
}

$("#modulos").innerHTML=MODULOS.map(m=>`<button class="modulo" data-mod="${m[0]}"><b>${esc(m[1])}</b><span>${esc(m[2])}</span></button>`).join("");
$("#barraModulos").innerHTML=MODULOS.map(m=>`<button class="chip" data-mod="${m[0]}">${esc(m[1])}</button>`).join("");
$("#menu").innerHTML=`<div class="menu-titulo">Módulos</div>`+MODULOS.map(m=>`<button data-mod="${m[0]}">${esc(m[1])}</button>`).join("")+
 `<div class="menu-titulo">Mais</div><button data-ir-link="../calculadora-brigadeiros/">Calculadora de custo</button><button data-ir-link="../livros/colecao-brigadeiro.html">Coleção de livros</button><button data-ir-link="../">Loja de ebooks</button>`;
document.querySelectorAll("[data-mod]").forEach(b=>b.onclick=()=>{$("#menu").classList.remove("aberto");$("#btnMenu").setAttribute("aria-expanded","false");abrir(b.dataset.mod);});
document.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>abrir(b.dataset.ir));
document.querySelectorAll("[data-ir-link]").forEach(b=>b.onclick=()=>location.href=b.dataset.irLink);
$("#btnMenu").onclick=()=>{const m=$("#menu");m.classList.toggle("aberto");$("#btnMenu").setAttribute("aria-expanded",m.classList.contains("aberto"));};

$("#btnExportar").onclick=()=>{
 const blob=new Blob([JSON.stringify({app:"brigadeiro-studio",versao:1,exportadoEm:new Date().toISOString(),dados:db},null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);
 a.download="brigadeiro-studio-backup-"+hoje()+".json";a.click();URL.revokeObjectURL(a.href);
 $("#msgBackup").textContent="Backup exportado. Guarde esse arquivo.";};
$("#inpImportar").onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 f.text().then(t=>{const j=JSON.parse(t);const dados=j.dados||j;
  db=Object.assign(vazio(),dados);salvar();abrir(atual);
  $("#msgBackup").textContent="Backup importado com sucesso.";})
 .catch(()=>{$("#msgBackup").textContent="Arquivo inválido. Use um backup exportado daqui.";});};
$("#btnExemplo").onclick=()=>{if(confirm("Carregar exemplos? Isso substitui os dados atuais."))exemplos();};

resumo();
abrir("receitas",false);
