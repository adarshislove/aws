import ec2 from 'aws-icons/icons/architecture-service/AmazonEC2.svg';
import s3 from 'aws-icons/icons/architecture-service/AmazonSimpleStorageService.svg';
import lambda from 'aws-icons/icons/architecture-service/AWSLambda.svg';
import rds from 'aws-icons/icons/architecture-service/AmazonRDS.svg';
import dynamo from 'aws-icons/icons/architecture-service/AmazonDynamoDB.svg';
import sqs from 'aws-icons/icons/architecture-service/AmazonSimpleQueueService.svg';
import sns from 'aws-icons/icons/architecture-service/AmazonSimpleNotificationService.svg';
import iam from 'aws-icons/icons/architecture-service/AWSIdentityandAccessManagement.svg';
import vpc from 'aws-icons/icons/architecture-service/AmazonVirtualPrivateCloud.svg';
import cdn from 'aws-icons/icons/architecture-service/AmazonCloudFront.svg';
import route from 'aws-icons/icons/architecture-service/AmazonRoute53.svg';
import watch from 'aws-icons/icons/architecture-service/AmazonCloudWatch.svg';
import billing from 'aws-icons/icons/architecture-service/AWSCostExplorer.svg';
import health from 'aws-icons/icons/architecture-service/AWSHealthDashboard.svg';
import apps from 'aws-icons/icons/architecture-service/AWSManagementConsole.svg';
import api from 'aws-icons/icons/architecture-service/AmazonAPIGateway.svg';
import org from 'aws-icons/icons/architecture-service/AWSOrganizations.svg';
import support from 'aws-icons/icons/architecture-service/AWSSupport.svg';
import lightsail from 'aws-icons/icons/architecture-service/AmazonLightsail.svg';
import amplify from 'aws-icons/icons/architecture-service/AWSAmplify.svg';

export const regions = {
  'us-east-1': 'US East (N. Virginia)', 'us-east-2': 'US East (Ohio)',
  'us-west-1': 'US West (N. California)', 'us-west-2': 'US West (Oregon)',
  'ap-south-1': 'Asia Pacific (Mumbai)', 'ap-south-2': 'Asia Pacific (Hyderabad)',
  'ap-northeast-1': 'Asia Pacific (Tokyo)', 'ap-southeast-1': 'Asia Pacific (Singapore)',
  'ap-southeast-2': 'Asia Pacific (Sydney)', 'eu-west-1': 'Europe (Ireland)',
  'eu-west-2': 'Europe (London)', 'eu-central-1': 'Europe (Frankfurt)',
  'ca-central-1': 'Canada (Central)', 'sa-east-1': 'South America (São Paulo)'
};

const config = [
  ['organizations','AWS Organizations',org,'Management & Governance','Organize accounts','AWS accounts','account'],
  ['support','Support',support,'Customer Enablement','View demo support cases','Support cases','case'],
  ['lightsail','Lightsail',lightsail,'Compute','Virtual private servers','Instances','instance'],
  ['amplify','AWS Amplify',amplify,'Front-end Web & Mobile','Build web applications','Apps','app'],
  ['ec2','EC2',ec2,'Compute','Virtual servers in the cloud','Instances','instance'],
  ['lambda','Lambda',lambda,'Compute','Run code without managing servers','Functions','function'],
  ['s3','S3',s3,'Storage','Scalable object storage','General purpose buckets','bucket'],
  ['rds','Aurora and RDS',rds,'Database','Managed relational databases','Databases','database'],
  ['dynamodb','DynamoDB',dynamo,'Database','Serverless NoSQL database','Tables','table'],
  ['vpc','VPC',vpc,'Networking & Content Delivery','Isolated cloud networks','Your VPCs','VPC'],
  ['cloudfront','CloudFront',cdn,'Networking & Content Delivery','Global content delivery network','Distributions','distribution'],
  ['route53','Route 53',route,'Networking & Content Delivery','Domain name system and traffic routing','Hosted zones','hosted zone'],
  ['api','API Gateway',api,'Networking & Content Delivery','Publish and monitor APIs','APIs','API'],
  ['iam','IAM',iam,'Security, Identity & Compliance','Identity and Access Management','Roles','role'],
  ['sqs','Simple Queue Service',sqs,'Application Integration','SQS message queues','Queues','queue'],
  ['sns','Simple Notification Service',sns,'Application Integration','SNS messaging and notifications','Topics','topic'],
  ['cloudwatch','CloudWatch',watch,'Management & Governance','Monitor resources and applications','Alarms','alarm'],
  ['applications','myApplications',apps,'Management & Governance','Group resources by application','Applications','application'],
  ['health','AWS Health',health,'Management & Governance','Service health and scheduled events'],
  ['billing','Billing and Cost Management',billing,'Cloud Financial Management','Explore costs and usage']
];

export const services = Object.fromEntries(config.map(([id,name,icon,category,description,list,kind]) =>
  [id, { id, name, icon, category, description, list, kind, global: ['cloudfront','route53','iam','billing','health','organizations','support'].includes(id) }]));
export const initialRecent = ['billing','organizations','support'];
export const initialFavorites = [];
export const defaultRegion = 'ap-southeast-2';
export const url = (service, name) => '#' + service + (name ? '/' + encodeURIComponent(name) : '');
export const regionKey = (id, region) => services[id].global ? 'global' : region;
export const rowsFor = (db, id, region) => db[regionKey(id,region)]?.[id] ?? [];
export const today = () => new Date().toISOString().slice(0,10);

export const fields = {
  organizations: [['unit','Organizational unit',['Root','Production','Development']]],
  support: [['category','Category',['Technical','Billing','Account']],['description','Case summary (local demo only)']],
  lightsail: [['image','Blueprint',['WordPress','Ubuntu','Node.js']],['size','Memory',['1 GB','2 GB','4 GB']]],
  amplify: [['framework','Framework',['React','Next.js','Vue']],['branch','Branch',null,'main']],
  applications: [['description', 'Description'], ['origin', 'Origin', ['myApplications','AppRegistry']]],
  ec2: [['type','Instance type',['t3.micro','t3.small','t3.medium','t2.micro','m5.large','c6i.large']],
        ['image','Amazon Machine Image (AMI)',['Amazon Linux 2023','Ubuntu Server 24.04 LTS','Windows Server 2022']],
        ['zone','Availability Zone',['a','b','c']]],
  s3: [['versioning','Bucket Versioning',['Disabled','Enabled']]],
  lambda: [['runtime','Runtime',['Node.js 22.x','Python 3.13','Java 21','Ruby 3.3']],['arch','Architecture',['x86_64','arm64']]],
  dynamodb: [['key','Partition key',null,'id'],['capacity','Capacity mode',['On-demand','Provisioned']]],
  sqs: [['type','Type',['Standard','FIFO']]],
  rds: [['engine','Engine',['PostgreSQL','MySQL','MariaDB','Aurora MySQL']],['type','DB instance class',['db.t3.micro','db.t4g.small','db.m5.large']]],
  iam: [['trust','Trusted entity',['EC2','Lambda','ECS','CloudFormation']],['policy','Permissions policy',['ReadOnlyAccess','AmazonS3ReadOnlyAccess','CloudWatchReadOnlyAccess']]],
  vpc: [['cidr','IPv4 CIDR block',null,'10.0.0.0/16'],['tenancy','Tenancy',['Default','Dedicated']]],
  cloudfront: [['origin','Origin domain'],['protocol','Viewer protocol policy',['Redirect HTTP to HTTPS','HTTPS only']]],
  route53: [['type','Type',['Public hosted zone','Private hosted zone']]],
  cloudwatch: [['metric','Metric',['CPUUtilization','Invocations','Errors','RequestCount']],['threshold','Threshold',null,'80']],
  sns: [['type','Type',['Standard','FIFO']]],
  api: [['protocol','Protocol',['HTTP','REST','WebSocket']],['stage','Stage',null,'prod']]
};

export function makeResource(id, name, values) {
  const key = crypto.randomUUID().replaceAll('-', '');
  const row = { name, created: today(), ...values };
  switch(id) {
    case 'ec2': return {...row, instanceId:'i-'+key.slice(0,17), state:'Running'};
    case 's3': return {...row, objects:[]};
    case 'dynamodb': return {...row, items:[], state:'Active'};
    case 'sqs': return {...row, messages:[]};
    case 'lambda': return {...row, state:'Active', invocations:0};
    case 'rds': case 'vpc': return {...row,state:'Available'};
    case 'cloudfront': return {...row,domain:'d'+key.slice(0,12)+'.example.com', state:'Enabled'};
    case 'cloudwatch': return {...row,state:'OK'};
    case 'api': return {...row,apiId:key.slice(0,10)};
    default: return row;
  }
}

export function seed() {
  const data = {
    [defaultRegion]: {
      amplify: [['storefront','React','main']],
      lightsail: [['my-blog','WordPress','2 GB']],
      applications: [['storefront','Customer web app','myApplications'],['order-service','Order processing','AppRegistry'],['analytics','Usage reports','myApplications']],
      ec2: [['web-server-01','t3.micro','Amazon Linux 2023','a'],['orders-api','t3.small','Ubuntu Server 24.04 LTS','b'],['dev-worker','t3.medium','Amazon Linux 2023','c']],
      lambda: [['process-orders','Python 3.13','arm64'],['resize-images','Node.js 22.x','x86_64']],
      s3: [['demo-assets','Enabled'],['app-logs','Disabled']],
      dynamodb: [['Orders','orderId','On-demand'],['Users','userId','On-demand']],
      sqs: [['email-jobs','Standard'],['order-events','Standard']],
      sns: [['order-alerts','Standard'],['system-health','Standard']],
      cloudwatch: [['High-CPU-web','CPUUtilization','80'],['Order-errors','Errors','5']],
      api: [['orders-api','HTTP','prod'],['inventory','REST','dev']],
      vpc: [['default','172.31.0.0/16','Default'],['storefront','10.0.0.0/16','Default']],
      rds: [['storefront-db','PostgreSQL','db.t3.micro'],['reporting','MySQL','db.t4g.small']]
    },
    'us-west-2': { applications: [['backup','Archive and recovery','myApplications']], s3:[['west-backup','Enabled']] },
    global: {
      organizations: [['Demo account','Root'],['Sandbox','Development']],
      support: [],
      iam: [['WebServerRole','EC2','AmazonS3ReadOnlyAccess'],['OrderMonitor','Lambda','CloudWatchReadOnlyAccess']],
      route53: [['store.example.com','Public hosted zone'],['internal.example.com','Private hosted zone']],
      cloudfront: [['storefront-cdn','store.example.com','Redirect HTTP to HTTPS']]
    }
  };
  for (const group of Object.values(data)) {
    for (const [id,rows] of Object.entries(group)) {
      group[id] = rows.map(([name,...values], index)=> ({
        ...makeResource(id, name, Object.fromEntries(fields[id].map(([key],i)=>[key,values[i]]))),
        created:['2026-03-02','2026-05-18','2026-06-01'][index]
      }));
    }
  }
  const us = data[defaultRegion];
  us.ec2[2].state='Stopped';
  us.s3[0].objects = [{name:'logo.svg',body:'<svg>…</svg>'},{name:'readme.txt',body:'Static files for the demo site.'}];
  us.s3[1].objects = [{name:'2026-05-18.log',body:'INFO service started'}];
  us.dynamodb[0].items = [{orderId:'o-1001',customer:'Asha',total:42.5},{orderId:'o-1002',customer:'Ravi',total:18}];
  us.dynamodb[1].items = [{userId:'u-1',name:'Asha',plan:'pro'}];
  us.sqs[0].messages=[{id:'m-1',body:'welcome email for u-1'}];
  return data;
}
