function _swGetLearnerId() {
  try {
    let id = localStorage.getItem('sw_junior_learner_id');
    if (!id) { id = 'kid_' + Math.random().toString(36).slice(2, 8); localStorage.setItem('sw_junior_learner_id', id); }
    return id;
  } catch (e) { return 'junior'; }
}
(function(){
  if (document.getElementById('sw-junior-ga-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'sw-junior-ga-btn';
  btn.textContent = '🎮 Play & Learn';
  Object.assign(btn.style, {
    position:'fixed', bottom:'18px', right:'18px', zIndex:9998,
    padding:'10px 16px', borderRadius:'999px', border:'2px solid #38bdf8',
    background:'#0f172a', color:'#e0f2fe', fontWeight:'700', fontSize:'13px',
    boxShadow:'0 8px 24px rgba(0,0,0,0.45)', cursor:'pointer'
  });
  btn.onclick = async () => {
    const topic = window.prompt('What school topic do you want to turn into a playable game? (e.g. Fractions, Photosynthesis, Solar System)');
    if (!topic || !topic.trim()) return;
    btn.textContent = '🎮 Building Game...';
    btn.disabled = true;
    try {
      const base = (window.SOUNDWAVE_API_BASE || localStorage.getItem('soundwave_server_url') || '').replace(/\/$/, '');
      const resp = await fetch((base || '') + '/api/junior/game-anything/create', {
        method:'POST', headers:{'Content-Type':'application/json', 'X-Soundwave-User': (localStorage.getItem('sw_junior_learner_id') || 'junior_default')},
        body: JSON.stringify({ topic: topic.trim(), subject:'School', grade_level:'Kid Mode' })
      });
      const js = await resp.json();
      if (js && js.play_url) {
        window.open((base || '') + js.play_url, '_blank');
      } else {
        alert('Could not build game right now.');
      }
    } catch(e) {
      alert('Connect Soundwave Junior to your Soundwave server first.');
    } finally {
      btn.textContent = '🎮 Play & Learn';
      btn.disabled = false;
    }
  };
  document.body.appendChild(btn);
})();