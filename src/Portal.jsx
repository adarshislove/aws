import { lazy, Suspense, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { alias, cleanName, projectUrl, publishableKey, validPassword } from '../supabase/functions/register/identity.js';
import illustration from './classroom.jpg';
import './portal.css';

const Console = lazy(() => import('./App.jsx'));
const storageKey = 'stratus.classroom';
const api = createClient(projectUrl, publishableKey, {
  auth: { storage: sessionStorage, storageKey, detectSessionInUrl: false }
});

function Brand() {
  return <div className="sd-brand">
    <svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#3049e2"/>
      <path d="M8 22a6 6 0 0 1 5-6 8 8 0 0 1 15.4 1A5.6 5.6 0 0 1 27 28h-9" fill="none" stroke="white" strokeWidth="3.2" strokeLinecap="round"/>
      <path d="M8 28h4m0-6h10" stroke="#a4f5e4" strokeWidth="3.2" strokeLinecap="round"/>
    </svg>Stratus Desk
  </div>;
}

function Password({label, creating, field='password'}) {
  const [show, setShow] = useState(false);
  return <div>
    <label htmlFor={field}>{label}</label>
    <div className="sd-password">
      <input id={field} name={field} type={show?'text':'password'} required maxLength={72}
        placeholder={creating?'At least 12 characters':'Enter your classroom password'}
        autoComplete={creating?'new-password':'current-password'}/>
      <button type="button" onClick={()=>setShow(!show)} aria-label={(show?'Hide ':'Show ')+(field==='confirm'?'confirmation password':'password')} aria-pressed={show}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.3"/>
          {show&&<path d="M3 3L21 21"/>}
        </svg>
      </button>
    </div>
  </div>;
}

async function profileForSession() {
  const { data, error } = await api.rpc('classroom_profile').single();
  if (error || !data) throw new Error('Session unavailable');
  return data;
}

async function register(name, password) {
  const { error } = await api.functions.invoke('register',{body:{name,password}});
  if (!error) return;
  if (error.context?.status === 409) return 'That name is taken. Add a number or choose another name.';
  if (error.context?.status === 429) return 'Too many registrations. Please try again in five minutes.';
  return 'Could not create your account. Please try again.';
}

function Access({mode, onSuccess, signOut}) {
  const creating = mode === 'register', changing = mode === 'change', admin = mode === 'admin';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const title = changing?'Choose a new password':creating?'Create your account':admin?'Admin sign in':'Student sign in';
  useEffect(()=>{ document.title=title+' | Stratus Desk'; },[title]);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const name = cleanName(fields.get('name'));
    const password = fields.get('password');
    if (!changing && !name) return setError('Use 2–40 characters. Start with a letter or number. Spaces, dots, hyphens, apostrophes and underscores are allowed.');
    if ((changing || creating) && !validPassword(password)) return setError('Use at least 12 characters and at most 72 bytes, including spaces.');
    setBusy(true);
    setError('');
    try {
      if (changing) {
        if (fields.get('confirm') !== password) return setError('The passwords do not match.');
        const {error} = await api.auth.updateUser({password});
        if (error) return setError('Choose a different password or sign in again to retry.');
        const profile = await profileForSession();
        if (profile.needs_password_change) return setError('Choose a password different from the temporary one.');
        await api.auth.signOut({scope:'others'});
        return onSuccess(profile);
      }
      if (creating) {
        const problem = await register(name, password);
        if (problem) return setError(problem);
      }
      const {error} = await api.auth.signInWithPassword({email:await alias(name), password});
      if (error) return setError(creating?'Account created. Use Sign in to continue.':
        error.status===429?'Too many attempts. Wait a few minutes and try again.':'Check your classroom name and password and try again.');
      const profile = await profileForSession();
      if (admin && !profile.is_admin) {
        await api.auth.signOut({scope:'local'});
        return setError('This is a student account. Use Student sign in.');
      }
      onSuccess(profile);
    } catch {
      setError('We couldn’t connect to the classroom. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <main className="sd sd-access">
    <section className="sd-left">
      <header><Brand/>{changing?<button className="sd-link" onClick={signOut}>Sign out</button>:
        <a href={admin?'#login':'#admin'}>{admin?'Student sign in':'Admin sign in'}</a>}</header>
      <div className="sd-form">
        <h1>{title}</h1>
        <p className="sd-intro">{changing?'Replace your temporary admin password before viewing student activity.':
          creating?'Choose a unique name. Save your password, as email recovery is unavailable.':admin?'View student names and sign-in times.':'Sign in to open your cloud practice console.'}</p>
        <form method="post" onSubmit={submit}>
          {!changing&&<div><label htmlFor="name">Name</label>
            <input id="name" name="name" autoComplete="username" placeholder="Enter your classroom name" required maxLength={40} spellCheck="false" autoCapitalize="none"/>
          </div>}
          <Password label={changing?'New password':creating?'Create a password':'Password'} creating={creating||changing}/>
          {changing&&<Password label="Confirm new password" creating field="confirm"/>}
          <p className="sd-hint">Use a unique Stratus Desk password. Never enter your AWS, school or email password.</p>
          {error&&<div role="alert">{error}</div>}
          <button className="sd-primary" disabled={busy} type="submit">
            {busy?'Please wait…':changing?'Update password':creating?'Create account':'Sign in'}
          </button>
        </form>
        {!changing&&!admin&&<p className="sd-switch">{creating?'Already have an account? ':'New to Stratus Desk? '}
          <a href={creating?'#login':'#register'}>{creating?'Sign in':'Create account'}</a></p>}
      </div>
      <footer>{admin||changing?'Stratus Desk · Classroom administration':'Your instructor can see your classroom name and sign-in times.'}</footer>
    </section>
    <aside className="sd-art" aria-label="Cloud practice lab">
      <div><span>Cloud practice lab</span><h2>Learn by building.</h2>
        <p>Practice with simulated cloud resources. No AWS account or credit card needed.</p></div>
      <img src={illustration} alt="" />
    </aside>
  </main>;
}

function History({profile, signOut}) {
  const [filter,setFilter] = useState('');
  const [page,setPage] = useState(0);
  const [revision,refresh] = useState(0);
  const [history,setHistory] = useState(null);
  const [error,setError] = useState(false);
  useEffect(()=>{
    document.title='Student sign-ins | Stratus Desk';
    let cancelled=false;
    setError(false);
    setHistory(null);
    const timer = setTimeout(async()=>{
      const {data,error} = await api.rpc('classroom_history',{search_name:filter.trim(),page_number:page});
      if (cancelled) return;
      if (error || !data) setError(true);
      else setHistory(data);
    },200);
    return ()=>{cancelled=true; clearTimeout(timer);};
  },[page,filter,revision]);
  const dateFormat = new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'medium'});
  return <div className="sd sd-admin">
    <header><Brand/><nav><a href="#home">Open console</a><button className="sd-outline" onClick={signOut}>Sign out</button></nav></header>
    <main>
      <span className="sd-tag">{profile.name} · Admin</span>
      <h1>Student sign-ins</h1>
      <p className="sd-intro">Successful sign-ins, newest first. Times shown in {dateFormat.resolvedOptions().timeZone}.</p>
      <div className="sd-records">
        <div className="sd-filters">
          <input type="search" aria-label="Find a student" placeholder="Search by student name" value={filter} maxLength={40}
            onChange={e=>{setFilter(e.target.value);setPage(0);}}/>
          <button className="sd-outline" onClick={()=>{setPage(0);refresh(v=>v+1);}}>Refresh</button>
        </div>
        {error?<div role="alert">Couldn’t load activity. Refresh or sign in again.</div>:!history?<p role="status">Loading activity…</p>:<>
          <table><thead><tr><th>Student name</th><th>Signed in</th></tr></thead>
            <tbody>{history.entries.map(row=><tr key={row.id}><td>{row.name}</td>
              <td><time dateTime={row.signed_in_at}>{dateFormat.format(new Date(row.signed_in_at))}</time></td></tr>)}</tbody>
          </table>
          {!history.entries.length&&<p>{filter?'No students match this name.':'No student sign-ins yet.'}</p>}
          <div className="sd-pagination"><span>{history.students} student{history.students===1?'':'s'} · {history.total} sign-in{history.total===1?'':'s'}</span>
            <nav><button className="sd-link" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
            <span>{page+1} / {Math.max(1, Math.ceil(history.total/15))}</span>
            <button className="sd-link" disabled={(page+1)*15>=history.total} onClick={()=>setPage(page+1)}>Next</button></nav></div>
        </>}
      </div>
    </main>
  </div>;
}

const loading = <main className="sd sd-loading" role="status"><Brand/>Opening classroom…</main>;
export default function Portal(){
  const [profile,setProfile] = useState(undefined);
  const [route,setRoute] = useState(location.hash);
  const [problem,setProblem] = useState(false);
  useEffect(()=>{
    const hashChanged=()=>setRoute(location.hash);
    addEventListener('hashchange',hashChanged);
    let current=true;
    const {data:{subscription}}=api.auth.onAuthStateChange((event,session)=>{
      if (event==='SIGNED_OUT') { setProfile(null); setProblem(false); }
      if (event==='INITIAL_SESSION') {
        if (!session) return setProfile(null);
        profileForSession().then(value=>{if(current)setProfile(value);}).catch(()=>{if(current)setProblem(true);});
      }
    });
    return ()=>{ current=false; subscription.unsubscribe(); removeEventListener('hashchange',hashChanged); };
  },[]);
  function open(profile) {
    location.hash=profile.is_admin?'admin':'home';
    setRoute(location.hash);
    setProfile(profile);
    setProblem(false);
  }
  async function signOut(){
    setProfile(undefined);
    try { await api.auth.signOut({scope:'local'}); }
    finally {
      sessionStorage.removeItem(storageKey);
      location.replace(location.pathname+'#login');
      location.reload();
    }
  }
  if(problem) return <main className="sd sd-loading"><Brand/>Couldn’t restore your session.
    <button className="sd-outline" onClick={()=>location.reload()}>Retry</button><button className="sd-link" onClick={signOut}>Sign out</button></main>;
  if(profile===undefined) return loading;
  if(!profile||profile.needs_password_change) {
    const mode=profile?'change':route==='#register'?'register':route==='#admin'?'admin':'login';
    return <Access key={mode} mode={mode} onSuccess={open} signOut={signOut}/>;
  }
  if(profile.is_admin && (route==='#admin'||!route)) return <History profile={profile} signOut={signOut}/>;
  return <Suspense fallback={loading}><Console key={profile.id} profile={profile} signOut={signOut}/></Suspense>;
}
