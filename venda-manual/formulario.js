(function(){
var f=document.getElementById('form-sac');if(!f)return;
var tipo=f.tipo,pag=document.getElementById('campos-pagamento');
function ajustar(){pag.style.display=(tipo.value==='comprovante')?'':'none';}
tipo.addEventListener('change',ajustar);ajustar();
f.addEventListener('submit',function(e){e.preventDefault();
var nome=f.nome.value.trim(),livro=f.livro.value.trim(),msg=f.mensagem.value.trim();
var rotulos={comprovante:'Comprovante de pagamento',duvida:'Dúvida',reclamacao:'Reclamação',sugestao:'Sugestão'};
if(!nome){alert('Preencha seu nome.');return;}
if(tipo.value==='comprovante'&&!livro){alert('Preencha o livro comprado.');return;}
if(tipo.value!=='comprovante'&&!msg){alert('Escreva sua mensagem.');return;}
var linhas=['Olá Théo, mensagem pelo SAC da loja.','','Tipo: '+rotulos[tipo.value],'Nome: '+nome];
if(livro){linhas.push('Livro/assunto: '+livro);var mc=livro.match(/[A-Z]{3}-\d{4}-[A-Z]/i);if(mc)linhas.push('Código do livro: '+mc[0].toUpperCase());}
if(tipo.value==='comprovante'){
  linhas.push('Forma de pagamento: '+f.forma.value);
  if(f.valor.value.trim())linhas.push('Valor pago: R$ '+f.valor.value.trim());
  if(f.data.value){var p=f.data.value.split('-');linhas.push('Data do pagamento: '+p[2]+'/'+p[1]+'/'+p[0]);}
}
if(msg)linhas.push('','Mensagem: '+msg);
if(tipo.value==='comprovante')linhas.push('','Vou anexar o comprovante nesta conversa.');
window.open('https://wa.me/5511952542030?text='+encodeURIComponent(linhas.join('\n')),'_blank');
});
})();
