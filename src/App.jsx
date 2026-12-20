import { useEffect, useLayoutEffect, useState } from 'react';
import {
  AppLayoutToolbar as AppLayout, BreadcrumbGroup, Flashbar, HelpPanel, Link, SideNavigation, SpaceBetween
} from '@cloudscape-design/components';
import { applyMode, applyDensity, Mode, Density } from '@cloudscape-design/global-styles';
import { defaultRegion, initialFavorites, initialRecent, regionKey, regions, seed, services, url } from './catalog';
import { ConsoleContext, Dialog, PreferenceOwner, usePreference } from './state';
import './console.css';
import { Navigation, Footer, Directory } from './Navigation';
import { Dashboard, Report } from './Dashboard';
import Resources from './Resources';

function readRoute() {
  const [id, name] = location.hash.slice(1).split('/');
  try {
    if (Object.hasOwn(services,id)) return { id, name: name && decodeURIComponent(name) };
  } catch { /* malformed fragment */ }
  return { id: id==='services' ? 'services' : 'home' };
}

export default function App({profile, signOut}) {
  return <PreferenceOwner.Provider value={profile?.id}>
    <Console profile={profile} signOut={signOut}/>
  </PreferenceOwner.Provider>;
}

function Console({profile,signOut}) {
  const [route,setRoute]=useState(readRoute);
  const {id,name}=route;
  const service=services[id];
  const [db,setDb]=useState(seed);
  const [region,setRegion]=usePreference('region',defaultRegion);
  const [favorites,setFavorites]=usePreference('favorites',initialFavorites);
  const [recent,setRecent]=usePreference('recent',initialRecent);
  const [dark,setDark]=usePreference('dark',true);
  const [compact,setCompact]=usePreference('compact',false);
  const [modal,open]=useState(null);
  const [tools,setTools]=useState(false);
  const [info,setInfo]=useState('');
  const [side,setSide]=useState(()=>!!service && innerWidth>1080);
  const [notes,setNotes]=useState([]);
  const title=service?.name || (id==='home'?'Console Home':'All services');
  useLayoutEffect(()=>{
    applyMode(dark?Mode.Dark:Mode.Light);
    applyDensity(compact?Density.Compact:Density.Comfortable);
    document.documentElement.style.colorScheme=dark?'dark':'light';
    return ()=>{
      applyMode(Mode.Light);
      applyDensity(Density.Comfortable);
      document.documentElement.style.colorScheme='light';
    };
  },[dark,compact]);
  useEffect(()=>{
    const handle=()=>{setRoute(readRoute());open(null);setTools(false);window.scrollTo(0,0);};
    window.addEventListener('hashchange',handle);
    return ()=>window.removeEventListener('hashchange',handle);
  },[]);
  useEffect(()=>{
    document.title=(name||title)+' | Stratus Desk · AWS Demo';
    if(service) setRecent(old=>[id,...old.filter(k=>k!==id)].slice(0,12));
    setSide(!!service && innerWidth>1080);
  },[id,title,name]);
  function notify(content,type='success') {
    const key=crypto.randomUUID();
    const dismiss=()=>setNotes(old=>old.filter(n=>n.id!==key));
    setNotes(old=>[{id:key,content,type,dismissible:true,onDismiss:dismiss,dismissLabel:'Dismiss'},...old].slice(0,2));
    setTimeout(dismiss,6000);
  }
  function change(key,fn) {
    const scope=regionKey(key,region);
    setDb(prev=>{
      const rows=structuredClone(prev[scope]?.[key]??[]);
      fn(rows);
      return {...prev,[scope]:{...prev[scope],[key]:rows}};
    });
  }
  function go(key,resource) { location.hash=url(key,resource); }
  function switchRegion(value) {
    setRegion(value);
    if(name && !service?.global)go(id);
    notify('Current Region · '+regions[value],'info');
  }
  const help=(text='')=>{setInfo(text);setTools(true);};
  const toggleFavorite=key=>setFavorites(old=>old.includes(key)?old.filter(k=>k!==key):[...old,key]);
  const ctx={db,change,region,switchRegion,favorites,toggleFavorite,recent,dark,setDark,compact,setCompact,
    notify,open,go,help,route,profile,signOut};
  const home={text:'Console Home',href:'#home'}, all={text:'All services',href:'#services'};
  const section={text:title,href:url(id)};
  const links=[home,all].map(item=>({...item,type:'link'}));
  const navLinks=service ? [
    {type:'link',text:service.list||'Overview',href:url(id)},
    ...(name?[{type:'link',text:name,href:url(id,name)}]:[]),
    {type:'divider'}, ...links,
    {type:'section',text:'Recently visited',items:recent.filter(k=>k!==id).map(k=>({type:'link',text:services[k].name,href:url(k)}))}
  ]:links;
  return <ConsoleContext.Provider value={ctx}>
    <Navigation />
    <AppLayout headerSelector="#console-header" footerSelector="#console-footer"
      contentType={id==='home'?'dashboard':'default'} maxContentWidth={2000}
      navigationOpen={side} onNavigationChange={e=>setSide(e.detail.open)}
      navigation={<SideNavigation activeHref={url(id,name)}
        header={service?section:home} items={navLinks} onFollow={()=>{if(innerWidth<=1080)setSide(false);}} />}
      toolsOpen={tools} onToolsChange={e=>{setInfo('');setTools(e.detail.open);}}
      tools={<HelpPanel header={<h2>{title}</h2>}>
        {info && <p>{info}</p>}
        <p>{service?.description||'Use the services menu or search to find a service and view sample resources.'}</p>
        {id==='home'&&<p>Drag widgets to move them or use the lower right handle to resize. Add widgets restores any removed cards.</p>}
        <p>Stratus Desk is an independent AWS console demo. All resource edits are simulated and reset on reload. Only display preferences and recent services are saved locally.</p>
        <Link href="#services">Browse all services</Link>
      </HelpPanel>}
      ariaLabels={{navigation:'Console navigation',navigationToggle:'Open navigation',navigationClose:'Close navigation',tools:'Help',toolsToggle:'Open help',toolsClose:'Close help'}}
      breadcrumbs={id==='home'?undefined:<BreadcrumbGroup ariaLabel="Breadcrumbs" items={[home,section,...(name?[{text:name,href:url(id,name)}]:[])]}/>}
      notifications={<Flashbar items={notes}/>}
      content={<SpaceBetween size="l">
        {id==='home'?<Dashboard/>:id==='services'?<Directory/>:service.list?<Resources key={id+region+name}/>:<Report id={id}/>}
      </SpaceBetween>}/>
    <Footer/>
    {modal && <Dialog config={modal} close={()=>open(null)}/>}
  </ConsoleContext.Provider>;
}
