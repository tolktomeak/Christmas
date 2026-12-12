import React, { useEffect, useRef, useState } from 'react';

export function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function Celebration({ children, onReplay, quest }) {
  return <div className="celebration" role="status"><div className="reward-stars">✦ ✦ ✦</div><h3>{quest ? "Your next secret word is ready!" : "You earned a Christmas star!"}</h3><p>{children}</p>{!quest && <button className="primary" onClick={onReplay}>Play again ↗</button>}</div>;
}

export function Memory({ photos, onWin, quest = false }) {
  const [pairs, setPairs] = useState(3);
  const makeDeck = n => shuffle(photos.slice(0, n).flatMap((p, i) => [{ photo: p.url, pair: i, id: i * 2 }, { photo: p.url, pair: i, id: i * 2 + 1 }]));
  const [deck, setDeck] = useState(() => makeDeck(3));
  const [open, setOpen] = useState([]), [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0), [hint, setHint] = useState(false), [hintUsed, setHintUsed] = useState(false);
  const won = matched.length === pairs;
  const reset = (n = pairs) => { setPairs(n); setDeck(makeDeck(n)); setOpen([]); setMatched([]); setMoves(0); setHint(false); setHintUsed(false); };
  useEffect(() => {
    if (open.length !== 2) return;
    const same = deck.find(c => c.id === open[0]).pair === deck.find(c => c.id === open[1]).pair;
    const timer = setTimeout(() => { if (same) setMatched(m => [...m, deck.find(c => c.id === open[0]).pair]); setOpen([]); }, same ? 420 : 950);
    return () => clearTimeout(timer);
  }, [open, deck]);
  useEffect(() => { if (!hint) return; const timer = setTimeout(() => setHint(false), 1600); return () => clearTimeout(timer); }, [hint]);
  useEffect(() => { if (won) onWin('memory'); }, [won, onWin]);
  const flip = card => { if (hint || won || open.length === 2 || open.includes(card.id) || matched.includes(card.pair)) return; setOpen(o => [...o, card.id]); if (open.length === 1) setMoves(m => m + 1); };
  return <section className="play-card arcade-card"><div className="play-eyebrow">01 / PHOTO MEMORY</div><h1>A familiar <em>face.</em></h1><p className="play-desc">Some familiar faces are hiding a secret. Find every matching pair.</p>{!quest && <div className="level-tabs">{[3, 5].map(n => <button key={n} aria-pressed={pairs === n} onClick={() => reset(n)}>{n === 3 ? 'Cozy · 3 pairs' : 'Challenge · 5 pairs'}</button>)}</div>}<div className="game-stats"><span><b>{matched.length}/{pairs}</b> pairs</span><span><b>{moves}</b> moves</span><button disabled={hintUsed || won || open.length > 0} onClick={() => { setHint(true); setHintUsed(true); }}>✧ Peek once</button><button disabled={quest && won} onClick={() => reset()}>↻ Reset</button></div><div className={'photo-board pairs-' + pairs}>{deck.map(card => {
    const visible = hint || open.includes(card.id) || matched.includes(card.pair);
    return <button key={card.id} className={'photo-card ' + (visible ? 'is-open ' : '') + (matched.includes(card.pair) ? 'is-matched' : '')} aria-label={visible ? `Photo ${card.pair + 1}` : `Flip card ${deck.indexOf(card) + 1}`} disabled={won || hint || open.length === 2 || open.includes(card.id) || matched.includes(card.pair)} onClick={() => flip(card)}><span className="photo-card-inner"><span className="photo-card-back">✳</span><span className="photo-card-front"><img src={card.photo} alt={`Photo ${card.pair + 1}`}/>{matched.includes(card.pair) && <i>✓</i>}</span></span></button>;
  })}</div>{won ? <Celebration quest={quest} onReplay={() => reset()}>All {pairs} pairs in {moves} moves. {moves <= pairs + 2 ? 'A picture-perfect memory!' : 'Every little moment found.'}</Celebration> : <p className="game-tip">{hint ? 'Take a little mental snapshot…' : open.length === 1 ? 'Now find its matching photo.' : 'A match stays face up. A miss flips back.'}</p>}</section>;
}

const freshWorld = () => ({ items: [], basket: 50, score: 0, lives: 5, time: 30, spawn: 0, id: 0, combo: 0, bestCombo: 0, feedback: 'Catch 100 points to earn a star!', feedbackTime: 0 });
export function Catch({ onWin, quest = false }) {
  const [cozy, setCozy] = useState(true);
  const world = useRef(freshWorld());
  const [frame, setFrame] = useState(() => ({ ...world.current }));
  const [status, setStatus] = useState('ready');
  const board = useRef(null), keys = useRef(new Set());
  const start = () => { world.current = freshWorld(); setFrame({ ...world.current }); setStatus('playing'); };
  const selectMode = relaxed => { setCozy(relaxed); world.current = freshWorld(); setFrame({ ...world.current }); setStatus('ready'); };
  useEffect(() => {
    if (status !== 'playing') return;
    let previous = performance.now();
    const tick = setInterval(() => {
      const now = performance.now(), dt = Math.min((now - previous) / 1000, .08); previous = now;
      const w = world.current;
      if (keys.current.has('ArrowLeft')) w.basket = Math.max(8, w.basket - dt * 80);
      if (keys.current.has('ArrowRight')) w.basket = Math.min(92, w.basket + dt * 80);
      if (!cozy) w.time = Math.max(0, w.time - dt); w.spawn -= dt; w.feedbackTime -= dt;
      if (w.spawn <= 0) {
        const roll = Math.random();
        w.items.push({ id: w.id++, x: 8 + Math.random() * 84, y: -6, type: roll < .16 ? 'coal' : roll > .8 ? 'star' : 'gift', speed: 23 + (30 - w.time) * .6 });
        w.spawn = Math.max(.42, .85 - (30 - w.time) * .012);
      }
      w.items = w.items.filter(item => {
        item.y += dt * item.speed;
        if (item.y >= 83 && item.y <= 94 && Math.abs(item.x - w.basket) < 10) {
          if (item.type === 'coal') { if (!cozy) w.lives--; w.combo = 0; w.feedback = 'Ouch! Dodge the coal.'; }
          else { w.combo++; w.bestCombo = Math.max(w.bestCombo, w.combo); const points = (item.type === 'star' ? 20 : 10) + (w.combo >= 3 ? 5 : 0); w.score += points; w.feedback = `+${points}${w.combo >= 3 ? ' · Streak bonus!' : ' · Nice catch!'}`; }
          w.feedbackTime = 1.3; return false;
        }
        if (item.y > 103) { if (item.type !== 'coal') { if (!cozy) w.lives--; w.combo = 0; w.feedback = 'Missed one! Keep going.'; w.feedbackTime = 1.3; } return false; }
        return true;
      });
      w.lives = Math.max(0, w.lives);
      setFrame({ ...w, items: [...w.items] });
      if (w.score >= 100 || (!cozy && (w.time <= 0 || w.lives === 0))) setStatus('done');
    }, 32);
    const down = e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); keys.current.add(e.key); } };
    const up = e => keys.current.delete(e.key);
    const pause = () => { keys.current.clear(); setStatus(s => s === 'playing' ? 'paused' : s); };
    const visibility = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', pause);
    return () => { document.removeEventListener('visibilitychange', visibility); clearInterval(tick); keys.current.clear(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', pause); };
  }, [status, cozy]);
  useEffect(() => { if (status === 'done' && frame.score >= 100) onWin('catch'); }, [status, frame.score, onWin]);
  const move = e => { if (status !== 'playing') return; const rect = board.current.getBoundingClientRect(); world.current.basket = Math.max(8, Math.min(92, (e.clientX - rect.left) / rect.width * 100)); };
  return <section className="play-card arcade-card"><div className="play-eyebrow">02 / SANTA'S LITTLE HELPER</div><h1>Catch the <em>cheer.</em></h1><p className="play-desc">Collect 100 points of starlight to uncover your next word. Move your basket with touch, mouse, or arrow keys.</p><div className="level-tabs game-mode"><button disabled={status === 'playing' || status === 'paused' || (status === 'done' && frame.score >= 100)} aria-pressed={cozy} onClick={() => selectMode(true)}>Cozy · no rush</button><button disabled={status === 'playing' || status === 'paused' || (status === 'done' && frame.score >= 100)} aria-pressed={!cozy} onClick={() => selectMode(false)}>Challenge · 30 seconds</button></div><div className="game-stats"><span><b>{frame.score}</b> / 100 pts</span>{!cozy ? <><span><b>{Math.ceil(frame.time)}s</b></span><span aria-label={`${frame.lives} chances left`}>{'♥'.repeat(frame.lives)}{'♡'.repeat(5 - frame.lives)}</span></> : <span>No timer. Unlimited chances.</span>}<button disabled={status === 'ready' || status === 'done'} onClick={() => setStatus(s => s === 'playing' ? 'paused' : 'playing')}>{status === 'paused' ? 'Resume' : 'Pause'}</button></div><div className="catch-meter" role="progressbar" aria-label="Starlight collected" aria-valuenow={Math.min(frame.score, 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${Math.min(frame.score, 100)}%` }}/></div><div className="catch-board" ref={board} onPointerMove={move} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}><div className="winter-moon">☾</div><div className="forest">♠　♠　　 ♠　♠</div>{frame.items.map(item => <span key={item.id} className={'drop-item ' + item.type} style={{ left: item.x + '%', top: item.y + '%' }}>{item.type === 'coal' ? '🪨' : item.type === 'star' ? '⭐' : '🎁'}</span>)}<div className="basket" style={{ left: frame.basket + '%' }}>🧺</div>{status === 'playing' && <div className="catch-feedback" aria-live="polite">{frame.feedbackTime > 0 ? frame.feedback : frame.combo > 1 ? `${frame.combo} in a row!` : 'Follow the presents ↓'}</div>}{status !== 'playing' && <div className="arcade-overlay">{status === 'ready' ? <><span>🎁</span><h3>Ready, steady… catch!</h3><p>Mouse, touch, or ← → arrow keys.<br/>Gold stars are worth double.</p><button className="primary" onClick={start}>Start catching →</button></> : status === 'paused' ? <><h3>Take a little cocoa break.</h3><button className="primary" onClick={() => setStatus('playing')}>Resume →</button></> : <><span>{frame.score >= 100 ? '🌟' : '🧣'}</span><h3>{frame.score >= 100 ? 'Your secret word is ready!' : 'One more cozy try?'}</h3><p>{frame.score} points · Best streak: {frame.bestCombo}<br/>{frame.score >= 100 ? 'Santa would absolutely hire you.' : 'Reach 100 points to earn your star.'}</p>{!(quest && frame.score >= 100) && <button className="primary" onClick={start}>Try again</button>}</>}</div>}</div><p className="game-tip">🎁 10 points · ⭐ 20 points · 🪨 {cozy ? 'breaks your streak' : 'lose a chance'}<br/>Catch three in a row for bonus points!</p></section>;
}

export function Puzzle({ photos, onWin, quest = false }) {
  const makeTiles = () => { let a; do { a = shuffle(Array.from({ length: 9 }, (_, i) => i)); } while (a.every((v, i) => v === i)); return a; };
  const [tiles, setTiles] = useState(makeTiles), [selected, setSelected] = useState(null), [moves, setMoves] = useState(0), [photo, setPhoto] = useState(0), [peek, setPeek] = useState(false);
  const won = tiles.every((v, i) => v === i);
  const reset = () => { setTiles(makeTiles()); setSelected(null); setMoves(0); setPeek(false); };
  useEffect(() => { if (won) onWin('puzzle'); }, [won, onWin]);
  const choose = index => { if (won || peek) return; if (selected === null) setSelected(index); else if (selected === index) setSelected(null); else { setTiles(t => { const copy = [...t]; [copy[index], copy[selected]] = [copy[selected], copy[index]]; return copy; }); setMoves(m => m + 1); setSelected(null); } };
  return <section className="play-card arcade-card"><div className="play-eyebrow">03 / PHOTO SHUFFLE</div><h1>Piece it <em>together.</em></h1><p className="play-desc">Tap any two pieces to swap them. Rebuild this memory to find the next hidden word.</p>{!quest && <div className="photo-picker">{photos.map((p, i) => <button key={p.url} aria-label={`Use photo ${i + 1}`} aria-pressed={i === photo} onClick={() => { setPhoto(i); reset(); }}><img src={p.url} alt=""/></button>)}</div>}<div className="game-stats"><span><b>{tiles.filter((v, i) => v === i).length}/9</b> placed</span><span><b>{moves}</b> swaps</span><button onClick={() => { setPeek(p => !p); setSelected(null); }}>{peek ? 'Hide preview' : 'View original'}</button><button disabled={quest && won} onClick={reset}>↻ Shuffle</button></div><div className="puzzle-board">{peek ? <img className="puzzle-preview" src={photos[photo].url} alt="Original photo to reconstruct"/> : tiles.map((piece, index) => <button key={index} disabled={won} aria-label={`Position ${index + 1}, photo piece ${piece + 1}${index === piece ? ', correctly placed' : ''}`} aria-pressed={selected === index} onClick={() => choose(index)} className={(selected === index ? 'selected ' : '') + (piece === index ? 'placed' : '')} style={{ backgroundImage: `url("${photos[photo].url}")`, backgroundSize: '300% 300%', backgroundPosition: `${piece % 3 * 50}% ${Math.floor(piece / 3) * 50}%` }}><span>{piece + 1}</span>{piece === index && <i>✓</i>}</button>)}</div>{won ? <Celebration quest={quest} onReplay={reset}>A lovely picture, back together in {moves} swaps.</Celebration> : <p className="game-tip">{peek ? 'This is the finished photo. Ready to put it together?' : selected === null ? 'Numbers go 1–9, left to right. Tap a piece to begin.' : 'Now tap another piece to swap places.'}</p>}</section>;
}
