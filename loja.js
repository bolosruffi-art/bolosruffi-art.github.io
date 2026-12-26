/* Lado do cliente: lê produtos e loja, e envia o pedido. Usa a API REST para abrir rápido
   e para o envio terminar mesmo com o WhatsApp abrindo por cima (keepalive). */
const Loja=(()=>{
  const BASE='https://firestore.googleapis.com/v1/projects/'+FB.projectId+'/databases/(default)/documents',C='ruffi-cache',F='ruffi-fila';
  const vai=v=>v===null||v===undefined?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):Array.isArray(v)?{arrayValue:{values:v.map(vai)}}:typeof v==='object'?{mapValue:{fields:campos(v)}}:{stringValue:String(v)};
  const campos=o=>{const r={};Object.keys(o).forEach(k=>r[k]=vai(o[k]));return r};
  const vem=v=>'integerValue'in v?Number(v.integerValue):'doubleValue'in v?Number(v.doubleValue):'booleanValue'in v?v.booleanValue:'stringValue'in v?v.stringValue:null;
  const doc=d=>{const o={id:d.name.split('/').pop()};Object.keys(d.fields||{}).forEach(k=>o[k]=vem(d.fields[k]));return o};
  const pega=u=>fetch(BASE+u+(u.indexOf('?')<0?'?':'&')+'key='+FB.apiKey,{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.json()});
  const ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))||p}catch(_){return p}},por=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
  // text/plain evita a consulta CORS prévia, que o Safari do iPhone corta quando o WhatsApp abre por cima
  const posta=(id,o,k)=>fetch(BASE+'/pedidos?documentId='+id+'&key='+FB.apiKey,{method:'POST',keepalive:k,headers:{'Content-Type':'text/plain'},body:JSON.stringify({fields:campos(o)})});
  const indo={};
  const manda=(id,o)=>{
    if(indo[id])return;indo[id]=1;
    posta(id,o,true).catch(()=>posta(id,o,false)).then(r=>{
      if(r.ok||r.status===409||r.status===400||r.status===403)por(F,ler(F,[]).filter(x=>x.id!==id));
      if(r.ok||r.status===409)aoAnotar();
    }).catch(()=>{}).then(()=>{delete indo[id]});
  };
  let aoAnotar=()=>{};
  return{
    // f(produtos,loja): primeiro o que já se sabe, depois o que veio da internet
    abrir(f){
      const c=ler(C,null);f(c?c.p:Object.keys(PADRAO.produtos).map(id=>Object.assign({id},PADRAO.produtos[id])),c?c.l:PADRAO.config.loja);
      const busca=()=>Promise.all([pega('/config/loja'),pega('/produtos?pageSize=200')]).then(r=>{const l=doc(r[0]),p=(r[1].documents||[]).map(doc);por(C,{p,l});f(p,l)}).catch(()=>{});
      const volta=()=>{busca();ler(F,[]).forEach(x=>manda(x.id,x.o))};
      volta();document.addEventListener('visibilitychange',()=>{if(!document.hidden)volta()});
      addEventListener('pageshow',e=>{if(e.persisted)volta()});addEventListener('online',volta);setInterval(()=>{if(ler(F,[]).length)volta()},5000);
    },
    anotado(f){aoAnotar=f},
    enviar(o){const id=novoId();por(F,ler(F,[]).concat({id,o}).slice(-10));manda(id,o)}
  };
})();
