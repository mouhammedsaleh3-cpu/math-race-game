import React, { useEffect, useRef, useState } from 'react';

function randInt(min,max){return Math.floor(Math.random()*(max-min+1))+min}
function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a }
function genMathQuestion(topic='mixed'){ const ops=['addition','subtraction','multiplication','division']; let chosen = topic==='mixed'? ops[randInt(0,ops.length-1)] : topic;
 if(chosen==='addition'){const a=randInt(1,50),b=randInt(1,50);return {display:`${a} + ${b}`, answer:a+b}}
 if(chosen==='subtraction'){const a=randInt(5,60),b=randInt(1,a);return {display:`${a} - ${b}`, answer:a-b}}
 if(chosen==='multiplication'){const a=randInt(2,12),b=randInt(2,12);return {display:`${a} × ${b}`, answer:a*b}}
 if(chosen==='division'){const b=randInt(2,12);const ans=randInt(2,12);const a=b*ans;return {display:`${a} ÷ ${b}`, answer:ans}}
 return {display:'1 + 1', answer:2}
}

export default function MathRace({ onExit=()=>{}, user=null, setUser=null }){
  const ROUND_TIME=60; const STEPS=10;
  const [stage,setStage]=useState('intro'); const [topic,setTopic]=useState('mixed');
  const [timeLeft,setTimeLeft]=useState(ROUND_TIME); const [score,setScore]=useState(0);
  const [currentQ,setCurrentQ]=useState(null); const [options,setOptions]=useState([]);
  const [feedback,setFeedback]=useState(null); const [progress,setProgress]=useState(0);
  const [confetti,setConfetti]=useState([]);
  const timerRef=useRef(null);

  useEffect(()=>{ if(stage==='running'){ setTimeLeft(ROUND_TIME); genQ(); timerRef.current=setInterval(()=>{ setTimeLeft(t=>{ if(t<=1){ clearInterval(timerRef.current); endRace(); return 0 } return t-1 }) },1000) } return ()=>clearInterval(timerRef.current) },[stage,topic])

  useEffect(()=>{ if(progress>=STEPS && stage==='running'){ clearInterval(timerRef.current); endRace(true) } },[progress,stage])

  function start(){ setScore(0); setProgress(0); setStage('running'); }
  function genQ(){ const q=genMathQuestion(topic); const d=makeDistractors(q.answer); setCurrentQ(q); setOptions(shuffle([q.answer,...d])) }
  function makeDistractors(correct){ const s=new Set(); while(s.size<3){ const offset=Math.max(1,Math.round(Math.random()*Math.max(2,Math.abs(correct)*0.25))); const sign=Math.random()>0.5?1:-1; const c=correct+sign*offset; if(c!==correct) s.add(c) } return Array.from(s) }
  function handle(opt){ if(!currentQ) return; const correct = opt===currentQ.answer; setFeedback(correct?'correct':'wrong'); if(correct){ setScore(s=>s+1); setProgress(p=>Math.min(STEPS,p+1)) } setTimeout(()=>{ setFeedback(null); if(progress + (correct?1:0) >= STEPS){ endRace(true); return } genQ() },450) }
  function endRace(){ setStage('results'); setConfetti(Array.from({length:30}).map(()=>({id:Math.random(), left:Math.random()*100, bg:['#ef4444','#f97316','#f59e0b','#10b981','#3b82f6'][Math.floor(Math.random()*5)]}))); setTimeout(()=>setConfetti([]),3500); if(setUser && user){ setUser(u=>({...u, points:(u.points||0)+score})) } }
  function getMedal(){ if(score>=12) return 'gold'; if(score>=7) return 'silver'; if(score>=3) return 'bronze'; return 'none' }

  return (
    <div className="card">
      {stage==='intro' && <div className="center">
        <h3>Math Race</h3>
        <p style={{color:'#6b7280'}}>Answer to move your runner. 60s round.</p>
        <div style={{marginTop:12}}>
          <select value={topic} onChange={e=>setTopic(e.target.value)}>
            <option value="mixed">Mixed</option><option value="addition">Addition</option><option value="subtraction">Subtraction</option><option value="multiplication">Multiplication</option><option value="division">Division</option>
          </select>
          <button className="btn" onClick={start} style={{marginLeft:8}}>Start Race</button>
          <button className="smallbtn" onClick={onExit} style={{marginLeft:8}}>Back</button>
        </div>
      </div>}
      {stage==='running' && currentQ && <div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
          <div>Score: <strong>{score}</strong></div>
          <div>Time: <strong>{timeLeft}s</strong></div>
        </div>
        <div className="qcard">
          <div style={{height:36,position:'relative',background:'#fff',borderRadius:8,overflow:'hidden'}}>
            <div style={{position:'absolute',left:8,top:6,fontSize:12,fontWeight:700}}>Start</div>
            <div style={{position:'absolute',right:8,top:6,fontSize:12,fontWeight:700}}>Finish</div>
            <div style={{position:'absolute',left:`${(progress/STEPS)*100}%`,top:10,transform:'translateX(-50%)',transition:'left 0.3s'}}>
              <div style={{width:40,height:40,background:'#6366f1',borderRadius:20,color:'#fff,',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>🚀</div>
            </div>
          </div>
          <div style={{marginTop:12,fontSize:20,fontWeight:800}}>{currentQ.display}</div>
          <div className="options" style={{marginTop:12}}>
            {options.map((o,i)=><div key={i} className="opt" onClick={()=>handle(o)}>{o}</div>)}
          </div>
          {feedback==='correct' && <div style={{marginTop:8,color:'#10b981'}}>Good! +1</div>}
          {feedback==='wrong' && <div style={{marginTop:8,color:'#ef4444'}}>Nope — keep going</div>}
        </div>
      </div>}
      {stage==='results' && <div className="center">
        <h3>Race Complete</h3>
        <div style={{fontSize:28,fontWeight:800}}>{score}</div>
        <div style={{fontSize:40}}>{getMedal()==='gold'?'🥇':getMedal()==='silver'?'🥈':getMedal()==='bronze'?'🥉':'👏'}</div>
        <div style={{marginTop:12}}>
          <button className="btn" onClick={()=>{ setStage('intro'); setScore(0); setProgress(0); }}>Play Again</button>
          <button className="smallbtn" onClick={onExit} style={{marginLeft:8}}>Return</button>
        </div>
      </div>}
      {confetti.map(c=><div key={c.id} className="confetti-piece" style={{left:c.left+'vw',background:c.bg}} />)}
    </div>
  )
}
