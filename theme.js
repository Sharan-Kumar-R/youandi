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

  document.addEventListener('DOMContentLoaded', function(){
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
