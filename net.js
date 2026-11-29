(function(){
  var TURN_URL = 'https://youandi-turn.route34official.workers.dev';
  var STUN = [
    { urls: ['stun:stun.cloudflare.com:3478'] },
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
  ];
  var ice = STUN.slice();

  var ready = (function(){
    if (!TURN_URL) return Promise.resolve();
    return fetch(TURN_URL, { cache: 'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){
        if (!j) return;
        var list = Array.isArray(j) ? j : (j.iceServers ? [].concat(j.iceServers) : []);
        if (list.length) ice = STUN.concat(list);
      })
      .catch(function(){});
  })();

  window.ddPeer = function(id){
    var wait = new Promise(function(r){ setTimeout(r, 3000); });
    return Promise.race([ready, wait]).then(function(){
      var cfg = { iceServers: ice };
      if (/[?&]relay=1/.test(location.search)) cfg.iceTransportPolicy = 'relay';
      var opts = { config: cfg, debug: 0 };
      return id ? new Peer(id, opts) : new Peer(opts);
    });
  };

  window.ddWatch = function(conn, onFail, ms){
    var done = false;
    var fail = function(){ if (done || conn.open) return; done = true; onFail(); };
    var t = setTimeout(fail, ms || 15000);
    conn.on('open', function(){ done = true; clearTimeout(t); });
    var hook = setInterval(function(){
      var pc = conn.peerConnection;
      if (!pc) return;
      clearInterval(hook);
      pc.addEventListener('iceconnectionstatechange', function(){
        if (pc.iceConnectionState === 'failed') { clearTimeout(t); fail(); }
      });
    }, 200);
    setTimeout(function(){ clearInterval(hook); }, (ms || 15000) + 1000);
  };

  window.ddHasRelay = function(){ return ice.length > STUN.length; };
})();
