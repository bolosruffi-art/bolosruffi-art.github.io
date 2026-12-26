/* Lado da equipe: Firestore com login. */
firebase.initializeApp(FB);
const banco=firebase.firestore();
banco.settings({experimentalAutoDetectLongPolling:true,merge:true});
banco.enablePersistence({synchronizeTabs:true}).catch(()=>{});
const Dados=(()=>{
  let soltar=[],erro=()=>{};
  const falhou=e=>erro(e&&e.code==='permission-denied'?'Sem permissão. Confira o e-mail que entrou.':'Não deu para guardar. Confira a internet.');
  return{
    aoErrar(f){erro=f},
    ouvir(c,f){soltar.push(banco.collection(c).onSnapshot(s=>f(s.docs.map(d=>Object.assign({},d.data(),{id:d.id}))),falhou))},
    parar(){soltar.forEach(f=>f());soltar=[]},
    salvar(c,id,o){const x=Object.assign({},o);delete x.id;banco.collection(c).doc(id).set(x,{merge:true}).catch(falhou);return true},
    apagar(c,id){banco.collection(c).doc(id).delete().catch(falhou);return true},
    // Na primeira entrada, leva para a nuvem os produtos e a loja (com o que foi mudado no teste deste aparelho)
    async preparar(){
      if((await banco.collection('config').doc('loja').get({source:'server'})).exists)return;
      const velho=c=>{try{return JSON.parse(localStorage.getItem('ruffi:'+c))||PADRAO[c]}catch(_){return PADRAO[c]}},l=banco.batch(),p=velho('produtos');
      Object.keys(p).forEach(id=>l.set(banco.collection('produtos').doc(id),p[id]));
      const loja=Object.assign({},PADRAO.config.loja,velho('config').loja);loja.whatsapp=loja.whatsapp||PADRAO.config.loja.whatsapp;
      l.set(banco.collection('config').doc('loja'),loja);await l.commit();
    }
  };
})();
