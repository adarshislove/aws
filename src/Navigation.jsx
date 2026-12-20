import { useEffect, useRef, useState } from 'react';
import { Autosuggest, Box, Button, Container, Header, Icon, Input, Link, Select, SpaceBetween, StatusIndicator, Toggle } from '@cloudscape-design/components';
import { useConsole } from './state';
import { portalUrl } from './portal-url';
import { regions, services, url, rowsFor } from './catalog';

const catalog=Object.values(services);
const categories=[...new Set(catalog.map(s=>s.category))].sort();

export function ServiceLink({id,small=false}) {
  const s=services[id];
  return <a className={'service-link'+(small?' small':'')} href={url(id)}>
    <img width={small?18:24} height={small?18:24} src={s.icon} alt=""/><span>{s.name}</span>
  </a>;
}

export function Directory({menu=false}) {
  const {favorites,toggleFavorite,recent}=useConsole();
  const [filter,setFilter]=useState('');
  const [category,setCategory]=useState(menu?'Recently visited':'All services');
  const subset=category==='Recently visited'?recent.map(k=>services[k]):category==='Favorites'?favorites.map(k=>services[k]):
    catalog.filter(s=>category==='All services'||s.category===category);
  const filtered=subset.filter(s=>(s.name+' '+s.description+' '+s.id).toLowerCase().includes(filter.toLowerCase()));
  const options=['Recently visited','Favorites','All services',...categories].map(label=>({label,value:label}));
  const list=<div className="directory">
    <aside>{options.map(o=><button key={o.value} aria-current={category===o.value} onClick={()=>{setFilter('');setCategory(o.value);}}>{o.label}</button>)}</aside>
    <section>
      <div className="directory-filter"><Select ariaLabel="Category" selectedOption={{label:category,value:category}} options={options} onChange={e=>setCategory(e.detail.selectedOption.value)}/></div>
      <Header variant="h2" counter={'('+filtered.length+')'}>{category}</Header>
      <Input type="search" value={filter} ariaLabel="Find services" placeholder="Find services" onChange={e=>setFilter(e.detail.value)}/>
      {filtered.map(s=><div className="service-row" key={s.id}>
        <button className={'star '+(favorites.includes(s.id)?'selected':'')} aria-label={'Favorite '+s.name} aria-pressed={favorites.includes(s.id)}
          onClick={()=>toggleFavorite(s.id)}><Icon name={favorites.includes(s.id)?'star-filled':'star'}/></button>
        <div><ServiceLink id={s.id}/><div className="service-description">{s.description}</div></div>
      </div>)}
      {filtered.length===0&&<p>{category==='Favorites'?'Star a service under All services to pin it to the navigation bar.':'No matching services.'}</p>}
      {menu&&<div className="menu-all"><Link href="#services">View all services</Link></div>}
    </section>
  </div>;
  return menu?list:<SpaceBetween size="m"><Header variant="h1">All services</Header><Container>{list}</Container></SpaceBetween>;
}

function Search({done}) {
  const ref=useRef(null);
  const {go,db,region}=useConsole();
  const [query,setQuery]=useState('');
  useEffect(()=>{
    function focus(e){if(e.altKey&&e.key.toLowerCase()==='s'){e.preventDefault();ref.current?.focus();}}
    window.addEventListener('keydown',focus);
    return ()=>window.removeEventListener('keydown',focus);
  },[]);
  const q=query.toLowerCase().trim();
  const choices=catalog.filter(s=>[s.name,s.id,s.description,s.list||''].some(v=>v.toLowerCase().includes(q)))
    .sort((a,b)=>Number(b.id===q)-Number(a.id===q))
    .map(s=>({value:s.id,label:s.name,description:s.description,iconUrl:s.icon,iconAlt:''}));
  const resources=q?catalog.flatMap(s=>rowsFor(db,s.id,region).filter(r=>r.name.toLowerCase().includes(q))
    .map(r=>({value:url(s.id,r.name),label:r.name,description:s.name,iconUrl:s.icon,iconAlt:''}))):[];
  const matches=[...choices,...resources];
  return <div className="search-box" onFocus={done}>
    <Autosuggest ref={ref} ariaLabel="Search services and resources" placeholder="Search" value={query}
      filteringType="manual" options={matches} empty="No results" clearAriaLabel="Clear search"
      onChange={e=>setQuery(e.detail.value)} onSelect={e=>{
        const value=e.detail.selectedOption?.value;
        const match=matches.find(o=>o.value===value)||matches[0];
        if(match){if(match.value.startsWith('#'))location.hash=match.value;else go(match.value);setQuery('');}
      }}/>
    {!query&&<kbd>[Alt+S]</kbd>}
  </div>;
}

function Preferences() {
  const {dark,setDark,compact,setCompact}=useConsole();
  return <SpaceBetween size="l">
    <Toggle checked={dark} onChange={e=>setDark(e.detail.checked)}>Dark mode</Toggle>
    <Toggle checked={compact} onChange={e=>setCompact(e.detail.checked)}>Compact density</Toggle>
    <Box color="text-body-secondary">Display settings, favorites, recent services and dashboard layout are saved in this browser.</Box>
  </SpaceBetween>;
}

function Shell() {
  const {db,region}=useConsole();
  const [lines,setLines]=useState(['CloudShell simulator · '+region,'Enter help for supported commands.']);
  const [input,setInput]=useState('');
  function run(e) {
    e.preventDefault();
    const command=input.trim();
    const commands={
      'aws s3 ls':rowsFor(db,'s3',region).map(b=>b.created+'  '+b.name).join('\n'),
      'aws ec2 describe-instances':JSON.stringify(rowsFor(db,'ec2',region),null,2),
      'aws dynamodb list-tables':rowsFor(db,'dynamodb',region).map(t=>t.name).join('\n'),
      'aws sqs list-queues':rowsFor(db,'sqs',region).map(q=>q.name).join('\n'),
      'aws configure get region':region
    };
    const result=command==='help'?[...Object.keys(commands),'clear'].join('\n'):Object.hasOwn(commands,command)?commands[command]||'No resources':'Unsupported demo command. Type help.';
    setLines(command==='clear'?[]:[...lines,'$ '+command,result]);setInput('');
  }
  return <form className="shell" onSubmit={run}>
    <pre ref={el=>{if(el)el.scrollTop=el.scrollHeight;}}>{lines.join('\n')}</pre>
    <label>$ <input aria-label="Demo command" value={input} autoComplete="off" onChange={e=>setInput(e.target.value)}/></label>
  </form>;
}
const shellConfig={title:'CloudShell · Local simulation',size:'large',content:<Shell/>};

export function Navigation(){
  const {route,region,switchRegion,favorites,open,help,profile,signOut}=useConsole();
  const [menu,setMenu]=useState('');
  const nav=useRef(null);
  useEffect(()=>setMenu(''),[route]);
  useEffect(()=>{
    const click=e=>{if(!nav.current?.contains(e.target))setMenu('');};
    const key=e=>{if(e.key==='Escape')setMenu('');};
    document.addEventListener('pointerdown',click);
    document.addEventListener('keydown',key);
    return ()=>{document.removeEventListener('pointerdown',click);document.removeEventListener('keydown',key);};
  },[]);
  function show(id){setMenu(m=>m===id?'':id);}
  const popup=(config)=>{setMenu('');open(config);};
  const utility=(label,icon,action,cls='')=><button className={'utility '+cls} aria-label={label} title={label} onClick={action}><Icon name={icon} size="medium"/></button>;
  return <div id="console-header" ref={nav}>
    <nav className="global" aria-label="Global navigation">
      <a href="#home" className="brand" aria-label="AWS demo console home" onClick={()=>setMenu('')}>
        <svg width="44" height="30" viewBox="0 0 52 35" aria-hidden="true">
          <text x="2" y="22" fontSize="29" fill="currentColor" fontFamily="Arial,sans-serif" letterSpacing="-1.3">aws</text>
          <path fill="#ff9900" d="M2 24Q22 34 45 25Q46 25 45 27Q25 41 2 25ZM39 24Q44 21 49 23Q50 27 45 31L47 25Q47 23 39 24"/>
        </svg>
      </a>
      {utility('Console assistant','gen-ai',()=>{setMenu('');help('Press Alt+S to search for services and resource names. Use CloudShell for simulated commands.');},'assistant')}
      <span className="divider"/>
      <button className="utility apps" aria-label="Services" title="Services" aria-expanded={menu==='services'} onClick={()=>show('services')}>
        <svg width="18" height="18" aria-hidden="true">{Array.from({length:9},(_,i)=><rect key={i} x={1+i%3*6} y={1+Math.floor(i/3)*6} width="4" height="4" fill="currentColor" rx=".5"/>)}</svg>
      </button>
      <Search done={()=>setMenu('')}/>
      <div className="nav-spacer"/>
      {!profile&&<a href={portalUrl} className="class-link wide">Student login</a>}
      {utility('CloudShell','command-prompt',()=>popup(shellConfig),'wide')}
      {utility('Notifications','notification',()=>show('notifications'),'wide')}
      {utility('Help & support','support',()=>{setMenu('');help();},'wide')}
      {utility('Settings','settings',()=>popup({title:'Console settings',content:<Preferences/>}),'wide')}
      <span className="divider"/>
      <button className="utility selector" aria-label={'Regions ('+regions[region]+')'} onClick={()=>show('regions')} aria-expanded={menu==='regions'}>
        <span className="region-long">{regions[region]}</span><span className="region-short">{region}</span><Icon name="caret-down-filled"/>
      </button>
      <span className="divider"/>
      <button className="utility selector account" onClick={()=>show('account')} aria-expanded={menu==='account'}>
        {profile?<span className="class-name">{profile.name}</span>:<span>Demo</span>}<Icon name="caret-down-filled"/>
      </button>
    </nav>
    {!!favorites.length&&<div className="favorites">{favorites.map(k=><ServiceLink id={k} key={k} small/>)}</div>}
    {menu&&<div className={'popup '+menu}>
      <div className="popup-title"><Header variant="h2">{{services:'Services',regions:'Regions',account:profile?'Classroom account':'Demo account',notifications:'Notifications'}[menu]}</Header>
        <Button variant="icon" ariaLabel="Close menu" iconName="close" onClick={()=>setMenu('')}/></div>
      {menu==='services'&&<Directory menu/>}
      {menu==='regions'&&Object.entries(regions).map(([key,label])=><button key={key} aria-current={key===region} className="menu-item" onClick={()=>{switchRegion(key);setMenu('');}}>{label}<span>{key}</span></button>)}
      {menu==='notifications'&&<SpaceBetween size="m"><StatusIndicator>No active notifications</StatusIndicator><Link href="#health" onFollow={()=>setMenu('')}>AWS Health Dashboard</Link></SpaceBetween>}
      {menu==='account'&&<div onClick={()=>setMenu('')}><p>Stratus Desk · Independent simulation</p>
        {profile?<><b>{profile.name}</b>
          {profile.is_admin&&<a href="#admin" className="menu-item">Student sign-in history</a>}
          <button className="menu-item" onClick={signOut}>Sign out</button></>:
          <a href={portalUrl} className="menu-item">Student login</a>}
        <a className="menu-item" href="#organizations">AWS Organizations</a>
        <a className="menu-item" href="#billing">Billing and Cost Management</a>
        <a className="menu-item" href="#support">Support</a>
        <button className="menu-item" onClick={()=>open({title:'Console settings',content:<Preferences/>})}>Settings</button>
        <button className="menu-item" onClick={()=>open(shellConfig)}>CloudShell</button>
      </div>}
    </div>}
  </div>;
}

export function Footer() {
  const {open,profile,signOut}=useConsole();
  return <footer id="console-footer">
    <button onClick={()=>open(shellConfig)}><Icon name="command-prompt"/> CloudShell</button>
    <a className="optional" href="https://aws.amazon.com/developer/tools/" target="_blank" rel="noreferrer">Agent Toolkit for AWS</a>
    {profile?<button onClick={signOut}>Sign out</button>:<button className="mobile-login" onClick={()=>location.assign(portalUrl)}>Student login</button>}
    <a className="optional" href="https://github.com/adarshislove/aws/issues" target="_blank" rel="noreferrer">Feedback</a>
    <a className="optional" href="https://aws.amazon.com/console/mobile/" target="_blank" rel="noreferrer">Console Mobile App</a>
    <span className="nav-spacer"/>
    <span className="demo-note">Stratus Desk · Unofficial AWS demo</span>
    <button className="optional" onClick={()=>open({title:'Privacy',content:'Simulated resource data stays in this tab. The classroom stores account names and successful sign-in times in Supabase for the instructor. Never enter AWS credentials.'})}>Privacy</button>
    <button className="optional" onClick={()=>open({title:'Terms',content:'Independent educational simulation. AWS service names and icons belong to their respective owners.'})}>Terms</button>
    <button className="optional" onClick={()=>open({title:'Cookie preferences',content:'This app uses local storage for preferences and sets no advertising or analytics cookies.'})}>Cookie preferences</button>
  </footer>;
}
