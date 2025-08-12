import React, { useEffect, useState } from 'react';
function shuffle(a){ const arr=a.slice(); for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]] } return arr }
function genPairs(count=6,topic='mixed'){ const pairs=[]; for(let i=0;i<count;i++){ const a=Math.floor(Math.random()*12)+1; const b=Math.floor(Math.random()*12)+1; pairs.push({q:`${a} × ${b}`, ans: a*b}) } return pairs }
export default function MemoryMatch({ onExit=()=>{}, user=null, setUser=null }){
  const [pairs,setPairs]=useState([]);
  const [cards,setCards]=useState([]);
  const [flipped,setFlipped]=useState([]); const [matched,setMatched]=useState([]); const [moves,setMoves]=useState(0); const [startTime,setStartTime]=useState(null); const [finished,setFinished]=useState(false);
  useEffect(()=>{ const p=genPairs(6); setPairs(p); const cardsArr=[]; p.forEach((pr,idx)=>{ cardsArr.push({id:idx+'q',type:'q',text:pr.q, pair:idx}); cardsArr.push({id:idx+'a',type:'a',text:String(pr.ans), pair:idx}) }); setCards(shuffle(cardsArr)); setStartTime(Date.now()) },[])
  function clickCard(card){
    if(flipped.includes(card.id) || matched.includes(card.pair) || flipped.length===2) return;
    const nf=[...flipped,card.id]; setFlipped(nf);
    if(nf.length===2){ setMoves(m=>m+1); const c1=cards.find(c=>c.id===nf[0]); const c2=cards.find(c=>c.id===nf[1]); if(c1.pair===c2.pair && c1.type!==c2.type){ setMatched(m=>[...m,c1.pair]); setFlipped([]); if(matched.length+1===pairs.length){ setFinished(true); if(setUser && user) setUser(u=>({...u, points:(u.points||0)+10})) } } else { setTimeout(()=>setFlipped([]),700) } }
  }
  return (
    <div className="card">
      <h3>Memory Match</h3>
      <p style={{color:'#6b7280'}}>Match each problem to its solution.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8,marginTop:12}}>
        {cards.map(c=>(
          <div key={c.id} onClick={()=>clickCard(c)} style={{padding:12,background: matched.includes(c.pair)||flipped.includes(c.id)?'#fff':'#f1f5f9',borderRadius:8,cursor:'pointer',textAlign:'center',minHeight:54,display:'flex',alignItems:'center',justifyContent:'center'}} >
            { matched.includes(c.pair)||flipped.includes(c.id) ? c.text : '❓' }
          </div>
        ))}
      </div>
      <div style={{marginTop:12}}>Moves: {moves} • Matched: {matched.length}/{pairs.length}</div>
      <div style={{marginTop:12}}>
        <button className="btn" onClick={onExit}>Back</button>
      </div>
    </div>
  )
}
