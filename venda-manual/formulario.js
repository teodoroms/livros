(function(){
var f=document.getElementById('form-comprovante');if(!f)return;
f.addEventListener('submit',function(e){e.preventDefault();
var nome=f.nome.value.trim(),livro=f.livro.value.trim(),forma=f.forma.value,valor=f.valor.value.trim(),data=f.data.value,obs=f.obs.value.trim();
if(!nome||!livro){alert('Preencha seu nome e o livro.');return;}
var linhas=['Olá Teodoro, paguei um ebook e quero receber.','','Nome: '+nome,'Livro: '+livro,'Forma de pagamento: '+forma];
if(valor)linhas.push('Valor pago: R$ '+valor);
if(data){var p=data.split('-');linhas.push('Data do pagamento: '+p[2]+'/'+p[1]+'/'+p[0]);}
if(obs)linhas.push('Observação: '+obs);
linhas.push('','Vou anexar o comprovante nesta conversa.');
window.open('https://wa.me/5511952542030?text='+encodeURIComponent(linhas.join('\n')),'_blank');
});
})();
