"use strict";
/* Geladinho Studio — dados salvos no aparelho (localStorage) */
const CHAVE = "geladinho-studio-v1";
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const BRL = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const num = (el) => { const v = parseFloat(String(el.value).replace(",", ".")); return isNaN(v) ? 0 : v; };
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hojeISO = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fmtData = (iso) => { if (!iso) return "—"; const p = iso.slice(0, 10).split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso; };
const diasEntre = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
const soDigitos = (t) => String(t || "").replace(/\D/g, "");
const linkWhats = (fone, texto) => {
  let d = soDigitos(fone);
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return "https://wa.me/" + d + (texto ? "?text=" + encodeURIComponent(texto) : "");
};

let dados = { lotes: [], estoque: [], encomendas: [], clientes: [], cardapio: [], marca: "", laboratorio: [], planos: [], qualidade: [], fornecedores: [], financeiro: [] };
try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE) || "null");
  if (salvo && typeof salvo === "object") dados = Object.assign(dados, salvo);
} catch (e) { /* aparelho sem acesso ao armazenamento: segue sem salvar */ }
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { /* idem */ }
}
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- Módulos: barra fixa, menu ☰ e grade ---------- */
const MODULOS = [
  ["calculadora", "🧮", "Calculadora"],
  ["escalar", "📏", "Escalar receita"],
  ["sabores", "🍓", "Sabores"],
  ["producao", "🏭", "Produção"],
  ["estoque", "📦", "Estoque"],
  ["validade", "⏳", "Validade"],
  ["encomendas", "📋", "Encomendas"],
  ["clientes", "💬", "Clientes"],
  ["etiquetas", "🏷️", "Etiquetas"],
  ["cardapio", "📖", "Cardápio"],
  ["conservacao", "❄️", "Conservação"],
  ["problemas", "🛠️", "Problemas"],
  ["rendimento", "🥤", "Rendimento"],
  ["compras", "🛒", "Lote e compras"],
  ["atacado", "🎉", "Atacado e festas"],
  ["perdas", "📉", "Lucro e perdas"],
  ["laboratorio", "🧪", "Laboratório"],
  ["planejador", "🗓️", "Planejador"],
  ["qualidade", "✅", "Qualidade"],
  ["fornecedores", "🏪", "Fornecedores"],
  ["financeiro", "💰", "Financeiro"],
  ["revendedores", "🤝", "Revendedores"],
  ["tecnica", "🔬", "Técnica"],
  ["resultados", "📊", "Resultados"]
];
function irPara(id) {
  const alvo = document.getElementById("mod-" + id);
  if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" });
  $("#menu").classList.remove("aberto");
  $("#btnMenu").setAttribute("aria-expanded", "false");
}
$("#barraModulos").innerHTML = MODULOS.map((m) => `<button data-ir="${m[0]}">${m[1]} ${m[2]}</button>`).join("");
$("#menu").innerHTML = MODULOS.map((m) => `<button data-ir="${m[0]}">${m[1]} ${m[2]}</button>`).join("")
  + `<button data-ir-backup="1">💾 Backup dos dados</button>`;
$("#modulos").innerHTML = MODULOS.map((m) => `<button data-ir="${m[0]}"><span>${m[1]}</span>${m[2]}</button>`).join("");
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-ir]");
  if (b) irPara(b.getAttribute("data-ir"));
  if (ev.target.closest("[data-ir-backup]")) {
    document.getElementById("secao-backup").scrollIntoView({ behavior: "smooth" });
    $("#menu").classList.remove("aberto");
  }
});
$("#btnMenu").addEventListener("click", () => {
  const menu = $("#menu");
  const aberto = menu.classList.toggle("aberto");
  $("#btnMenu").setAttribute("aria-expanded", aberto ? "true" : "false");
});

/* ---------- 1. Calculadora ---------- */
const CALC_PADRAO = [
  ["Leite condensado (lata 395g)", 1, 6.50],
  ["Creme de leite (caixinha)", 1, 3.50],
  ["Leite (litro)", 1, 5.00],
  ["Fruta / sabor da receita", 1, 4.00]
];
function linhaIngrediente(nome, qtd, preco, classe) {
  const div = document.createElement("div");
  div.className = "linha-ing " + classe;
  div.innerHTML = `<label>Ingrediente<input class="ing-nome" type="text" value="${esc(nome)}"></label>
    <label>Qtd.<input class="ing-qtd" type="number" inputmode="decimal" step="any" min="0" value="${qtd}"></label>
    <label>Preço un. (R$)<input class="ing-preco" type="number" inputmode="decimal" step="0.01" min="0" value="${preco}"></label>
    <button class="remover" type="button" aria-label="Remover ingrediente">✕</button>`;
  div.querySelector(".remover").addEventListener("click", () => { div.remove(); calcular(); escalar(); });
  div.addEventListener("input", () => { calcular(); escalar(); });
  return div;
}
CALC_PADRAO.forEach((i) => $("#calcIngredientes").appendChild(linhaIngrediente(i[0], i[1], i[2], "calc-ing")));
$("#calcAdd").addEventListener("click", () => { $("#calcIngredientes").appendChild(linhaIngrediente("", 1, 0, "calc-ing")); });
function calcular() {
  let custoIng = 0;
  $$(".calc-ing").forEach((l) => { custoIng += num(l.querySelector(".ing-qtd")) * num(l.querySelector(".ing-preco")); });
  const rende = Math.max(1, num($("#calcRendimento")));
  const saquinho = num($("#calcSaquinho"));
  const energia = num($("#calcEnergia"));
  const maoObra = num($("#calcMaoObra"));
  const margem = num($("#calcMargem")) / 100;
  const precoAtual = num($("#calcPrecoAtual"));
  const custoReceita = custoIng + energia + maoObra + saquinho * rende;
  const custoUn = custoReceita / rende;
  const precoSugerido = custoUn * (1 + margem);
  const lucroAtualUn = precoAtual - custoUn;
  const lucroAtualReceita = lucroAtualUn * rende;
  const margemAtual = custoUn > 0 ? (lucroAtualUn / custoUn) * 100 : 0;
  const pontoEquilibrio = precoAtual > 0 ? Math.ceil(custoReceita / precoAtual) : 0;
  $("#calcResultado").innerHTML = `
    <table>
      <tr><td>Ingredientes da receita</td><td>${BRL(custoIng)}</td></tr>
      <tr><td>Saquinhos (${rende} un.)</td><td>${BRL(saquinho * rende)}</td></tr>
      <tr><td>Energia + mão de obra</td><td>${BRL(energia + maoObra)}</td></tr>
      <tr><td><strong>Custo total da receita</strong></td><td>${BRL(custoReceita)}</td></tr>
      <tr><td><strong>Custo por geladinho</strong></td><td>${BRL(custoUn)}</td></tr>
    </table>
    <p>Preço sugerido com ${Math.round(margem * 100)}% de margem:<br><span class="grande">${BRL(precoSugerido)}</span></p>
    <p>Cobrando ${BRL(precoAtual)}: lucro de <strong>${BRL(lucroAtualUn)}</strong> por unidade (${margemAtual.toFixed(0)}% sobre o custo) e <strong>${BRL(lucroAtualReceita)}</strong> por receita de ${rende}. Precisa vender <strong>${pontoEquilibrio}</strong> para pagar o custo da receita.</p>
    ${lucroAtualUn < 0 ? '<p><strong>⚠️ Atenção:</strong> neste preço você está tendo prejuízo em cada geladinho.</p>' : ""}`;
}
["calcRendimento", "calcSaquinho", "calcEnergia", "calcMaoObra", "calcMargem", "calcPrecoAtual"].forEach((id) =>
  document.getElementById(id).addEventListener("input", calcular));

/* ---------- 2. Escalar receita ---------- */
const ESC_PADRAO = [
  ["Leite (ml)", 1000], ["Leite condensado (g)", 395], ["Creme de leite (g)", 200], ["Fruta / polpa (g)", 300], ["Açúcar (g)", 60]
];
function linhaEscalar(nome, qtd) {
  const div = document.createElement("div");
  div.className = "linha-ing esc-ing";
  div.innerHTML = `<label>Ingrediente<input class="ing-nome" type="text" value="${esc(nome)}"></label>
    <label>Qtd. base<input class="ing-qtd" type="number" inputmode="decimal" step="any" min="0" value="${qtd}"></label>
    <label>Qtd. nova<input class="ing-nova" type="text" readonly value="—"></label>
    <button class="remover" type="button" aria-label="Remover ingrediente">✕</button>`;
  div.querySelector(".remover").addEventListener("click", () => { div.remove(); escalar(); });
  div.addEventListener("input", escalar);
  return div;
}
ESC_PADRAO.forEach((i) => $("#escIngredientes").appendChild(linhaEscalar(i[0], i[1])));
$("#escAdd").addEventListener("click", () => { $("#escIngredientes").appendChild(linhaEscalar("", 0)); });
function escalar() {
  const base = Math.max(1, num($("#escBaseRende")));
  const quero = Math.max(1, num($("#escQuero")));
  const ml = Math.max(1, num($("#escBaseMl")));
  const fator = quero / base;
  $$(".esc-ing").forEach((l) => {
    const q = num(l.querySelector(".ing-qtd")) * fator;
    l.querySelector(".ing-nova").value = (Math.round(q * 10) / 10).toLocaleString("pt-BR");
  });
  $("#escResultado").innerHTML = `<p>Multiplique tudo por <span class="grande">${fator.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}×</span></p>
    <p>Volume total aproximado: <strong>${(quero * ml / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} litros</strong> de mistura (${quero} saquinhos de ${ml} ml). Separe ${quero} saquinhos e ${quero} elásticos, e confira se o freezer comporta a produção em camadas.</p>`;
}
["escBaseRende", "escBaseMl", "escQuero"].forEach((id) => document.getElementById(id).addEventListener("input", escalar));

/* ---------- 3. Sabores ---------- */
const SABORES = [
  ["Morango com leite ninho", "Base cremosa de leite + morangos batidos", "Leite ninho na mistura e pedacinhos de morango", "Morango + ninho é o campeão de vendas; monte também a versão só ninho."],
  ["Maracujá cremoso", "Base cremosa + polpa de maracujá", "Um pouco de leite condensado a mais para equilibrar a acidez", "Maracujá + mousse (mais creme de leite) vira o 'mousse de maracujá'."],
  ["Coco cremoso", "Leite de coco + leite + leite condensado", "Coco ralado na mistura", "Coco + chocolate (prestígio) e coco queimado são variações fortes."],
  ["Chocolate", "Base cremosa + chocolate em pó 50%", "Gotas ou pedacinhos de chocolate", "Chocolate + morango e chocolate + paçoca vendem bem no frio."],
  ["Paçoca", "Base cremosa + paçoca esfarelada", "Amendoim torrado moído por cima da mistura", "Paçoca + chocolate e paçoca + doce de leite."],
  ["Leite ninho com Nutella*", "Base de leite ninho bem cremosa", "Colherada de creme de avelã no saquinho antes de encher", "O visual de duas cores chama atenção na foto e na caixa térmica. *Use o nome genérico 'creme de avelã' no cardápio."],
  ["Manga", "Polpa de manga madura + base leve", "Um fio de leite condensado", "Manga + maracujá e manga + coco têm saída no verão."],
  ["Abacaxi com hortelã", "Suco de abacaxi coado + folhas de hortelã batidas", "Servir bem gelado; é o sabor 'refrescante'", "Abacaxi + coco lembra piña colada (sem álcool) e agrada adultos."],
  ["Limão cremoso", "Suco de limão + base cremosa (estilo mousse)", "Raspas da casca, sem a parte branca", "Limão + morango (limonada rosa) é bonito e vende pela cor."],
  ["Uva", "Suco integral de uva + base leve", "Uvas sem semente cortadas ao meio", "Uva + leite condensado suaviza e agrada crianças."],
  ["Banana com canela", "Banana madura batida com leite", "Canela em pó a gosto", "Banana + doce de leite e banana + chocolate."],
  ["Doce de leite", "Base cremosa + doce de leite", "Um toque de flor de sal para versão gourmet", "Doce de leite + paçoca e doce de leite + coco queimado."],
  ["Milho verde", "Milho batido com leite e coado", "Canela por cima", "Clássico de festa junina; venda forte em junho e julho."],
  ["Açaí com banana", "Açaí batido com banana", "Leite ninho polvilhado na mistura", "Açaí + morango e açaí + leite condensado."],
  ["Café cremoso", "Café forte frio + base cremosa", "Chocolate em pó para virar cappuccino", "Sabor adulto; ótimo para vender em escritórios e academias."],
  ["Pistache", "Base cremosa + pasta de pistache", "Pistache triturado", "Sabor premium: cobre preço maior e rende foto bonita."],
  ["Morango (água, econômico)", "Suco de morango + açúcar, sem leite", "Um pouco de suco de limão para realçar", "Versão barata para preço de entrada; avise no cardápio que é à base de água."],
  ["Tutti-frutti / chiclete", "Base cremosa + essência e corante rosa", "Granulado colorido", "Crianças adoram; capriche na cor, sem exagerar no corante."]
];
function mostrarSabores(filtro) {
  const f = (filtro || "").toLowerCase();
  const lista = SABORES.filter((s) => !f || s.join(" ").toLowerCase().includes(f));
  $("#listaSabores").innerHTML = lista.length
    ? lista.map((s) => `<button data-sabor="${esc(s[0])}">${esc(s[0])}</button>`).join("")
    : '<p class="vazio">Nenhum sabor encontrado com essa busca.</p>';
}
mostrarSabores("");
$("#saborBusca").addEventListener("input", (e) => mostrarSabores(e.target.value));
$("#listaSabores").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sabor]");
  if (!b) return;
  const s = SABORES.find((x) => x[0] === b.getAttribute("data-sabor"));
  if (!s) return;
  $("#saborDetalhe").innerHTML = `<p><span class="grande">${esc(s[0])}</span></p>
    <p><strong>Base:</strong> ${esc(s[1])}.<br><strong>Toque especial:</strong> ${esc(s[2])}.<br><strong>Combinação que vende:</strong> ${esc(s[3])}</p>
    <p class="dica">Base cremosa padrão: 1 litro de leite + 1 lata de leite condensado + 1 caixinha de creme de leite, batidos com o sabor. Rende cerca de 14–16 geladinhos de 100 ml.</p>`;
});

/* ---------- 4. Produção e lotes ---------- */
$("#loteData").value = hojeISO();
function validadeDoLote(l) {
  const d = new Date(l.data + "T12:00:00");
  d.setDate(d.getDate() + (Number(l.validadeDias) || 45));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function renderLotes() {
  const el = $("#listaLotes");
  if (!dados.lotes.length) { el.innerHTML = '<p class="vazio">Nenhum lote registrado ainda. Registre a produção do dia aqui.</p>'; return; }
  el.innerHTML = dados.lotes.slice().reverse().map((l) => `
    <div class="item"><div class="cab"><strong>${esc(l.sabor)}</strong><span>${l.restante} de ${l.qtd} un.</span></div>
    <div>Produzido em ${fmtData(l.data)} · vence em ${fmtData(validadeDoLote(l))}</div>
    <div class="acoes-item">
      <button class="btn-cinza" data-lote-menos="${l.id}">−1 vendido</button>
      <button class="btn-cinza" data-lote-menos10="${l.id}">−10 vendidos</button>
      <button class="btn-vermelho" data-lote-excluir="${l.id}">Excluir lote</button>
    </div></div>`).join("");
}
$("#loteAdd").addEventListener("click", () => {
  const sabor = $("#loteSabor").value.trim();
  const qtd = Math.max(1, Math.round(num($("#loteQtd"))));
  if (!sabor) { alert("Informe o sabor do lote."); return; }
  dados.lotes.push({ id: novoId(), sabor, qtd, restante: qtd, data: $("#loteData").value || hojeISO(), validadeDias: Math.max(1, Math.round(num($("#loteValidadeDias")))) });
  salvar(); renderLotes(); renderValidade();
  $("#loteSabor").value = "";
});
$("#listaLotes").addEventListener("click", (e) => {
  const menos = e.target.closest("[data-lote-menos]");
  const menos10 = e.target.closest("[data-lote-menos10]");
  const excluir = e.target.closest("[data-lote-excluir]");
  if (menos || menos10) {
    const id = (menos || menos10).getAttribute(menos ? "data-lote-menos" : "data-lote-menos10");
    const l = dados.lotes.find((x) => x.id === id);
    if (l) l.restante = Math.max(0, l.restante - (menos ? 1 : 10));
  }
  if (excluir && confirm("Excluir este lote?")) dados.lotes = dados.lotes.filter((x) => x.id !== excluir.getAttribute("data-lote-excluir"));
  if (menos || menos10 || excluir) { salvar(); renderLotes(); renderValidade(); }
});

/* ---------- 5. Estoque ---------- */
function renderEstoque() {
  const el = $("#listaEstoque");
  if (!dados.estoque.length) { el.innerHTML = '<p class="vazio">Estoque vazio. Cadastre leite condensado, saquinhos, frutas e o que mais você usa.</p>'; return; }
  el.innerHTML = dados.estoque.map((i) => {
    const baixo = Number(i.qtd) <= Number(i.minimo);
    return `<div class="item"><div class="cab"><strong>${esc(i.nome)}</strong>
      <span class="selo ${baixo ? "alerta" : "ok"}">${Number(i.qtd).toLocaleString("pt-BR")} ${esc(i.unidade)}${baixo ? " — repor!" : ""}</span></div>
      <div class="acoes-item">
        <button class="btn-cinza" data-est-menos="${i.id}">−1</button>
        <button class="btn-cinza" data-est-mais="${i.id}">+1</button>
        <button class="btn-vermelho" data-est-excluir="${i.id}">Excluir</button>
      </div></div>`;
  }).join("");
}
$("#estAdd").addEventListener("click", () => {
  const nome = $("#estNome").value.trim();
  if (!nome) { alert("Informe o nome do item."); return; }
  dados.estoque.push({ id: novoId(), nome, qtd: num($("#estQtd")), unidade: $("#estUnidade").value, minimo: num($("#estMinimo")) });
  salvar(); renderEstoque(); $("#estNome").value = "";
});
$("#listaEstoque").addEventListener("click", (e) => {
  const mais = e.target.closest("[data-est-mais]");
  const menos = e.target.closest("[data-est-menos]");
  const excluir = e.target.closest("[data-est-excluir]");
  const alvo = mais || menos;
  if (alvo) {
    const i = dados.estoque.find((x) => x.id === alvo.getAttribute(mais ? "data-est-mais" : "data-est-menos"));
    if (i) i.qtd = Math.max(0, Number(i.qtd) + (mais ? 1 : -1));
  }
  if (excluir && confirm("Excluir este item do estoque?")) dados.estoque = dados.estoque.filter((x) => x.id !== excluir.getAttribute("data-est-excluir"));
  if (alvo || excluir) { salvar(); renderEstoque(); }
});

/* ---------- 6. Validade ---------- */
function renderValidade() {
  const el = $("#listaValidade");
  const ativos = dados.lotes.filter((l) => l.restante > 0)
    .map((l) => ({ l, vence: validadeDoLote(l), faltam: diasEntre(hojeISO(), validadeDoLote(l)) }))
    .sort((a, b) => a.faltam - b.faltam);
  if (!ativos.length) { el.innerHTML = '<p class="vazio">Nenhum lote com geladinhos em estoque. Registre a produção no módulo Produção.</p>'; return; }
  el.innerHTML = ativos.map(({ l, vence, faltam }) => {
    const classe = faltam < 0 ? "vencido" : faltam <= 7 ? "alerta" : "ok";
    const texto = faltam < 0 ? "vencido há " + Math.abs(faltam) + " dia(s) — não venda" : faltam === 0 ? "vence hoje" : "faltam " + faltam + " dia(s)";
    return `<div class="item"><div class="cab"><strong>${esc(l.sabor)}</strong><span class="selo ${classe}">${texto}</span></div>
      <div>${l.restante} un. · produzido em ${fmtData(l.data)} · validade ${fmtData(vence)}</div></div>`;
  }).join("");
}

/* ---------- 7. Encomendas ---------- */
function renderEncomendas() {
  const el = $("#listaEncomendas");
  if (!dados.encomendas.length) { el.innerHTML = '<p class="vazio">Nenhuma encomenda salva. Anote aqui para não perder pedido nem sinal.</p>'; return; }
  el.innerHTML = dados.encomendas.slice().reverse().map((e) => {
    const falta = Math.max(0, Number(e.valor) - Number(e.sinal));
    const msg = `Oi, ${e.cliente}! Sua encomenda (${e.pedido}) está ${e.entregue ? "entregue" : "confirmada"}. Total ${BRL(e.valor)}${Number(e.sinal) > 0 ? ", sinal de " + BRL(e.sinal) + " recebido" : ""}${falta > 0 && !e.entregue ? ", falta " + BRL(falta) + " na entrega" : ""}. Obrigado(a)!`;
    return `<div class="item"><div class="cab"><strong>${esc(e.cliente)}</strong>
      <span class="selo ${e.entregue ? "ok" : "alerta"}">${e.entregue ? "entregue" : "pendente"}</span></div>
      <div>${esc(e.pedido)}<br>Total ${BRL(e.valor)} · sinal ${BRL(e.sinal)} · falta <strong>${BRL(falta)}</strong>
      ${e.entrega ? "<br>Entrega: " + fmtData(e.entrega) + " às " + e.entrega.slice(11, 16) : ""}</div>
      <div class="acoes-item">
        ${e.fone ? `<a class="btn-verde" target="_blank" rel="noopener" href="${linkWhats(e.fone, msg)}">WhatsApp</a>` : ""}
        <button class="btn-cinza" data-enc-entregue="${e.id}">${e.entregue ? "Reabrir" : "Marcar entregue"}</button>
        <button class="btn-vermelho" data-enc-excluir="${e.id}">Excluir</button>
      </div></div>`;
  }).join("");
}
$("#encAdd").addEventListener("click", () => {
  const cliente = $("#encCliente").value.trim();
  if (!cliente) { alert("Informe o nome do cliente."); return; }
  dados.encomendas.push({
    id: novoId(), cliente, fone: $("#encFone").value.trim(), pedido: $("#encPedido").value.trim(),
    valor: num($("#encValor")), sinal: num($("#encSinal")), entrega: $("#encEntrega").value, entregue: false
  });
  salvar(); renderEncomendas();
  ["encCliente", "encFone", "encPedido"].forEach((id) => { document.getElementById(id).value = ""; });
});
$("#listaEncomendas").addEventListener("click", (e) => {
  const ent = e.target.closest("[data-enc-entregue]");
  const exc = e.target.closest("[data-enc-excluir]");
  if (ent) { const x = dados.encomendas.find((y) => y.id === ent.getAttribute("data-enc-entregue")); if (x) x.entregue = !x.entregue; }
  if (exc && confirm("Excluir esta encomenda?")) dados.encomendas = dados.encomendas.filter((y) => y.id !== exc.getAttribute("data-enc-excluir"));
  if (ent || exc) { salvar(); renderEncomendas(); }
});

/* ---------- 8. Clientes ---------- */
function renderClientes() {
  const el = $("#listaClientes");
  if (!dados.clientes.length) { el.innerHTML = '<p class="vazio">Nenhum cliente salvo. Guarde nome e WhatsApp de quem compra sempre.</p>'; return; }
  const msgBase = $("#cliMensagem").value;
  el.innerHTML = dados.clientes.map((c) => `
    <div class="item"><div class="cab"><strong>${esc(c.nome)}</strong><span>${esc(c.fone)}</span></div>
    <div>${c.sabor ? "Favorito: " + esc(c.sabor) + "<br>" : ""}${c.obs ? esc(c.obs) : ""}</div>
    <div class="acoes-item">
      <a class="btn-verde" target="_blank" rel="noopener" href="${linkWhats(c.fone, msgBase)}">Enviar mensagem</a>
      <button class="btn-vermelho" data-cli-excluir="${c.id}">Excluir</button>
    </div></div>`).join("");
}
$("#cliAdd").addEventListener("click", () => {
  const nome = $("#cliNome").value.trim();
  const fone = $("#cliFone").value.trim();
  if (!nome || soDigitos(fone).length < 10) { alert("Informe nome e WhatsApp com DDD."); return; }
  dados.clientes.push({ id: novoId(), nome, fone, sabor: $("#cliSabor").value.trim(), obs: $("#cliObs").value.trim() });
  salvar(); renderClientes();
  ["cliNome", "cliFone", "cliSabor", "cliObs"].forEach((id) => { document.getElementById(id).value = ""; });
});
$("#cliMensagem").addEventListener("input", renderClientes);
$("#listaClientes").addEventListener("click", (e) => {
  const exc = e.target.closest("[data-cli-excluir]");
  if (exc && confirm("Excluir este cliente?")) { dados.clientes = dados.clientes.filter((y) => y.id !== exc.getAttribute("data-cli-excluir")); salvar(); renderClientes(); }
});

/* ---------- 9. Etiquetas ---------- */
$("#etqFab").value = hojeISO();
(function () { const d = new Date(); d.setDate(d.getDate() + 45); $("#etqVal").value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
function gerarEtiquetas() {
  const marca = $("#etqMarca").value.trim() || "Geladinho artesanal";
  const sabor = $("#etqSabor").value.trim() || "Sabor";
  const preco = BRL(num($("#etqPreco")));
  const qtd = Math.min(60, Math.max(1, Math.round(num($("#etqQtd")))));
  const fab = fmtData($("#etqFab").value);
  const val = fmtData($("#etqVal").value);
  dados.marca = marca; salvar();
  $("#folhaEtiquetas").innerHTML = Array.from({ length: qtd }, () => `
    <div class="etiqueta"><div class="marca-etq">${esc(marca)}</div>
    <div class="sabor-etq">${esc(sabor)}</div>
    <div class="preco-etq">${preco}</div>
    <div class="datas-etq">Fab. ${fab} · Val. ${val}<br>Manter congelado</div></div>`).join("");
}
$("#etqGerar").addEventListener("click", gerarEtiquetas);
$("#etqImprimir").addEventListener("click", () => {
  if (!$("#folhaEtiquetas").children.length) gerarEtiquetas();
  document.body.className = "imprimindo-etiquetas";
  window.print();
  setTimeout(() => { document.body.className = ""; }, 500);
});

/* ---------- 10. Cardápio ---------- */
function renderCardapio() {
  const marca = $("#carMarca").value.trim() || dados.marca || "Meus Geladinhos";
  const itens = dados.cardapio.length
    ? dados.cardapio.map((i) => `<div class="cardapio-item"><div><strong>${esc(i.sabor)}</strong>${i.desc ? `<small>${esc(i.desc)}</small>` : ""}</div>
        <div class="preco">${BRL(i.preco)}</div></div>
        <div class="acoes-item"><button class="btn-vermelho" data-car-excluir="${i.id}">Remover ${esc(i.sabor)}</button></div>`).join("")
    : '<p class="vazio">Adicione os sabores e preços para montar seu cardápio.</p>';
  $("#cardapioVisual").innerHTML = `<h3>🍓 ${esc(marca)} 🍓</h3><p class="sub">Geladinhos artesanais — peça pelo WhatsApp</p>${itens}`;
}
$("#carAdd").addEventListener("click", () => {
  const sabor = $("#carSabor").value.trim();
  if (!sabor) { alert("Informe o sabor."); return; }
  dados.cardapio.push({ id: novoId(), sabor, preco: num($("#carPreco")), desc: $("#carDesc").value.trim() });
  if ($("#carMarca").value.trim()) dados.marca = $("#carMarca").value.trim();
  salvar(); renderCardapio();
  $("#carSabor").value = ""; $("#carDesc").value = "";
});
$("#carMarca").addEventListener("input", renderCardapio);
$("#cardapioVisual").addEventListener("click", (e) => {
  const exc = e.target.closest("[data-car-excluir]");
  if (exc) { dados.cardapio = dados.cardapio.filter((y) => y.id !== exc.getAttribute("data-car-excluir")); salvar(); renderCardapio(); }
});
function cardapioTexto() {
  const marca = $("#carMarca").value.trim() || dados.marca || "Meus Geladinhos";
  const linhas = dados.cardapio.map((i) => `• ${i.sabor} — ${BRL(i.preco)}${i.desc ? " (" + i.desc + ")" : ""}`);
  return `🍓 *${marca}* 🍓\nGeladinhos artesanais\n\n${linhas.join("\n")}\n\nPeça pelo WhatsApp!`;
}
$("#carCopiar").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(cardapioTexto()); alert("Cardápio copiado! Cole no WhatsApp, Instagram ou onde quiser."); }
  catch (e) { prompt("Copie o cardápio:", cardapioTexto()); }
});
$("#carWhats").addEventListener("click", () => {
  window.open("https://wa.me/?text=" + encodeURIComponent(cardapioTexto()), "_blank", "noopener");
});
$("#carImprimir").addEventListener("click", () => {
  document.body.className = "imprimindo-cardapio";
  window.print();
  setTimeout(() => { document.body.className = ""; }, 500);
});

/* ---------- 12. Problemas ---------- */
const PROBLEMAS = [
  ["Geladinho ficou duro, cheio de gelo (cristalizado)", "Muita água e pouco açúcar/gordura, ou congelamento lento. Aumente leite condensado/creme de leite, não dilua demais a base e congele em camada única, com o freezer bem frio. Um pouco de liga neutra (emulsificante próprio para sorvete, na dose do fabricante) também ajuda na textura."],
  ["Ficou aguado e sem gosto", "Fruta com muita água ou base diluída. Concentre a polpa, reduza o leite, prove a mistura antes de encher: congelado, o sabor diminui — a mistura deve estar um pouco mais doce e intensa que o ponto final."],
  ["Separou em camadas (água embaixo, creme em cima)", "Mistura descansou antes de congelar ou foi enchida morna. Bata bem, encha os saquinhos logo em seguida e leve ao freezer imediatamente, deitados."],
  ["Saquinho vazando ou estourando", "Encheu demais ou amarrou frouxo. Deixe 2–3 cm livres para o nó, tire o ar, amarre firme (ou sele) e não aperte ao empilhar enquanto ainda está mole. Confira se o saquinho é próprio para congelamento."],
  ["Azedou / gosto estranho", "Leite ou fruta passados, ou contaminação na bancada/funil. Confira a validade dos ingredientes, higienize tudo, não deixe a mistura esperando fora da geladeira e respeite a validade do lote. Na dúvida, descarte."],
  ["Não congela direito / fica mole", "Freezer sobrecarregado, porta abrindo toda hora ou temperatura alta. Produza em levas menores, espalhe em camada única no início e evite abrir o freezer nas primeiras horas."],
  ["Vende pouco mesmo com preço bom", "Pouca variedade, ponto fraco ou ninguém sabe que você vende. Tenha 5–8 sabores (incluindo um econômico e um premium), poste foto da caixa cheia, avise clientes no WhatsApp e ofereça combo (ex.: 3 por um preço fechado)."],
  ["Lucro some no fim do mês", "Preço calculado sem saquinho, energia e mão de obra, ou desperdício alto. Use a calculadora incluindo tudo, registre lotes e vendas e controle a validade para não jogar produto fora."]
];
$("#listaProblemas").innerHTML = PROBLEMAS.map((p) => `<details><summary>${esc(p[0])}</summary><p>${esc(p[1])}</p></details>`).join("");

/* ---------- Backup ---------- */
$("#btnExportar").addEventListener("click", () => {
  const conteudo = JSON.stringify({ app: "geladinho-studio", versao: 1, exportadoEm: new Date().toISOString(), dados }, null, 2);
  const blob = new Blob([conteudo], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "geladinho-studio-backup-" + hojeISO() + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  $("#backupStatus").textContent = "Backup exportado. Guarde o arquivo em lugar seguro.";
});
$("#inputImportar").addEventListener("change", (e) => {
  const arquivo = e.target.files && e.target.files[0];
  if (!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = () => {
    try {
      const obj = JSON.parse(String(leitor.result));
      const novos = obj && obj.dados ? obj.dados : obj;
      if (!novos || typeof novos !== "object" || !Array.isArray(novos.lotes)) throw new Error("formato");
      if (!confirm("Importar este backup? Ele substitui os dados atuais deste aparelho.")) return;
      dados = Object.assign({ lotes: [], estoque: [], encomendas: [], clientes: [], cardapio: [], marca: "" }, novos);
      salvar(); iniciar();
      $("#backupStatus").textContent = "Backup importado com sucesso.";
    } catch (err) {
      $("#backupStatus").textContent = "Não consegui ler esse arquivo. Confira se é o backup do Geladinho Studio.";
    }
    e.target.value = "";
  };
  leitor.readAsText(arquivo);
});

/* ---------- Início ---------- */
function iniciar() {
  if (dados.marca) { $("#carMarca").value = dados.marca; $("#etqMarca").value = dados.marca; }
  calcular(); escalar();
  renderLotes(); renderEstoque(); renderValidade();
  renderEncomendas(); renderClientes(); renderCardapio();
}
iniciar();

/* ---------- Geladinho Master ---------- */
function masterCalc(){
 const v=id=>num(document.getElementById(id));
 const un=Math.floor(v('renLitros')*1000*(1-v('renPerda')/100)/Math.max(1,v('renMl')));
 $('#renRes').innerHTML=`<p>Rende <span class="grande">${un} geladinhos</span></p><p>Separe ${Math.ceil(un*(1+v('renReserva')/100))} saquinhos, etiquetas e lacres.</p>`;
 const rec=v('comQtd')/Math.max(1,v('comRende'));
 $('#comRes').innerHTML=`<p><strong>${rec.toFixed(1)} receitas</strong></p><p>Leite ${ (rec*v('comLeite')).toFixed(1)} L · condensado ${Math.ceil(rec*v('comCond'))} latas · creme ${Math.ceil(rec*v('comCreme'))} · fruta ${(rec*v('comFruta')).toFixed(1)} kg · saquinhos ${Math.ceil(v('comQtd')*1.05)}</p>`;
 const precoAta=v('ataPreco')*(1-v('ataDesc')/100);
 $('#ataRes').innerHTML=`<p>Atacado: <span class="grande">${BRL(precoAta)}</span> cada · total ${BRL(precoAta*v('ataQtd'))} · lucro ${BRL((precoAta-v('ataCusto'))*v('ataQtd'))}</p><p>Festa: sugerido <strong>${Math.ceil(v('ataConv')*v('ataPor')*1.1)} unidades</strong> (com 10% reserva).</p>`;
 const vendidos=Math.max(0,v('perProd')-v('perPerd')), energiaDia=v('perW')/1000*v('perH')*v('perTarifa');
 const lucro=vendidos*v('perPreco')-v('perProd')*v('perCusto');
 $('#perRes').innerHTML=`<p>Lucro do lote: <span class="grande">${BRL(lucro)}</span> · perda ${BRL(v('perPerd')*v('perCusto'))}</p><p>Energia estimada ${BRL(energiaDia)}/dia, ${BRL(energiaDia*30)}/mês. Equilíbrio mensal: <strong>${v('perPreco')>v('perCusto')?Math.ceil((v('perFixo')+energiaDia*30)/(v('perPreco')-v('perCusto'))):'—'} unidades</strong>.</p>`;
 const dev=Math.max(0,v('revEnv')-v('revVend')), bruto=v('revVend')*v('revPreco');
 $('#revRes').innerHTML=`<p>Devolver <strong>${dev}</strong> · acerto <span class="grande">${BRL(bruto*(1-v('revCom')/100))}</span></p>`;
 const tot=Math.max(1,v('tecTotal'));
 $('#tecRes').innerHTML=`<p>Açúcar ${(v('tecAcucar')/tot*100).toFixed(1)}% · gordura ${(v('tecGordura')/tot*100).toFixed(1)}% · sólidos ${(v('tecSolidos')/tot*100).toFixed(1)}%</p><p>Recheio total ${(v('tecUn')*v('tecRecheio')/1000).toFixed(2)} kg · cada camada ≈ ${Math.round(tot/Math.max(1,v('tecCamadas')))} g por receita · fruta aproveitável ${(v('tecFruta')*v('tecAprov')/100).toFixed(2)} kg.</p>`;
 const entradas=dados.financeiro.filter(x=>x.tipo==='entrada').reduce((a,x)=>a+x.valor,0), saidas=dados.financeiro.filter(x=>x.tipo==='saida').reduce((a,x)=>a+x.valor,0);
 $('#finRes').innerHTML=`<p>Entradas ${BRL(entradas)} · saídas ${BRL(saidas)} · saldo <span class="grande">${BRL(entradas-saidas)}</span></p>`;
 $('#painelRes').innerHTML=`<p><strong>${dados.lotes.length}</strong> lotes · <strong>${dados.encomendas.length}</strong> encomendas · <strong>${dados.clientes.length}</strong> clientes · <strong>${dados.cardapio.length}</strong> sabores no cardápio · saldo ${BRL(entradas-saidas)}</p>`;
 $('#arteVisual').innerHTML=`<h3>${esc($('#arteTexto').value)}</h3><p class="grande">${esc($('#artePreco').value)}</p><p>${esc(dados.marca||'Geladinho Master')}</p>`;
}
document.addEventListener('input',e=>{if(e.target.closest('#mod-rendimento,#mod-compras,#mod-atacado,#mod-perdas,#mod-revendedores,#mod-tecnica,#mod-resultados'))masterCalc();});
function listaSimples(chave,el,fmt){const a=dados[chave]||[];$(el).innerHTML=a.length?a.slice().reverse().map(x=>`<div class="item">${fmt(x)}</div>`).join(''):'<p class="vazio">Nada registrado ainda.</p>';}
function renderMaster(){
 listaSimples('laboratorio','#labLista',x=>`<strong>${esc(x.nome)}</strong> · nota ${x.nota}<br>${esc(x.obs)}`);
 listaSimples('planos','#plaLista',x=>`<strong>${esc(x.sabor)}</strong> · ${x.qtd} un. · ${fmtData(x.data)}<br>${esc(x.etapa)}`);
 listaSimples('qualidade','#quaLista',x=>`<strong>${esc(x.lote)}</strong> · ${x.temp}°C · ${esc(x.defeito)} · nota ${x.nota}`);
 listaSimples('fornecedores','#forLista',x=>`<strong>${esc(x.nome)}</strong> · ${esc(x.prod)} · ${BRL(x.preco)} ${x.fone?`<br><a href="${linkWhats(x.fone,'Olá! Quero cotar '+x.prod)}" target="_blank" rel="noopener">WhatsApp</a>`:''}`);
 listaSimples('financeiro','#finLista',x=>`${x.tipo==='entrada'?'＋':'－'} <strong>${BRL(x.valor)}</strong> · ${esc(x.desc)}`);
 masterCalc();
}
$('#labAdd').onclick=()=>{if(!$('#labNome').value.trim())return alert('Informe o teste.');dados.laboratorio.push({nome:$('#labNome').value,nota:num($('#labNota')),obs:$('#labObs').value});salvar();renderMaster();};
$('#plaAdd').onclick=()=>{dados.planos.push({sabor:$('#plaSabor').value,qtd:num($('#plaQtd')),data:$('#plaData').value||hojeISO(),etapa:$('#plaEtapa').value});salvar();renderMaster();};
$('#quaAdd').onclick=()=>{dados.qualidade.push({lote:$('#quaLote').value,temp:num($('#quaTemp')),defeito:$('#quaDefeito').value,nota:num($('#quaNota'))});salvar();renderMaster();};
$('#forAdd').onclick=()=>{dados.fornecedores.push({nome:$('#forNome').value,prod:$('#forProd').value,preco:num($('#forPreco')),fone:$('#forFone').value});salvar();renderMaster();};
$('#finAdd').onclick=()=>{dados.financeiro.push({desc:$('#finDesc').value,valor:num($('#finValor')),tipo:$('#finTipo').value});salvar();renderMaster();};
$('#ataWhats').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent($('#ataRes').innerText),'_blank');
$('#arteCopiar').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText($('#arteTexto').value+' '+$('#artePreco').value);
renderMaster();
