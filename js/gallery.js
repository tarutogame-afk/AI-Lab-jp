(() => {
  'use strict';
  const works = Array.isArray(window.GALLERY) ? window.GALLERY : [];
  const current = works.filter(work=>work.season !== 'archive');
  const archive = works.filter(work=>work.season === 'archive');
  const grid = document.querySelector('[data-gallery-grid]');
  const filters = document.querySelector('[data-gallery-filters]');
  const total = document.querySelector('[data-gallery-count]');
  const heading = document.querySelector('#gallery-heading');
  const seasonLabel = document.querySelector('[data-gallery-season]');
  const orderLabel = document.querySelector('[data-gallery-order]');
  const viewer = document.querySelector('#viewer');
  const image = viewer.querySelector('.viewer-image');
  const title = viewer.querySelector('.viewer-title');
  const date = viewer.querySelector('.viewer-date');
  const counter = viewer.querySelector('.viewer-count');
  const close = viewer.querySelector('.close');
  let active = 0, lastFocus = null, touchStart = null, visibleWorks = current;
  const pad = n => String(n).padStart(2,'0');
  const characters = work => Array.isArray(work.characters) ? [...new Set(work.characters.filter(c => typeof c === 'string' && c.trim()).map(c=>c.trim()))] : [];
  const names = [...new Set(current.flatMap(characters))].sort((a,b)=>a.localeCompare(b));
  const filterButtons = new Map();
  const allKey = '';
  const archiveKey = '__archive__';
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }
  function label(work) {return work.title || '作品 ' + pad(works.length-works.indexOf(work));}
  function open(index, trigger) {
    if (!visibleWorks.length) return;
    active = index; lastFocus = trigger;
    renderViewer();
    if (!viewer.open) viewer.showModal();
    document.body.classList.add('viewer-open');
    close.focus();
  }
  function renderViewer() {
    const work = visibleWorks[active];
    image.src = work.image;
    image.alt = label(work);
    title.textContent = label(work);
    date.textContent = [work.date || 'AI VISUAL',...characters(work)].join('  /  ');
    counter.textContent = pad(active+1)+' / '+pad(visibleWorks.length);
    viewer.querySelector('.prev').disabled = visibleWorks.length<2;
    viewer.querySelector('.next').disabled = visibleWorks.length<2;
  }
  function move(direction) {
    if (!visibleWorks.length) return;
    active = (active + direction + visibleWorks.length) % visibleWorks.length;
    renderViewer();
  }
  function selectCharacter(name, returnToFilter=false) {
    const isArchive = name===archiveKey;
    visibleWorks = isArchive ? archive : name ? current.filter(work=>characters(work).includes(name)) : current;
    heading.textContent = isArchive ? 'Archive' : 'Selected works';
    seasonLabel.textContent = isArchive ? 'PREVIOUS SEASON' : 'CURRENT SEASON';
    orderLabel.textContent = isArchive ? '2026.08–09' : 'NEWEST FIRST';
    filterButtons.forEach((button,key)=>button.setAttribute('aria-pressed',String(name===key)));
    renderGrid();
    if(returnToFilter) filterButtons.get(name)?.focus();
  }
  function renderGrid() {
    grid.replaceChildren();
    total.textContent = pad(visibleWorks.length);
    visibleWorks.forEach((work, index) => {
      const card=element('article','card');
      const button=element('button','card-button');
      button.type='button'; button.setAttribute('aria-label',label(work)+' を拡大表示');
      const img=element('img','card-image');
      img.alt=label(work); img.loading=index<2?'eager':'lazy'; img.decoding='async';
      if(work.width&&work.height){img.width=work.width; img.height=work.height;}
      img.addEventListener('error',()=>{img.remove();button.disabled=true;button.append(element('span','card-error','画像を読み込めませんでした'));},{once:true});
      img.src=work.image; button.append(img);
      button.addEventListener('click',()=>open(index,button));
      const caption=element('div','card-caption');
      const details=element('div','card-details');
      details.append(element('span','',work.date||'AI VISUAL'));
      characters(work).forEach(name=>{
        const tag=element('button','character-tag',name);tag.type='button';
        tag.setAttribute('aria-label',name+' の登場作品を表示');
        tag.addEventListener('click',()=>selectCharacter(name,true));
        details.append(tag);
      });
      caption.append(element('h3','',label(work)),details);
      card.append(button,caption); grid.append(card);
    });
    if (!visibleWorks.length) grid.append(element('p','empty','該当作品がありません。'));
  }
  if (names.length || archive.length) {
    filters.hidden=false;
    [[allKey,'LATEST'],...names.map(name=>[name,name]),...(archive.length?[[archiveKey,'ARCHIVE']]:[])].forEach(([key,name])=>{
      const button=element('button','filter-button',name);
      button.type='button';button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>selectCharacter(key));
      filterButtons.set(key,button);filters.append(button);
    });
  }
  selectCharacter(allKey);
  close.addEventListener('click',()=>viewer.close());
  viewer.querySelector('.prev').addEventListener('click',()=>move(-1));
  viewer.querySelector('.next').addEventListener('click',()=>move(1));
  viewer.addEventListener('close',()=>{document.body.classList.remove('viewer-open'); lastFocus?.focus();});
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
  viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}else if(e.key==='ArrowRight'){e.preventDefault();move(1);}});
  viewer.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX;},{passive:true});
  viewer.addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;touchStart=null;if(Math.abs(dx)>55)move(dx>0?-1:1);},{passive:true});
})();
