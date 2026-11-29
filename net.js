(function(){
  var TURN_URL = 'https://youandi-relay.route34solutions.com';
  var STUN = [
    { urls: ['stun:stun.cloudflare.com:3478'] },
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
  ];
  var relay = null;
  var relayAt = 0;
  var loading = null;
  var CACHE_KEY = 'dd-relay';
  var CACHE_MS = 45 * 60 * 1000;

  try {
    var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && cached.list && Date.now() - cached.at < CACHE_MS) { relay = cached.list; relayAt = cached.at; }
  } catch (e) {}

  function fetchOnce(timeoutMs){
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, timeoutMs);
    return fetch(TURN_URL, { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){
        clearTimeout(timer);
        if (!j) return false;
        var list = Array.isArray(j) ? j : (j.iceServers ? [].concat(j.iceServers) : []);
        if (!list.length) return false;
        relay = list; relayAt = Date.now();
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ list: list, at: relayAt })); } catch (e) {}
        return true;
      })
      .catch(function(){ clearTimeout(timer); return false; });
  }

  function loadRelay(){
    if (relay && Date.now() - relayAt < CACHE_MS) return Promise.resolve(true);
    if (loading) return loading;
    loading = fetchOnce(8000)
      .then(function(ok){ return ok || fetchOnce(8000); })
      .then(function(ok){ return ok || fetchOnce(8000); })
      .then(function(ok){ loading = null; return ok; });
    return loading;
  }

  if (TURN_URL) loadRelay();
  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'visible' && TURN_URL) loadRelay();
  });

  function keepAlive(peer){
    var tries = 0;
    function revive(){
      if (peer.destroyed || !peer.disconnected) return;
      if (tries > 30) return;
      tries++;
      try { peer.reconnect(); } catch (e) {}
    }
    peer.on('open', function(){ tries = 0; });
    peer.on('disconnected', function(){ setTimeout(revive, 800); });
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible') revive();
    });
    window.addEventListener('online', revive);
    window.addEventListener('pageshow', revive);
    setInterval(revive, 5000);
  }

  window.ddPeer = function(id){
    var cb = id ? document.getElementById('createBtn') : null;
    if (cb && !cb.dataset.label) { cb.dataset.label = cb.textContent; cb.disabled = true; cb.textContent = 'Connecting…'; }
    var restore = function(){ if (cb && cb.dataset.label) { cb.textContent = cb.dataset.label; delete cb.dataset.label; cb.disabled = false; } };
    return loadRelay().then(function(){
      var ice = relay ? STUN.concat(relay) : STUN.slice();
      var cfg = { iceServers: ice };
      if (/[?&]relay=1/.test(location.search)) cfg.iceTransportPolicy = 'relay';
      var opts = { config: cfg, debug: 0, pingInterval: 4000 };
      var peer = id ? new Peer(id, opts) : new Peer(opts);
      keepAlive(peer);
      peer.on('open', restore);
      peer.on('error', restore);
      return peer;
    });
  };

  window.ddWatch = function(conn, onFail, ms){
    var limit = ms || 20000;
    var done = false;
    var fail = function(){ if (done || conn.open) return; done = true; onFail(); };
    var t = setTimeout(fail, limit);
    conn.on('open', function(){ done = true; clearTimeout(t); });
    var hook = setInterval(function(){
      var pc = conn.peerConnection;
      if (!pc) return;
      clearInterval(hook);
      pc.addEventListener('iceconnectionstatechange', function(){
        if (pc.iceConnectionState === 'failed') { clearTimeout(t); fail(); }
      });
    }, 200);
    setTimeout(function(){ clearInterval(hook); }, limit + 1000);
  };

  window.ddHasRelay = function(){ return !!relay; };
})();
