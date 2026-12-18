'use strict';
const $ = selector=>document.querySelector(selector);
$('#menu').onclick=()=>{
  const open=$('#navigation').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded',open);
};
$('#main').innerHTML=`
<section class="artist-panel gate">
  <p class="eyebrow">SCC ART GALLERY</p><h1>Manage gallery</h1>
  <form id="unlock"><label for="secret">Editing key</label>
  <input id="secret" type="password" required autocomplete="off">
  <button class="button">Open dashboard</button></form>
</section>
<section id="workspace" hidden>
  <div class="tools"><div><p class="eyebrow">GALLERY MANAGEMENT</p><h1>Artwork</h1></div>
  <button id="add" class="button">+ Add artwork</button><button id="lock">Lock</button></div>
  <p id="summary">Loading the collection…</p>
  <div id="works"></div>
</section>
<p role="status" id="notice"></p>
<dialog id="editor" aria-labelledby="heading"><form id="edit">
  <button type="button" class="close" aria-label="Close">×</button>
  <h2 id="heading"></h2>
  <div class="columns"><div>
  <img id="preview" alt="Artwork preview" hidden>
  <label for="picture">Picture</label>
  <input type="file" id="picture" accept="image/png,image/jpeg,image/webp">
  <p id="hint"></p></div><div>
  <label for="title">Artwork title</label><input id="title" required maxlength="140">
  <label for="artist">Artist name</label><input id="artist" maxlength="90">
  <label for="handle">Instagram username</label><input id="handle" placeholder="@username" maxlength="31" pattern="@?[a-zA-Z0-9_.]{1,30}">
  <label for="caption">Caption</label><textarea id="caption" maxlength="1200" rows="4"></textarea>
  <p role="status" id="error"></p>
  <button class="button" id="save">Save changes</button></div></div>
</form></dialog>`;
let secret='', items=[], counts={}, selected=null, previewURL;
const editor=$('#editor');
const message=text=>$('#notice').textContent=text;
$('#unlock').onsubmit=async event=>{
  event.preventDefault();
  const key=$('#secret').value.trim();
  const button=$('#unlock button');
  button.disabled=true;
  try {
    await galleryDB.edit(key);
    secret=key;
    $('#secret').value='';
    $('.gate').hidden=true;
    $('#workspace').hidden=false;
    message('');
    galleryDB.subscribe(data=>{items=data;draw();},true);
    galleryDB.likes(data=>{counts=data;draw();});
  } catch(error){message(error.message);}
  finally{button.disabled=false;}
};
$('#lock').onclick=()=>location.reload();
function draw(){
  const shown=items.filter(item=>!item.hidden).length;
  $('#summary').textContent=shown+' visible · '+(items.length-shown)+' hidden';
  const rows=items.map(item=>{
    const row=document.createElement('article');
    row.innerHTML='<img alt=""><div><h3></h3><small></small></div><button class="modify">Edit</button><button class="visibility"></button>';
    row.querySelector('img').src=item.imageSrc;
    row.querySelector('h3').textContent=item.title;
    row.querySelector('small').textContent=[item.artist_title,item.instagram && '@'+item.instagram,'♥ '+(counts[item.id]||0),item.hidden && 'Hidden'].filter(Boolean).join(' · ');
    row.querySelector('.modify').onclick=()=>openEditor(item);
    const toggle=row.querySelector('.visibility');
    toggle.textContent=item.hidden?'Show':'Hide';
    toggle.onclick=async()=>{
      toggle.disabled=true;
      try{
        await galleryDB.edit(secret,{['catalog/'+item.id+'/hidden']:!item.hidden});
        message(item.hidden?'Artwork visible.':'Artwork hidden.');
      }catch(error){message(error.message);}
      finally{toggle.disabled=false;}
    };
    return row;
  });
  $('#works').replaceChildren(...rows);
}
function openEditor(item){
  selected=item;
  $('#edit').reset();
  $('#heading').textContent=item?'Edit artwork':'Add artwork';
  $('#save').textContent=item?'Save changes':'Publish artwork';
  $('#title').value=item?.title||'';
  $('#artist').value=item?.artist_title||'';
  $('#handle').value=item?.instagram||'';
  $('#caption').value=item?.caption||'';
  $('#picture').required=!item;
  $('#preview').hidden=!item;
  if(item) $('#preview').src=item.imageSrc;
  $('#hint').textContent=item?'Choose a file to replace this picture. Likes stay with the artwork.':'Choose a JPG, PNG or WebP image.';
  $('#error').textContent='';
  editor.showModal();
}
$('#add').onclick=()=>openEditor(null);
$('.close').onclick=()=>editor.close();
editor.onclose=()=>{if(previewURL) URL.revokeObjectURL(previewURL);};
$('#picture').onchange=()=>{
  if(previewURL) URL.revokeObjectURL(previewURL);
  const file=$('#picture').files[0];
  previewURL=file?URL.createObjectURL(file):null;
  $('#preview').hidden=!file&&!selected;
  if(file||selected) $('#preview').src=previewURL||selected.imageSrc;
};
async function prepare(file){
  const image=await createImageBitmap(file);
  const canvas=document.createElement('canvas');
  for(const size of [1800,1400,1050,800]){
    const scale=Math.min(1,size/Math.max(image.width,image.height));
    canvas.width=Math.max(1,Math.round(image.width*scale));
    canvas.height=Math.max(1,Math.round(image.height*scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const data=canvas.toDataURL('image/webp',0.88);
    if(data.startsWith('data:image/webp;') && data.length<=1400000){
      image.close();
      return {data,width:canvas.width,height:canvas.height};
    }
  }
  image.close();
  throw Error('Try a smaller image in a browser that supports WebP.');
}
$('#edit').onsubmit=async event=>{
  event.preventDefault();
  const id=selected?.id||Date.now();
  const changes={};
  const field=(name,value)=>changes['catalog/'+id+'/'+name]=value;
  const file=$('#picture').files[0];
  const title=$('#title').value.trim();
  if(!title){$('#error').textContent='Enter a title.';return;}
  $('#save').disabled=true;
  $('.close').disabled=true;
  editor.oncancel=e=>e.preventDefault();
  $('#error').textContent='Saving…';
  try{
    if(!selected){field('id',id);field('order',id);}
    field('title',title);
    field('artist_title',$('#artist').value.trim());
    field('instagram',$('#handle').value.trim().replace(/^@/,''));
    field('caption',$('#caption').value.trim());
    if(file){
      const {data,width,height}=await prepare(file);
      const version=crypto.randomUUID();
      changes['images/'+version]=data;
      if(selected?.version) changes['images/'+selected.version]=null;
      field('version',version);
      field('width',width);
      field('height',height);
      field('imageSrc',null);
    }
    await galleryDB.edit(secret,changes);
    editor.close();
    message('Artwork saved.');
  }catch(error){$('#error').textContent=error.message;}
  finally{$('#save').disabled=false;$('.close').disabled=false;editor.oncancel=null;}
};
