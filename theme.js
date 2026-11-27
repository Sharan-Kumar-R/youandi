(function(){
  var KEY = 'dd-theme';
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function current(){ return root.getAttribute('data-theme') || 'light'; }
  function apply(t){
    root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#141416' : '#f8f4ec');
    var btns = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btns[i].setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    }
  }

  apply(saved || (mq && mq.matches ? 'dark' : 'light'));

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function(e){
      var s = null; try { s = localStorage.getItem(KEY); } catch (err) {}
      if (!s) apply(e.matches ? 'dark' : 'light');
    });
  }

  var ICON = '<svg class="i-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></g></svg>' +
             '<svg class="i-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" fill="currentColor"/></svg>';

  function makeButton(){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-toggle';
    b.innerHTML = ICON;
    b.onclick = function(){
      var t = current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, t); } catch (e) {}
      apply(t);
    };
    return b;
  }

  function tiles(){
    if (document.getElementById('bgtiles')) return;
    var box = document.createElement('div');
    box.className = 'dd-tiles';
    box.setAttribute('aria-hidden', 'true');
    var glyphs = ['?','7','B','A','?','4','9','O','?','2'];
    var seed = (location.pathname.length * 31) % 233280 || 11;
    function rnd(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var count = window.innerWidth < 640 ? 10 : 18;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var size = 24 + Math.round(rnd() * 30);
      var left = rnd() * 100;
      if (window.innerWidth >= 900 && left > 22 && left < 78) left = left < 50 ? left - 22 : left + 22;
      s.textContent = glyphs[i % glyphs.length];
      s.style.cssText = 'left:' + left.toFixed(1) + '%;top:' + (rnd() * 100).toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * .5) + 'px;--r:' + Math.round(rnd() * 40 - 20) + 'deg;--d:' + (6 + rnd() * 6).toFixed(1) + 's;animation-delay:-' + (rnd() * 6).toFixed(1) + 's';
      if (i % 8 === 3) s.className = 'hot';
      box.appendChild(s);
    }
    document.body.insertBefore(box, document.body.firstChild);
  }

  document.addEventListener('DOMContentLoaded', function(){
    tiles();
    var slot = document.getElementById('themeSlot');
    if (slot) slot.appendChild(makeButton());
    else {
      var b = makeButton();
      b.classList.add('floating');
      document.body.appendChild(b);
    }
    apply(current());
  });
})();
