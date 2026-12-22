'use strict';
const $ = selector => document.querySelector(selector);
const main = $('#page'), dialog = $('#overlay');
const quickPath = [3,5,6,7,8,12,13,15];
let current, quick = false, viewer, localOnly = !navigator.onLine;
let stopCompareLink;
const fromHash = () => {
  const n = Number(location.hash.slice(1));
  return Number.isInteger(n) && pages[n-1] ? n : 1;
};
const go = n => {
  if (!pages[n-1]) return;
  if (n===current) render();
  else location.hash = String(n);
};
const move = step => {
  const next = quick ? quickPath[quickPath.indexOf(current)+step] : current+step;
  if (next) go(next);
};
$('nav').innerHTML=chapters.map(([n,t])=>`<button data-page="${n}">${t}</button>`).join('');
$('#progress').innerHTML=titles.map((t,i)=>{
  const label=folio(i+1)?`${folio(i+1)} ${t}`:t;
  return `<button data-page="${i+1}" aria-label="${label}" title="${label}"></button>`;
}).join('');
$('#prev').onclick=()=>move(-1);
$('#next').onclick=()=>move(1);
if (!document.fullscreenEnabled) $('#expand').style.display='none';
$('#expand').onclick=async()=>{
  try{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{show('全屏显示','当前环境不允许网页进入全屏，请使用浏览器的全屏选项。');}
};
document.addEventListener('fullscreenchange',()=>{
  const text=document.fullscreenElement?'退出全屏':'全屏显示';
  $('#expand').title=text;$('#expand').setAttribute('aria-label',text);
});
function closeCoverPlayer(){
  const player=$('#coverPlayer'), video=player?.querySelector('video');
  video?.pause();
  if(player) player.hidden=true;
  if(document.fullscreenElement===player) document.exitFullscreen().catch(()=>{});
}
async function openCoverVideo(){
  const player=$('#coverPlayer'), video=player.querySelector('video');
  player.hidden=false;
  video.currentTime=0;
  video.onerror=()=>show('视频播放提示','请使用 Chrome 或 Edge 打开网站，并检查 media/overview.mp4 是否与网页一同保存在本地。');
  try{ if(player.requestFullscreen) await player.requestFullscreen(); }catch{}
  video.play().catch(()=>video.focus());
}
$('#coverPlayerClose').onclick=closeCoverPlayer;
document.addEventListener('fullscreenchange',()=>{
  const player=$('#coverPlayer');
  if(player && !player.hidden && !document.fullscreenElement) closeCoverPlayer();
});
function render(){
  if(dialog.open) dialog.close();
  closeCoverPlayer();
  $('video')?.pause();
  viewer?.destroy(); viewer=null;
  stopCompareLink?.();
  stopCompareLink=null;
  current=fromHash();
  quick=quick && quickPath.includes(current);
  main.innerHTML=pages[current-1]();
  main.scrollTop=0;
  main.focus({preventScroll:true});
  document.title=`${titles[current-1]} · 艺术维基全球艺术资源库`;
  const chapter=chapters.filter(([n])=>n<=Math.max(3,current)).at(-1)[0];
  document.querySelectorAll('nav button,#menu,#progress button').forEach(b=>{
    const n=Number(b.dataset.page);
    if(b.closest('nav') ? n===chapter && current!==2 : current===n) b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
    b.classList.toggle('past',n<current);
  });
  $('#position').innerHTML=`${folio(current)?`<b>${folio(current)}</b><small>/　${folioCount}</small>`:''}${quick?'<button id="endQuick" class="link">退出速览</button>':`<span>${titles[current-1]}</span>`}`;
  $('#prev').disabled=quick?current===quickPath[0]:current===1;
  $('#next').disabled=current===pages.length;
  if(quick) $('#endQuick').onclick=()=>{quick=false;render();};
  if(current===4) setupVideo();
  if(current===3) setupArt();
  if(current===9) setupCompare();
}
function setupCompare(){
  const fmt=n=>`${n.toLocaleString('en-US',{maximumFractionDigits:1})} MB`;
  const tbody=$('#compareTable tbody');
  tbody.innerHTML=pairs.map(([,,,peer,,ours,theirs],i)=>{
    const title=pairs[i][2];
    const bar=ours!=null&&theirs!=null
      ? `<span class="mini-bars" aria-hidden="true"><i class="ours" style="width:100%"></i><i style="width:${Math.max(theirs/ours*100,.8)}%"></i></span><em>约 ${(ours/theirs).toFixed(0)} 倍</em>`
      : '<span class="na">体积不详</span>';
    return `<tr data-compare="${i}" tabindex="0" aria-pressed="${i===0?'true':'false'}">
      <th scope="row">${title}</th>
      <td>${ours!=null?fmt(ours):'—'}</td>
      <td><small>${peer}</small>${theirs!=null?` ${fmt(theirs)}`:' —'}</td>
      <td>${bar}</td>
    </tr>`;
  }).join('');
  const show=i=>{
    stopCompareLink?.();
    const [a,b,title,peer,desc,,,link]=pairs[i];
    const overlay=link?`<svg class="compare-link" aria-hidden="true" visibility="hidden">
      <defs><marker id="compareArrow" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>
      <line marker-end="url(#compareArrow)"/><circle class="from" r="4.5"/><circle class="to" r="4.5"/>
    </svg>`:'';
    $('#comparison').innerHTML=`<div class="compare-stage"><aside class="compare-method"><small>对比方式</small><p>同一作品在同一显示器上，允许放大的最大倍率视图。由于各产品使用相同的图像放大算法技术，因此最大倍率即代表此算法对图像体积与分辨率的计算上限。</p></aside><div class="columns">${figure('sample'+a,`艺术维基 · ${title}局部`)}${figure('sample'+b,`${peer} · ${title}局部`)}${overlay}</div></div>${desc?`<p>${desc}</p>`:''}`;
    tbody.querySelectorAll('tr').forEach((tr,j)=>{
      tr.classList.toggle('active',j===i);
      tr.setAttribute('aria-pressed',String(j===i));
    });
    stopCompareLink=link?watchCompareLink($('#comparison .columns'),link):null;
  };
  tbody.onclick=e=>{
    const tr=e.target.closest('tr[data-compare]');
    if(tr) show(Number(tr.dataset.compare));
  };
  tbody.onkeydown=e=>{
    if(e.key!=='Enter'&&e.key!==' ') return;
    const tr=e.target.closest('tr[data-compare]');
    if(!tr) return;
    e.preventDefault();
    show(Number(tr.dataset.compare));
  };
  show(0);
}
function watchCompareLink(cols,[lx,ly,rx,ry]){
  const svg=cols.querySelector('.compare-link');
  const line=svg.querySelector('line');
  const imgs=[...cols.querySelectorAll('.photo img')];
  const endpoints=[
    {img:imgs[1],u:rx,v:ry,dot:svg.querySelector('.from')},
    {img:imgs[0],u:lx,v:ly,dot:svg.querySelector('.to')}
  ];
  const paint=()=>{
    if(!svg.isConnected || imgs.some(img=>!img.naturalWidth || !img.naturalHeight)) return;
    const origin=svg.getBoundingClientRect();
    const boxes=endpoints.map(({img})=>img.parentElement.getBoundingClientRect());
    endpoints.forEach(({img,u,v,dot},i)=>{
      // 图片铺满按钮，按居中 contain 扣除留白；悬停也围绕同一取样点缩放。
      const box=boxes[i];
      const scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
      const dx=box.width/2+(u-.5)*img.naturalWidth*scale;
      const dy=box.height/2+(v-.5)*img.naturalHeight*scale;
      img.style.transformOrigin=`${dx}px ${dy}px`;
      const x=box.left-origin.left+dx, y=box.top-origin.top+dy;
      line.setAttribute(`x${i+1}`,x);
      line.setAttribute(`y${i+1}`,y);
      dot.setAttribute('cx',x);
      dot.setAttribute('cy',y);
    });
    svg.setAttribute('visibility','visible');
  };
  const observer=new ResizeObserver(paint);
  observer.observe(cols);
  cols.querySelectorAll('figure,.photo').forEach(el=>observer.observe(el));
  const events=new AbortController();
  const {signal}=events;
  imgs.forEach(img=>img.addEventListener('load',paint,{signal}));
  window.addEventListener('resize',paint,{signal});
  document.addEventListener('fullscreenchange',paint,{signal});
  paint();
  return ()=>{observer.disconnect();events.abort();};
}
function setTabs(id,fn){
  const buttons=[...document.querySelectorAll(`${id} button`)];
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    fn(i);
  });
  buttons[0].click();
}
function setupVideo(){
  const video=$('video'), buttons=[...document.querySelectorAll('[data-time]')];
  buttons.forEach(b=>b.onclick=()=>{
    video.currentTime=Number(b.dataset.time);
    video.play().catch(()=>{if(current===4) video.focus();});
  });
  video.ontimeupdate=()=>{
    const active=buttons.filter(b=>Number(b.dataset.time)<=video.currentTime).at(-1);
    buttons.forEach(b=>b.classList.toggle('active',active===b));
  };
  video.onerror=()=>show('视频播放提示','请使用 Chrome 或 Edge 打开网站，并检查 media/overview.mp4 是否与网页一同保存在本地。');
}
function setupArt(){
  const open=(i,local,retain=null)=>{
    viewer?.destroy();
    const tile=tiles[i], [artist,title,kind,x,y,,mb]=works[i];
    const factor=local?2**(Math.ceil(Math.log2(Math.max(tile.width,tile.height)))-tile.offlineLevel):1;
    const source=new OpenSeadragon.TileSource({
      width:Math.ceil(tile.width/factor),height:Math.ceil(tile.height/factor),
      tileSize:512,tileOverlap:1,minLevel:9,
      getTileUrl(level,col,row){
        const base=local||level<=tile.cachedLevel?`media/cache/${i}/`:tile.url;
        return `${base}${level}/${col}_${row}.jpg`;
      }
    });
    $('#work-title').innerHTML=`<b>${artist}《${title}》</b>${kind}　·　原图 ${tile.width.toLocaleString()} × ${tile.height.toLocaleString()} px　·　${mb.toLocaleString('en-US',{maximumFractionDigits:1})} MB`;
    $('#mode').textContent=local?'本地预览 · 切换在线高清':'在线高清 · 切换本地预览';
    $('#mode').onclick=()=>{localOnly=!local;open(i,localOnly);};
    const osd=viewer=OpenSeadragon({
      element:$('#osd'),showNavigationControl:false,showNavigator:true,
      navigatorPosition:'TOP_RIGHT',navigatorSizeRatio:.19,
      navigatorAutoFade:false,animationTime:.55,blendTime:.12,timeout:6500,
      minZoomLevel:0.1,maxZoomPixelRatio:local?4:1.8,visibilityRatio:.4,
      gestureSettingsMouse:{clickToZoom:false,dblClickToZoom:true},
      tileSources:source
    });
    const vp=osd.viewport;
    const point=(u,v)=>new OpenSeadragon.Point(u,v*tile.height/tile.width);
    const target=(ratio,center,immediate)=>{
      vp.zoomTo(vp.getHomeZoom()*ratio,null,immediate);
      vp.panTo(center,immediate);vp.applyConstraints(immediate);
    };
    const showDetail=immediate=>{
      // 放到当前图像源的 1:1，加载该作品瓦片金字塔的最高层。
      vp.zoomTo(vp.imageToViewportZoom(1),null,immediate);
      vp.panTo(point(x,y),immediate);vp.applyConstraints(immediate);
    };
    osd.addHandler('open',()=>{
      if(retain) target(retain.zoom,retain.center,true);
      else target([10,1.25,2.4][i],point(x,y),true);
      main.scrollTop=0;
    });
    // 个别边缘瓦片缺失时继续显示已加载的高层，避免整页退回低清预览。
    if(!local){
      osd.addHandler('open-failed',()=>{
        if(viewer!==osd)return;
        const held=osd.isOpen()?{zoom:vp.getZoom()/vp.getHomeZoom(),center:vp.getCenter()}:null;
        queueMicrotask(()=>{if(viewer===osd)open(i,true,held);});
      });
    }
    document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
      const action=b.dataset.zoom;
      if(action==='home')vp.goHome();
      else if(action==='detail')showDetail(false);
      else {vp.zoomBy(action==='in'?1.55:1/1.55);vp.applyConstraints();}
    });
  };
  setTabs('#artTabs',i=>open(i,localOnly || !navigator.onLine));
  $('#osd').onkeydown=e=>e.stopPropagation();
  main.scrollTop=0;
}
let photoGallery=null;
function show(title,html,lightbox=false){
  $('#modal-title').textContent=title;
  dialog.classList.toggle('lightbox',lightbox);
  $('#content').innerHTML=html;
  dialog.showModal();dialog.scrollTop=0;
}
function showExhibit(index){
  const buttons=photoGallery.buttons;
  photoGallery.index=(index+buttons.length)%buttons.length;
  const button=buttons[photoGallery.index], img=button.querySelector('img');
  show(`${img.alt}　${photoGallery.index+1} / ${buttons.length}`,`<img src="media/${button.dataset.photo}.webp" alt="${img.alt}">`,true);
  $('#photoPrev').hidden=false;
  $('#photoNext').hidden=false;
}
$('#close').onclick=()=>dialog.close();
$('#photoPrev').onclick=()=>showExhibit(photoGallery.index-1);
$('#photoNext').onclick=()=>showExhibit(photoGallery.index+1);
dialog.addEventListener('close',()=>{
  $('#content video')?.pause();
  photoGallery=null;
  $('#photoPrev').hidden=true;
  $('#photoNext').hidden=true;
});
dialog.onclick=e=>{if(e.target===dialog) dialog.close();};
let sceneIndex=null;
function showScene(index){
  sceneIndex=(index+scenes.length)%scenes.length;
  const item=scenes[sceneIndex];
  const frame=$('#sceneFrame');
  frame.replaceChildren();
  if(item.video){
    const video=document.createElement('video');
    video.src=`media/scenes/f/${item.id}.mp4`;
    video.controls=true;video.autoplay=true;video.playsInline=true;
    frame.append(video);
  }else{
    const img=document.createElement('img');
    img.src=`media/scenes/f/${item.id}.webp`;
    img.alt=item.title;
    frame.append(img);
  }
  $('#sceneCaption').textContent=`${item.title}　${sceneIndex+1} / ${scenes.length}`;
  $('#sceneViewer').hidden=false;
}
function closeScene(){
  $('#sceneFrame video')?.pause();
  sceneIndex=null;
  $('#sceneViewer').hidden=true;
}
$('#sceneClose').onclick=closeScene;
$('#scenePrev').onclick=()=>showScene(sceneIndex-1);
$('#sceneNext').onclick=()=>showScene(sceneIndex+1);
$('#sceneViewer').onclick=e=>{if(e.target.id==='sceneViewer'||e.target.id==='sceneFrame')closeScene();};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.scene!=null){showScene(Number(b.dataset.scene));return;}
  if(b.dataset.video){show('观致·数字展播系统介绍',`<video controls autoplay playsinline src="${b.dataset.video}"></video>`,true);return;}
  if(b.dataset.coverVideo!=null){openCoverVideo();return;}
  if(b.dataset.page){quick=false;go(Number(b.dataset.page));}
  if(b.dataset.photo){
    const row=b.closest('.exhibit-row');
    if(row){photoGallery={buttons:[...row.querySelectorAll('[data-photo]')],index:0};showExhibit([...row.querySelectorAll('[data-photo]')].indexOf(b));}
    else show(b.querySelector('img').alt,`<img src="media/${b.dataset.photo}.webp" alt="${b.querySelector('img').alt}">`,true);
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('keydown',e=>{
  if(!$('#coverPlayer').hidden){
    if(e.key==='Escape'){closeCoverPlayer();e.preventDefault();}
    return;
  }
  if(!$('#sceneViewer').hidden){
    if(e.key==='Escape')closeScene();
    else if(e.key==='ArrowRight'||e.key==='ArrowDown')showScene(sceneIndex+1);
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')showScene(sceneIndex-1);
    else return;
    e.preventDefault();
    return;
  }
  if(dialog.open){
    if(!photoGallery)return;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')showExhibit(photoGallery.index+1);
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')showExhibit(photoGallery.index-1);
    else return;
    e.preventDefault();
    return;
  }
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,video,#osd,.matrix-scroll,.resource-reel'))return;
  if(e.key===' ' && e.target.closest('button,a'))return;
  const key=e.key;
  if(['ArrowRight','ArrowDown','PageDown',' '].includes(key))move(1);
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(key))move(-1);
  else if(key==='Home'||key==='End'){quick=false;go(key==='Home'?1:pages.length);}
  else if(current===3&&['1','2','3'].includes(key))$('#artTabs').children[Number(key)-1].click();
  else return;
  e.preventDefault();
});
let touch;
main.addEventListener('touchstart',e=>{
  touch=e.touches.length===1&&!e.target.closest('video,.viewer,input,.tabs,.scenes,.resource-reel,#sceneViewer')?e.touches[0]:null;
},{passive:true});
main.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1);
  touch=null;
},{passive:true});
render();
