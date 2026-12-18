const galleryDB = (() => {
  const base = 'https://scc-art-galerie-2026-default-rtdb.europe-west1.firebasedatabase.app/';
  async function request(path, method='GET', body) {
    const response = await fetch(base + path + '.json' + (method==='PATCH'?'?print=silent':''), {
      method, body: JSON.stringify(body), cache:'no-store', signal:AbortSignal.timeout(30000)
    });
    if (!response.ok) throw Error(response.status === 401 ? 'Access denied. Check your editing key.' : 'Could not save. Please try again.');
    return response.status === 204 ? null : response.json();
  }
  function poll(task, delay) {
    let running=false, timer;
    async function refresh() {
      if (running) return;
      clearTimeout(timer);
      if(document.hidden) return;
      running=true;
      try { await task(); }
      catch { console.warn('Gallery update delayed. Retrying.'); }
      finally { running=false; timer=setTimeout(refresh,delay); }
    }
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
    refresh();
  }
  let revision, generation=0;
  const photos = new Map();
  function photo(version) {
    if (!photos.has(version)) photos.set(version,request('studio/images/'+version).then(data=>{
      if (!data) throw Error('Image unavailable');
      return URL.createObjectURL(new Blob([Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/webp'}));
    }).catch(error=>{photos.delete(version);throw error;}));
    return photos.get(version);
  }
  function subscribe(update, includeHidden=false) {
    let last;
    async function refresh() {
      const current=++generation;
      const version=await request('studio/revision');
      if(last===version || current!==generation) return;
      const records=await request('studio/catalog');
      const items=Object.values(records||{}).filter(item=>includeHidden || !item.hidden).sort((a,b)=>b.order-a.order);
      let failed=false;
      await Promise.all(items.map(async item=>{
        if(!item.version) return;
        try { item.imageSrc=await photo(item.version); }
        catch { failed=true; }
      }));
      if (current!==generation) return;
      last=failed ? undefined : version;
      for (const [key,image] of photos) {
        if (!items.some(item=>item.version===key)) {
          photos.delete(key);
          image.then(URL.revokeObjectURL).catch(()=>{});
        }
      }
      update(items);
    }
    revision=refresh;
    poll(refresh,5000);
  }
  function likes(notify) {
    let previous;
    poll(async()=>{
      const records=await request('likes')||{};
      const next=JSON.stringify(records);
      if(next!==previous) notify(records);
      previous=next;
    },3500);
  }
  async function edit(key,changes={}) {
    const nonce=crypto.randomUUID();
    if(Object.keys(changes).length) changes.revision=nonce;
    await request('studio','PATCH',{...changes,proof:key+nonce});
    if(revision) await revision().catch(()=>{});
  }
  return {subscribe,likes,edit,
    increment: id=>request('likes/'+id,'PUT',{'.sv':{increment:1}})
  };
})();
