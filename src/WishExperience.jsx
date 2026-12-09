import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, ArrowLeft, Volume2, VolumeX, Sparkles, Copy, Check, RotateCcw, Images, Smartphone } from 'lucide-react';
import photo1 from './assests/pics/1.jpeg';
import photo2 from './assests/pics/2.jpeg';
import photo3 from './assests/pics/3.jpeg';
import photo4 from './assests/pics/4.jpeg';
import photo5 from './assests/pics/5.jpeg';
import './wish.css';

const photos = [photo1, photo2, photo3, photo4, photo5];
const wishes = [
  { name: 'Hope', icon: '✧', color: '#eac486', x: 50, y: 31, note: 261.63, message: 'Here’s to beautiful things ahead.' },
  { name: 'Joy', icon: '☀', color: '#f1b1a0', x: 37, y: 46, note: 293.66, message: 'More laughter. More little happy moments.' },
  { name: 'Peace', icon: '☾', color: '#b4cbd8', x: 63, y: 46, note: 329.63, message: 'A quiet moment to breathe and just be.' },
  { name: 'Love', icon: '♡', color: '#e5a8bc', x: 27, y: 65, note: 349.23, message: 'Good friends and people who care about you.' },
  { name: 'Magic', icon: '✦', color: '#c8b5ec', x: 50, y: 69, note: 392, message: 'Little surprises in ordinary days.' },
  { name: 'Prosperity', icon: '❋', color: '#b7d3a6', x: 73, y: 65, note: 440, message: 'New adventures and good things growing.' },
];
const captions = ['For all the everyday moments.', 'For everything you’re becoming.', 'For the laughs along the way.', 'For the people who make life brighter.', 'And for many more memories to come.'];

function burst(x = .5, y = .4, big = false) {
  confetti({ particleCount: big ? 160 : 32, spread: big ? 130 : 65, startVelocity: big ? 48 : 24, gravity: .85, scalar: .9, origin: { x, y }, colors: ['#eac486', '#fff2ce', '#e5a8bc', '#aec9bc'], disableForReducedMotion: true, zIndex: 100 });
}

export default function WishExperience() {
  const [stage, setStage] = useState('gift'), [energy, setEnergy] = useState(0), [holding, setHolding] = useState(false);
  const [lit, setLit] = useState([]), [feedback, setFeedback] = useState('Six little wishes. One tree waiting to glow.');
  const [name, setName] = useState(''), [sound, setSound] = useState(true), [copied, setCopied] = useState(false), [copyError, setCopyError] = useState(false);
  const [shakeEnabled, setShakeEnabled] = useState(false), [shakeMessage, setShakeMessage] = useState('');
  const [drag, setDrag] = useState(null), [albumIndex, setAlbumIndex] = useState(0);
  const audio = useRef(null), tree = useRef(null), gesture = useRef(null), stageTitle = useRef(null);
  const displayName = name.trim() || 'my friend';
  const greeting = `Merry Christmas, ${displayName}! Wishing you hope, joy, peace, love, magic, and prosperity. Thank you for the laughs, the conversations, and all the little moments that make our friendship special. Here’s to a beautiful Christmas and a new year full of good surprises!`;

  useEffect(() => { stageTitle.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [stage]);
  useEffect(() => { if (!holding || stage !== 'gift' || energy >= 100) return; const id = setInterval(() => setEnergy(e => Math.min(100, e + 3)), 70); return () => clearInterval(id); }, [holding, stage, energy >= 100]);
  useEffect(() => { if (energy < 100 || stage !== 'gift') return; setHolding(false); const id = setTimeout(() => setStage('tree'), 950); return () => clearTimeout(id); }, [energy, stage]);
  useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 2400); return () => clearTimeout(id); }, [copied]);
  useEffect(() => () => { confetti.reset(); audio.current?.close().catch(() => {}); }, []);
  useEffect(() => {
    if (!shakeEnabled || stage !== 'gift') return;
    let previous = null, lastShake = 0;
    const motion = event => {
      const a = event.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null) return;
      if (previous && Math.abs(a.x - previous.x) + Math.abs(a.y - previous.y) + Math.abs(a.z - previous.z) > 23 && Date.now() - lastShake > 450) { setEnergy(e => Math.min(100, e + 14)); lastShake = Date.now(); }
      previous = { x: a.x, y: a.y, z: a.z };
    };
    window.addEventListener('devicemotion', motion);
    return () => window.removeEventListener('devicemotion', motion);
  }, [shakeEnabled, stage]);

  const bell = frequency => {
    if (!sound) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audio.current ||= new AudioContext();
      const ctx = audio.current;
      ctx.resume().catch(() => {});
      [1, 2, 3].forEach((harmonic, i) => { const oscillator = ctx.createOscillator(), gain = ctx.createGain(); oscillator.type = 'sine'; oscillator.frequency.value = frequency * harmonic; gain.gain.setValueAtTime(.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.12 / (i + 1), ctx.currentTime + .012); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.2); oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + 1.25); });
    } catch { /* The visual interaction remains available when audio is unavailable. */ }
  };
  const enableShake = async () => {
    try {
      if (!window.DeviceMotionEvent) { setShakeMessage('Shake isn’t supported here. Tap or hold the gift instead.'); return; }
      if (typeof window.DeviceMotionEvent.requestPermission === 'function' && await window.DeviceMotionEvent.requestPermission() !== 'granted') { setShakeMessage('Motion access wasn’t enabled. Tapping and holding still work.'); return; }
      setShakeEnabled(true); setShakeMessage('Gently shake your phone, or keep tapping the gift.');
    } catch { setShakeMessage('Motion isn’t available here. Tap or hold to unwrap.'); }
  };
  const charge = () => { setEnergy(e => Math.min(100, e + 9)); if (navigator.vibrate) navigator.vibrate(12); };
  const place = id => {
    if (lit.includes(id)) return;
    setLit(list => list.includes(id) ? list : [...list, id]); setFeedback(wishes[id].message); bell(wishes[lit.length].note);
    const rect = tree.current.getBoundingClientRect(); burst((rect.left + rect.width * wishes[id].x / 100) / innerWidth, (rect.top + rect.height * wishes[id].y / 100) / innerHeight);
  };
  const releaseOrb = e => {
    const g = gesture.current;
    if (!g) return;
    const rect = tree.current.getBoundingClientRect();
    const tapped = Math.hypot(e.clientX - g.x, e.clientY - g.y) < 10;
    if (tapped || (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom)) place(g.id);
    else setFeedback('Drop your wish onto the tree, or simply tap an orb.');
    gesture.current = null; setDrag(null);
  };
  const finishTree = () => { if (lit.length !== 6) return; bell(523.25); burst(.25, .4, true); burst(.75, .4, true); setStage('card'); };
  const copy = async () => { try { await navigator.clipboard.writeText(greeting); setCopied(true); setCopyError(false); } catch { setCopyError(true); } };
  const reset = () => { setEnergy(0); setHolding(false); setLit([]); setFeedback('Six little wishes. One tree waiting to glow.'); setStage('gift'); setCopied(false); setCopyError(false); setDrag(null); gesture.current = null; };
  const fireworks = e => { if (stage === 'card' && !e.target.closest('button,input,textarea,label,a')) burst(e.clientX / innerWidth, e.clientY / innerHeight, true); };
  const step = stage === 'gift' ? 0 : stage === 'tree' ? 1 : 2;

  return <div className={'wish-app stage-' + stage} onClick={fireworks}>
    <div className="wish-snow" aria-hidden="true">{Array.from({ length: 25 }, (_, i) => <i key={i} style={{ '--x': `${(i * 43) % 100}%`, '--delay': `${-(i % 9)}s`, '--duration': `${10 + i % 8}s`, '--size': `${2 + i % 3}px` }}/>)}</div>
    <header className="wish-nav"><button className="wish-brand" onClick={reset}><span>✳</span> LITTLE WINTER MAGIC</button><span className="wish-nav-note">A LITTLE GIFT. JUST FOR YOU.</span><button className="sound-button" onClick={() => setSound(s => !s)} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound}>{sound ? <Volume2 size={16}/> : <VolumeX size={16}/>}<span>Sound {sound ? 'on' : 'off'}</span></button></header>
    <nav className="wish-steps" aria-label="Gift progress">{['Unwrap', 'Make it glow', 'Your Christmas wish'].map((label, i) => <React.Fragment key={label}>{i > 0 && <span className="step-line"/>}<span className={i <= step ? 'step-active' : ''} aria-current={i === step ? 'step' : undefined}><b>{i < step ? '✓' : `0${i + 1}`}</b><small>{label}</small></span></React.Fragment>)}</nav>

    {stage === 'gift' && <main className="gift-stage stage-enter"><div className="wish-eyebrow">SOMETHING LITTLE. SOMETHING MAGICAL.</div><h1 ref={stageTitle} tabIndex={-1}>A little Christmas<br/>has your <em>name on it.</em></h1><p className="wish-subtitle">A few wishes, a little wonder, and a surprise from a friend.</p><div className={'gift-scene ' + (holding ? 'charging ' : '') + (energy === 100 ? 'unwrapped' : '')}><div className="gift-halo"/><span className="gift-spark gs1">✦</span><span className="gift-spark gs2">✧</span><span className="gift-spark gs3">✦</span><button className="present-button" aria-label="Tap or hold to unwrap the gift" disabled={energy === 100} onPointerDown={e => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); charge(); setHolding(true); }} onPointerUp={() => setHolding(false)} onPointerCancel={() => setHolding(false)} onLostPointerCapture={() => setHolding(false)} onClick={e => { if (e.detail === 0) charge(); }}><span className="present-shadow"/><span className="present-body"><span className="present-ribbon"/><span className="present-seam"/></span><span className="present-lid"><span className="present-bow left"/><span className="present-bow right"/><span className="lid-ribbon"/></span><span className="present-tag">for you ✧</span></button>{holding && <div className="charge-particles" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <span key={i} style={{ '--angle': `${i * 45}deg`, '--delay': `${i * .08}s` }}>✦</span>)}</div>}</div><div className="unwrap-controls"><h2>{energy === 100 ? 'A little magic, unlocked.' : 'Tap or Shake to Unwrap'}</h2><p>Tap the box repeatedly, or press and hold.</p><div className="energy-track" role="progressbar" aria-label="Unwrapping energy" aria-valuemin={0} aria-valuemax={100} aria-valuenow={energy}><span style={{ width: energy + '%' }}/></div><div className="energy-label"><span>{energy === 100 ? 'READY FOR YOU' : 'A LITTLE MORE CHRISTMAS MAGIC'}</span><b>{energy}%</b></div><button className="shake-button" disabled={shakeEnabled} onClick={enableShake}><Smartphone size={14}/>{shakeEnabled ? 'Shake enabled' : 'Enable phone shake'}</button><p className="shake-status" role="status">{shakeMessage}</p></div></main>}

    {stage === 'tree' && <main className="tree-stage stage-enter"><div className="wish-eyebrow">SIX WISHES, PICKED JUST FOR YOU</div><h1 ref={stageTitle} tabIndex={-1}>A little light.<br/><em>A lot of good wishes.</em></h1><p className="wish-subtitle">Drag each glowing wish onto the tree, or tap it to place it.</p><div className="tree-playground"><div className="tree-aura" style={{ opacity: .15 + lit.length * .12 }}/><div className="wish-tree" ref={tree}><svg viewBox="0 0 400 450" aria-hidden="true"><defs><linearGradient id="pine" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#678c76"/><stop offset="1" stopColor="#294d40"/></linearGradient></defs><ellipse cx="200" cy="421" rx="139" ry="15" fill="#183a3333"/><path d="M183 349 H217 V421 H183Z" fill="#ae8c60"/>{[0, 1, 2].map((level) => <g key={level} className={lit.length > level * 2 ? 'tree-section illuminated' : 'tree-section'}><path d={['M200 64 L296 226 L104 226Z', 'M200 140 L334 312 L66 312Z', 'M200 221 L372 397 L28 397Z'][level]} fill="url(#pine)"/><path d={['M200 64 L200 226 L104 226Z', 'M200 140 L200 312 L66 312Z', 'M200 221 L200 397 L28 397Z'][level]} fill="#95b49a" opacity=".16"/></g>)}<path className="tree-garland" d="M160 155 Q230 184 257 195 M118 255 Q204 297 307 280 M79 354 Q200 410 336 361" fill="none" stroke="#f1d58c" strokeWidth="2" strokeDasharray="2 13" opacity={lit.length / 6}/></svg><button className={'tree-top-star ' + (lit.length === 6 ? 'ready' : '')} disabled={lit.length !== 6} onClick={finishTree} aria-label={lit.length === 6 ? 'Light the final star and reveal your Christmas wish' : 'Place all six wishes to unlock the star'}>★</button>{wishes.map((wish, i) => <span key={wish.name} className={'ornament-slot ' + (lit.includes(i) ? 'lit' : '')} style={{ left: wish.x + '%', top: wish.y + '%', '--orb': wish.color }} aria-label={`${wish.name}: ${lit.includes(i) ? 'lit' : 'unlit'}`}>{lit.includes(i) ? wish.icon : '+'}</span>)}</div><div className="orb-tray">{wishes.map((wish, i) => <button key={wish.name} className={'wish-orb orb-' + i + (lit.includes(i) ? ' placed' : '')} style={{ '--orb': wish.color, '--delay': `${i * -.7}s` }} disabled={lit.includes(i)} aria-label={`Place ${wish.name} on the tree`} onPointerDown={e => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); gesture.current = { id: i, x: e.clientX, y: e.clientY }; }} onPointerMove={e => { if (gesture.current?.id === i && Math.hypot(e.clientX - gesture.current.x, e.clientY - gesture.current.y) > 8) setDrag({ id: i, x: e.clientX, y: e.clientY }); }} onPointerUp={releaseOrb} onPointerCancel={() => { gesture.current = null; setDrag(null); }} onClick={e => { if (e.detail === 0) place(i); }}><span>{lit.includes(i) ? '✓' : wish.icon}</span><small>{wish.name}</small></button>)}</div></div><div className="tree-status" aria-live="polite"><span>{lit.length} / 6 WISHES LIT</span><p>{lit.length === 6 ? 'One last touch. Light the star at the top!' : feedback}</p></div>{lit.length === 6 && <button className="wish-primary" onClick={finishTree}>Light the final star <Sparkles size={17}/></button>}</main>}

    {stage === 'card' && <main className="card-stage stage-enter"><div className="wish-eyebrow">ALL SIX WISHES. ALL FOR YOU.</div><h1 ref={stageTitle} tabIndex={-1}>May your days<br/>be <em>merry & bright.</em></h1><div className="greeting-card"><div className="card-photo"><img src={photos[1]} alt="A favorite photo of your friend"/><span>a little Christmas keepsake ✧</span></div><div className="greeting-copy"><span className="card-seal">✳</span><small>A WISH FROM YOUR FRIEND</small><h2>Merry Christmas,<br/><em>{displayName}.</em></h2><p>May your Christmas be filled with hope, joy, peace, love, magic, and prosperity.</p><p>Thank you for the laughs, the conversations, and all the little moments that make our friendship special. Here’s to a new year full of good surprises.</p><span className="card-signature">So glad we’re friends.</span></div><div className="wish-card-border"/></div><p className="firework-hint">✧ Tap the background for a little more sparkle.</p><section className="personalize-panel" aria-label="Personalize and share"><div><h3>Personalize & Share</h3><p>A name makes a little wish even more special.</p></div><label><span>RECIPIENT’S NAME</span><input value={name} maxLength={40} placeholder="Your friend’s name" onChange={e => { setName(e.target.value); setCopied(false); }}/></label><button className="wish-primary" onClick={copy}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? 'Greeting copied!' : 'Copy greeting'}</button><span className="copy-status" role="status">{copied ? 'Ready to paste into a message.' : ''}</span>{copyError && <label className="copy-fallback">Your browser couldn’t copy automatically. Select this message to copy it:<textarea readOnly value={greeting} onFocus={e => e.target.select()}/></label>}</section><div className="bonus-link"><span>BONUS SURPRISE</span><button onClick={() => { setAlbumIndex(0); setStage('album'); }}><Images size={18}/> A pocketful of memories <ArrowRight size={17}/></button><button className="replay-button" onClick={reset}><RotateCcw size={13}/> Unwrap it again</button></div></main>}

    {stage === 'album' && <main className="album-stage stage-enter"><div className="wish-eyebrow">BONUS / A POCKETFUL OF MEMORIES</div><h1 ref={stageTitle} tabIndex={-1}>The little things<br/><em>worth keeping.</em></h1><p className="wish-subtitle">Five snapshots. A little reminder of the good things.</p><div className="album-photo" key={albumIndex}><img src={photos[albumIndex]} alt={`Friendship memory ${albumIndex + 1}`}/><p>{captions[albumIndex]}</p></div><div className="album-controls"><button disabled={albumIndex === 0} onClick={() => setAlbumIndex(i => i - 1)} aria-label="Previous photo"><ArrowLeft size={18}/></button><span aria-live="polite">{albumIndex + 1} / {photos.length}</span><button disabled={albumIndex === photos.length - 1} onClick={() => setAlbumIndex(i => i + 1)} aria-label="Next photo"><ArrowRight size={18}/></button></div><button className="wish-primary" onClick={() => setStage('card')}>Back to your Christmas wish <ArrowRight size={17}/></button></main>}
    {drag && <span className="drag-orb" style={{ left: drag.x, top: drag.y, '--orb': wishes[drag.id].color }}>{wishes[drag.id].icon}</span>}
    <footer className="wish-footer"><span>MADE WITH A LITTLE CHRISTMAS MAGIC</span><span>✦</span><span>FOR A VERY GOOD FRIEND</span></footer>
  </div>;
}
