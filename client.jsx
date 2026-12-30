import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const planner=localStorage.studySprint ||= crypto.randomUUID()
function localDate(){
  const d=new Date()
  return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const empty=()=>({title:'',subject:'',due:localDate(),done:false})
function Planner(){
  const [rows,setRows]=useState([]),[form,setForm]=useState(empty)
  const [filter,choose]=useState('All'),[subject,pick]=useState('')
  const [busy,lock]=useState(true),[error,warn]=useState('')
  async function sync(method='GET',task={}){
    lock(true);warn('')
    const headers={'X-Planner':planner,'Content-Type':'application/json'}
    try{
      if(method!=='GET'){
        const result=await fetch('/api/tasks'+(task._id?'/'+task._id:''),{
          headers,method,body:method==='DELETE'?undefined:JSON.stringify(task)})
        if(!result.ok)throw Error()
        if(method==='POST'||task._id===form._id)setForm(empty())
        if(method==='POST'||(method==='PUT'&&task._id===form._id)){choose('All');pick('')}
      }
      const list=await fetch('/api/tasks',{headers})
      if(!list.ok)throw Error()
      const data=await list.json()
      setRows(data)
      if(!data.some(t=>t.subject===subject))pick('')
    }catch{warn('Could not sync your planner. Reload to check the saved tasks.')}
    finally{lock(false)}
  }
  useEffect(()=>{sync()},[])
  const completed=rows.filter(t=>t.done).length
  const percent=rows.length?Math.round(100*completed/rows.length):0
  const visible=rows.filter(t=>(!subject||t.subject===subject)&&(filter==='All'||t.done===(filter==='Done')))
  const field=k=>({value:form[k],onChange:e=>setForm({...form,[k]:e.target.value})})
  return <>
    <header><b><i aria-hidden="true">&#10003;</i> StudySprint</b><a href="https://github.com/Raunak2223/StudySprint-MERN">GitHub source &#8599;</a></header>
    <section>
      <div><small>SEMESTER III &nbsp; / &nbsp; STUDY PLANNER</small>
        <h1>My study desk</h1>
        <span>{rows.length?completed+' of '+rows.length+' tasks complete':'Set a deadline for your first task.'}</span></div>
      <div className="ring" style={{'--progress':percent+'%'}}><strong>{percent}%</strong></div>
    </section>
    <form onSubmit={e=>{e.preventDefault();sync(form._id?'PUT':'POST',form)}}>
      <label>Task<input required maxLength={90} placeholder="Revise binary trees" {...field('title')}/></label>
      <label>Subject<input required maxLength={30} placeholder="DSA" list="subjects" {...field('subject')}/></label>
      <datalist id="subjects">{[...new Set(rows.map(t=>t.subject))].map(s=><option key={s} value={s}/>)}</datalist>
      <label>Due date<input type="date" required {...field('due')}/></label>
      <button disabled={busy||!form.title.trim()||!form.subject.trim()}>{form._id?'Save changes':'Add task'}</button>
      {form._id&&<button type="button" onClick={()=>setForm(empty())}>Cancel</button>}
    </form>
    <nav>{['All','Open','Done'].map(s=><button key={s} aria-pressed={s===filter} onClick={()=>choose(s)}>{s}</button>)}
      <select aria-label="Filter by subject" value={subject} onChange={e=>pick(e.target.value)}>
        <option value="">All subjects</option>
        {[...new Set(rows.map(t=>t.subject))].map(s=><option key={s}>{s}</option>)}
      </select></nav>
    {error?<p role="alert">{error} <button onClick={()=>sync()}>Reload</button></p>:busy?<p>Syncing...</p>:
    !visible.length&&<p>{rows.length?'No tasks match these filters.':'Your list is empty. Add a task to start tracking progress.'}</p>}
    {visible.map(t=><article key={t._id}>
      <input type="checkbox" aria-label={'Complete '+t.title} checked={t.done} disabled={busy||!!form._id} onChange={()=>sync('PUT',{...t,done:!t.done})}/>
      <div><strong className={t.done?'done':''}>{t.title}</strong><br/><span>{t.subject}</span></div>
      <time className={!t.done&&t.due<localDate()?'late':''}>{t.done?'Done':t.due<localDate()?'Overdue':t.due===localDate()?'Today':'Due'} &middot; {new Date(t.due+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</time>
      <button disabled={busy} onClick={()=>{setForm(t);window.scrollTo(0,0)}}>Edit</button>
      <button disabled={busy} onClick={()=>{if(confirm('Remove '+t.title+'?'))sync('DELETE',t)}}>Remove</button>
    </article>)}
    <footer>Raunak2223 &middot; MERN classroom demo &middot; Use sample data only. Tasks are browser-specific and can reset after inactivity.</footer>
  </>
}
createRoot(document.getElementById('root')).render(<Planner/>)
