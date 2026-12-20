import { useState } from 'react';
import { useCollection } from '@cloudscape-design/collection-hooks';
import {
  Box, Button, ColumnLayout, Container, Header, Link, Pagination, SpaceBetween, StatusIndicator,
  Table, TextFilter
} from '@cloudscape-design/components';
import { fields, regions, rowsFor, services, url } from './catalog';
import { useConsole, useCreate } from './state';

function Collection({title,rows,columns,trackBy,create,onCreate,onDelete,actions,info}) {
  const {items,filteredItemsCount,collectionProps,filterProps,paginationProps,actions:collection}=useCollection(rows,{
    filtering:{empty:<Box textAlign="center">No {title.toLowerCase()} to display.</Box>,
      noMatch:<Box textAlign="center">No matches. <Link onFollow={()=>collection.setFiltering('')}>Clear filter</Link></Box>},
    sorting:{},selection:{trackBy,keepSelection:false},pagination:{pageSize:10}
  });
  const selected=collectionProps.selectedItems[0];
  const row=selected&&rows.find(r=>r[trackBy]===selected[trackBy]);
  return <Table {...collectionProps} trackBy={trackBy} selectionType="single" items={items}
    columnDefinitions={columns} wrapLines={['Items','Messages','Objects'].includes(title)} resizableColumns
    ariaLabels={{selectionGroupLabel:title,itemSelectionLabel:(_,item)=>'Select '+item[trackBy],tableLabel:title}}
    header={<Header variant="h2" info={info} counter={'('+(row?'1/':'')+rows.length+')'} actions={
      <SpaceBetween size="xs" direction="horizontal">
        {actions?.(row)}
        <Button disabled={!row} onClick={()=>onDelete(row)}>Delete</Button>
        <Button variant="primary" onClick={onCreate}>{create}</Button>
      </SpaceBetween>}>{title}</Header>}
    filter={<TextFilter {...filterProps} filteringPlaceholder={'Find '+title.toLowerCase()} filteringAriaLabel={'Find '+title.toLowerCase()}
      countText={filterProps.filteringText?filteredItemsCount+' matches':undefined}/>}
    pagination={<Pagination {...paginationProps} ariaLabels={{nextPageLabel:'Next page',previousPageLabel:'Previous page',pageLabel:n=>'Page '+n}}/>}/>;
}

const column=(key,label,show)=>({id:key,header:label,sortingField:key,cell:show||((row)=>row[key])});
const countColumn=(key,label)=>({id:key,header:label,cell:r=>r[key].length,sortingComparator:(a,b)=>a[key].length-b[key].length});
function columnsFor(id,region) {
  const properties=fields[id].map(([k,label])=>column(k,label,k==='zone'?row=>region+row.zone:undefined));
  const extra={
    s3:[column('region','AWS Region',()=>regions[region]),countColumn('objects','Objects')],
    ec2:[column('instanceId','Instance ID')],
    sqs:[countColumn('messages','Messages available')],
    dynamodb:[countColumn('items','Items')],
    lambda:[column('invocations','Invocations')],
    cloudfront:[column('domain','Domain name')],
    api:[column('apiId','API ID')]
  };
  const state=['ec2','lambda','dynamodb','rds','vpc','cloudfront','cloudwatch'].includes(id)?
    [column('state',id==='ec2'?'Instance state':'Status',r=><StatusIndicator type={r.state==='Stopped'?'stopped':'success'}>{r.state}</StatusIndicator>)]:[];
  return [column('name',id==='support'?'Subject':'Name',r=><Link href={url(id,r.name)}>{r.name}</Link>),
    ...(extra[id]||[]),...state,...properties,column('created','Creation date')];
}

function Children({resource,edit}) {
  const {route:{id},open,notify}=useConsole();
  const config={
    s3:['objects','Objects','Add object','name'],
    sqs:['messages','Messages','Send message','id'],
    dynamodb:['items','Items','Create item',resource.key]
  }[id];
  const [key,title,action,trackBy]=config;
  const rows=resource[key];
  const view=(title,body)=>open({title,content:<pre className="payload">{body}</pre>});
  const columns=id==='s3'?[
    column('name','Name',r=><Link onFollow={()=>view(r.name,r.body)}>{r.name}</Link>),
    {id:'size',header:'Size',cell:r=>new Blob([r.body]).size+' B'},
    {id:'class',header:'Storage class',cell:()=>'Standard'}
  ]:id==='sqs'?[
    column('id','Message ID',r=><Link onFollow={()=>view(r.id,r.body)}>{r.id}</Link>),
    column('body','Body')
  ]:[
    column(trackBy,trackBy+' (partition key)',r=><Link onFollow={()=>view('Item details',JSON.stringify(r,null,2))}>{String(r[trackBy])}</Link>),
    {header:'Attributes',cell:r=><code>{JSON.stringify(r)}</code>}
  ];
  function create(){
    const controls=id==='s3'?[['name','Object key'],['body','Object content','area']]:
      id==='sqs'?[['body','Message body','area']]:
      [['body','Item JSON','area',JSON.stringify({[trackBy]:''},null,2),'Include a unique string or number for '+trackBy+'.']];
    open({title:action,action,fields:controls,submit:({name,body})=>{
      let item;
      if(id==='dynamodb'){
        try {item=JSON.parse(body);}catch{return 'Enter valid JSON.';}
        if(!item||Array.isArray(item)||typeof item!=='object'||!Object.hasOwn(item,trackBy)||
          !['number','string'].includes(typeof item[trackBy])||!String(item[trackBy]).trim())return 'Provide a value for '+trackBy+'.';
        if(rows.some(r=>r[trackBy]===item[trackBy]))return 'This partition key already exists.';
      }else if(id==='sqs')item={id:'m-'+crypto.randomUUID().slice(0,8),body};
      else item={name:name.trim(),body};
      edit(r=>{
        const index=r[key].findIndex(i=>i[trackBy]===item[trackBy]);
        if(index<0)r[key].push(item);
        else r[key][index]=item;
      });
      notify(id==='s3'?'Object saved.':id==='sqs'?'Message sent.':'Item created.');
    }});
  }
  function remove(item){
    open({title:'Delete '+key.slice(0,-1),description:'Delete '+item[trackBy]+' from '+resource.name+'?',action:'Delete',submit:()=>{
      edit(r=>{r[key]=r[key].filter(i=>i[trackBy]!==item[trackBy]);});
      notify('Deleted '+item[trackBy]+'.');
    }});
  }
  function poll(){
    edit(r=>r.messages.shift());
    view('Received message',rows[0].body);
  }
  return <Collection title={title} rows={rows} columns={columns} trackBy={trackBy} create={action} onCreate={create} onDelete={remove}
    actions={id==='sqs'?()=><Button disabled={!rows.length} onClick={poll}>Poll for message</Button>:undefined}/>;
}

export default function Resources() {
  const {region,db,change,open,notify,help,go,route:{id,name}}=useConsole();
  const create=useCreate();
  const service=services[id];
  const rows=rowsFor(db,id,region);
  const resource=rows.find(r=>r.name===name);
  const columns=columnsFor(id,region);
  const [result,setResult]=useState(null);
  function edit(row,fn) {
    change(id,list=>fn(list.find(r=>r.name===row.name)));
  }
  function remove(row) {
    if(row.objects?.length) return open({title:'Bucket is not empty',description:'Delete all objects before deleting this bucket.'});
    open({title:'Delete '+service.kind,description:'Delete '+row.name+' and its contents from this demo?',action:'Delete',submit:()=>{
      change(id,list=>list.splice(list.findIndex(r=>r.name===row.name),1));
      if(name)go(id);
      notify('Deleted '+row.name+'.');
    }});
  }
  function test(row) {
    open({title:'Test function',description:'Simulate an invocation and return the event as JSON.',action:'Test',
      fields:[['event','Event JSON','area','{\n  "message": "Hello"\n}']],submit:({event})=>{
        let payload;
        try {payload=JSON.parse(event);}catch{return 'Enter valid JSON.';}
        edit(row,r=>r.invocations++);
        setResult({function:row.name,statusCode:200,body:payload});
        notify('Test invocation succeeded.');
      }});
  }
  function actions(row){
    if(id==='ec2'){
      const running=row?.state==='Running';
      return <Button disabled={!row} onClick={()=>{
        edit(row,r=>{r.state=running?'Stopped':'Running';});
        notify((running?'Stopped ':'Started ')+row.name+'.');
      }}>{running?'Stop instance':'Start instance'}</Button>;
    }
    if(id==='lambda')return <Button disabled={!row} onClick={()=>test(row)}>Test</Button>;
    return null;
  }
  const output=result&&<Container header={<Header variant="h2">Execution result</Header>}><pre className="payload">{JSON.stringify(result,null,2)}</pre></Container>;
  if(!name)return <SpaceBetween size="l">
    <Header variant="h1" description={service.description+' · '+(service.global?'Global':regions[region])}>{service.name}</Header>
    <Collection title={service.list} rows={rows} columns={columns} trackBy="name" actions={actions}
      info={<Link variant="info" onFollow={()=>help()}>Info</Link>}
      create={id==='ec2'?'Launch instance':'Create '+service.kind} onCreate={()=>create(id)} onDelete={remove}/>
    {output}
  </SpaceBetween>;
  if(!resource)return <Box textAlign="center" padding="xl">Resource unavailable in this demo. <Link href={url(id)}>Return to {service.list}</Link></Box>;
  return <SpaceBetween size="l">
    <Header variant="h1" description={service.name+' · '+(service.global?'Global':region)}
      actions={<SpaceBetween direction="horizontal" size="xs">{actions(resource)}<Button onClick={()=>remove(resource)}>Delete</Button></SpaceBetween>}>{name}</Header>
    <Container header={<Header variant="h2">Summary</Header>}>
      <ColumnLayout columns={3} variant="text-grid">{columns.slice(1).map(c=>
        <div key={c.id}><Box variant="awsui-key-label">{c.header}</Box>{c.cell(resource)}</div>)}</ColumnLayout>
    </Container>
    {['s3','sqs','dynamodb'].includes(id)&&<Children resource={resource} edit={fn=>edit(resource,fn)}/>}
    {output}
  </SpaceBetween>;
}
