/* Bolos Ruffi: dados usados pelo app de encomendas e pelo caixa.
   MODO TESTE: tudo fica guardado só no aparelho (localStorage).
   Ao ligar o Firebase, trocar só o objeto Dados; as telas continuam iguais. */
const PADRAO={
 produtos:{
  banana:{nome:'Bolo de banana',desc:'Macio e fofinho, feito com bananas frescas.',foto:'fotos/banana.jpg',ordem:1},
  mangulao:{nome:'Bolo mangulão',desc:'Tradicional, de casquinha dourada.',foto:'fotos/mangulao.jpg',ordem:2},
  cacete:{nome:'Bolo cacete',desc:'O tradicional, do jeito caseiro.',foto:'fotos/cacete.jpg',ordem:3},
  puba:{nome:'Bolo de puba',desc:'Feito com massa de puba, bom com café.',foto:'fotos/puba.jpg',ordem:4},
  rosquinha:{nome:'Rosquinha assada',desc:'Trançada e douradinha, com coco ralado por cima.',foto:'fotos/rosquinha.jpg',ordem:5},
  frita:{nome:'Rosquinha frita',desc:'Trançada e dourada, passada no açúcar.',foto:'fotos/frita.jpg',ordem:6}
 },
 config:{loja:{whatsapp:'5562991619843',antecedencia:1,entrega:true,taxa:0}}
};
Object.values(PADRAO.produtos).forEach(p=>{p.preco=null;p.unidade='un';p.disponivel=true});

const Dados=(()=>{
  const K='ruffi:',ouvintes=[];
  const le=c=>{try{const t=localStorage.getItem(K+c);if(t)return JSON.parse(t)}catch(_){}return JSON.parse(JSON.stringify(PADRAO[c]||{}))};
  const lista=c=>Object.entries(le(c)).map(([id,o])=>Object.assign({},o,{id}));
  const avisa=c=>ouvintes.forEach(o=>{if(!c||o.c===c)o.f(lista(o.c))});
  // grava devolve false se o aparelho não deixar guardar (memória cheia, por exemplo)
  const grava=(c,o)=>{try{localStorage.setItem(K+c,JSON.stringify(o))}catch(_){return false}avisa(c);return true};
  addEventListener('storage',e=>{if(!e.key)avisa();else if(e.key.indexOf(K)===0)avisa(e.key.slice(K.length))});
  addEventListener('pageshow',e=>{if(e.persisted)avisa()});
  return{
    ouvir(c,f){ouvintes.push({c,f});f(lista(c))},
    pega:(c,id)=>le(c)[id],
    salvar(c,id,o){const t=le(c);t[id]=Object.assign({},t[id],o);delete t[id].id;return grava(c,t)},
    apagar(c,id){const t=le(c);delete t[id];return grava(c,t)},
    zerar(){['produtos','config','pedidos','lancamentos'].forEach(c=>localStorage.removeItem(K+c));avisa()}
  };
})();

const UNIDADES={un:'cada',kg:'o kg',fatia:'a fatia',pacote:'o pacote'};
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const real=v=>(v<0?'-':'')+'R$\u00a0'+Math.abs(v).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dia=n=>{const d=new Date();d.setDate(d.getDate()+(n||0));return iso(d)};
const br=s=>String(s||'').split('-').reverse().join('/');
