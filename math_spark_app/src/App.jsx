import React, { useState } from 'react'
import QuickMathChallenge from './components/QuickMathChallenge'
import EquationBuilder from './components/EquationBuilder'
import MathRace from './components/MathRace'
import MemoryMatch from './components/MemoryMatch'

export default function App(){
  const [view, setView] = useState('home')
  const [user, setUser] = useState({name:'Aisha', points:1240})
  const [selected, setSelected] = useState(null)
  return (
    <div className="container">
      <header className="header">
        <div className="brand">
          <div className="logo">M</div>
          <div>
            <div style={{fontWeight:800}}>MathSpark</div>
            <div style={{fontSize:12,color:'#6b7280'}}>Gamified math for classrooms & home</div>
          </div>
        </div>
        <nav className="nav">
          <button onClick={()=>setView('home')}>Home</button>
          <button onClick={()=>setView('dashboard')}>Dashboard</button>
          <button onClick={()=>setView('minigames')}>Mini Games</button>
        </nav>
      </header>

      {view==='home' && (
        <div className="card">
          <h2>Welcome back, {user.name} 🎉</h2>
          <p style={{color:'#6b7280'}}>Try the mini games to build speed and accuracy.</p>
        </div>
      )}

      {view==='dashboard' && (
        <div className="grid">
          <div>
            <div className="card">
              <h3>Dashboard</h3>
              <p style={{color:'#6b7280'}}>Points: {user.points}</p>
              <button className="btn" onClick={()=>setView('minigames')}>Play Mini Games</button>
            </div>
            <div style={{height:18}}/>
            <div className="card">
              <h4>Recent Activity</h4>
              <ul>
                <li>Won Math Race — +10 pts</li>
                <li>Completed Equation Builder — +2 pts</li>
              </ul>
            </div>
          </div>
          <aside>
            <div className="card center">
              <div style={{fontSize:32,fontWeight:700}}>{user.points}</div>
              <div style={{color:'#6b7280'}}>Points</div>
            </div>
            <div style={{height:12}}/>
            <div className="card">
              <h4>Mini Games</h4>
              <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:8}}>
                <button className="smallbtn" onClick={()=>setSelected('quick')}>Quick Math Challenge</button>
                <button className="smallbtn" onClick={()=>setSelected('equation')}>Equation Builder</button>
                <button className="smallbtn" onClick={()=>setSelected('race')}>Math Race</button>
                <button className="smallbtn" onClick={()=>setSelected('memory')}>Memory Match</button>
                <div style={{height:8}}/>
                <button className="smallbtn" onClick={()=>setSelected(null)}>Close</button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {view==='minigames' && (
        <div className="card">
          <h3>Mini Games Hub</h3>
          {!selected && (
            <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12,marginTop:12}}>
              <div className="card center">
                <h4>Quick Math Challenge</h4>
                <p style={{color:'#6b7280'}}>60s multiple choice</p>
                <button className="btn" onClick={()=>setSelected('quick')}>Play</button>
              </div>
              <div className="card center">
                <h4>Equation Builder</h4>
                <p style={{color:'#6b7280'}}>Build expressions</p>
                <button className="btn" onClick={()=>setSelected('equation')}>Play</button>
              </div>
              <div className="card center">
                <h4>Math Race</h4>
                <p style={{color:'#6b7280'}}>Answer to move runner</p>
                <button className="btn" onClick={()=>setSelected('race')}>Play</button>
              </div>
              <div className="card center">
                <h4>Memory Match</h4>
                <p style={{color:'#6b7280'}}>Match problems to answers</p>
                <button className="btn" onClick={()=>setSelected('memory')}>Play</button>
              </div>
            </div>
          )}
          {selected==='quick' && <QuickMathChallenge onExit={()=>setSelected(null)} user={user} setUser={setUser} />}
          {selected==='equation' && <EquationBuilder onExit={()=>setSelected(null)} user={user} setUser={setUser} />}
          {selected==='race' && <MathRace onExit={()=>setSelected(null)} user={user} setUser={setUser} />}
          {selected==='memory' && <MemoryMatch onExit={()=>setSelected(null)} user={user} setUser={setUser} />}
        </div>
      )}
    </div>
  )
}
