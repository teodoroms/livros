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
 ["designer","Brigadeiro Designer","Massa, recheio, cobertura, cor, forminha e caixa"],
 ["lab","Brigadeiro Lab","Testes e comparações de receitas"],
 ["encyclopedia","Brigadeiro Encyclopedia","Ingredientes, utensílios, técnicas e conservação"],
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

function vazio(){return{receitas:[],producao:[],estoque:[],lotes:[],encomendas:[],clientes:[],financeiro:[],catalogo:[],decoracoes:[],designs:[],labTestes:[],encFavoritos:[]};}
let db;
try{db=Object.assign(vazio(),JSON.parse(localStorage.getItem(CHAVE)||"{}"));}catch(e){db=vazio();}
function normalizar(){const v=vazio();Object.keys(v).forEach(k=>{if(!Array.isArray(db[k]))db[k]=[];});}
normalizar();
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
 db.designs=[{id:uid(),nome:"Pistache Ouro (exemplo)",massa:"Pistache",recheio:"Creme de pistache",cobertura:"Pistache picado",cor:"Dourado",forminha:"Metalizada",caixa:"12 doces",peso:"20 g gourmet",ocasiao:"Para vender todo dia",preco:42,obs:"Criação de exemplo do Brigadeiro Designer."}];
 db.labTestes=[{id:uid(),nome:"Tradicional: chocolate 50% x 70% (exemplo)",receita:"Brigadeiro tradicional",variavel:"Percentual do chocolate",hipotese:"70% fica menos doce e mais intenso",data:hoje(),status:"Concluído",aDescricao:"Chocolate 50%, receita atual",bDescricao:"Chocolate 70%, mesma quantidade",aSabor:4,aTextura:5,aAparencia:4,aRendimento:5,bSabor:5,bTextura:4,bAparencia:5,bRendimento:4,conclusao:"Versão B agradou mais no sabor; ajustar creme de leite para recuperar a textura.",proximoPasso:"Repetir B com +10 g de creme de leite."}];
 db.encFavoritos=["ponto-enrolar","leite-condensado"];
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
  [db.designs.length,"criações no Designer"],[db.labTestes.length,"testes no Lab"],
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

const semAcento=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
async function copiarTexto(txt,el,okMsg){
 try{await navigator.clipboard.writeText(txt);if(el)el.textContent=okMsg||"Copiado. Cole onde quiser.";}
 catch(e){if(el)el.textContent=txt;}
}

/* ---------- Brigadeiro Designer ---------- */
const D_MASSAS={"Chocolate tradicional":"#5a3421","Chocolate branco":"#f3dfba","Pistache":"#9dbb7a","Morango":"#f2a7b8","Limão siciliano":"#f2d06b","Maracujá":"#f5b84c","Café":"#7a5230","Paçoca":"#c99a5c","Doce de leite":"#c9853f","Leite ninho":"#f7ead2","Coco":"#fbf3e4","Churros (canela)":"#b97e46"};
const D_RECHEIOS=["Sem recheio","Creme de avelã","Doce de leite","Geleia de morango","Geleia de maracujá","Brigadeiro branco","Ganache meio amargo","Creme de pistache","Beijinho","Caramelo salgado","Uva fresca"];
const D_COBERTURAS={"Granulado de chocolate":"#4a2c1a","Granulado colorido":"#e86a92","Raspas de chocolate":"#6b4226","Pistache picado":"#7fa35a","Coco ralado":"#fffaf0","Açúcar cristal":"#f6e3c8","Confeito perolado":"#f6d9e8","Castanha triturada":"#c9a06c","Paçoca esfarelada":"#d9b078","Leite ninho":"#fbf0da","Pó dourado comestível":"#d9a441","Flor comestível":"#b388d9"};
const D_CORES={"Dourado":"#c9973f","Rosé":"#e8a2b4","Rosa bebê":"#f6c9d8","Azul bebê":"#a9cdea","Verde menta":"#a8d8b9","Lilás":"#c9b3e6","Vermelho festa":"#c93b3b","Branco clássico":"#f4efe8","Preto elegante":"#3a3230","Kraft natural":"#c8a87e"};
const D_FORMINHAS=["Papel nº 5","Pétalas","Metalizada","Renda","Quadrada","Tulipa"];
const D_CAIXAS=["4 doces","6 doces","9 doces","12 doces","24 doces","Cento festa"];
const D_PESOS=["15 g festa","20 g gourmet","25 g presente"];
const D_OCASIOES=["Para vender todo dia","Aniversário","Casamento","Chá revelação","Corporativo","Dia das Mães","Páscoa","Natal"];
function nomeDesign(d){return (d.nome&&d.nome.trim())||(d.massa+(d.recheio&&d.recheio!=="Sem recheio"?" recheado de "+d.recheio.toLowerCase():"")+" com "+d.cobertura.toLowerCase());}
function descricaoDesign(d){
 return `🍫 ${nomeDesign(d)}\nMassa de ${d.massa.toLowerCase()}${d.recheio&&d.recheio!=="Sem recheio"?", recheio de "+d.recheio.toLowerCase():""}, cobertura de ${d.cobertura.toLowerCase()}, forminha ${d.forminha.toLowerCase()} ${d.cor.toLowerCase()}, caixa com ${d.caixa}, ${d.peso}. Ideal para ${d.ocasiao.toLowerCase()}.${d.preco?`\nPreço: ${moeda(d.preco)}`:""}${d.obs?`\n${d.obs}`:""}`;
}
function dicasDesign(d){
 const dicas=[];
 const clara=["Chocolate branco","Leite ninho","Coco","Limão siciliano"].includes(d.massa);
 const cobClara=["Coco ralado","Leite ninho","Açúcar cristal","Confeito perolado"].includes(d.cobertura);
 if(clara&&cobClara)dicas.push("Massa e cobertura claras: a cor da forminha é quem dá o contraste na foto e na caixa.");
 if(!clara&&!cobClara)dicas.push("Massa e cobertura escuras: forminha clara ou dourada destaca o doce na caixa.");
 if(d.recheio==="Uva fresca")dicas.push("Uva fresca pede geladeira e validade curta: monte perto da entrega e avise o cliente.");
 else if(d.recheio&&d.recheio!=="Sem recheio")dicas.push("Com recheio, cozinhe a massa um ponto mais firme e pese a porção para fechar sem rachar.");
 if(d.cobertura==="Pó dourado comestível"||d.cobertura==="Flor comestível")dicas.push("Acabamento delicado: aplique por último, com o doce já frio, e transporte sem empilhar.");
 if(d.caixa==="Cento festa")dicas.push("Cento pede produção em lote: padronize peso e conte forminhas com sobra de 10%.");
 if(d.peso.startsWith("25"))dicas.push("25 g é tamanho presente: capriche na caixa e no cartão, o valor está na apresentação.");
 dicas.push("Antes de vender, teste a combinação no Brigadeiro Lab e anote custo e validade reais.");
 return dicas;
}
function previaDesign(d){
 const corMassa=D_MASSAS[d.massa]||"#5a3421",corCob=D_COBERTURAS[d.cobertura]||"#4a2c1a",corForm=D_CORES[d.cor]||"#c9973f";
 const qtd=Math.min(parseInt(d.caixa)||12,12);
 const minis=Array.from({length:qtd},()=>`<span class="mini-brig" style="background:${corCob};border-bottom-color:${corForm}"></span>`).join("");
 return `<div class="brig-wrap"><div class="brig-grande" style="background:radial-gradient(circle at 32% 28%,${corCob} 0 34%,${corMassa} 78%)"></div><div class="forminha-previa" style="background:${corForm}"></div></div>
 <p class="designer-nome">${esc(nomeDesign(d))}</p>
 <p class="designer-desc">Massa de ${esc(d.massa.toLowerCase())}${d.recheio&&d.recheio!=="Sem recheio"?", recheio de "+esc(d.recheio.toLowerCase()):""}, cobertura de ${esc(d.cobertura.toLowerCase())} • forminha ${esc(d.forminha.toLowerCase())} ${esc(d.cor.toLowerCase())} • caixa com ${esc(d.caixa)} • ${esc(d.peso)}</p>
 <div class="caixa-previa" aria-hidden="true">${minis}</div>
 <ul class="dicas-lista">${dicasDesign(d).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
}
function listaDesigns(){
 if(!db.designs.length)return `<p class="dica">Nenhuma criação salva ainda. Monte a primeira acima e toque em salvar.</p>`;
 return `<div class="lista">`+db.designs.map(d=>`<div class="item">
  <h3><span class="mini-brig" style="display:inline-block;width:20px;height:20px;vertical-align:-4px;background:${D_COBERTURAS[d.cobertura]||"#4a2c1a"};border-bottom-color:${D_CORES[d.cor]||"#c9973f"}"></span> ${esc(nomeDesign(d))}</h3>
  <div class="selos-linha"><span class="selo">${esc(d.massa)}</span><span class="selo">${esc(d.recheio)}</span><span class="selo">${esc(d.cobertura)}</span><span class="selo">${esc(d.cor)}</span><span class="selo">caixa ${esc(d.caixa)}</span><span class="selo">${esc(d.peso)}</span>${d.preco?`<span class="selo verde">${moeda(d.preco)}</span>`:""}</div>
  <p>Forminha ${esc(d.forminha)} • ${esc(d.ocasiao)}${d.obs?" • "+esc(d.obs):""}</p>
  <div class="acoes"><button class="claro mini" data-copiar-design="${d.id}">Copiar descrição</button><button class="claro mini" data-catalogo-design="${d.id}">Enviar ao catálogo</button><button class="perigo" data-del="designs:${d.id}">Apagar</button></div>
 </div>`).join("")+`</div>`;
}

/* ---------- Brigadeiro Lab ---------- */
const LAB_CRITERIOS=[["Sabor","Sabor"],["Textura","Textura e ponto"],["Aparencia","Aparência"],["Rendimento","Rendimento e custo"]];
function labMedia(t,lado){
 const notas=LAB_CRITERIOS.map(c=>Number(t[lado+c[0]])||0);
 return notas.reduce((s,n)=>s+n,0)/notas.length;
}
function labVencedor(t){
 const a=labMedia(t,"a"),b=labMedia(t,"b");
 if(Math.abs(a-b)<0.01)return{titulo:"Empate técnico",lado:""};
 return a>b?{titulo:"Versão A venceu",lado:"a"}:{titulo:"Versão B venceu",lado:"b"};
}
function labLadoHTML(t,lado,rotulo,descricao,venceu){
 return `<div class="lab-lado ${venceu?"venceu":""}"><h4>${rotulo}${venceu?" 🏆":""}</h4>
 <p>${esc(descricao||"Sem descrição")}</p>
 <p class="lab-nota">${labMedia(t,lado).toFixed(1).replace(".",",")}<span class="dica"> / 5</span></p>
 ${LAB_CRITERIOS.map(c=>{const n=Number(t[lado+c[0]])||0;return `<div class="criterio"><span>${c[1]}</span><b>${n}/5</b><span class="barra"><i style="width:${n/5*100}%"></i></span></div>`;}).join("")}
 </div>`;
}
function renderLabLista(){
 const el=$("#labLista");if(!el)return;
 const busca=semAcento(($("#labBusca")||{}).value||"");
 const status=($("#labStatus")||{}).value||"Todos";
 const itens=db.labTestes.filter(t=>(status==="Todos"||t.status===status)&&(!busca||semAcento([t.nome,t.receita,t.variavel,t.conclusao].join(" ")).includes(busca)));
 if(!itens.length){el.innerHTML=`<p class="dica">${db.labTestes.length?"Nenhum teste encontrado com esse filtro.":"Nenhum teste registrado ainda. Faça o primeiro comparando duas versões da mesma receita."}</p>`;return;}
 el.innerHTML=`<div class="lista">`+itens.map(t=>{const v=labVencedor(t);return `<div class="item">
  <h3>${esc(t.nome)}</h3>
  <div class="selos-linha"><span class="selo ${t.status==="Concluído"?"verde":""}">${esc(t.status)}</span><span class="selo">${esc(v.titulo)}</span>${t.data?`<span class="selo">${esc(t.data)}</span>`:""}</div>
  ${t.receita?`<p><b>Receita base:</b> ${esc(t.receita)}</p>`:""}
  ${t.variavel?`<p><b>O que mudou:</b> ${esc(t.variavel)}</p>`:""}
  ${t.hipotese?`<p><b>Hipótese:</b> ${esc(t.hipotese)}</p>`:""}
  <div class="lab-comp">${labLadoHTML(t,"a","Versão A",t.aDescricao,v.lado==="a")}${labLadoHTML(t,"b","Versão B",t.bDescricao,v.lado==="b")}</div>
  ${t.conclusao?`<p style="margin-top:10px"><b>Conclusão:</b> ${esc(t.conclusao)}</p>`:""}
  ${t.proximoPasso?`<p><b>Próximo passo:</b> ${esc(t.proximoPasso)}</p>`:""}
  <div class="acoes"><button class="claro mini" data-copiar-lab="${t.id}">Copiar resultado</button><button class="perigo" data-del="labTestes:${t.id}">Apagar</button></div>
 </div>`;}).join("")+`</div>`;
 el.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const[c,id]=b.dataset.del.split(":");if(confirm("Apagar este teste?"))remover(c,id);});
 el.querySelectorAll("[data-copiar-lab]").forEach(b=>b.onclick=()=>{
  const t=db.labTestes.find(x=>x.id===b.dataset.copiarLab);if(!t)return;
  const v=labVencedor(t);
  copiarTexto(`🧪 Teste: ${t.nome}\nVersão A (${labMedia(t,"a").toFixed(1)}): ${t.aDescricao}\nVersão B (${labMedia(t,"b").toFixed(1)}): ${t.bDescricao}\nResultado: ${v.titulo}.${t.conclusao?"\nConclusão: "+t.conclusao:""}${t.proximoPasso?"\nPróximo passo: "+t.proximoPasso:""}`,$("#labMsg"),"Resultado copiado.");
 });
}

/* ---------- Brigadeiro Encyclopedia ---------- */
const ENCICLOPEDIA=[
["leite-condensado","Ingredientes","Leite condensado","Base do brigadeiro: leite, açúcar e gordura que dão corpo e doçura à massa.","Use integral e de boa qualidade; lata de 395 g é a medida padrão das receitas.","Versões semidesnatadas ou misturas lácteas mudam ponto, brilho e validade: teste antes de vender."],
["creme-de-leite","Ingredientes","Creme de leite","Deixa a massa mais macia e menos doce, e ajuda a ajustar a textura.","Caixinha de 200 g com 17–20% de gordura funciona bem; adicione junto no início.","Creme demais deixa a massa mole e encurta a validade."],
["chocolate-50","Ingredientes","Chocolate 50% cacau","Dá sabor de chocolate de verdade e equilibra a doçura do leite condensado.","Peneire o pó antes de ir ao fogo para não empelotar.","Achocolatado tem muito açúcar e pouco cacau: massa mais doce e sem brilho."],
["manteiga","Ingredientes","Manteiga","Gordura que dá brilho, maciez e ajuda a massa a soltar da panela.","Pouca quantidade basta; manteiga sem sal controla melhor o sabor.","Margarina muda sabor e textura; excesso de gordura separa da massa."],
["glucose","Ingredientes","Glucose de milho","Ajuda a evitar cristalização e mantém a massa macia por mais dias.","1 colher de sopa por receita já ajuda, principalmente em produção para vender.","Excesso deixa a massa pegajosa e difícil de enrolar."],
["leite-em-po","Ingredientes","Leite em pó","Base do brigadeiro de leite ninho e reforço de cremosidade em massas claras.","Misture com o leite condensado ainda frio para não empelotar.","Queima fácil no fundo: fogo baixo e mexer sem parar."],
["pistache","Ingredientes","Pistache","Sabor nobre e cor verde natural; pasta na massa e picado na cobertura.","Pasta pura rende mais sabor que essência; torre levemente o picado para realçar.","É ingrediente caro: pese, precifique e avise sobre alergênicos (castanhas)."],
["cacau-em-po","Ingredientes","Cacau em pó","Intensidade máxima de chocolate, ideal para versões meio amargas.","Combine com chocolate 50% para equilíbrio entre intensidade e doçura.","Sozinho pode amargar e ressecar: ajuste creme de leite e açúcar da receita."],
["acucar-cristal","Ingredientes","Açúcar cristal","Cobertura clássica, colorida ou não, com crocância leve.","Passe o doce recém-enrolado e sacuda o excesso para não ficar áspero.","Em dia úmido, o açúcar derrete e melado aparece: guarde em caixa bem fechada."],
["granulado","Ingredientes","Granulado","Cobertura tradicional; versões de chocolate de verdade têm sabor muito superior.","Granulado macio tipo belga valoriza o doce gourmet e a foto.","Granulado duro e ceroso derruba a percepção de qualidade."],
["panela","Utensílios","Panela de fundo grosso","Distribui o calor e evita que a massa queime no fundo.","Fundo triplo ou ferro esmaltado são os melhores aliados do ponto certo.","Panela fina + fogo alto é a receita do brigadeiro queimado e açucarado."],
["espatula","Utensílios","Espátula de silicone","Raspa o fundo e as laterais, mostrando o ponto sem riscar a panela.","Modelo firme, que aguenta calor, mexe melhor massa pesada.","Colher de pau absorve umidade e cheiro; troque por silicone."],
["balanca","Utensílios","Balança de cozinha","Padroniza peso, tamanho, custo e preço de cada doce.","Pese a massa porcionada: festa 15 g, gourmet 20 g, presente 25 g.","Sem balança, cada caixa sai de um tamanho e o lucro some sem perceber."],
["termometro","Utensílios","Termômetro culinário","Ajuda a repetir o ponto com precisão em produção grande.","Use como referência junto dos sinais visuais, não como única verdade.","Temperatura varia com altitude e receita: calibre pelo seu teste no Lab."],
["saco-confeitar","Utensílios","Saco de confeitar","Porciona massa, recheia e faz acabamentos com limpeza e padrão.","Corte a ponta conforme o peso desejado e pese as primeiras porções.","Massa quente demais derrete o saco comum: espere amornar."],
["forminhas","Utensílios","Forminhas","Seguram o doce, protegem no transporte e fazem parte da apresentação.","Nº 5 é o padrão para 15–20 g; metalizadas e pétalas valorizam caixas de presente.","Forminha pequena demais amassa o doce; grande demais parece vazia."],
["caixa-visor","Utensílios","Caixa com visor","Mostra o produto, protege e passa valor de presente.","Escolha tamanho justo: doce solto balança, quebra cobertura e perde o capricho.","Caixa sem vedação em dia quente acelera ressecamento e absorção de cheiro."],
["luva-boleador","Utensílios","Luva descartável e boleador","Higiene e padronização ao enrolar muitos doces.","Luva de vinil ou nitrílica, trocada com frequência; boleador ajuda no tamanho igual.","Mão com creme, anel ou unha grande não combina com produção para vender."],
["ponto-enrolar","Técnicas","Ponto de enrolar","Massa desgruda totalmente do fundo, lisa e brilhante, e cai em blocos.","Descanse a massa coberta por pelo menos 6 horas antes de enrolar.","Tirar antes do ponto gera doce mole que achata na forminha."],
["ponto-colher","Técnicas","Ponto de colher","Massa mole que cai em fita grossa, para comer de colher ou cobrir bolo.","Tire do fogo um pouco antes de desgrudar do fundo.","Passou do ponto, vira massa de enrolar: ajuste com creme de leite morno."],
["descanso","Técnicas","Descanso da massa","Tempo para a massa firmar, esfriar por igual e enrolar sem grudar.","Prato untado, filme plástico em contato com a massa, local fresco.","Enrolar morno gruda na mão, perde brilho e deforma."],
["bolear","Técnicas","Bolear sem grudar","Enrolar rápido, com mão levemente untada ou luva, sem apertar demais.","Pese, boleie, passe na cobertura e só então coloque na forminha.","Manteiga demais na mão deixa o doce gorduroso e apaga a cobertura."],
["rechear","Técnicas","Rechear brigadeiro","Abrir a porção de massa, colocar o recheio e fechar sem deixar emenda.","Massa um ponto mais firme e recheio frio e firme facilitam o fechamento.","Recheio mole ou quente vaza, racha a massa e encurta a validade."],
["congelar-massa","Técnicas","Congelar massa","Massa bem vedada pode ir ao freezer para adiantar produção.","Porcione, embale sem ar, etiquete com data e descongele na geladeira.","Congelar e descongelar várias vezes destrói textura e segurança."],
["padronizar","Técnicas","Padronizar peso e tamanho","Mesmo peso em todos os doces: caixa bonita, custo certo, cliente satisfeito.","Defina o padrão por linha (15/20/25 g) e pese até pegar o olho.","Misturar tamanhos na mesma caixa passa impressão de descuido."],
["colorir","Técnicas","Colorir massa branca","Corante em gel em massa clara cria cores para festas e datas.","Adicione aos poucos, ainda no fogo, e lembre que a cor escurece ao esfriar.","Corante líquido demais amolece a massa e altera o ponto."],
["cristalizacao","Técnicas","Evitar cristalização","Açúcar cristalizado deixa a massa áspera e açucarada.","Fogo baixo, glucose na receita e não raspar cristal da borda para dentro.","Mexer a massa depois de fria também favorece cristalização."],
["temperatura-ambiente","Conservação","Temperatura ambiente","Caixa fechada, local fresco e longe do sol para doces tradicionais.","Em geral 3 a 5 dias para tradicional bem feito; calor encurta muito.","Validade real depende da sua receita, higiene e embalagem: teste e registre."],
["geladeira","Conservação","Geladeira","Necessária para recheios cremosos e fruta fresca; dura mais, mas resseca.","Retire 30 minutos antes de servir, caixa ainda fechada, para não condensar.","Geladeira com cheiro forte passa odor para o doce, que absorve fácil."],
["freezer","Conservação","Freezer","Massa ou doces prontos bem vedados duram cerca de 30 dias.","Descongele na geladeira, sem abrir a caixa, e consuma em seguida.","Não recongele doce já descongelado."],
["transporte","Conservação","Transporte","Caixa firme, sem empilhar peso sobre os doces, longe de sol e calor.","Em dia quente, caixa térmica com gelo reciclável sem contato direto.","Deixar caixa no carro quente derrete cobertura e estraga apresentação."],
["validade-rotulo","Conservação","Validade e rotulagem","Data de fabricação, validade, ingredientes e alergênicos no rótulo.","Use o módulo Etiquetas e defina validade por teste da sua receita.","Nunca venda vencido ou sem saber quando foi feito: lote e data sempre."],
["fruta-fresca","Conservação","Fruta fresca no recheio","Uva, morango e afins pedem geladeira e consumo rápido.","Monte perto da entrega, seque bem a fruta e avise o cliente.","Fruta solta água, azeda rápido e derruba a validade da caixa inteira."],
["higiene","Conservação","Higiene e contaminação cruzada","Mãos, bancada e utensílios limpos protegem cliente e reputação.","Separe produção de outros alimentos, use luva e prenda o cabelo.","Doce bonito com higiene fraca é risco de saúde e de processo."]
];
function renderEncLista(){
 const el=$("#encLista");if(!el)return;
 const busca=semAcento(($("#encBusca")||{}).value||"");
 const cat=($("#encCat")||{}).value||"Todas";
 const soFav=!!($("#encFav")||{}).checked;
 const itens=ENCICLOPEDIA.filter(e=>(cat==="Todas"||e[1]===cat)&&(!soFav||db.encFavoritos.includes(e[0]))&&(!busca||semAcento(e.join(" ")).includes(busca)));
 const cont=$("#encContagem");
 if(cont)cont.textContent=itens.length+" de "+ENCICLOPEDIA.length+" verbetes"+(soFav?" (só favoritos)":"");
 if(!itens.length){el.innerHTML=`<p class="dica">Nada encontrado. Tente outra palavra, como “ponto”, “pistache” ou “geladeira”.</p>`;return;}
 el.innerHTML=itens.map(e=>{const fav=db.encFavoritos.includes(e[0]);return `<article class="enc-card">
  <span class="selo">${esc(e[1])}</span>
  <h3>${esc(e[2])}</h3><p>${esc(e[3])}</p>
  <details><summary>Dica prática e cuidado</summary><p><b>Dica:</b> ${esc(e[4])}</p><p><b>Cuidado:</b> ${esc(e[5])}</p></details>
  <div class="acoes"><button class="fav-btn ${fav?"ativo":""}" data-fav="${e[0]}" aria-pressed="${fav}">${fav?"★ Favorito":"☆ Favoritar"}</button></div>
 </article>`;}).join("");
 el.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{
  const id=b.dataset.fav;
  db.encFavoritos=db.encFavoritos.includes(id)?db.encFavoritos.filter(x=>x!==id):[...db.encFavoritos,id];
  salvar();renderEncLista();
 });
}

const TELAS={
receitas(){return `<img class="foto-modulo" src="imagens/ingredientes.svg" alt="Ingredientes de brigadeiro" loading="lazy">
<h2>Receitas e ponto perfeito</h2>
<label>Qual ponto você quer?<select id="pontoSel">${Object.keys(PONTOS).map(p=>`<option>${p}</option>`).join("")}</select></label>
<p class="alerta" id="pontoTxt"></p>
${form("fReceita",campo("Nome da receita","nome","text","required")+campo("Rendimento","rendimento")+selecao("Ponto","ponto",Object.keys(PONTOS))+area("Ingredientes (um por linha)","ingredientes")+area("Modo de preparo","preparo"),"Salvar receita")}
${lista("receitas",r=>`<h3>${esc(r.nome)}</h3><span class="selo">${esc(r.ponto)}</span> <span class="selo">${esc(r.rendimento)}</span><p><b>Ingredientes:</b><br>${esc(r.ingredientes).replace(/\n/g,"<br>")}</p><p><b>Preparo:</b> ${esc(r.preparo)}</p>`)}`;},
designer(){return `<h2>Brigadeiro Designer</h2>
<p class="dica">Monte sua combinação e veja a prévia na hora. Salve as criações, copie a descrição para divulgar ou envie direto ao catálogo.</p>
<form class="grade" id="fDesign">
${campo("Nome da criação (opcional)","nome","text","placeholder='Ex.: Pistache Ouro'")}
${selecao("Massa","massa",Object.keys(D_MASSAS))}
${selecao("Recheio","recheio",D_RECHEIOS)}
${selecao("Cobertura","cobertura",Object.keys(D_COBERTURAS))}
${selecao("Cor da forminha","cor",Object.keys(D_CORES))}
${selecao("Forminha","forminha",D_FORMINHAS)}
${selecao("Caixa","caixa",D_CAIXAS)}
${selecao("Peso de cada doce","peso",D_PESOS)}
${selecao("Ocasião","ocasiao",D_OCASIOES)}
${campo("Preço da caixa (R$)","preco","number","step=0.01 min=0 placeholder='Ex.: 42,00'")}
${area("Observações","obs")}
<div class="acoes" style="margin-top:0"><button type="submit">Salvar criação</button><button type="button" class="claro" id="btnSurpresa">Surpreenda-me</button><button type="button" class="claro" id="btnCopiarDesign">Copiar descrição</button></div>
</form>
<div class="designer-palco" id="designPrevia" aria-live="polite"></div>
<p class="dica" id="designMsg"></p>
<h3 style="margin-top:18px">Minhas criações (${db.designs.length})</h3>
${listaDesigns()}`;},
lab(){const concluidos=db.labTestes.filter(t=>t.status==="Concluído").length;
const vitorias=db.labTestes.reduce((s,t)=>{const v=labVencedor(t);if(v.lado)s[v.lado]++;else s.empate++;return s;},{a:0,b:0,empate:0});
const nota=(rotulo,nome)=>`<label>${rotulo}<select name="${nome}">${[5,4,3,2,1].map(n=>`<option value="${n}"${n===3?" selected":""}>${n} — ${["","ruim","fraco","ok","bom","ótimo"][n]}</option>`).join("")}</select></label>`;
return `<h2>Brigadeiro Lab</h2>
<p class="dica">Teste duas versões da mesma receita mudando <b>uma coisa por vez</b>. Dê notas de 1 a 5 e o Lab mostra a média, qual venceu e guarda a conclusão.</p>
<div class="lab-stats">
<div class="resumo-item"><b>${db.labTestes.length}</b><span>testes registrados</span></div>
<div class="resumo-item"><b>${concluidos}</b><span>concluídos</span></div>
<div class="resumo-item"><b>${vitorias.a} x ${vitorias.b}</b><span>vitórias A x B</span></div>
<div class="resumo-item"><b>${vitorias.empate}</b><span>empates</span></div>
</div>
<form class="grade" id="fLab">
${campo("Nome do teste","nome","text","required placeholder='Ex.: Tradicional 50% x 70%'")}
${campo("Receita base","receita","text","placeholder='Ex.: Brigadeiro tradicional'")}
${campo("O que mudou (uma variável)","variavel","text","placeholder='Ex.: percentual do chocolate'")}
${campo("Data do teste","data","date")}
${selecao("Status","status",["Testando","Concluído","Repetir teste"])}
${area("Hipótese (o que você espera)","hipotese")}
${campo("Versão A — descrição","aDescricao","text","placeholder='Ex.: chocolate 50%, receita atual'")}
${campo("Versão B — descrição","bDescricao","text","placeholder='Ex.: chocolate 70%, mesma quantidade'")}
${nota("A — Sabor","aSabor")}${nota("B — Sabor","bSabor")}
${nota("A — Textura e ponto","aTextura")}${nota("B — Textura e ponto","bTextura")}
${nota("A — Aparência","aAparencia")}${nota("B — Aparência","bAparencia")}
${nota("A — Rendimento e custo","aRendimento")}${nota("B — Rendimento e custo","bRendimento")}
${area("Resultado / conclusão","conclusao")}
${campo("Próximo passo","proximoPasso","text","placeholder='Ex.: repetir B com +10 g de creme de leite'")}
<div><button type="submit">Salvar teste</button></div>
</form>
<p class="alerta" id="labPrevia" aria-live="polite"></p>
<div class="busca-linha">
<label>Buscar teste<input id="labBusca" type="search" placeholder="Nome, receita, variável…"></label>
<label>Status<select id="labStatus"><option>Todos</option><option>Testando</option><option>Concluído</option><option>Repetir teste</option></select></label>
</div>
<p class="dica" id="labMsg"></p>
<div id="labLista"></div>`;},
encyclopedia(){return `<h2>Brigadeiro Encyclopedia</h2>
<p class="dica">Consulte ingredientes, utensílios, técnicas e conservação. Toque em “Dica prática e cuidado” para abrir cada verbete e marque ★ nos que você mais usa.</p>
<div class="busca-linha">
<label>Buscar<input id="encBusca" type="search" placeholder="Ex.: ponto, pistache, geladeira, balança…"></label>
<label>Categoria<select id="encCat"><option>Todas</option><option>Ingredientes</option><option>Utensílios</option><option>Técnicas</option><option>Conservação</option></select></label>
<label class="check-linha"><input id="encFav" type="checkbox"> Só favoritos ★</label>
</div>
<p class="dica" id="encContagem" aria-live="polite"></p>
<div class="enc-grade" id="encLista"></div>`;},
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
 if(mod==="designer"){
  const f=$("#fDesign");
  const ler=()=>Object.fromEntries(new FormData(f));
  const atualizar=()=>{$("#designPrevia").innerHTML=previaDesign(ler());};
  f.addEventListener("input",atualizar);f.addEventListener("change",atualizar);atualizar();
  $("#btnSurpresa").onclick=()=>{
   const sorteia=ops=>ops[Math.floor(Math.random()*ops.length)];
   f.massa.value=sorteia(Object.keys(D_MASSAS));f.recheio.value=sorteia(D_RECHEIOS);
   f.cobertura.value=sorteia(Object.keys(D_COBERTURAS));f.cor.value=sorteia(Object.keys(D_CORES));
   f.forminha.value=sorteia(D_FORMINHAS);f.caixa.value=sorteia(D_CAIXAS);
   f.peso.value=sorteia(D_PESOS);f.ocasiao.value=sorteia(D_OCASIOES);
   atualizar();$("#designMsg").textContent="Combinação sorteada. Ajuste o que quiser e salve se gostar.";
  };
  $("#btnCopiarDesign").onclick=()=>copiarTexto(descricaoDesign(ler()),$("#designMsg"),"Descrição copiada. Cole no WhatsApp ou Instagram.");
  ligarForm("fDesign",d=>{if(!d.nome.trim())d.nome=nomeDesign(d);add("designs",d);abrir(mod);});
  document.querySelectorAll("[data-copiar-design]").forEach(b=>b.onclick=()=>{
   const d=db.designs.find(x=>x.id===b.dataset.copiarDesign);
   if(d)copiarTexto(descricaoDesign(d),$("#designMsg"),"Descrição de “"+nomeDesign(d)+"” copiada.");
  });
  document.querySelectorAll("[data-catalogo-design]").forEach(b=>b.onclick=()=>{
   const d=db.designs.find(x=>x.id===b.dataset.catalogoDesign);if(!d)return;
   add("catalogo",{nome:nomeDesign(d)+" — caixa "+d.caixa,preco:Number(d.preco)||0,descricao:descricaoDesign(d).split("\n").slice(1).join(" ")});
   $("#designMsg").textContent="“"+nomeDesign(d)+"” enviado ao módulo Catálogo.";
  });
 }
 if(mod==="lab"){
  const f=$("#fLab");
  if(f.data&&!f.data.value)f.data.value=hoje();
  const previa=()=>{
   const d=Object.fromEntries(new FormData(f));
   const v=labVencedor(d);
   $("#labPrevia").textContent=`Prévia do resultado: versão A média ${labMedia(d,"a").toFixed(1).replace(".",",")} x versão B média ${labMedia(d,"b").toFixed(1).replace(".",",")} — ${v.titulo.toLowerCase()} por enquanto. Ajuste as notas conforme provar.`;
  };
  f.addEventListener("input",previa);f.addEventListener("change",previa);previa();
  ligarForm("fLab",d=>{add("labTestes",d);abrir(mod);});
  $("#labBusca").addEventListener("input",renderLabLista);
  $("#labStatus").addEventListener("change",renderLabLista);
  renderLabLista();
 }
 if(mod==="encyclopedia"){
  $("#encBusca").addEventListener("input",renderEncLista);
  $("#encCat").addEventListener("change",renderEncLista);
  $("#encFav").addEventListener("change",renderEncLista);
  renderEncLista();
 }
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
 const blob=new Blob([JSON.stringify({app:"brigadeiro-studio",versao:2,exportadoEm:new Date().toISOString(),dados:db},null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);
 a.download="brigadeiro-studio-backup-"+hoje()+".json";a.click();URL.revokeObjectURL(a.href);
 $("#msgBackup").textContent="Backup exportado. Guarde esse arquivo.";};
$("#inpImportar").onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 f.text().then(t=>{const j=JSON.parse(t);const dados=j.dados||j;
  db=Object.assign(vazio(),dados);normalizar();salvar();abrir(atual);
  $("#msgBackup").textContent="Backup importado com sucesso.";})
 .catch(()=>{$("#msgBackup").textContent="Arquivo inválido. Use um backup exportado daqui.";});};
$("#btnExemplo").onclick=()=>{if(confirm("Carregar exemplos? Isso substitui os dados atuais."))exemplos();};

resumo();
abrir("receitas",false);
