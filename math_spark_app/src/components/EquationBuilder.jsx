import React, { useEffect, useMemo, useState } from 'react';

function safeEvaluate(expr) {
  const s = String(expr).trim();
  if (!/^[0-9+\-*/().\s]+$/.test(s)) throw new Error('Invalid characters');
  if (/[+\-*/]{2,}/.test(s.replace(/\s+/g,''))) throw new Error('Malformed operator sequence');
  const trimmed = s.replace(/\s+/g,'');
  if (/^[+*/]/.test(trimmed) || /[+\-*/]$/.test(trimmed)) {
    if (!/^-[0-9(]/.test(trimmed)) throw new Error('Malformed expression');
  }
  const fn = new Function(`return (${s});`);
  const res = fn();
  if (typeof res !== 'number' || !isFinite(res)) throw new Error('Not finite');
  return Math.round(res*1000)/1000;
}

function randInt(min,max){return Math.floor(Math.random()*(max-min+1))+min}
function generateTilesForTarget(target){
  const base = Math.max(2, Math.floor(target/2));
  const nums = [base, Math.max(1,base-1), Math.max(1,Math.floor(target/3)), randInt(1,9), randInt(1,9)];
  const ops = ['+','-','×','÷'];
  return [...nums.map(String), ...ops];
}

export default function EquationBuilder({ roundTime=60, onExit=()=>{}, user=null, setUser=null }){
  const [stage,setStage] = useState('intro');
  const [target,setTarget] = useState(24);
  const [tiles,setTiles] = useState([]);
  const [exprTokens,setExprTokens] = useState([]);
  const [timeLeft,setTimeLeft] = useState(roundTime);
  const [score,setScore] = useState(0);
  const [submission,setSubmission] = useState(null);
  const [message,setMessage] = useState('');
  useEffect(()=>{ if(stage==='playing'){ setTimeLeft(roundTime); const id=setInterval(()=>{ setTimeLeft(t=>{ if(t<=1){ clearInterval(id); finishRound(); return 0 } return t-1 }) },1000); return ()=>clearInterval(id)} },[stage])

  function newRound(){ const t = randInt(10,50); setTarget(t); setTiles(generateTilesForTarget(t)); setExprTokens([]); setSubmission(null); setMessage(''); setStage('playing') }
  function clickTile(tile,idx){ const newTiles=[...tiles]; newTiles.splice(idx,1); setTiles(newTiles); const mapped = tile==='×'?'*': tile==='÷'?'/' : tile; setExprTokens(prev=>[...prev,mapped]) }
  function removeLast(){ setExprTokens(prev=>{ if(prev.length===0) return prev; const last=prev[prev.length-1]; const display = last==='*'?'×': last==='/'?'÷': last; setTiles(t=>[...t,String(display)]); return prev.slice(0,-1) }) }
  function clearExpression(){ setTiles(t=>[...t,...exprTokens.map(tok=> tok==='*'?'×': tok==='/'?'÷': tok)]); setExprTokens([]) }

  function finishRound(){
    let points=0; let val=null; let delta=null;
    if(exprTokens.length===0){ setMessage('No expression submitted.') }
    else {
      const expr = exprTokens.join(' ');
      try { val = safeEvaluate(expr); delta = Math.abs(val-target); if(Math.abs(delta)<1e-9){ points=2; setMessage('Exact match!') } else if(delta<=2){ points=1; setMessage('Close!') } else { points=0; setMessage('Not close enough.') } }
      catch(err){ setMessage('Error: '+err.message); points=0 }
    }
    setScore(s=>s+points); setSubmission({value:val,delta,points}); setStage('results'); if(setUser && user) setUser(u=>({...u, points:(u.points||0)+points}))
  }

  return (
    <div className="card">
      {stage==='intro' && <div className="center">
        <h3>Equation Builder</h3>
        <p style={{color:'#6b7280'}}>Build an equation to match the target number.</p>
        <div style={{marginTop:12}}>
          <button className="btn" onClick={newRound}>Start Round (60s)</button>
          <button className="smallbtn" onClick={onExit} style={{marginLeft:8}}>Back</button>
        </div>
      </div>}
      {stage==='playing' && <div className="grid" style={{gridTemplateColumns:'1fr 1fr',gap:12}}>
        <div className="card">
          <div>Target</div><div style={{fontSize:34,fontWeight:800}}>{target}</div>
          <div style={{marginTop:12}}>Time: {timeLeft}s</div>
          <div style={{marginTop:12}}>Score: {score}</div>
        </div>
        <div className="card">
          <div>Expression</div>
          <div style={{minHeight:80,marginTop:8,border:'1px dashed #e6edf3',padding:8}}>
            <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
              {exprTokens.length===0 && <div style={{color:'#9ca3af'}}>Click tiles to add</div>}
              {exprTokens.map((tok,i)=><div key={i} style={{padding:'6px 10px',background:'#eef2ff',borderRadius:8}}>{tok==='*'?'×': tok==='/'?'÷': tok}</div>)}
            </div>
          </div>
          <div style={{marginTop:8,display:'flex',gap:8}}>
            <button className="smallbtn" onClick={removeLast} disabled={exprTokens.length===0}>Undo</button>
            <button className="smallbtn" onClick={clearExpression} disabled={exprTokens.length===0}>Clear</button>
            <button className="btn" onClick={finishRound} style={{marginLeft:'auto'}}>Submit</button>
          </div>
          <div style={{marginTop:12}}>
            <div style={{marginTop:8}}>Tiles:</div>
            <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:8}}>
              {tiles.map((t,i)=><button key={i} className="smallbtn" onClick={()=>clickTile(t,i)}>{t}</button>)}
            </div>
          </div>
          <div style={{marginTop:8,color:'#6b7280'}}>{message}</div>
        </div>
      </div>}
      {stage==='results' && <div className="center">
        <h3>Round Results</h3>
        <div>Target: <strong>{target}</strong></div>
        <div>Your result: <strong>{submission && submission.value!=null?submission.value:'—'}</strong></div>
        <div>Points earned: <strong>{submission?submission.points:0}</strong></div>
        <div style={{marginTop:12}}>
          <button className="btn" onClick={()=>{ setStage('intro') }}>Next Round</button>
          <button className="smallbtn" onClick={onExit} style={{marginLeft:8}}>Back</button>
        </div>
      </div>}
    </div>
  )
}
