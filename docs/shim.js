/* Telefon nusxasi: ma'lumotlar shu qurilmaning brauzer xotirasida (localStorage) saqlanadi.
   claude.ai'dagi ma'lumotlar bazasi o'rniga ishlaydigan oddiy almashtirgich. */
(function(){
  var KEY = "sano-daftar-db";
  var store;
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  ["products","moves","cash"].forEach(function(c){ store[c] = store[c] || {}; });
  var L = {};
  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(store)); }
    catch (e) { throw {code:"quota_exceeded", message:"Xotira to'ldi"}; }
  }
  function snap(c){
    var meta = {fromCache:false, hasPendingWrites:false};
    var docs = Object.keys(store[c] || {}).map(function(id){
      var d = store[c][id];
      return {id:id, exists:true, data:function(){ return d; }, metadata:meta};
    });
    return {docs:docs, size:docs.length, empty:!docs.length, metadata:meta, docChanges:function(){ return []; }};
  }
  function emit(c){ (L[c] || []).forEach(function(f){ setTimeout(function(){ f(snap(c)); }, 0); }); }
  function newId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clone(d){ return JSON.parse(JSON.stringify(d)); }
  var db = {
    collection: function(c){
      store[c] = store[c] || {};
      return {
        doc: function(id){
          id = id || newId();
          return {
            id: id,
            set: function(d){ store[c][id] = clone(d); save(); emit(c); return Promise.resolve(); },
            update: function(d){
              if (!store[c][id]) return Promise.reject({code:"invalid_argument", message:"Topilmadi"});
              Object.assign(store[c][id], clone(d)); save(); emit(c); return Promise.resolve();
            },
            delete: function(){ delete store[c][id]; save(); emit(c); return Promise.resolve(); }
          };
        },
        onSnapshot: function(next){
          (L[c] = L[c] || []).push(next);
          setTimeout(function(){ next(snap(c)); }, 0);
          return function(){ L[c] = (L[c] || []).filter(function(f){ return f !== next; }); };
        }
      };
    }
  };
  /* boshqa oynada o'zgarsa, shu oynani ham yangilash */
  window.addEventListener("storage", function(e){
    if (e.key !== KEY) return;
    try { store = JSON.parse(e.newValue) || store; } catch (_) {}
    Object.keys(L).forEach(emit);
  });
  var downloads = {
    save: function(o){
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([o.data], {type:"text/csv;charset=utf-8"}));
      a.download = o.filename; document.body.appendChild(a); a.click(); a.remove();
      return Promise.resolve();
    }
  };
  /* iOS saqlangan ma'lumotni o'chirmasligini so'rash */
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) {}
  window.claude = { use: function(n){ return Promise.resolve(n === "db" ? db : n === "downloads" ? downloads : null); } };
})();
