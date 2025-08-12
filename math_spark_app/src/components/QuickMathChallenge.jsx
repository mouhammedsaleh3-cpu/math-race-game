import React, { useEffect, useState } from 'react';

export default function QuickMathChallenge({ onExit = ()=>{}, user=null, setUser=null }) {
  const TOTAL = 60;
  const [stage,setStage] = useState('intro'); // intro,game,results
  const [timeLeft,setTimeLeft] = useState(TOTAL);
  const [score,setScore] = useState(0);
  const [currentQ,setCurrentQ] = useState(null);
  const [options,setOptions] = useState([]);
  const [topic,setTopic] = useState('mixed');
  const [confetti,setConfetti] = useState([]);
  useEffect(()=>{ let t; if(stage==='game'){ setTimeLeft(TOTAL); genQ(); t=setInterval(()=>{ setTimeLeft(s=>{ if(s<=1){ clearInterval(t); endGame(); return 0 } return s-1 }) },1000) } return ()=>clearInterval(t)},[stage,topic])

  function randInt(min,max){return Math.floor(Math.random()* (max-min+1))+min}
  function genQ(){
    const ops = ['addition','subtraction','multiplication','division'];
    let chosen = topic==='mixed' ? ops[randInt(0,ops.length-1)] : topic;
    let q;
    if(chosen==='addition'){ const a=randInt(1,50), b=randInt(1,50); q={display:`${a} + ${b}`, answer:a+b} }
    else if(chosen==='subtraction'){ const a=randInt(5,60), b=randInt(1,a); q={display:`${a} - ${b}`, answer:a-b} }
    else if(chosen==='multiplication'){ const a=randInt(2,12), b=randInt(2,12); q={display:`${a} × ${b}`, answer:a*b} }
    else { const b=randInt(2,12); const ans=randInt(2,12); const a=b*ans; q={display:`${a} ÷ ${b}`, answer:ans} }
    const d = makeDistractors(q.answer);
    setCurrentQ(q); setOptions(shuffle([q.answer,...d]));
  }
  function makeDistractors(correct){ const s=new Set(); while(s.size<3){ const offset=Math.max(1, Math.round(Math.random()*Math.max(2,Math.abs(correct)*0.4))); const sign=Math.random()>0.5?1:-1; const cand=correct+sign*offset; if(cand!==correct) s.add(cand) } return Array.from(s) }
  function shuffle(a){ const arr=a.slice(); for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]] } return arr }
  function start(){ setScore(0); setStage('game'); }
  function handle(opt){ if(!currentQ) return; const correct = opt===currentQ.answer; if(correct) setScore(s=>s+1); genQ() }
  function endGame(){ setStage('results'); setConfetti(Array.from({length:30}).map(()=>({id:Math.random()}))); setTimeout(()=>setConfetti([]),3500); if(setUser && user){ setUser(u=>({...u, points:(u.points||0)+score})) } }
  function getMedal(){ if(score>=20) return 'gold'; if(score>=12) return 'silver'; if(score>=6) return 'bronze'; return 'none' }

  return (
    <div className="game-area card">
      {stage==='intro' && <>
        <h3>Quick Math Challenge</h3>
        <p style={{color:'#6b7280'}}>60 seconds — answer as many as you can</p>
        <div style={{display:'flex',gap:8,marginTop:8}}>
          <select value={topic} onChange={e=>setTopic(e.target.value)}>
            <option value="mixed">Mixed</option>
            <option value="addition">Addition</option>
            <option value="subtraction">Subtraction</option>
            <option value="multiplication">Multiplication</option>
            <option value="division">Division</option>
          </select>
          <button className="btn" onClick={start}>Start</button>
          <button className="smallbtn" onClick={onExit}>Back</button>
        </div>
      </>}
      {stage==='game' && currentQ && <>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>Score: <strong>{score}</strong></div>
          <div style={{width:240}}>
            <div style={{fontSize:12,color:'#6b7280'}}>Time left: {timeLeft}s</div>
            <div className="timerbar"><div style={{width:`${(timeLeft/TOTAL)*100}%`}}/></div>
          </div>
        </div>
        <div className="qcard">
          <div style={{fontSize:24,fontWeight:800}}>{currentQ.display}</div>
          <div className="options">
            {options.map((o,i)=><div key={i} className="opt" onClick={()=>handle(o)}>{o}</div>)}
          </div>
        </div>
      </>}
      {stage==='results' && <>
        <div className="center">
          <h3>Time's up!</h3>
          <div style={{fontSize:28,fontWeight:800}}>{score}</div>
          <div style={{fontSize:40}}>{getMedal()==='gold'?'🥇':getMedal()==='silver'?'🥈':getMedal()==='bronze'?'🥉':'👏'}</div>
          <div style={{marginTop:10}}>
            <button className="btn" onClick={()=>{ setStage('intro'); setScore(0)}}>Play Again</button>
            <button className="smallbtn" onClick={onExit} style={{marginLeft:8}}>Return</button>
          </div>
        </div>
      </>}
      {confetti.map(c=><div key={c.id} className="confetti-piece" style={{left:Math.random()*100+'vw',background: ['#ef4444','#f97316','#f59e0b','#10b981','#3b82f6'][Math.floor(Math.random()*5)]}}/>)}
    </div>
  )
}
