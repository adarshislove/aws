import { useState } from 'react';
import { Board, BoardItem } from '@cloudscape-design/board-components';
import {
  BarChart, Box, Button, ButtonDropdown, ColumnLayout, Container, Header, Link, Pagination,
  SpaceBetween, StatusIndicator, Table, Tabs
} from '@cloudscape-design/components';
import { useConsole, useCreate, usePreference } from './state';
import { rowsFor, services, url } from './catalog';
import { ServiceLink } from './Navigation';

const aws='https://aws.amazon.com/';
const feedback='https://github.com/adarshislove/aws/issues';
const months=Array.from({length:6},(_,i)=>{
  const date=new Date();
  return new Date(date.getFullYear(),date.getMonth()-5+i,1).toLocaleString('en-US',{month:'short'});
});
const money=n=>'$'+n.toFixed(2);
const costs=[
  ['EC2','#42b4ff',[23,29,30,37,42,29.47]],
  ['S3','#a991ff',[13,14,19,17,21,13.58]],
  ['RDS','#34c9bc',[11,12,14,14,15,10.92]],
  ['Lambda','#f4a340',[4,7,8,9,11,7.35]],
  ['Others','#df78bb',[6,5,7,6,5,3.21]]
].map(([title,color,values])=>({type:'bar',title,color,valueFormatter:money,data:values.map((y,i)=>({x:months[i],y}))}));
const current=costs.reduce((sum,s)=>sum+s.data.at(-1).y,0);

function Metric({label,children,description}) {
  return <div><Box variant="awsui-key-label">{label}</Box><Box variant="h2" fontWeight="normal">{children}</Box>
    {description&&<Box color="text-body-secondary">{description}</Box>}</div>;
}
function Cost({full=false}) {
  return <SpaceBetween size="m">
    <div className="metrics">
      <Metric label="Current month">{money(current)}</Metric>
      <Metric label="Forecasted month end">$97.44</Metric>
      <Metric label="Savings opportunities"><Link fontSize="heading-m" href="#billing">$8.16</Link></Metric>
    </div>
    <Box variant="h3">Cost breakdown</Box>
    <BarChart ariaLabel="Monthly costs by service in US dollars" height={full?260:150}
      series={costs} xDomain={months} yDomain={[0,100]} stackedBars hideFilter
      i18nStrings={{yTickFormatter:n=>'$'+n,legendAriaLabel:'Services',detailPopoverDismissAriaLabel:'Close'}}/>
  </SpaceBetween>;
}
function Health() {
  return <SpaceBetween size="m">
    {[['Open issues',0,'Past 7 days'],['Scheduled changes',0,'Upcoming and past 7 days'],['Other notifications',1,'Past 7 days']].map(([title,count,time])=>
      <div key={title}><div className="split"><Link href="#health">{title}</Link><strong>{count}</strong></div>
        <Box color="text-body-secondary">{time}</Box></div>)}
  </SpaceBetween>;
}
export function Report({id}) {
  return <SpaceBetween size="l">
    <Header variant="h1" description="Sample account · Simulated data">{services[id].name}</Header>
    {id==='billing'?<>
      <Container header={<Header variant="h2">Cost and usage</Header>}><Cost full/></Container>
      <Table header={<Header variant="h2">Current month by service</Header>} items={costs}
        columnDefinitions={[{header:'Service',cell:s=>s.title},{header:'Cost (USD)',cell:s=>money(s.data.at(-1).y)},
          {header:'Share of total',cell:s=>(s.data.at(-1).y/current*100).toFixed(1)+'%'}]}/>
      <Container header={<Header variant="h2">Savings opportunities</Header>}>Estimated savings of $8.16 per month by downsizing underused <Link href="#ec2">EC2 instances</Link> in the demo.</Container>
    </>:<>
      <Container header={<Header variant="h2">Your account health</Header>}><Health/></Container>
      <Container header={<Header variant="h2">Other notifications</Header>}>
        <StatusIndicator type="info">Scheduled EC2 maintenance completed successfully.</StatusIndicator>
      </Container>
    </>}
  </SpaceBetween>;
}

const tasks=[
  ['amplify','Deploy a full stack web application','Create app','Connect a frontend and backend with AWS Amplify.'],
  ['ec2','Launch a virtual server','Launch instance','Configure and launch a virtual server in the cloud.'],
  ['lightsail','Launch WordPress, an AI agent, or any software','Create an instance','Get started with a preconfigured server.'],
  ['s3','Store and retrieve files','Create bucket','Store your objects in Amazon S3.'],
  ['lambda','Run code without managing servers','Create function','Build an event-driven application.'],
  ['sqs','Send and receive messages','Create queue','Decouple application components.']
];
function GetStarted(){
  const create=useCreate();
  const [page,setPage]=useState(1);
  return <div className="start">
    <div className="pages"><Pagination currentPageIndex={page} pagesCount={2} onChange={e=>setPage(e.detail.currentPageIndex)}
      ariaLabels={{nextPageLabel:'Next page',previousPageLabel:'Previous page',pageLabel:n=>'Page '+n}}/></div>
    {tasks.slice((page-1)*3,page*3).map(([id,title,action,description])=><div className="task" key={id}>
      <div><Link href={url(id)} variant="secondary"><strong>{title}</strong></Link> {id==='amplify'&&<span className="new">New</span>}
        <Box color="text-body-secondary"><b>{services[id].name}</b> · {description}</Box></div>
      <Button onClick={()=>create(id)}>{action}</Button>
    </div>)}
  </div>;
}

const articles=[
  ['Free signup > Agent > Build.','Start building with AI agents on AWS and explore the Free Tier.','free/'],
  ['Accelerated computing on EC2','Explore Amazon EC2 GPU instances for training and running AI models.','ec2/instance-types/accelerated-computing/'],
  ['Build with Amazon Bedrock','Choose a foundation model, customize it, and build generative AI applications.','bedrock/'],
  ['Meet AWS tools for agents','Learn how to deploy, operate, and secure agents at scale.','bedrock/agentcore/']
];
function Explore(){
  return <div className="explore">{articles.map(([title,description,path])=><div key={title}>
    <Link variant="secondary" external href={aws+path}><strong>{title}</strong></Link>
    <Box margin={{top:'xs'}} color="text-body-secondary">{description}</Box>
  </div>)}</div>;
}
const solutions={
  Experiment:[['lambda','Run a serverless function'],['lightsail','Launch a WordPress site']],
  Build:[['amplify','Deploy a full stack app'],['ec2','Launch a Linux server'],['s3','Store files in the cloud'],['api','Create a REST API']],
  Operate:[['cloudwatch','Monitor your resources'],['iam','Manage permissions'],['vpc','Create a private network']],
  'Data and AI':[['dynamodb','Create a NoSQL database'],['rds','Set up a relational database'],['sqs','Queue data for processing'],['sns','Send notifications']]
};
function Solutions(){
  return <Tabs tabs={Object.entries(solutions).map(([name,links])=>({id:name,label:name+' ('+links.length+')',content:
    <SpaceBetween size="m">{links.map(([id,title])=><div key={id}><Link href={url(id)}><strong>{title}</strong></Link>
      <Box color="text-body-secondary">{services[id].description}</Box></div>)}</SpaceBetween>
  }))}/>;
}
function Reading({blog=false}) {
  const links=blog?[['AWS News Blog','blogs/aws/'],['AWS Architecture Blog','blogs/architecture/'],['AWS Compute Blog','blogs/compute/'],['AWS Security Blog','blogs/security/']]:
    [['New on AWS','new/'],['AWS product announcements','about-aws/whats-new/'],['AWS events and webinars','events/'],['Developer resources','developer/']];
  return <SpaceBetween size="l">{links.map(([title,path])=><Link key={path} external href={aws+path}>{title}</Link>)}</SpaceBetween>;
}
function Security(){
  const {region}=useConsole();
  return <SpaceBetween size="l">
    <Box color="text-body-secondary">{region}</Box>
    <ColumnLayout columns={3} variant="text-grid">
      <Metric label="Critical findings">0</Metric><Metric label="High severity">0</Metric><Metric label="Medium severity">2</Metric>
    </ColumnLayout>
    <StatusIndicator type="info">Review permissions for your sample IAM roles.</StatusIndicator>
  </SpaceBetween>;
}
function Applications(){
  const {db,region}=useConsole();
  return <Table variant="embedded" items={rowsFor(db,'applications',region)}
    empty="No applications in this Region" columnDefinitions={[
      {header:'Name',cell:r=><Link href={url('applications',r.name)}>{r.name}</Link>},
      {header:'Description',cell:r=>r.description},{header:'Origin',cell:r=>r.origin}]}/>;
}

const widgets={
  recent:['Recently visited',2,4,'All services','#services'],
  cost:['Cost and usage',2,4,'Cost Management','#billing'],
  start:['Get started',2,4],
  explore:['Explore AWS',2,4],
  solutions:['Solutions',2,4],
  health:['AWS Health',1,3],
  advisor:['Trusted Advisor',1,4],
  news:['Latest announcements',1,4],
  security:['Security',2,3],
  blog:['Recent AWS blog posts',1,4],
  applications:['Applications',2,4,'View applications','#applications'],
  favorites:['Favorites',2,3,'All services','#services']
};
function widget(id) {
  const [title,columnSpan,rowSpan]=widgets[id];
  return {id,data:{title},columnSpan,rowSpan,definition:{minRowSpan:2,minColumnSpan:1}};
}
const defaults=[
  ['recent',0],['cost',2],['start',0],['explore',2],['solutions',0],
  ['health',2],['advisor',3],['news',2],['security',0],['blog',3]
].map(([id,column])=>({...widget(id),columnOffset:{4:column}}));
const strings={
  liveAnnouncementDndStarted:op=>'Started '+op,
  liveAnnouncementDndItemReordered:({item})=>'Moved '+item.data.title,
  liveAnnouncementDndItemResized:({item})=>'Resized '+item.data.title,
  liveAnnouncementDndItemInserted:({item})=>'Added '+item.data.title,
  liveAnnouncementDndCommitted:op=>'Completed '+op,
  liveAnnouncementDndDiscarded:op=>'Cancelled '+op,
  liveAnnouncementItemRemoved:({item})=>'Removed '+item.data.title
};
const footers={
  start:<><Link href="#services">Browse all services</Link><Link external href={aws+'getting-started/'}>Getting Started Resource Center</Link></>,
  solutions:<Link external href={aws+'solutions/'}>Go to AWS Solutions Library</Link>,
  health:<Link href="#health">Go to AWS Health</Link>,
  advisor:<Link external href={aws+'premiumsupport/technology/trusted-advisor/'}>Explore Trusted Advisor</Link>,
  news:<Link external href={aws+'about-aws/whats-new/'}>View all announcements</Link>,
  blog:<Link external href={aws+'blogs/'}>View all blog posts</Link>,
  security:<Link href="#iam">Go to IAM</Link>
};

export function Dashboard(){
  const {recent,favorites,help,open}=useConsole();
  const [items,setItems]=usePreference('widgets',defaults);
  const available=Object.keys(widgets).filter(id=>!items.some(i=>i.id===id));
  function add(){
    open({title:'Add widgets',content:available.length?<SpaceBetween size="s">
      {available.map(id=><div className="split" key={id}><b>{widgets[id][0]}</b>
        <Button iconName="add-plus" ariaLabel={'Add '+widgets[id][0]} onClick={()=>{setItems(old=>[...old,widget(id)]);open(null);}}>Add</Button></div>)}
    </SpaceBetween>:'All available widgets are on your dashboard.'});
  }
  function reset(){
    open({title:'Reset to default layout',description:'Restore the default widgets, positions and sizes?',action:'Reset',submit:()=>setItems(defaults)});
  }
  const info=title=><Link variant="info" onFollow={()=>help(title==='Cost and usage'?'The chart shows six months of simulated service costs in USD.':title+' · Use the widget menu to remove a widget. Restore it with Add widgets.')}>Info</Link>;
  const serviceList=keys=><div className="recent-list">{keys.map(k=><ServiceLink key={k} id={k}/>)}</div>;
  const contents={
    recent:serviceList(recent),cost:<Cost/>,start:<GetStarted/>,explore:<Explore/>,solutions:<Solutions/>,health:<Health/>,
    advisor:<SpaceBetween size="m"><StatusIndicator>No recommendations</StatusIndicator><Box color="text-body-secondary">There are no active recommendations for your demo account.</Box></SpaceBetween>,
    security:<Security/>,news:<Reading/>,blog:<Reading blog/>,applications:<Applications/>,
    favorites:favorites.length?serviceList(favorites):<>Star services in <Link href="#services">All services</Link> to see them here.</>
  };
  return <SpaceBetween size="m">
    <Header variant="h1" info={<Link variant="info" onFollow={()=>help()}>Info</Link>} actions={
      <SpaceBetween direction="horizontal" size="xs">
        <Button onClick={reset}>Reset to default layout</Button><Button variant="primary" onClick={add}>Add widgets</Button>
      </SpaceBetween>}>Console Home</Header>
    <Board items={items} onItemsChange={e=>setItems(e.detail.items)} i18nStrings={strings}
      empty={<Box textAlign="center">Choose Add widgets to customize Console Home.</Box>}
      renderItem={({id,data:{title}},actions)=>{
        const [,,,action,href]=widgets[id];
        return <BoardItem
          header={<Header variant="h2" counter={id==='solutions'?'(13)':undefined} info={id!=='start'&&info(title)}
            actions={action?<Button href={href}>{action}</Button>:undefined}>{title}</Header>}
          settings={<ButtonDropdown variant="icon" ariaLabel={title+' settings'} expandToViewport
            items={[{id:'remove',text:'Remove'}]} onItemClick={()=>actions.removeItem()}/>}
          i18nStrings={{dragHandleAriaLabel:'Move '+title,resizeHandleAriaLabel:'Resize '+title,dragHandleTooltipText:'Move',resizeHandleTooltipText:'Resize'}}
          footer={footers[id]&&<div className="widget-footer">{footers[id]}</div>}>
          {contents[id]}
        </BoardItem>;
      }}/>
    <div className="split"><span>Want to see another widget? <Link external href={feedback}>Tell us!</Link></span><Button onClick={add}>Add widgets</Button></div>
  </SpaceBetween>;
}
