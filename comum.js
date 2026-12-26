/* Bolos Ruffi: o que o app de encomendas e o caixa usam em comum.
   Os dados ficam no Firestore: loja.js (cliente, sem login) e caixa/nuvem.js (equipe, com login). */
// Mudar VERSAO aqui, no version.json e no ?v= dos scripts das duas páginas, sempre juntos.
const VERSAO=6,RAIZ=document.currentScript.src.replace(/comum\.js.*/,'');
// Página antiga guardada no celular pedindo o arquivo novo: recarrega para não misturar as duas (sumiam os bolos)
(()=>{const q=Number((document.currentScript.src.match(/[?&]v=(\d+)/)||[])[1]||0);
  try{if(q<VERSAO&&sessionStorage.getItem('ruffi-p')!==String(VERSAO)){sessionStorage.setItem('ruffi-p',VERSAO);location.replace(location.pathname+'?v='+VERSAO+'.'+Date.now())}}catch(_){}
})();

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

// Identificação pública do projeto no Firebase (não é senha; quem protege são o login e o firestore.rules)
const FB={apiKey:'AIzaSyDFS-ndZlhQzsXSsPzCMNyfAt3Km229ZsY',authDomain:'bolos-ruffi.firebaseapp.com',projectId:'bolos-ruffi',storageBucket:'bolos-ruffi.firebasestorage.app',messagingSenderId:'926149511470',appId:'1:926149511470:web:bb04e46f1949dff99952bf'};

const UNIDADES={un:'cada',kg:'o kg',fatia:'a fatia',pacote:'o pacote'};
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const real=v=>(v<0?'-':'')+'R$\u00a0'+Math.abs(v).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dia=n=>{const d=new Date();d.setDate(d.getDate()+(n||0));return iso(d)};
const br=s=>String(s||'').split('-').reverse().join('/');

// Versão nova no ar: recarrega sozinho quando a pessoa abre ou volta ao app.
const aoAtualizar=pode=>{
  const ve=()=>{if(document.hidden)return;fetch(RAIZ+'version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{
    let ja;try{ja=sessionStorage.getItem('ruffi-v')}catch(_){return}
    if(j.v>VERSAO&&ja!==String(j.v)&&pode()){sessionStorage.setItem('ruffi-v',j.v);location.replace(location.pathname+'?v='+j.v)}
  }).catch(()=>{})};
  ve();document.addEventListener('visibilitychange',ve);
};
