(() => {
  const one = selector => document.querySelector(selector);
  for (const stage of document.querySelectorAll('.tryout')) {
    const cut = stage.querySelector('.result');
    const preview = cut.querySelector('img');
    const choices = stage.querySelectorAll('[data-detail]');
    function showSelection(choice) {
      for (const button of choices) button.setAttribute('aria-pressed', String(button === choice));
      const changed = stage.dataset.active !== choice.dataset.detail;
      stage.dataset.active = choice.dataset.detail;
      preview.alt = choice.textContent.trim();
      if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cut.animate([{opacity:.45,scale:.88,translate:'8% 0'},{opacity:1,scale:1.025,offset:.73},{scale:1,translate:'0 0'}],
          {duration:360,easing:'cubic-bezier(.21,.8,.4,1)'});
      }
    }
    choices.forEach(button=>button.addEventListener('click',()=>showSelection(button)));
    stage.querySelector('.detail-picker').hidden = false;
    document.addEventListener('clipshare-language',()=>{
      preview.alt = stage.querySelector('[aria-pressed="true"]').textContent.trim();
    });
  }

  const menu = one('.menu-button');
  function menuOpen(next) {
    menu.setAttribute('aria-expanded',String(next));
    one('.bar').classList.toggle('expanded',next);
  }
  menu.addEventListener('click',event=>{
    const opening=menu.getAttribute('aria-expanded')==='false';
    menuOpen(opening);
    if(opening && event.detail===0) one('#navigation a').focus();
  });
  document.addEventListener('click',e=>{ if (!menu.contains(e.target)) menuOpen(false); });
  document.addEventListener('focusin',e=>{ if(!e.target.closest('.bar')) menuOpen(false); });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){menuOpen(false);menu.focus();}
  });

  const video = one('video');
  const chapters = [...document.querySelectorAll('[data-start]')];
  const playButton = one('.toggle-play');
  const sound = one('.toggle-sound');
  const fullscreen = one('.fullscreen');
  const progress = one('.progress');
  const time = one('.time');
  const label = (el,txt) => { el.title=txt; el.setAttribute('aria-label',txt); };
  function syncButtons(){
    playButton.classList.toggle('playing',!video.paused);
    sound.classList.toggle('audible',!video.muted);
    label(playButton,(video.paused?playButton.dataset.startLabel:playButton.dataset.stopLabel) || 'Play');
    label(sound,(video.muted?sound.dataset.startLabel:sound.dataset.stopLabel) || 'Sound');
  }
  const stamp = v => '0:'+String(Math.floor(v)).padStart(2,'0');
  function syncChapters(){
    const pos=video.currentTime||0;
    const current = chapters.filter(button=>Number(button.dataset.start)<=pos).pop();
    for (const button of chapters) button.setAttribute('aria-current', String(button===current));
    time.textContent = stamp(pos)+' / 0:16';
    progress.value=pos;
    progress.style.setProperty('--progress',pos*100/16+'%');
    progress.setAttribute('aria-valuetext',time.textContent);
  }
  let pending;
  function applySeek(){
    if(pending===undefined||!video.readyState) return;
    video.currentTime=pending;
    pending=undefined;
    syncChapters();
  }
  function play(){ video.play().catch(syncButtons); }
  for (const button of chapters) button.addEventListener('click',()=>{
    pending=Number(button.dataset.start);
    applySeek();play();
  });
  one('.hero-actions .secondary').addEventListener('click',()=>{pending=0;applySeek();play();});
  progress.addEventListener('input',()=>{
    pending=Number(progress.value);
    if(video.readyState) applySeek();
    else if(video.preload==='none') {video.preload='auto';video.load();}
  });
  playButton.addEventListener('click',()=>video.paused?play():video.pause());
  sound.addEventListener('click',()=>{
    video.muted=!video.muted;
    if(!video.muted&&video.paused) play();
  });
  if(document.fullscreenEnabled || typeof video.webkitEnterFullscreen==='function'){
    fullscreen.hidden=false;
    fullscreen.addEventListener('click',()=>{
      if(document.fullscreenElement) document.exitFullscreen();
      else if(document.fullscreenEnabled) one('.showcase').requestFullscreen().catch(()=>video.webkitEnterFullscreen?.());
      else video.webkitEnterFullscreen();
    });
  }
  if ('IntersectionObserver' in window) {
    const visibility=new IntersectionObserver(entries=>{
      if (!entries[entries.length-1].isIntersecting && !video.paused && !document.fullscreenElement) video.pause();
    });
    visibility.observe(one('#demo'));
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && !video.paused && !document.pictureInPictureElement) video.pause();
  });
  video.addEventListener('click',()=>playButton.click());
  for(const event of ['pause','play','volumechange','emptied']) video.addEventListener(event,syncButtons);
  for(const event of ['timeupdate','emptied']) video.addEventListener(event,syncChapters);
  video.addEventListener('loadedmetadata',applySeek);
  document.addEventListener('clipshare-language',()=>{
    pending=undefined;
    const picker=one('.language-select');
    one('#selected-language').textContent=picker.selectedOptions[0].text;
    syncButtons();syncChapters();
  });
  one('.console').hidden=false;
  video.controls=false;
  syncButtons();syncChapters();
})();
