// A bookmark keeps the pairing even when browser storage is cleared.
// Fragments stay in the browser; they are not part of the HTTP request.
var RemotePairing=(()=>{
  const key='msrchl:remote';
  const valid=t=>typeof t==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(t)&&t!=='off';
  function link(href,topic){
    const url=new URL(href), hash=new URLSearchParams(url.hash.slice(1));
    url.searchParams.delete('remote');
    if(valid(topic))hash.set('remote',topic);else hash.delete('remote');
    url.hash=hash.toString();return url;
  }
  function read(href,storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)}){
    const url=new URL(href), hash=new URLSearchParams(url.hash.slice(1));
    const incoming=hash.has('remote')?hash.get('remote'):url.searchParams.get('remote');
    let topic=null,saved=true,notice='';
    try{topic=storage.getItem(key);}catch(e){saved=false;}
    if(incoming==='off'){
      topic=null;try{storage.removeItem(key);}catch(e){saved=false;}
    }else if(valid(incoming)){
      topic=incoming;try{storage.setItem(key,topic);}catch(e){saved=false;}
    }else if(incoming!==null){notice='Invalid pairing link. Use a fresh link from the paired device.';}
    if(!valid(topic))topic=null;
    return {topic,saved,notice,url:link(href,topic)};
  }
  return {key,valid,link,read};
})();

// A new private bookmark may reuse this document with a different fragment.
addEventListener('hashchange',()=>location.reload());
