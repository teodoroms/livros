'use strict';
/* Mateiro Inteligente — dados só neste aparelho (localStorage) */
var CHAVE='mateiroInteligenteV1';
var estado=carregar();
function carregar(){try{var e=JSON.parse(localStorage.getItem(CHAVE));if(e&&typeof e==='object')return Object.assign(padrao(),e);}catch(x){}return padrao();}
function padrao(){return{checks:{},kit:{},diario:[],quiz:{acertos:0,total:0,melhor:0},sim:{pontos:0,concluidos:{}},favoritos:[],notas:''};}
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(estado));}catch(x){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function semAcento(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}

var MODULOS=[
{id:'inicio',icone:'🏠',nome:'Início',desc:'Regras que salvam e todos os módulos',img:'imagens/banner.svg',alt:'Acampamento mateiro ao amanhecer no cerrado'},
{id:'fogo',icone:'🔥',nome:'Fogo',desc:'Fogueira segura, isca, lenha molhada e lei',img:'imagens/fogo.svg',alt:'Fogueira em cabana de gravetos com panela de ferro e lenha organizada'},
{id:'agua',icone:'💧',nome:'Água',desc:'Tratar, achar e calcular quantos litros levar',img:'imagens/agua.svg',alt:'Riacho cristalino na mata com cantil, garrafa e filtro portátil'},
{id:'gambiarras',icone:'🛠️',nome:'Gambiarras',desc:'Inventar com PET, lata, lona, corda e arame',img:'imagens/gambiarras.svg',alt:'Filtro de garrafa PET, fogareiro de lata e lona captando chuva'},
{id:'animais',icone:'🐆',nome:'Animais',desc:'Cobras, escorpiões, onça, pegadas e picadas',img:'imagens/animais.svg',alt:'Pegadas de onça na lama e onça ao fundo na margem do rio'},
{id:'abrigos',icone:'⛺',nome:'Abrigos',desc:'Lona, rede e material natural para cada tempo',img:'imagens/abrigos.svg',alt:'Tenda de lona em A, cobertura inclinada e rede com mosquiteiro'},
{id:'orientacao',icone:'🧭',nome:'Orientação',desc:'Bússola, sol, sombra e Cruzeiro do Sul',img:'imagens/orientacao.svg',alt:'Bússola e Cruzeiro do Sul indicando o sul'},
{id:'nos',icone:'🪢',nome:'Nós',desc:'Laís de guia, oito, volta do fiel, prusik e mais',img:'imagens/nos.svg',alt:'Diagramas de nós: laís de guia, nó oito, volta do fiel e prusik'},
{id:'kit',icone:'🎒',nome:'Kit Mateiro',desc:'Monte a mochila, pese e confira a lista',img:'imagens/kit.svg',alt:'Kit organizado: mochila, água, faca, corda, primeiros socorros, lanterna e bússola'},
{id:'mitos',icone:'⚠️',nome:'Mitos',desc:'Quiz: desaprenda o que pode matar',img:'imagens/mitos.svg',alt:'Placa de mito riscada e placa de verdade com sinal de certo'},
{id:'simulador',icone:'🎮',nome:'Simulador',desc:'Decisões difíceis sem sair do celular',img:'imagens/simulador.svg',alt:'Mapa de trilha com decisão, caminho errado e saída segura'},
{id:'meu-mato',icone:'📓',nome:'Meu Mato',desc:'Diário, favoritos, progresso e backup',img:'imagens/meu-mato.svg',alt:'Diário de mato com lista conferida e coração'}
];
function modulo(id){for(var i=0;i<MODULOS.length;i++)if(MODULOS[i].id===id)return MODULOS[i];return MODULOS[0];}

function capa(id,titulo,intro){
  var m=modulo(id);
  return '<div class="capa-modulo"><img src="'+m.img+'" alt="'+esc(m.alt)+'" loading="lazy"></div>'+
  '<section class="cartao"><h2>'+m.icone+' '+esc(titulo)+'</h2><p>'+intro+'</p></section>';
}
function mini(etiqueta,classe,titulo,corpo){
  return '<div class="mini">'+(etiqueta?'<span class="etiqueta '+classe+'">'+etiqueta+'</span>':'')+'<h3>'+titulo+'</h3>'+corpo+'</div>';
}
function checksHTML(grupo,itens){
  var h='<ul class="checks" data-grupo="'+grupo+'">';
  itens.forEach(function(t,i){
    var id=grupo+'-'+i, feito=!!estado.checks[id];
    h+='<li><label class="'+(feito?'feito':'')+'"><input type="checkbox" data-check="'+id+'" '+(feito?'checked':'')+'><span>'+t+'</span></label></li>';
  });
  return h+'</ul><div class="progresso"><i data-barra="'+grupo+'"></i></div><p class="dica" data-conta="'+grupo+'"></p>';
}
function atualizarBarras(){
  document.querySelectorAll('[data-barra]').forEach(function(b){
    var g=b.getAttribute('data-barra');
    var lista=document.querySelectorAll('input[data-check^="'+g+'-"]');
    var feitos=0;lista.forEach(function(c){if(c.checked)feitos++;});
    b.style.width=(lista.length?Math.round(feitos*100/lista.length):0)+'%';
    var conta=document.querySelector('[data-conta="'+g+'"]');
    if(conta)conta.textContent=feitos+' de '+lista.length+' conferidos — fica salvo neste aparelho.';
  });
}

/* ---------- FOGO ---------- */
function secFogo(){
return '<section class="secao" id="sec-fogo">'+capa('fogo','Fogo que ajuda, sem virar incêndio',
'Fogo aquece, cozinha, purifica água, espanta mosquito e sinaliza socorro. Mas no Brasil seco ele também destrói mata, roça e casa. Mateiro inteligente acende pequeno, cercado e apaga até ficar frio ao toque.')+
'<section class="cartao"><h2>Antes de riscar o fósforo</h2><div class="alerta vermelho"><strong>Lei e bom senso:</strong> em parque, reserva e época de queimada proibida, fogo pode ser crime e multa. Confira a regra do lugar, o vento e a seca. Se houver proibição ou risco, use fogareiro a gás/álcool onde permitido — ou não acenda.</div>'+
checksHTML('fogo-seguro',['Lugar limpo: tire folhas e capim seco num círculo de uns 3 metros','Cerca de pedras ou buraco raso para a brasa não espalhar','Água ou areia/terra do lado, pronta para apagar','Longe de barraca, rede, lona e galho seco por cima','Vento fraco e soprando para longe da mata seca','Nunca deixar fogo sozinho — nem “só um minutinho”','Apagar com água, mexer a cinza e conferir com a mão: frio ao toque'])+'</section>'+
'<section class="cartao"><h2>O triângulo do fogo</h2><p>Fogo precisa de três coisas ao mesmo tempo: <strong>calor</strong> (fósforo, isqueiro), <strong>combustível</strong> (isca, graveto, lenha) e <strong>oxigênio</strong> (ar). Tire um dos três e ele apaga — é assim que se controla e se apaga uma fogueira.</p><div class="grade">'+
mini('Isca','ambar','O que pega primeiro','<p>Algodão com vaselina, capim bem seco, casca fina e seca, lascas de madeira resinosa, papel, fiapos de tecido de algodão. Guarde isca seca num potinho ou saquinho fechado — é o item que mais falta quando chove.</p>')+
mini('Gravetos','ambar','Do tamanho de um lápis','<p>Graveto seco quebra com estalo; verde dobra. Junte um feixe generoso <em>antes</em> de acender: fogo novo morre enquanto você procura lenha.</p>')+
mini('Lenha','ambar','Do tamanho do pulso','<p>Entre com lenha grossa só quando a chama já estiver firme. Lenha demais cedo demais abafa o fogo e faz só fumaça.</p>')+
'</div></section>'+
'<section class="cartao"><h2>Formatos de fogueira</h2><div class="grade">'+
mini('Cabana (teepee)','','Pega rápido','<p>Gravetos apoiados uns nos outros formando uma cabaninha, isca no meio. Ótima para acender e ferver água rápido. Desaba conforme queima — vá alimentando.</p>')+
mini('Fogueira em grade','','Dura e cozinha bem','<p>Lenhas cruzadas em camadas, como uma grade. Queima devagar, faz boa brasa para panela e espeto.</p>')+
mini('Estrela','','Economiza lenha','<p>Troncos grossos com as pontas no centro, empurrando para dentro aos poucos. Ideal quando a lenha é pouca e a noite é longa.</p>')+
mini('Buraco Dakota','','Pouca fumaça e vento','<p>Buraco no chão com um túnel lateral de ar. Esconde a chama, protege do vento e cozinha bem. Tampe e restaure o lugar ao sair.</p>')+
'</div></section>'+
'<section class="cartao"><h2>Lenha molhada e chuva</h2><ol class="passos"><li>Procure madeira <strong>em pé e morta</strong> ou sob pedra/tronco: por dentro costuma estar seca.</li><li>Rache a lenha: o miolo exposto seca e pega fogo bem melhor que a casca molhada.</li><li>Faça lascas finas (“peninhas”) num graveto — a franja pega chama fácil.</li><li>Comece pequeno e protegido: sob lona alta (longe da chama) ou encostado numa pedra grande.</li><li>Seque a próxima lenha ao redor do fogo, sem encostar na chama.</li></ol>'+
'<div class="alerta"><strong>Sem fósforo?</strong> Isqueiro reserva em dois lugares diferentes vale mais que técnica difícil. Pedra de faísca (ferrocerium) funciona molhada, mas exige isca boa e treino em casa antes.</div></section>'+
'<section class="cartao"><h2>Apagar de verdade</h2><ol class="passos"><li>Jogue água aos poucos, sem se queimar com o vapor.</li><li>Mexa a cinza e as brasas com um pau.</li><li>Jogue mais água e terra/areia.</li><li>Encoste as costas da mão perto e depois na cinza: <strong>frio ao toque</strong> é o único “apagado” aceitável.</li></ol><p class="dica">Brasa “morta” com vento volta a acender horas depois. É assim que começam muitos incêndios de beira de estrada e acampamento.</p></section>'+
'</section>';
}

/* ---------- ÁGUA ---------- */
function secAgua(){
return '<section class="secao" id="sec-agua">'+capa('agua','Água: achar, tratar e calcular',
'Você aguenta semanas sem comida, mas só poucos dias sem água — e no calor do Brasil, trabalhando e suando, a conta cai rápido. Água de rio, lago e nascente pode parecer limpa e ainda assim trazer micróbios. Trate sempre.')+
'<section class="cartao"><h2>Calculadora de água</h2><p class="dica">Estimativa para planejar quanto levar e quanto procurar. Calor, subida e peso na mochila aumentam a necessidade.</p>'+
'<div class="linha-campos"><div class="campo"><label for="ag-pessoas">Pessoas</label><input id="ag-pessoas" type="number" min="1" max="50" value="2"></div>'+
'<div class="campo"><label for="ag-dias">Dias</label><input id="ag-dias" type="number" min="1" max="30" value="2"></div>'+
'<div class="campo"><label for="ag-clima">Clima</label><select id="ag-clima"><option value="2.5">Ameno / sombra</option><option value="3.5" selected>Quente</option><option value="5">Muito quente / caatinga / esforço pesado</option></select></div>'+
'<div class="campo"><label for="ag-uso">Uso</label><select id="ag-uso"><option value="0">Só beber</option><option value="1" selected>Beber + cozinhar</option><option value="2">Beber + cozinhar + higiene básica</option></select></div></div>'+
'<button class="btn" id="ag-calc">Calcular</button><div class="resultado" id="ag-res" aria-live="polite">Toque em Calcular.</div></section>'+
'<section class="cartao"><h2>Como tratar (do mais seguro ao quebra-galho)</h2><div class="grade">'+
mini('1 · Ferver','','O mais confiável','<p>Ebulição forte por <strong>1 minuto</strong> mata vírus, bactérias e protozoários. Em altitude alta (acima de uns 2.000 m), ferva 3 minutos. Deixe esfriar tampado.</p>')+
mini('2 · Filtro próprio','','Prático na trilha','<p>Filtro portátil de qualidade retém bactérias e protozoários. Muitos não retêm vírus: em água duvidosa, combine com desinfecção. Siga a vida útil e a limpeza do fabricante.</p>')+
mini('3 · Cloro / pastilha','azul','Seguir o rótulo','<p>Produtos de hipoclorito e pastilhas desinfetantes funcionam quando usados <strong>na dose e no tempo do rótulo</strong>. Água turva gasta o cloro: coe antes e espere o tempo completo.</p>')+
mini('4 · Sol (SODIS)','ambar','Só com sol forte','<p>Garrafa PET transparente, água clara, 6 horas de sol forte deitada sobre superfície clara/reflexiva. Dia nublado pede bem mais tempo. Não serve para água turva nem tira veneno químico.</p>')+
'</div><div class="alerta"><strong>Pano e filtro de garrafa PET</strong> tiram areia e sujeira visível e melhoram o gosto — mas <strong>não purificam</strong>. Depois deles, ainda ferva ou desinfete.</div></section>'+
'<section class="cartao"><h2>Onde achar água</h2><div class="grade">'+
mini('Sinais','','Siga a vida','<p>Vegetação mais verde e fechada, trilha de animais convergindo, insetos e pássaros ao amanhecer/anoitecer, som de água, fundo de vale e pé de encosta.</p>')+
mini('Chuva','azul','A mais limpa do mato','<p>Lona inclinada com um canto baixo pingando num recipiente (módulo Gambiarras). Descarte os primeiros minutos, que lavam a poeira da lona.</p>')+
mini('Orvalho','azul','Pouco, mas ajuda','<p>Pano limpo passado no capim de manhã cedo e torcido na garrafa. Rende pouco: é complemento, não fonte principal.</p>')+
mini('Evite','perigo','Água que adoece','<p>Poça parada com bicho morto, água com espuma/cheiro químico, abaixo de curral, esgoto ou plantação com veneno. Nenhum filtro caseiro tira agrotóxico e metal pesado.</p>')+
'</div></section>'+
'<section class="cartao"><h2>Desidratação: sinais e atitude</h2><p>Sede forte, boca seca, urina escura e pouca, dor de cabeça, tontura e cansaço fora do normal são avisos. Pare na sombra, beba em goles frequentes, afrouxe a roupa e descanse. Confusão mental, vômito, pele muito quente ou parar de suar no calor é emergência: resfrie a pessoa e busque socorro (192/193).</p>'+
'<div class="alerta verde"><strong>Regra prática:</strong> beba antes de ficar com muita sede e nunca raciona água a ponto de adoecer “para guardar”. Água no corpo protege você; água guardada na garrafa, não.</div></section>'+
'</section>';
}

/* ---------- GAMBIARRAS ---------- */
var GAMBIARRAS=[
{mat:'pet',nome:'Filtro de garrafa PET',uso:'Coar água turva antes de ferver/desinfetar',passos:['Corte a garrafa ao meio e vire a parte de cima como funil, com a tampa furada ou pano na boca.','Camadas de baixo para cima: algodão/pano, carvão triturado limpo, areia fina, areia grossa, pedrinhas.','Passe a água devagar, descartando os primeiros copos.','Depois ferva ou desinfete: este filtro NÃO purifica sozinho.'],aviso:'Carvão de fogueira não é carvão ativado de farmácia. Serve para coar e melhorar gosto.'},
{mat:'lata',nome:'Fogareiro de lata',uso:'Cozinhar com pouco graveto, protegido do vento',passos:['Lata grande limpa, com furos na parte de baixo (entrada de ar) e uma abertura lateral para alimentar.','Gravetos finos dentro, panela apoiada em pedras ou arame por cima.','Alimente aos poucos: fogareiro bom é chama pequena e constante.','Apague, esfrie e leve a lata embora — nada de lixo no mato.'],aviso:'Corte de lata é navalha: dobre ou lixe as bordas e use luva/pano para manusear.'},
{mat:'lona',nome:'Lona que capta chuva',uso:'Juntar água limpa sem esforço',passos:['Estique a lona inclinada entre árvores/estacas, com um canto bem mais baixo.','Nesse canto, amarre um funil de garrafa ou deixe pingar direto no recipiente.','Descarte os primeiros minutos de chuva.','Guarde a água tampada e, se for beber dias depois, trate.'],aviso:'Lona suja de terra contamina a água: lave antes se puder.'},
{mat:'pet',nome:'Corda de garrafa PET',uso:'Amarrar, pendurar e consertar sem corda',passos:['Corte a garrafa em espiral, virando uma fita longa e fina.','A fita de PET é surpreendentemente forte para amarrações leves.','Para mais força, trance duas ou três fitas.'],aviso:'Não use para sustentar pessoa nem carga pesada sobre alguém.'},
{mat:'lata',nome:'Sinalizador de lata/espelho',uso:'Chamar atenção de longe em resgate',passos:['Lata polida, tampa brilhante ou espelho refletem o sol a quilômetros.','Aponte o reflexo mirando com os dedos em V em direção a avião, barco ou equipe.','Pisque em grupos de três: é o sinal de socorro.'],aviso:'Não aponte para os olhos de ninguém de perto.'},
{mat:'corda',nome:'Varal e organizador de acampamento',uso:'Secar roupa e tirar comida do chão',passos:['Corda entre duas árvores, na altura do peito.','Pendure roupa, toalha e saco de comida longe de formiga e bicho.','Nó volta do fiel de um lado e caminhoneiro do outro para esticar (módulo Nós).'],aviso:'Comida pendurada longe da barraca reduz visita de animal à noite.'},
{mat:'arame',nome:'Grelha e suporte de panela',uso:'Cozinhar sobre a brasa sem pedra perfeita',passos:['Arame grosso ou vergalhão fino dobrado em grade, apoiado em pedras.','Ou três estacas verdes formando tripé com corrente/arame para pendurar a panela.','Teste a firmeza com a panela vazia antes de encher de água quente.'],aviso:'Metal quente queima sem avisar: pegue sempre com pano ou luva.'},
{mat:'pet',nome:'Impermeabilizar fósforo e papel',uso:'Isca e fósforo secos mesmo com chuva',passos:['Mergulhe a cabeça do fósforo em cera de vela derretida e deixe secar.','Guarde fósforos, algodão com vaselina e papel num potinho com tampa ou saquinho zip.','Leve isqueiro reserva em outro bolso/mochila.'],aviso:'Teste em casa: fósforo com cera acende riscando e a cera ajuda a chama a durar.'},
{mat:'lona',nome:'Mochila e capa de emergência',uso:'Carregar e proteger da chuva sem equipamento',passos:['Lona ou saco grande dobrado com corda vira mochila improvisada para carga leve.','Saco de lixo grande com furos para cabeça e braços vira capa de chuva de emergência.','Em frio com vento, saco por cima da roupa corta o vento e salva calor.'],aviso:'Plástico abafa: em calor forte, tire para não superaquecer.'},
{mat:'corda',nome:'Tala e tipoia improvisadas',uso:'Imobilizar braço ou perna machucada',passos:['Tala: graveto reto ou papelão duro dos dois lados, amarrado com pano/corda sem apertar a circulação.','Tipoia: camiseta ou pano triangular segurando o braço junto ao corpo.','Confira dedos: cor, calor e movimento. Se formigar ou esfriar, afrouxe.'],aviso:'Suspeita de fratura na coluna/pescoço: não mova a pessoa, chame socorro.'}
];
function secGambiarras(){
var filtros=[['todos','Todas'],['pet','Garrafa PET'],['lata','Lata'],['lona','Lona'],['corda','Corda e pano'],['arame','Arame e metal']];
var h='<section class="secao" id="sec-gambiarras">'+capa('gambiarras','Gambiarras inteligentes (e seguras)',
'Gambiarra boa resolve com o que tem, sem criar um problema maior. Filtre pelo material que você tem na mão e veja o passo a passo. E lembre: tudo que entrou no mato com você, sai com você.')+
'<section class="cartao"><h2>Filtrar por material</h2><div class="filtros" id="gamb-filtros">'+
filtros.map(function(f,i){return '<button data-mat="'+f[0]+'" class="'+(i===0?'ativo':'')+'">'+f[1]+'</button>';}).join('')+
'</div><div id="gamb-lista"></div></section>'+
'<section class="cartao"><h2>Regras da gambiarra segura</h2><div class="grade">'+
mini('Teste antes','','Sem carga e sem pessoa','<p>Amarração, suporte e fogareiro se testam vazios e frios. Gambiarra que sustenta gente ou panela fervendo exige o dobro de cuidado.</p>')+
mini('Borda e ponta','perigo','Lata e arame cortam','<p>Dobre, lixe ou cubra com pano toda borda de lata e ponta de arame. Corte no mato infecciona fácil.</p>')+
mini('Leve de volta','','Mato não é lixeira','<p>PET, lata, arame e lona voltam na mochila. Deixe o lugar mais limpo do que achou.</p>')+
'</div></section></section>';
return h;
}
function desenharGambiarras(mat){
  var lista=GAMBIARRAS.filter(function(g){return mat==='todos'||g.mat===mat;});
  document.getElementById('gamb-lista').innerHTML='<div class="grade">'+lista.map(function(g){
    return '<div class="mini"><span class="etiqueta ambar">'+esc(g.mat.toUpperCase())+'</span><h3>'+esc(g.nome)+'</h3><p><strong>Para quê:</strong> '+esc(g.uso)+'</p><ol class="passos">'+g.passos.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ol><p class="dica">⚠️ '+esc(g.aviso)+'</p></div>';
  }).join('')+'</div>';
}

/* ---------- ANIMAIS ---------- */
function secAnimais(){
return '<section class="secao" id="sec-animais">'+capa('animais','Animais: respeitar, reconhecer e sair ileso',
'Quase nenhum animal brasileiro quer brigar com gente: ele morde, pica ou ataca quando é pisado, encurralado ou surpreendido. Olho no chão, mão fora de buraco e distância respeitada evitam quase tudo. Animal silvestre é protegido por lei: observar de longe, nunca capturar nem caçar.')+
'<section class="cartao"><h2>Picou ou mordeu? Faça isto</h2><div class="alerta vermelho"><strong>Cobra, escorpião, aranha ou taturana:</strong> não corte, não chupe, não faça torniquete, não passe álcool, fumo, terra nem “remédio do mato”. Lave com água e sabão, imobilize o membro, tire anel/pulseira/relógio, mantenha a pessoa calma e <strong>leve ao hospital rápido</strong> — soro antiveneno só existe lá. Se for seguro, fotografe o animal de longe para ajudar a equipe.</div>'+
checksHTML('animais-prevencao',['Bota ou calçado fechado e calça comprida na mata e no capim','Olhar onde pisa e onde põe a mão: tronco, pedra e barranco têm dono','Sacudir bota, roupa e rede antes de usar','Lanterna à noite — cobra e escorpião gostam do escuro e do calor da pedra','Não mexer em buraco, cupinzeiro, colmeia nem ninho','Comida guardada e lixo fechado, longe de onde dorme','Criança sempre perto e de calçado; cachorro na guia em área de mata'])+'</section>'+
'<section class="cartao"><h2>Quem merece respeito redobrado</h2><div class="grade">'+
mini('Jararaca','perigo','A mais comum nos acidentes','<p>Mata, beira de rio e roça. Fica imóvel e camuflada na folha seca. Pisou perto, ela morde. Olho no chão e passo firme onde enxerga.</p>')+
mini('Cascavel','perigo','Avisa com o chocalho','<p>Cerrado e campo aberto. Se ouvir o guizo, pare, localize sem chegar perto e desvie bem longe. Nunca tente “passar rapidinho”.</p>')+
mini('Coral-verdadeira','perigo','Cor não é garantia','<p>Anéis coloridos também aparecem em corais-falsas inofensivas — e distinguir de perto é o erro. Regra: cobra de anéis coloridos não se toca, ponto.</p>')+
mini('Surucucu','perigo','Grande e da mata fechada','<p>Amazônia e mata atlântica. Rara, mas grave. Trilha conhecida, guia local e atenção redobrada em mata primária.</p>')+
mini('Escorpião-amarelo','ambar','Perigo maior para criança','<p>Entulho, lenha, telha, sapato e roupa no chão. Sacuda tudo. Picada em criança é emergência: hospital já.</p>')+
mini('Aranhas','ambar','Armadeira e marrom','<p>Armadeira se esconde em folha de bananeira, entulho e sapato; marrom em canto escuro e roupa guardada. Sacudir e olhar antes de vestir.</p>')+
mini('Taturana (lonomia)','ambar','Encostar já envenena','<p>Lagarta peluda em tronco e folha. Não encoste nem “só para tirar foto de perto”. Queimadura forte: lave e procure atendimento.</p>')+
mini('Carrapato','ambar','Febre maculosa mata','<p>Capim e beira de mata com capivara/cavalo. Roupa clara ajuda a ver; ao voltar, examine o corpo todo. Febre dias depois de carrapato: conte isso ao médico sem demora.</p>')+
mini('Onça e queixada','','Distância e calma','<p>Onça evita gente; encontro raro pede parar, parecer grande, recuar devagar sem correr e sem virar as costas. Bando de queixada agitado: suba numa árvore ou saia do caminho deles.</p>')+
mini('Água','azul','Jacaré, arraia e bagre','<p>Não entre em água turva sem ver o fundo; arraste os pés na areia (arraia), não meta a mão em buraco de barranco, cuidado com ferrão de bagre ao tirar do anzol.</p>')+
'</div></section>'+
'<section class="cartao"><h2>Lendo pegadas e sinais</h2><table class="tabela"><tr><th>Sinal</th><th>O que conta</th></tr>'+
'<tr><td>Pegada redonda, sem marca de garra</td><td>Felino (onça, jaguatirica, gato-do-mato): garra retrátil não marca. Tamanho e lugar dizem muito.</td></tr>'+
'<tr><td>Pegada com marca de garra</td><td>Cachorro ou lobo-guará: garra aparece na lama. Lobo-guará é tímido e protegido — sorte de quem vê de longe.</td></tr>'+
'<tr><td>Dois casquinhos (coração)</td><td>Veado, queixada/cateto ou gado, conforme tamanho e ambiente.</td></tr>'+
'<tr><td>Trilha batida até a água</td><td>Caminho de animal: leva a água, mas também é onde bicho passa de madrugada. Acampe afastado da trilha.</td></tr>'+
'<tr><td>Fezes, pelo, arranhado em tronco</td><td>Presença recente. Fotografe, observe e monte acampamento em outro lugar.</td></tr></table>'+
'<p class="dica">Pegada fresca na lama, com borda viva e água ainda turva dentro, é de poucas horas. Borda desmanchada e folha por cima é antiga.</p></section>'+
'</section>';
}

/* ---------- ABRIGOS ---------- */
function secAbrigos(){
return '<section class="secao" id="sec-abrigos">'+capa('abrigos','Abrigo: seco por cima, isolado por baixo',
'Frio e chuva com vento tiram o calor do corpo muito mais rápido que fome. Abrigo bom corta vento e chuva, isola do chão gelado e fica longe de galho morto, barranco que desmorona e leito de rio que enche.')+
'<section class="cartao"><h2>Escolhedor de abrigo</h2><p class="dica">Responda como está o tempo e o que você tem: o sistema recomenda o abrigo e o cuidado principal.</p>'+
'<div class="linha-campos"><div class="campo"><label for="ab-tempo">Tempo</label><select id="ab-tempo"><option value="chuva">Chuva / temporal</option><option value="frio">Frio e vento, sem chuva</option><option value="quente">Quente e úmido (mata/Amazônia)</option><option value="seco">Seco e ameno</option></select></div>'+
'<div class="campo"><label for="ab-material">Você tem</label><select id="ab-material"><option value="lona">Lona e corda</option><option value="rede">Rede com mosquiteiro</option><option value="barraca">Barraca</option><option value="nada">Quase nada (material do mato)</option></select></div>'+
'<div class="campo"><label for="ab-terreno">Terreno</label><select id="ab-terreno"><option value="mata">Mata com árvores</option><option value="campo">Campo aberto / cerrado</option><option value="rio">Perto de rio ou baixada</option></select></div></div>'+
'<button class="btn" id="ab-calc">Recomendar abrigo</button><div class="resultado" id="ab-res" aria-live="polite">Toque em Recomendar.</div></section>'+
'<section class="cartao"><h2>Os abrigos, um por um</h2><div class="grade">'+
mini('Lona em A','','O coringa','<p>Corda entre duas árvores, lona por cima formando um A, cantos presos com estaca/pedra. Entrada de costas para o vento. Fecha bem contra chuva dos dois lados.</p>')+
mini('Cobertura inclinada','','Rápida e com fogo na frente','<p>Lona inclinada de um lado alto para um baixo, costas para o vento. Fogueira pequena na frente reflete calor para dentro. Chuva de lado entra: vire bem a abertura.</p>')+
mini('Rede com mosquiteiro','azul','Rainha da mata úmida','<p>Fora do chão molhado, longe de formiga, carrapato e cobra. Lona por cima contra chuva. Na Amazônia e mata atlântica é o abrigo mais confortável e seguro.</p>')+
mini('Abrigo de folhas','','Emergência sem material','<p>Estrutura de galhos inclinados coberta com camada grossa de folha seca/capim (30 cm ou mais) e cama grossa de folha dentro. Dá trabalho, mas segura calor surpreendentemente bem.</p>')+
'</div></section>'+
'<section class="cartao"><h2>Onde NÃO montar</h2>'+
checksHTML('abrigos-evitar',['Embaixo de galho morto ou árvore podre (“viúva”: cai sem avisar)','No leito seco de rio ou baixada: enxurrada chega de madrugada, sem chuva no local','Em trilha de animal ou caminho de gado','Em cima de formigueiro, cupinzeiro ou perto de colmeia','No topo exposto em temporal: raio procura o ponto alto e a árvore isolada','Colado na água: mosquito, bicho noturno e umidade; uns 50 m afastado é melhor'])+
'<div class="alerta verde"><strong>Isolamento do chão vale ouro:</strong> colchonete, folha seca grossa, capim ou lona dobrada embaixo do corpo seguram mais calor que um cobertor extra por cima. Chão frio rouba calor a noite toda.</div></section>'+
'</section>';
}
function recomendarAbrigo(){
  var tempo=document.getElementById('ab-tempo').value, mat=document.getElementById('ab-material').value, ter=document.getElementById('ab-terreno').value;
  var titulo='',texto='';
  if(mat==='rede'&&tempo!=='frio'){titulo='Rede com mosquiteiro + lona por cima';texto='Amarre a rede entre árvores firmes, mosquiteiro fechado e lona inclinada acima, maior que a rede. Você dorme fora da lama, dos insetos e do caminho de bicho.';}
  else if(mat==='barraca'){titulo='Barraca em lugar alto e drenado';texto='Monte em terreno levemente inclinado (cabeça para o lado alto), longe de galho morto e fora de baixada. Estique bem a capa de chuva e cave só se a regra do lugar permitir.';}
  else if(mat==='lona'&&tempo==='chuva'){titulo='Lona em A, entrada de costas para o vento';texto='Corda entre árvores, lona em A até perto do chão dos dois lados e cama isolada do solo. Chuva forte pede lona baixa e cantos bem presos.';}
  else if(mat==='lona'){titulo='Cobertura inclinada com fogo na frente';texto='Lado alto para a abertura, costas fechadas para o vento e fogueira pequena e cercada na frente refletindo calor. Apague o fogo antes de dormir.';}
  else if(tempo==='frio'){titulo='Abrigo de folhas bem grosso';texto='Estrutura baixa de galhos, 30 cm ou mais de folha seca por cima e cama grossa dentro. Abrigo pequeno e cheio de folha segura o calor do próprio corpo.';}
  else{titulo='Cobertura simples de galhos e folhas';texto='Galhos inclinados apoiados numa viga, cobertos de folha/capim em camadas de baixo para cima, como telha, para a chuva escorrer.';}
  var extra='';
  if(ter==='rio')extra=' ⚠️ Perto de rio/baixada: suba para terreno mais alto antes de dormir — enxurrada não avisa.';
  if(ter==='campo')extra+=' Campo aberto: vento e raio mandam no jogo — abrigo baixo, longe de árvore isolada.';
  if(tempo==='quente')extra+=' Calor úmido: ventilação e mosquiteiro importam mais que parede grossa.';
  document.getElementById('ab-res').innerHTML='<span class="grande" style="font-size:22px">'+esc(titulo)+'</span>'+esc(texto+extra);
}

/* ---------- ORIENTAÇÃO ---------- */
function secOrientacao(){
return '<section class="secao" id="sec-orientacao">'+capa('orientacao','Orientação no hemisfério sul',
'Filme estrangeiro ensina errado para nós: no Brasil, o sol do meio-dia fica para o <strong>norte</strong>, a sombra do meio-dia aponta para o sul e a estrela-guia é o Cruzeiro do Sul. Quem aprende isso não se perde à toa.')+
'<section class="cartao"><h2>Simulador de sombra</h2><p class="dica">Arraste a hora e veja para onde a sombra de uma vara aponta (latitude típica do Brasil central/sul). De manhã a sombra aponta para oeste; à tarde, para leste.</p>'+
'<div class="campo"><label for="or-hora">Hora do dia: <span id="or-hora-txt">12h</span></label><input id="or-hora" type="range" min="6" max="18" step="1" value="12" style="width:100%"></div>'+
'<div class="resultado" id="or-res" aria-live="polite"></div>'+
'<p><strong>Método da vara:</strong> finque uma vara reta, marque a ponta da sombra, espere 15–30 minutos e marque de novo. A linha da primeira para a segunda marca aponta aproximadamente para <strong>leste</strong>; de frente para leste, o norte fica à sua esquerda e o sul à direita.</p></section>'+
'<section class="cartao"><h2>Cruzeiro do Sul: achar o sul à noite</h2><ol class="passos"><li>Ache a cruz: haste maior (vertical) e haste menor (horizontal), com uma estrelinha ao lado da haste maior.</li><li>Prolongue a haste maior, da estrela de cima passando pela de baixo, cerca de <strong>4,5 vezes</strong> o tamanho da haste.</li><li>Desse ponto, desça em linha reta até o horizonte: ali é o <strong>sul</strong> geográfico, com boa precisão.</li><li>De frente para o sul: leste à esquerda, oeste à direita, norte atrás de você.</li></ol>'+
'<div class="alerta"><strong>Cuidado:</strong> existe a “falsa cruz” (outras estrelas parecidas). O Cruzeiro do Sul verdadeiro é menor, mais brilhante e tem a estrelinha extra ao lado.</div></section>'+
'<section class="cartao"><h2>Bússola sem mistério</h2><div class="grade">'+
mini('Agulha','','Aponta o norte magnético','<p>Longe de faca, celular e cerca de arame, a ponta vermelha da agulha aponta o norte magnético. No Brasil a diferença para o norte verdadeiro (declinação) varia por região — para trilha comum, a agulha já resolve.</p>')+
mini('Rumo','','Ande olhando um ponto','<p>Escolha uma árvore/pedra na direção do rumo, ande até ela e escolha o próximo ponto. Olhar só para a bússola andando faz zigue-zague e tropeço.</p>')+
mini('Celular','','Ajuda, mas acaba a bateria','<p>Baixe o mapa offline antes de sair, marque o carro/acampamento e leve bateria reserva. Bússola e céu não precisam de tomada.</p>')+
'</div></section>'+
'<section class="cartao"><h2>Perdeu-se de verdade</h2><ol class="passos"><li><strong>Pare</strong> (STOP). Andar sem rumo só aumenta a área de busca.</li><li>Apite 3 vezes, espere, repita de tempos em tempos. À noite, lanterna em grupos de três.</li><li>Se decidir andar, marque o caminho (fita, galho quebrado, pedra empilhada) para poder voltar ao ponto inicial.</li><li>Seguir rio abaixo <em>costuma</em> levar a gente, mas pode levar a cachoeira, brejo e mata fechada. Só com cuidado e marcando o caminho.</li><li>Deixe sinal visível: clareira com pano colorido, letras grandes no chão, fumaça de dia (folha verde na fogueira, onde fogo for permitido e seguro).</li></ol></section>'+
'</section>';
}
function atualizarSombra(){
  var h=+document.getElementById('or-hora').value;
  document.getElementById('or-hora-txt').textContent=h+'h';
  var dir,extra;
  if(h<9){dir='oeste (sombra longa)';extra='Sol nascendo no leste empurra a sombra para o oeste.';}
  else if(h<11){dir='oeste-sudoeste';extra='A sombra encurta conforme o sol sobe pelo lado norte.';}
  else if(h<=13){dir='sul (sombra curta)';extra='Meio-dia no Brasil: sol ao norte, sombra apontando para o sul. É o contrário do hemisfério norte!';}
  else if(h<16){dir='leste-sudeste';extra='Sol descendo para o oeste joga a sombra para o leste.';}
  else{dir='leste (sombra longa)';extra='Fim de tarde: sombra longa para o leste, sol se pondo no oeste.';}
  document.getElementById('or-res').innerHTML='Às <strong>'+h+'h</strong>, a sombra aponta para <span class="grande" style="font-size:24px">'+dir+'</span>'+extra;
}

/* ---------- NÓS ---------- */
var NOS=[
{nome:'Laís de guia',uso:'Alça fixa que não aperta nem escorrega — resgate, amarrar carga, prender corda',passos:['Faça uma argolinha na corda, deixando a ponta curta livre.','A ponta sobe pelo buraco da argola (“sai do poço”).','Passa por trás da parte longa da corda (“contorna a árvore”).','Volta para dentro da argola (“desce ao poço”).','Segure a alça grande e puxe a parte longa para apertar.'],aviso:'Desfaz fácil mesmo depois de força — por isso é o nó de resgate clássico.'},
{nome:'Nó oito',uso:'Trava no fim da corda e alça forte para mosquetão',passos:['Faça uma argola com a ponta sobre a corda.','Passe a ponta por trás da parte longa.','Desça a ponta pelo buraco da argola, desenhando um “8”.','Aperte puxando as duas pontas.'],aviso:'Para alça, faça o oito “seguido”: refaça o caminho com a ponta voltando pelo mesmo desenho.'},
{nome:'Volta do fiel',uso:'Amarrar corda em tronco, poste ou estaca',passos:['Passe a corda por trás do tronco e cruze por cima da parte que vem.','Passe de novo por trás do tronco.','Na segunda volta, enfie a ponta por baixo do cruzamento.','Aperte: o nó morde o tronco e segura carga dos dois lados.'],aviso:'Com carga só de um lado e tronco liso pode deslizar: finalize com dois cotes (meias-voltas).'},
{nome:'Prusik',uso:'Nó que agarra outra corda e desliza quando você empurra',passos:['Use um cordim em anel, mais fino que a corda principal.','Enrole o anel 3 voltas ao redor da corda principal, passando por dentro de si mesmo.','Arrume as voltas juntinhas, sem cruzar.','Puxando a alça, ele trava; empurrando o nó, ele desliza.'],aviso:'Técnica de escalada/resgate exige treino presencial. Não confie sua vida a um nó aprendido só na tela.'},
{nome:'Nó direito (quadrado)',uso:'Unir duas pontas e fechar pacote, bandagem e lona',passos:['Direita sobre esquerda e passa por baixo.','Esquerda sobre direita e passa por baixo.','Aperte as duas pontas juntas: o nó fica plano.'],aviso:'NÃO serve para unir cordas que sustentam pessoa ou carga crítica: pode virar e soltar. Para isso, pescador duplo.'},
{nome:'Pescador duplo',uso:'Unir duas cordas com segurança',passos:['Deite as duas pontas lado a lado, em sentidos opostos.','Com uma ponta, dê duas voltas na outra corda e passe pelo meio das voltas.','Repita com a outra ponta, do outro lado.','Puxe as cordas: os dois nós correm e travam um no outro.'],aviso:'Fica bem apertado depois de força: deixe pontas sobrando.'},
{nome:'Caminhoneiro',uso:'Esticar corda de varal, lona e carga como catraca manual',passos:['Faça uma alça (laís ou oito) no meio da corda.','Passe a ponta ao redor do ponto de ancoragem e de volta pela alça.','Puxe: você ganha força de alavanca para esticar.','Trave com dois cotes na parte esticada.'],aviso:'Força demais rasga lona e quebra galho: estique com juízo.'}
];
function secNos(){
return '<section class="secao" id="sec-nos">'+capa('nos','Nós: poucos, bem feitos, para sempre',
'Sete nós resolvem quase tudo no mato: alça que não aperta, trava, amarrar no tronco, unir corda e esticar lona. Treine em casa com um pedaço de corda até fazer de olho fechado — no escuro e com frio, é assim que vai precisar.')+
'<section class="cartao"><h2>Biblioteca de nós</h2><div class="grade">'+
NOS.map(function(n){return '<div class="mini"><h3>🪢 '+esc(n.nome)+'</h3><p><strong>Para quê:</strong> '+esc(n.uso)+'</p><ol class="passos">'+n.passos.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ol><p class="dica">⚠️ '+esc(n.aviso)+'</p></div>';}).join('')+
'</div></section>'+
'<section class="cartao"><h2>Treino de 10 minutos</h2>'+
checksHTML('nos-treino',['Laís de guia 10 vezes, sem olhar o passo a passo','Nó oito e oito seguido (alça) 10 vezes','Volta do fiel num cabo de vassoura, com finalização','Pescador duplo unindo duas cordas','Caminhoneiro esticando um varal de verdade','Todos os nós com a luz apagada ou de olho fechado'])+
'<div class="alerta vermelho"><strong>Segurança:</strong> nó para sustentar pessoa (escalada, resgate, rapel) se aprende com instrutor presencial e equipamento próprio. Este módulo é para acampamento, carga e uso geral.</div></section>'+
'</section>';
}

/* ---------- KIT ---------- */
var KIT=[
{cat:'Água e comida',itens:[['Água (garrafa/cantil cheio)',1.0],['Filtro ou pastilha/cloro para tratar água',0.1],['Comida reserva (barra, castanha, farinha)',0.4],['Panelinha ou caneca de metal',0.25],['Colher e canivete',0.15]]},
{cat:'Abrigo e roupa',itens:[['Lona ou barraca/rede com mosquiteiro',1.2],['Saco de dormir ou cobertor',0.9],['Isolante/colchonete',0.4],['Capa de chuva',0.3],['Roupa seca reserva em saco fechado',0.5],['Chapéu/boné e protetor solar',0.15]]},
{cat:'Fogo e luz',itens:[['Isqueiro + fósforo impermeabilizado (2 lugares)',0.05],['Isca seca (algodão com vaselina)',0.05],['Lanterna de cabeça + pilha reserva',0.15],['Vela ou fogareiro, onde permitido',0.3]]},
{cat:'Navegação e sinal',itens:[['Bússola',0.05],['Apito',0.02],['Celular carregado + bateria reserva',0.35],['Mapa offline baixado / mapa de papel',0.05],['Espelho sinalizador ou lata polida',0.05]]},
{cat:'Ferramentas e reparo',itens:[['Faca ou facão embainhado',0.4],['Corda (10 m)',0.3],['Fita adesiva enrolada e arame fino',0.1],['Sacos plásticos fortes (lixo, roupa seca)',0.05],['Kit costura pequeno e alfinetes',0.05]]},
{cat:'Saúde',itens:[['Primeiros socorros (curativo, gaze, antisséptico)',0.3],['Remédio pessoal (não esquecer!)',0.1],['Repelente',0.15],['Pinça para carrapato/espinho',0.03],['Soro de reidratação oral',0.05]]}
];
function secKit(){
var h='<section class="secao" id="sec-kit">'+capa('kit','Kit mateiro: leve o certo, confira duas vezes',
'Kit bom não é o maior: é o que você carrega sem se arrepender e sabe usar. Marque o que vai na mochila, veja o peso estimado e confira antes de sair. A lista fica salva neste aparelho.')+
'<section class="cartao"><h2>Montar a mochila</h2><div class="linha-campos">'+
'<div class="campo"><label for="kit-tipo">Tipo de saída</label><select id="kit-tipo"><option value="trilha">Trilha de um dia</option><option value="acampamento" selected>Acampamento (1–3 noites)</option><option value="pesca">Pesca / rio</option><option value="emergencia">Kit emergência do carro/casa</option></select></div>'+
'<div class="campo"><label for="kit-pessoas">Pessoas</label><input id="kit-pessoas" type="number" min="1" max="20" value="1"></div></div>'+
'<div class="resultado" id="kit-res" aria-live="polite"></div>'+
'<div id="kit-lista"></div>'+
'<button class="btn claro" id="kit-limpar">Desmarcar tudo</button><button class="btn claro" onclick="window.print()">Imprimir lista</button>'+
'<div class="alerta"><strong>Peso de referência:</strong> mochila confortável costuma ficar até uns 15–20% do peso do corpo para quem não tem treino. Água e comida pesam mais que todo o resto junto — planeje onde reabastecer.</div></section>'+
'<section class="cartao"><h2>Os 10 que não podem faltar</h2><ol class="passos"><li>Água e jeito de tratar mais água</li><li>Comida reserva</li><li>Abrigo/lona e isolamento do chão</li><li>Roupa seca e capa de chuva</li><li>Fogo: isqueiro, fósforo e isca seca</li><li>Lanterna com pilha reserva</li><li>Bússola e mapa offline</li><li>Apito e celular carregado</li><li>Faca/canivete e corda</li><li>Primeiros socorros e remédio pessoal</li></ol>'+
'<p class="dica">E o item zero, que não pesa nada: <strong>avisar alguém</strong> para onde vai e quando volta.</p></section></section>';
return h;
}
function desenharKit(){
  var pessoas=Math.max(1,+document.getElementById('kit-pessoas').value||1);
  var tipo=document.getElementById('kit-tipo').value;
  var html='',peso=0,marcados=0,total=0;
  KIT.forEach(function(g,gi){
    html+='<h3>'+esc(g.cat)+'</h3><ul class="checks">';
    g.itens.forEach(function(it,ii){
      var id='kit-'+gi+'-'+ii, feito=!!estado.kit[id];total++;
      if(feito){marcados++;peso+=it[1];}
      html+='<li><label class="'+(feito?'feito':'')+'"><input type="checkbox" data-kit="'+id+'" '+(feito?'checked':'')+'><span>'+esc(it[0])+' <small class="dica">(≈ '+it[1].toFixed(2).replace('.',',')+' kg)</small></span></label></li>';
    });
    html+='</ul>';
  });
  document.getElementById('kit-lista').innerHTML=html;
  document.querySelectorAll('input[data-kit]').forEach(function(c){
    c.addEventListener('change',function(){estado.kit[c.getAttribute('data-kit')]=c.checked;salvar();desenharKit();});
  });
  var dica={trilha:'Trilha de um dia: priorize água, capa de chuva, lanterna e apito — atraso na volta é o imprevisto mais comum.',
    acampamento:'Acampamento: abrigo, isolamento do chão e comida mandam no peso. Confira a previsão e a regra de fogo do lugar.',
    pesca:'Pesca/rio: some colete salva-vidas, cuidado com arraia/bagre e nunca entre em água turva sem ver o fundo.',
    emergencia:'Emergência: água, comida que não estraga, lanterna, rádio/pilha e remédio pessoal. Revise a validade a cada 6 meses.'}[tipo];
  document.getElementById('kit-res').innerHTML='<span class="grande">'+marcados+'/'+total+' itens · ≈ '+peso.toFixed(1).replace('.',',')+' kg</span>'+
    'Para '+pessoas+' pessoa(s), some água e comida por pessoa (módulo Água calcula os litros).<br><span class="dica">'+esc(dica)+'</span>';
}

/* ---------- MITOS ---------- */
var MITOS=[
{q:'Picada de cobra: chupar o veneno e fazer torniquete ajuda.',opcoes:['Verdade','Mito perigoso'],certa:1,explica:'Mito perigoso. Não corte, não chupe, não aperte: imobilize, tire anéis e corra para o hospital. Soro só existe lá.'},
{q:'Musgo só nasce do lado sul da árvore, então serve de bússola.',opcoes:['Verdade','Mito'],certa:1,explica:'Mito. Musgo nasce onde há umidade e sombra — qualquer lado. Use sol, sombra e Cruzeiro do Sul.'},
{q:'Água de nascente cristalina é sempre segura para beber.',opcoes:['Verdade','Mito'],certa:1,explica:'Mito. Micróbio não tem cor. Ferva, filtre ou desinfete sempre.'},
{q:'No Brasil, o sol do meio-dia fica para o norte.',opcoes:['Verdade','Mito'],certa:0,explica:'Verdade. Hemisfério sul: meio-dia com sol ao norte e sombra apontando para o sul.'},
{q:'Urina alivia queimadura de água-viva e picada.',opcoes:['Verdade','Mito'],certa:1,explica:'Mito. Pode piorar. Água do mar (não doce) e atendimento médico são o caminho.'},
{q:'Quem se perde deve andar sem parar até achar uma estrada.',opcoes:['Verdade','Mito perigoso'],certa:1,explica:'Mito perigoso. Pare (STOP), sinalize com apito e só ande com direção certa, marcando o caminho.'},
{q:'Filtro de garrafa PET com areia e carvão purifica a água.',opcoes:['Verdade','Mito'],certa:1,explica:'Mito. Ele coa a sujeira visível. Depois ainda precisa ferver ou desinfetar.'},
{q:'Cobra coral de anéis coloridos: dá para saber se é verdadeira pela ordem das cores.',opcoes:['Verdade','Mito perigoso'],certa:1,explica:'Mito perigoso no Brasil: a regra das cores é de outro país e aqui há exceções. Não chegue perto para conferir.'},
{q:'Comer neve/gelo mata a sede sem problema.',opcoes:['Verdade','Mito'],certa:1,explica:'Mito: derreter gelo na boca gasta calor do corpo e rende pouca água. Derreta antes, se puder.'},
{q:'Três apitos repetidos são sinal de socorro.',opcoes:['Verdade','Mito'],certa:0,explica:'Verdade. Três de qualquer sinal — apito, grito, luz, fumaça — é o código universal de ajuda.'},
{q:'Planta que passarinho come é segura para gente comer.',opcoes:['Verdade','Mito perigoso'],certa:1,explica:'Mito perigoso. Bicho tolera veneno que derruba gente. Não coma planta que não conhece com certeza absoluta.'},
{q:'Fogueira apagada é a que não tem mais chama.',opcoes:['Verdade','Mito perigoso'],certa:1,explica:'Mito perigoso. Brasa escondida reacende com vento. Apagada de verdade é fria ao toque, depois de água e mexida na cinza.'}
];
var quizAtual=0,quizPontosRodada=0,quizRespondidas=0;
function secMitos(){
return '<section class="secao" id="sec-mitos">'+capa('mitos','Mitos que parecem sabedoria — e machucam',
'Muito conselho de filme e de internet é do hemisfério norte, de outro bicho ou simplesmente inventado. Responda o quiz, veja a explicação e desaprenda o perigoso.')+
'<section class="cartao"><h2>Quiz: mito ou verdade?</h2><p class="pontos" id="quiz-placar"></p><div id="quiz-area"></div></section>'+
'<section class="cartao"><h2>Os três mitos mais perigosos</h2><div class="grade">'+
mini('Picada','perigo','“Chupa o veneno”','<p>Não funciona e atrasa o hospital, que é onde está o soro. Imobilizar e transportar rápido salva; o resto atrapalha.</p>')+
mini('Comida','perigo','“Bicho come, eu posso”','<p>Fruta e folha desconhecida já intoxicaram muita gente experiente. Sem certeza absoluta de identificação, não coma.</p>')+
mini('Água','perigo','“Cristalina é pura”','<p>Água bonita pode ter vírus e bactéria. Tratar sempre é hábito de mateiro, não frescura.</p>')+
'</div></section></section>';
}
function desenharQuiz(){
  var area=document.getElementById('quiz-area');if(!area)return;
  document.getElementById('quiz-placar').textContent='Seu recorde: '+estado.quiz.melhor+'/'+MITOS.length+' · Total de acertos na vida: '+estado.quiz.acertos+' em '+estado.quiz.total+' respostas';
  if(quizAtual>=MITOS.length){
    area.innerHTML='<div class="resultado"><span class="grande">'+quizPontosRodada+'/'+MITOS.length+'</span>'+
    (quizPontosRodada===MITOS.length?'Perfeito! Você já pensa como mateiro inteligente.':quizPontosRodada>=9?'Muito bem! Revise os que errou e você fica afiado.':'Bom começo: os mitos são traiçoeiros mesmo. Refaça e fixe as explicações.')+
    '</div><button class="btn" id="quiz-refazer">Refazer o quiz</button>';
    document.getElementById('quiz-refazer').addEventListener('click',function(){quizAtual=0;quizPontosRodada=0;quizRespondidas=0;desenharQuiz();});
    return;
  }
  var m=MITOS[quizAtual];
  area.innerHTML='<p class="dica">Pergunta '+(quizAtual+1)+' de '+MITOS.length+' · acertos nesta rodada: '+quizPontosRodada+'</p><h3>'+esc(m.q)+'</h3><div class="quiz-opcoes">'+
    m.opcoes.map(function(o,i){return '<button data-quiz="'+i+'">'+esc(o)+'</button>';}).join('')+'</div><div id="quiz-explica"></div>';
  area.querySelectorAll('[data-quiz]').forEach(function(b){
    b.addEventListener('click',function(){
      var i=+b.getAttribute('data-quiz'),acertou=i===m.certa;
      area.querySelectorAll('[data-quiz]').forEach(function(x){x.disabled=true;});
      b.className=acertou?'certa':'errada';
      if(!acertou)area.querySelector('[data-quiz="'+m.certa+'"]').className='certa';
      if(acertou)quizPontosRodada++;
      quizRespondidas++;estado.quiz.total++;if(acertou)estado.quiz.acertos++;
      if(quizAtual===MITOS.length-1&&quizPontosRodada>estado.quiz.melhor)estado.quiz.melhor=quizPontosRodada;
      salvar();
      document.getElementById('quiz-explica').innerHTML='<div class="alerta '+(acertou?'verde':'vermelho')+'"><strong>'+(acertou?'Isso mesmo! ':'Não foi dessa vez. ')+'</strong>'+esc(m.explica)+'</div><button class="btn" id="quiz-proxima">'+(quizAtual===MITOS.length-1?'Ver resultado':'Próxima pergunta')+'</button>';
      document.getElementById('quiz-proxima').addEventListener('click',function(){quizAtual++;desenharQuiz();});
      document.getElementById('quiz-placar').textContent='Seu recorde: '+estado.quiz.melhor+'/'+MITOS.length+' · Total de acertos na vida: '+estado.quiz.acertos+' em '+estado.quiz.total+' respostas';
    });
  });
}

/* ---------- SIMULADOR ---------- */
var CENARIOS=[
{id:'cerrado',nome:'Perdido no cerrado ao entardecer',desc:'Trilha sumiu, sol baixando, 1 litro de água e celular sem sinal.',
 nos:{inicio:{txt:'Você saiu da trilha atrás de uma foto e, ao voltar, não acha mais o caminho. São 17h30, o sol está baixando e você tem 1 litro de água, apito, lanterna e capa de chuva.',op:[
   {t:'Andar rápido na direção que “parece certa” antes de escurecer',p:-20,vai:'andando',fb:'Andar sem rumo aumenta a área de busca e gasta água e energia.'},
   {t:'Parar, respirar, observar e apitar 3 vezes',p:25,vai:'parado',fb:'STOP: parar primeiro é a decisão que mais salva.'},
   {t:'Subir correndo o morro mais alto para ver a estrada',p:0,vai:'morro',fb:'Ponto alto ajuda a se orientar, mas correr no calor gasta água. Subir devagar, marcando o caminho, seria melhor.'}]},
  andando:{txt:'40 minutos depois, está mais escuro, você suou muito e o lugar parece ainda menos conhecido.',op:[
   {t:'Continuar andando no escuro com a lanterna',p:-25,vai:'fim-ruim',fb:'No escuro: tropeço, cobra, barranco e mais distância do ponto onde vão procurar.'},
   {t:'Parar agora, montar abrigo simples e sinalizar',p:20,vai:'abrigo',fb:'Ainda dá tempo de fazer a coisa certa.'}]},
  morro:{txt:'Do alto você vê um rio ao longe e uma estrada bem distante, mas a descida no escuro é perigosa.',op:[
   {t:'Descer direto no escuro em direção à estrada',p:-20,vai:'fim-ruim',fb:'Distância no mato engana e escuro multiplica o risco.'},
   {t:'Marcar a direção, descer com calma ao ponto conhecido e passar a noite abrigado',p:25,vai:'abrigo',fb:'Informação guardada + noite segura = sair bem amanhã.'}]},
  parado:{txt:'Ninguém respondeu ao apito ainda. Escurece em meia hora e o vento esfriou.',op:[
   {t:'Montar abrigo com a capa/lona, isolar o chão e guardar água para a noite',p:25,vai:'abrigo',fb:'Abrigo e isolamento do chão seguram o calor a noite toda.'},
   {t:'Beber toda a água de uma vez para “ficar forte”',p:-15,vai:'abrigo',fb:'Água se bebe em goles ao longo do tempo; acabar com ela cedo deixa a manhã seguinte muito pior.'}]},
  abrigo:{txt:'Noite montada. De madrugada você ouve vozes longe e vê luz de lanterna varrendo o cerrado.',op:[
   {t:'Apitar 3 vezes, piscar a lanterna em grupos de três e responder aos chamados',p:30,vai:'fim-bom',fb:'Sinal de três + ficar no lugar: a equipe chega até você.'},
   {t:'Sair correndo no escuro em direção às vozes',p:-20,vai:'fim-ruim',fb:'Correr no escuro atrás de som que ecoa é como se perder de novo, a poucos metros do resgate.'}]},
  'fim-bom':{txt:'A equipe de busca encontra você abrigado, hidratado e sinalizando. Amanhã a história vira aprendizado — e você volta para casa.',fim:true},
  'fim-ruim':{txt:'A noite fica longa e perigosa: cansaço, frio e mais distância de quem procura. No simulador dá para refazer; no mato, a conta é outra.',fim:true}}},
{id:'chuva',nome:'Temporal na mata atlântica',desc:'Rio subindo, trilha virando lama e um companheiro com o tornozelo torcido.',
 nos:{inicio:{txt:'Temporal forte há uma hora. O riacho que vocês atravessaram na ida está subindo e barrento. Seu companheiro torceu o tornozelo e anda devagar, apoiado.',op:[
   {t:'Atravessar o rio agora, antes que suba mais',p:-25,vai:'rio',fb:'Água barrenta e rápida derruba gente forte e esconde pedra e buraco.'},
   {t:'Subir para terreno alto, montar abrigo e esperar a água baixar',p:30,vai:'alto',fb:'Enxurrada passa; quem espera em lugar alto conta a história.'},
   {t:'Seguir pela margem procurando uma ponte',p:-10,vai:'margem',fb:'Margem em temporal desmorona e o rio pode subir atrás de você.'}]},
  rio:{txt:'No meio da travessia a correnteza empurra seu companheiro, que quase cai com a mochila.',op:[
   {t:'Voltar imediatamente para a margem alta, ajudando-o a sair da água',p:20,vai:'alto',fb:'Reconhecer o erro cedo salva os dois.'},
   {t:'Forçar a travessia segurando ele pelo braço',p:-25,vai:'fim-ruim',fb:'Dois na correnteza viram duas vítimas.'}]},
  margem:{txt:'A margem está escorregadia, galhos descem o rio e o nível continua subindo.',op:[
   {t:'Afastar do rio, subir a encosta com calma e abrigar',p:25,vai:'alto',fb:'Longe da água e em lugar alto: o temporal vira só espera.'},
   {t:'Acampar colado na margem para sair cedo',p:-25,vai:'fim-ruim',fb:'Rio em temporal sobe de madrugada, sem avisar quem dorme na margem.'}]},
  alto:{txt:'Abrigo montado em lugar alto. Tornozelo inchado, frio chegando e chuva diminuindo.',op:[
   {t:'Imobilizar o tornozelo, elevar a perna, aquecer e sinalizar/aguardar ajuda',p:30,vai:'fim-bom',fb:'Tala, elevação, calor e paciência: primeiros socorros bem feitos.'},
   {t:'Fazer ele andar “para não esfriar” morro abaixo na lama',p:-20,vai:'fim-ruim',fb:'Andar em lama com tornozelo torcido transforma torção em fratura e queda.'}]},
  'fim-bom':{txt:'A água baixa, o resgate ou a descida com calma acontece de dia e seu companheiro sai andando apoiado. Decisão paciente venceu o temporal.',fim:true},
  'fim-ruim':{txt:'Água, lama e pressa cobraram caro. No simulador, refaça escolhendo lugar alto e espera; no mato de verdade, essa é a diferença.',fim:true}}},
{id:'cobra',nome:'Picada no acampamento',desc:'Um companheiro pisou perto de uma jararaca ao anoitecer. E agora?',
 nos:{inicio:{txt:'Grito no acampamento: seu companheiro foi picado na canela por uma cobra que fugiu para o mato. Ele está assustado e a perna começa a doer.',op:[
   {t:'Fazer torniquete bem apertado e chupar o local',p:-30,vai:'errado',fb:'Torniquete e sucção pioram o quadro e atrasam o hospital.'},
   {t:'Lavar com água e sabão, imobilizar a perna, tirar a tornozeleira e preparar transporte ao hospital',p:35,vai:'certo',fb:'É exatamente o protocolo: imobilizar e hospital rápido.'},
   {t:'Passar fumo/álcool e esperar para ver se melhora',p:-25,vai:'errado',fb:'Esperar é perder o tempo do soro.'}]},
  errado:{txt:'Alguém do grupo lembra: “isso é mito, o certo é hospital”. Ainda dá tempo de corrigir.',op:[
   {t:'Desfazer o torniquete, imobilizar e sair para o hospital agora',p:25,vai:'certo',fb:'Corrigir rápido ainda salva o dia.'},
   {t:'Insistir no tratamento caseiro',p:-30,vai:'fim-ruim',fb:'Cada minuto de mito é minuto a menos de soro.'}]},
  certo:{txt:'Transporte a caminho. Ele está ansioso, com dor e a perna inchando. O hospital fica a 50 minutos.',op:[
   {t:'Manter a perna imobilizada e elevada, pessoa calma, anotar horário da picada e sintomas',p:30,vai:'fim-bom',fb:'Informação boa ajuda a equipe a decidir o soro.'},
   {t:'Dar bebida alcoólica “para acalmar” e fazer ele andar até o carro sozinho',p:-20,vai:'fim-ruim',fb:'Álcool e esforço espalham o veneno e pioram tudo.'}]},
  'fim-bom':{txt:'Hospital, soro no tempo certo e recuperação acompanhada. Você fez a diferença não fazendo mito.',fim:true},
  'fim-ruim':{txt:'O atraso cobrou caro. Refaça o cenário: imobilizar e hospital rápido é a única resposta certa.',fim:true}}}
];
var simAtual=null,simNo=null,simPontos=0;
function secSimulador(){
return '<section class="secao" id="sec-simulador">'+capa('simulador','Simulador de decisões',
'Errar aqui custa ponto; errar no mato custa caro. Escolha um cenário, decida como se fosse de verdade e leia o porquê de cada consequência.')+
'<section class="cartao"><h2>Cenários</h2><p class="pontos" id="sim-placar"></p><div class="grade" id="sim-cenarios"></div><div id="sim-area"></div></section></section>';
}
function desenharSimulador(){
  var c=document.getElementById('sim-cenarios');if(!c)return;
  document.getElementById('sim-placar').textContent='Pontos acumulados: '+estado.sim.pontos+' · Cenários concluídos: '+Object.keys(estado.sim.concluidos).length+'/'+CENARIOS.length;
  c.innerHTML=CENARIOS.map(function(s){
    return '<div class="mini"><h3>'+esc(s.nome)+(estado.sim.concluidos[s.id]?' ✅':'')+'</h3><p>'+esc(s.desc)+'</p><p style="margin-top:10px"><button class="btn" data-cenario="'+s.id+'">Jogar</button></p></div>';
  }).join('');
  c.querySelectorAll('[data-cenario]').forEach(function(b){
    b.addEventListener('click',function(){
      simAtual=CENARIOS.filter(function(s){return s.id===b.getAttribute('data-cenario');})[0];
      simNo='inicio';simPontos=0;desenharNoSim();
    });
  });
}
function desenharNoSim(feedback){
  var area=document.getElementById('sim-area');var no=simAtual.nos[simNo];
  var h='<div class="resultado"><strong>'+esc(simAtual.nome)+'</strong> · pontos neste cenário: '+simPontos+(feedback?'<div class="alerta verde" style="margin-top:10px">'+esc(feedback)+'</div>':'')+'<p style="margin-top:10px">'+esc(no.txt)+'</p>';
  if(no.fim){
    var bom=simNo==='fim-bom';
    estado.sim.pontos+=simPontos;if(bom)estado.sim.concluidos[simAtual.id]=true;salvar();
    h+='<p class="pontos">'+(bom?'🏆 Você saiu bem!':'⚠️ Final difícil — refaça e tente o caminho seguro.')+' Pontos do cenário: '+simPontos+'</p><button class="btn" id="sim-voltar">Voltar aos cenários</button></div>';
    area.innerHTML=h;
    document.getElementById('sim-voltar').addEventListener('click',function(){area.innerHTML='';desenharSimulador();});
    desenharSimulador();document.getElementById('sim-area').innerHTML=h;
    document.getElementById('sim-voltar').addEventListener('click',function(){document.getElementById('sim-area').innerHTML='';desenharSimulador();});
    return;
  }
  h+='<div class="quiz-opcoes">'+no.op.map(function(o,i){return '<button data-op="'+i+'">'+esc(o.t)+'</button>';}).join('')+'</div></div>';
  area.innerHTML=h;
  area.querySelectorAll('[data-op]').forEach(function(b){
    b.addEventListener('click',function(){
      var o=no.op[+b.getAttribute('data-op')];simPontos+=o.p;simNo=o.vai;
      desenharNoSim((o.p>0?'✅ +'+o.p+' pontos. ':o.p<0?'❌ '+o.p+' pontos. ':'➖ 0 pontos. ')+o.fb);
    });
  });
}

/* ---------- MEU MATO / BACKUP ---------- */
function secMeuMato(){
return '<section class="secao" id="sec-meu-mato">'+capa('meu-mato','Meu Mato: diário, progresso e backup',
'Tudo que você marca, escreve e conquista fica salvo neste aparelho — nada vai para servidor. Exporte o backup de vez em quando e guarde o arquivo: se trocar de celular, importa e continua de onde parou.')+
'<section class="cartao"><h2>Seu progresso</h2><div id="mm-progresso"></div></section>'+
'<section class="cartao"><h2>Diário de mato</h2><p class="dica">Anote trilha, lugar, o que viu, o que aprendeu e o que levar da próxima vez.</p>'+
'<div class="campo"><label for="mm-titulo">Título</label><input id="mm-titulo" placeholder="Ex.: Trilha da cachoeira, sábado"></div>'+
'<div class="campo"><label for="mm-texto">Anotação</label><textarea id="mm-texto" rows="4" placeholder="O que aconteceu, o que funcionou, o que faltou..."></textarea></div>'+
'<button class="btn" id="mm-salvar">Salvar no diário</button><div id="mm-diario"></div></section>'+
'<section class="cartao"><h2>Backup dos seus dados</h2>'+
'<button class="btn ambar" id="mm-exportar">⬇ Exportar backup (arquivo)</button>'+
'<div class="campo"><label for="mm-importar">Importar backup</label><input id="mm-importar" type="file" accept=".json,application/json"></div>'+
'<button class="btn perigo" id="mm-apagar">Apagar tudo deste aparelho</button>'+
'<p class="dica" id="mm-msg" aria-live="polite"></p></section></section>';
}
function desenharMeuMato(){
  var p=document.getElementById('mm-progresso');if(!p)return;
  var checksFeitos=Object.keys(estado.checks).filter(function(k){return estado.checks[k];}).length;
  var kitFeitos=Object.keys(estado.kit).filter(function(k){return estado.kit[k];}).length;
  p.innerHTML='<div class="grade">'+
  mini('Checklists','','✅ '+checksFeitos+' itens conferidos','<p>Segurança de fogo, prevenção com animais, abrigo e treino de nós.</p>')+
  mini('Kit','','🎒 '+kitFeitos+' itens na mochila','<p>Confira a lista no módulo Kit antes de sair.</p>')+
  mini('Mitos','','⚠️ Recorde '+estado.quiz.melhor+'/'+MITOS.length,'<p>'+estado.quiz.acertos+' acertos em '+estado.quiz.total+' respostas.</p>')+
  mini('Simulador','','🎮 '+estado.sim.pontos+' pontos','<p>'+Object.keys(estado.sim.concluidos).length+' de '+CENARIOS.length+' cenários concluídos com final bom.</p>')+
  '</div>';
  var d=document.getElementById('mm-diario');
  d.innerHTML=estado.diario.length?estado.diario.map(function(e,i){
    return '<div class="diario-item"><button class="btn perigo" data-apagar-diario="'+i+'" style="padding:6px 12px">Apagar</button><strong>'+esc(e.titulo)+'</strong><br><small>'+esc(e.data)+'</small><p>'+esc(e.texto)+'</p></div>';
  }).join(''):'<p class="dica">Nenhuma anotação ainda. A primeira trilha merece registro.</p>';
  d.querySelectorAll('[data-apagar-diario]').forEach(function(b){
    b.addEventListener('click',function(){estado.diario.splice(+b.getAttribute('data-apagar-diario'),1);salvar();desenharMeuMato();resumoInicio();});
  });
}
function resumoInicio(){
  var el=document.getElementById('resumoProgresso');if(!el)return;
  var feitos=Object.keys(estado.checks).filter(function(k){return estado.checks[k];}).length;
  el.innerHTML='<div class="alerta verde"><strong>Seu progresso neste aparelho:</strong> '+feitos+' itens de checklist conferidos · recorde de mitos '+estado.quiz.melhor+'/'+MITOS.length+' · '+estado.sim.pontos+' pontos no simulador · '+estado.diario.length+' anotação(ões) no diário. <button class="btn claro" data-ir="meu-mato" style="padding:7px 14px">Abrir Meu Mato</button></div>';
  ligarIr(el);
}

/* ---------- NAVEGAÇÃO, BUSCA E LIGAÇÃO ---------- */
function ir(id){
  document.querySelectorAll('.secao').forEach(function(s){s.classList.remove('ativa');});
  var sec=document.getElementById('sec-'+id);if(sec)sec.classList.add('ativa');
  document.getElementById('buscaResultado').innerHTML='';
  document.querySelectorAll('#barraModulos button').forEach(function(b){b.classList.toggle('ativo',b.getAttribute('data-ir')===id);});
  document.getElementById('menu').classList.remove('aberto');
  document.getElementById('btnMenu').setAttribute('aria-expanded','false');
  if(id==='meu-mato')desenharMeuMato();
  if(id==='inicio')resumoInicio();
  window.scrollTo({top:0,behavior:'smooth'});
  try{history.replaceState(null,'','#'+id);}catch(x){}
}
function ligarIr(raiz){
  (raiz||document).querySelectorAll('[data-ir]').forEach(function(el){
    if(el.dataset.ligado)return;el.dataset.ligado='1';
    el.addEventListener('click',function(){ir(el.getAttribute('data-ir'));});
  });
}
var SINONIMOS={cobra:'animais jararaca cascavel coral picada',picada:'animais cobra escorpiao aranha',fogueira:'fogo lenha brasa',lenha:'fogo fogueira',beber:'agua sede',sede:'agua desidratacao',lona:'abrigos gambiarras chuva',rede:'abrigos mosquiteiro',corda:'nos kit gambiarras',mochila:'kit',perdido:'orientacao simulador stop',bussola:'orientacao norte sul',estrela:'orientacao cruzeiro sul',chuva:'abrigos agua gambiarras',onca:'animais pegada',peixe:'animais agua',frio:'abrigos fogo',calor:'agua sombra desidratacao',no:'nos corda amarrar',amarrar:'nos corda',garrafa:'gambiarras pet agua filtro',lata:'gambiarras fogareiro sinalizador',quiz:'mitos',jogo:'simulador',diario:'meu-mato backup',backup:'meu-mato diario exportar'};
function buscar(){
  var q=semAcento(document.getElementById('busca').value.trim());
  var caixa=document.getElementById('buscaResultado');
  if(!q){caixa.innerHTML='';return;}
  var termos=q.split(/\s+/);
  var expandido=q+' '+termos.map(function(t){return SINONIMOS[t]||'';}).join(' ');
  var resultados=MODULOS.filter(function(m){
    var alvo=semAcento(m.nome+' '+m.desc+' '+m.id);
    return termos.some(function(t){return alvo.indexOf(t)>-1||expandido.indexOf(semAcento(m.id))>-1;});
  });
  // busca também no texto das seções
  var extras=[];
  document.querySelectorAll('.secao').forEach(function(s){
    if(semAcento(s.textContent).indexOf(q)>-1){
      var id=s.id.replace('sec-','');
      if(!resultados.some(function(m){return m.id===id;}))extras.push(modulo(id));
    }
  });
  resultados=resultados.concat(extras);
  document.querySelectorAll('.secao').forEach(function(s){s.classList.remove('ativa');});
  if(!resultados.length){
    caixa.innerHTML='<section class="cartao"><h2>Nada achado para “'+esc(q)+'”</h2><p>Tente outra palavra: cobra, fogueira, água, nó, lona, kit, perdido...</p></section>';
  }else{
    caixa.innerHTML='<section class="cartao"><h2>Resultado da busca</h2><div class="grade-modulos">'+resultados.map(function(m){
      return '<button class="modulo-card" data-ir="'+m.id+'"><img src="'+m.img+'" alt="'+esc(m.alt)+'" loading="lazy"><div><strong>'+m.icone+' '+esc(m.nome)+'</strong><span>'+esc(m.desc)+'</span></div></button>';
    }).join('')+'</div></section>';
    ligarIr(caixa);
  }
  caixa.scrollIntoView({behavior:'smooth'});
}
function iniciar(){
  document.getElementById('secoes').innerHTML=[secFogo(),secAgua(),secGambiarras(),secAnimais(),secAbrigos(),secOrientacao(),secNos(),secKit(),secMitos(),secSimulador(),secMeuMato()].join('');
  var barra=document.getElementById('barraModulos'),menu=document.getElementById('menu');
  barra.innerHTML=MODULOS.map(function(m){return '<button data-ir="'+m.id+'">'+m.icone+' '+esc(m.nome)+'</button>';}).join('');
  menu.innerHTML=MODULOS.map(function(m){return '<button data-ir="'+m.id+'">'+m.icone+' '+esc(m.nome)+'<small>'+esc(m.desc)+'</small></button>';}).join('');
  document.getElementById('modulos').innerHTML=MODULOS.filter(function(m){return m.id!=='inicio';}).map(function(m){
    return '<button class="modulo-card" data-ir="'+m.id+'"><img src="'+m.img+'" alt="'+esc(m.alt)+'" loading="lazy"><div><strong>'+m.icone+' '+esc(m.nome)+'</strong><span>'+esc(m.desc)+'</span></div></button>';
  }).join('');
  ligarIr(document);
  document.getElementById('btnMenu').addEventListener('click',function(){
    var aberto=menu.classList.toggle('aberto');
    this.setAttribute('aria-expanded',aberto?'true':'false');
  });
  document.getElementById('btnBusca').addEventListener('click',buscar);
  document.getElementById('busca').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();buscar();}});
  document.getElementById('busca').addEventListener('input',function(){if(!this.value.trim()){document.getElementById('buscaResultado').innerHTML='';ir('inicio');}});
  // checklists genéricos
  document.querySelectorAll('input[data-check]').forEach(function(c){
    c.addEventListener('change',function(){
      estado.checks[c.getAttribute('data-check')]=c.checked;salvar();
      c.closest('label').classList.toggle('feito',c.checked);atualizarBarras();
    });
  });
  atualizarBarras();
  // água
  document.getElementById('ag-calc').addEventListener('click',function(){
    var p=Math.max(1,+document.getElementById('ag-pessoas').value||1),d=Math.max(1,+document.getElementById('ag-dias').value||1);
    var base=+document.getElementById('ag-clima').value,extra=+document.getElementById('ag-uso').value;
    var porPessoaDia=base+extra,total=porPessoaDia*p*d;
    document.getElementById('ag-res').innerHTML='<span class="grande">'+total.toFixed(1).replace('.',',')+' litros no total</span>'+
    porPessoaDia.toFixed(1).replace('.',',')+' L por pessoa por dia · '+p+' pessoa(s) · '+d+' dia(s).<br><span class="dica">Isso é água tratada ou para tratar. Se não der para carregar tudo, planeje fonte no caminho e leve filtro/cloro.</span>';
  });
  // gambiarras
  desenharGambiarras('todos');
  document.querySelectorAll('#gamb-filtros button').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('#gamb-filtros button').forEach(function(x){x.classList.remove('ativo');});
      b.classList.add('ativo');desenharGambiarras(b.getAttribute('data-mat'));
    });
  });
  // abrigos / orientação
  document.getElementById('ab-calc').addEventListener('click',recomendarAbrigo);
  document.getElementById('or-hora').addEventListener('input',atualizarSombra);atualizarSombra();
  // kit
  desenharKit();
  document.getElementById('kit-tipo').addEventListener('change',desenharKit);
  document.getElementById('kit-pessoas').addEventListener('input',desenharKit);
  document.getElementById('kit-limpar').addEventListener('click',function(){estado.kit={};salvar();desenharKit();});
  // mitos / simulador / meu mato
  desenharQuiz();desenharSimulador();desenharMeuMato();resumoInicio();
  document.getElementById('mm-salvar').addEventListener('click',function(){
    var titulo=document.getElementById('mm-titulo').value.trim(),texto=document.getElementById('mm-texto').value.trim();
    if(!titulo&&!texto){document.getElementById('mm-msg').textContent='Escreva um título ou uma anotação primeiro.';return;}
    estado.diario.unshift({titulo:titulo||'Anotação de mato',texto:texto,data:new Date().toLocaleString('pt-BR')});
    salvar();
    document.getElementById('mm-titulo').value='';document.getElementById('mm-texto').value='';
    document.getElementById('mm-msg').textContent='Salvo no diário, neste aparelho.';
    desenharMeuMato();resumoInicio();
  });
  document.getElementById('mm-exportar').addEventListener('click',function(){
    var blob=new Blob([JSON.stringify({app:'mateiro-inteligente',versao:1,exportadoEm:new Date().toISOString(),dados:estado},null,2)],{type:'application/json'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mateiro-inteligente-backup.json';a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
    document.getElementById('mm-msg').textContent='Backup exportado. Guarde o arquivo em lugar seguro.';
  });
  document.getElementById('mm-importar').addEventListener('change',function(){
    var f=this.files[0];if(!f)return;
    var leitor=new FileReader();
    leitor.onload=function(){
      try{
        var obj=JSON.parse(leitor.result);
        var dados=obj.dados||obj;
        if(!dados||typeof dados!=='object'||!('checks' in dados))throw new Error('formato');
        estado=Object.assign(padrao(),dados);salvar();
        document.getElementById('mm-msg').textContent='Backup importado! Recarregando para aplicar tudo...';
        setTimeout(function(){location.reload();},700);
      }catch(x){document.getElementById('mm-msg').textContent='Arquivo não reconhecido. Use um backup exportado pelo Mateiro Inteligente.';}
    };
    leitor.readAsText(f);
  });
  document.getElementById('mm-apagar').addEventListener('click',function(){
    if(!confirm('Apagar diário, listas, pontos e progresso deste aparelho? Não tem volta.'))return;
    estado=padrao();salvar();location.reload();
  });
  var hash=(location.hash||'').replace('#','');
  if(hash&&document.getElementById('sec-'+hash))ir(hash);
}
document.addEventListener('DOMContentLoaded',iniciar);
