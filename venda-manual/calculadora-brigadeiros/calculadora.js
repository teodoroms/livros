"use strict";
/* Receita base: 395g leite condensado + 30g chocolate + 20g manteiga ≈ 375g de massa.
   Granulado para enrolar ≈ 4g por unidade de 15g (proporcional ao tamanho). */
const RECEITA = { massa: 375, leiteCondensado: 395, chocolate: 30, manteiga: 20, granuladoPor15g: 4 };
const INGREDIENTES = [
  { id: "lc", nome: "Leite condensado", unidade: "g", emb: 395, embRotulo: "lata 395 g", preco: 6.50, porReceita: r => r * RECEITA.leiteCondensado },
  { id: "choc", nome: "Chocolate em pó 50%", unidade: "g", emb: 200, embRotulo: "pacote 200 g", preco: 9.00, porReceita: r => r * RECEITA.chocolate },
  { id: "mant", nome: "Manteiga", unidade: "g", emb: 200, embRotulo: "tablete 200 g", preco: 12.00, porReceita: r => r * RECEITA.manteiga },
  { id: "gran", nome: "Granulado", unidade: "g", emb: 500, embRotulo: "pacote 500 g", preco: 14.00, porReceita: (r, u, t) => u * RECEITA.granuladoPor15g * (t / 15) },
  { id: "form", nome: "Forminhas", unidade: "un", emb: 100, embRotulo: "pacote 100 un", preco: 6.00, porReceita: (r, u) => u }
];
function calcular({ unidades, tamanho, precos, gasPorReceita, embalagem, margem }) {
  const receitas = Math.ceil((unidades * tamanho) / RECEITA.massa);
  const itens = INGREDIENTES.map(ing => {
    const precisa = ing.porReceita(receitas, unidades, tamanho);
    const pacotes = Math.ceil(precisa / ing.emb);
    const custo = (precisa / ing.emb) * precos[ing.id];
    return { ...ing, precisa, pacotes, custo };
  });
  const custoTotal = itens.reduce((s, i) => s + i.custo, 0) + receitas * gasPorReceita + embalagem;
  const custoUnidade = custoTotal / unidades;
  const precoUnidade = custoUnidade * (1 + margem / 100);
  return { receitas, itens, custoTotal, custoUnidade, precoUnidade,
           precoCento: precoUnidade * 100, vendaTotal: precoUnidade * unidades,
           lucro: precoUnidade * unidades - custoTotal };
}
if (typeof module !== "undefined") module.exports = { calcular, RECEITA, INGREDIENTES };

if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  let modo = "festa", ultimo = null;
  const tbody = document.querySelector("#tabelaIngredientes tbody");
  INGREDIENTES.forEach(ing => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><strong>${ing.nome}</strong><br><small>${ing.embRotulo}</small></td>
      <td id="precisa-${ing.id}">—</td><td id="comprar-${ing.id}">—</td>
      <td><input type="number" id="preco-${ing.id}" value="${ing.preco.toFixed(2)}" min="0" step="0.10" inputmode="decimal" aria-label="Preço ${ing.nome}"></td>
      <td id="custo-${ing.id}">—</td>`;
    tbody.appendChild(tr);
  });
  const salvo = JSON.parse(localStorage.getItem("calc-brigadeiros") || "{}");
  Object.entries(salvo).forEach(([id, v]) => { if ($(id)) $(id).value = v; });
  function unidades() {
    return modo === "festa"
      ? Math.max(1, (+$("convidados").value || 0) * (+$("porPessoa").value || 0))
      : Math.max(1, +$("quantidade").value || 0);
  }
  function atualizar() {
    const u = unidades(), tamanho = +$("tamanho").value;
    const precos = {}; INGREDIENTES.forEach(i => precos[i.id] = +$("preco-" + i.id).value || 0);
    ultimo = { u, tamanho, ...calcular({ unidades: u, tamanho, precos,
      gasPorReceita: +$("precoGas").value || 0, embalagem: +$("precoEmbalagem").value || 0,
      margem: +$("margem").value || 0 }) };
    $("totalUnidades").textContent = u.toLocaleString("pt-BR");
    $("totalReceitas").textContent = `${ultimo.receitas} receita(s) • massa total ≈ ${(u * tamanho / 1000).toLocaleString("pt-BR", {maximumFractionDigits:2})} kg`;
    ultimo.itens.forEach(i => {
      $("precisa-" + i.id).textContent = i.unidade === "g"
        ? (i.precisa >= 1000 ? (i.precisa/1000).toLocaleString("pt-BR",{maximumFractionDigits:2}) + " kg" : Math.ceil(i.precisa) + " g")
        : i.precisa + " un";
      $("comprar-" + i.id).textContent = `${i.pacotes} × ${i.embRotulo}`;
      $("custo-" + i.id).textContent = brl(i.custo);
    });
    $("custoTotal").textContent = brl(ultimo.custoTotal);
    $("custoUnidade").textContent = brl(ultimo.custoUnidade);
    $("precoUnidade").textContent = brl(ultimo.precoUnidade);
    $("precoCento").textContent = brl(ultimo.precoCento);
    $("vendaTotal").textContent = brl(ultimo.vendaTotal);
    $("lucroTotal").textContent = brl(ultimo.lucro);
    const manual = parseFloat($("precoManual").value), aviso = $("avisoPreco");
    if (manual > 0) {
      const lucroM = manual * u - ultimo.custoTotal;
      aviso.hidden = false;
      aviso.className = "aviso" + (lucroM >= 0 ? " ok" : "");
      aviso.textContent = lucroM >= 0
        ? `Vendendo a ${brl(manual)}: lucro de ${brl(lucroM)} no total.`
        : `⚠️ Vendendo a ${brl(manual)} você perde ${brl(-lucroM)}. O custo por unidade é ${brl(ultimo.custoUnidade)}.`;
    } else aviso.hidden = true;
    const guardar = {};
    document.querySelectorAll("input,select").forEach(el => guardar[el.id] = el.value);
    localStorage.setItem("calc-brigadeiros", JSON.stringify(guardar));
  }
  function resumo() {
    const linhas = ultimo.itens.map(i => `• ${i.nome}: comprar ${i.pacotes} × ${i.embRotulo}`).join("\n");
    return `🍫 Calculadora de Brigadeiros\n${ultimo.u} brigadeiros de ${ultimo.tamanho} g (${ultimo.receitas} receitas)\n\nLista de compras:\n${linhas}\n\nCusto total: ${brl(ultimo.custoTotal)} (${brl(ultimo.custoUnidade)}/un)\nPreço sugerido: ${brl(ultimo.precoUnidade)}/un • cento ${brl(ultimo.precoCento)}\nLucro estimado: ${brl(ultimo.lucro)}`;
  }
  $("aba-festa").onclick = () => { modo = "festa"; $("painel-festa").hidden = false; $("painel-encomenda").hidden = true;
    $("aba-festa").classList.add("ativa"); $("aba-encomenda").classList.remove("ativa"); atualizar(); };
  $("aba-encomenda").onclick = () => { modo = "encomenda"; $("painel-festa").hidden = true; $("painel-encomenda").hidden = false;
    $("aba-encomenda").classList.add("ativa"); $("aba-festa").classList.remove("ativa"); atualizar(); };
  document.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { $("quantidade").value = b.dataset.q; atualizar(); });
  document.querySelectorAll("input,select").forEach(el => el.addEventListener("input", atualizar));
  $("copiar").onclick = async () => { await navigator.clipboard.writeText(resumo()); $("copiar").textContent = "✅ Copiado!"; setTimeout(() => $("copiar").textContent = "📋 Copiar resumo", 2000); };
  $("whatsapp").onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(resumo()), "_blank");
  $("imprimir").onclick = () => window.print();
  atualizar();
}
