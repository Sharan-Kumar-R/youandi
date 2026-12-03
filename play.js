(function(){
  var root = document.documentElement;
  var stage = null, ratio = 0, btn = null, lastTouch = 0;
  var ICON_ENTER = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var ICON_EXIT = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';

  function fsEl(){ return document.fullscreenElement || document.webkitFullscreenElement; }
  function canFS(){ return !!(root.requestFullscreen || root.webkitRequestFullscreen); }
  function playing(){ return document.body.classList.contains('playing'); }

  function fit(){
    if (!stage || !ratio) return;
    if (!playing()) { stage.style.width = ''; stage.style.height = ''; return; }
    var prev = stage.previousElementSibling, top = prev ? prev.getBoundingClientRect().bottom + 8 : stage.getBoundingClientRect().top;
    var availH = window.innerHeight - top - 10;
    var availW = root.clientWidth - 16;
    var h = Math.max(200, Math.min(availH, availW * ratio));
    stage.style.height = Math.floor(h) + 'px';
    stage.style.width = Math.floor(h / ratio) + 'px';
  }

  function setIcon(){
    if (!btn) return;
    btn.innerHTML = playing() ? ICON_EXIT : ICON_ENTER;
    btn.setAttribute('aria-label', playing() ? 'Exit full screen' : 'Full screen');
  }

  function enter(){
    document.body.classList.add('playing');
    if (canFS() && !fsEl()) {
      try { var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); if (p && p.catch) p.catch(function(){}); } catch (e) {}
    }
    window.scrollTo(0, 0);
    requestAnimationFrame(fit); setTimeout(fit, 350);
    setIcon();
  }

  function exit(){
    document.body.classList.remove('playing');
    if (fsEl()) { try { var p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(function(){}); } catch (e) {} }
    requestAnimationFrame(fit);
    setIcon();
  }

  function onFsChange(){
    if (!fsEl() && playing() && canFS()) { document.body.classList.remove('playing'); setIcon(); }
    requestAnimationFrame(fit); setTimeout(fit, 350);
  }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function(){ setTimeout(fit, 350); });

  document.addEventListener('touchend', function(e){
    var now = Date.now();
    if (now - lastTouch < 350 && !(e.target.closest && e.target.closest('input,textarea,select'))) e.preventDefault();
    lastTouch = now;
  }, { passive: false });
  document.addEventListener('dblclick', function(e){ e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', function(e){ e.preventDefault(); }, { passive: false });

  window.ddPlay = {
    enter: enter,
    exit: exit,
    toggle: function(){ if (playing()) exit(); else enter(); },
    setup: function(opts){
      stage = opts.stage || null; ratio = opts.ratio || 0;
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'fs-btn';
      btn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      btn.addEventListener('click', function(e){ e.stopPropagation(); window.ddPlay.toggle(); });
      opts.host.appendChild(btn);
      setIcon();
    }
  };
})();
