export const STATUS = ['Received', 'Diagnosing', 'Awaiting approval', 'Repairing', 'Ready', 'Collected'];
export const PRIORITY = ['Normal', 'High', 'Urgent'];
export const DEVICE = ['Laptop', 'Desktop', 'Phone', 'Printer', 'Other'];
export const MAX_JOBS = 100;
export const money = cents => new Intl.NumberFormat('en-LK', {style:'currency', currency:'LKR', maximumFractionDigits:2}).format(cents / 100);
export function parsePrice(value) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(String(value).trim())) throw new Error('Enter a valid estimate, with up to two decimal places.');
  const [whole, fraction = ''] = String(value).trim().split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
const text = (value, min, max, label) => {
  const result = String(value ?? '').trim();
  if (result.length < min || result.length > max) throw new Error(`${label} must contain ${min}–${max} characters.`);
  return result;
};
const choice = (value, list, label) => {
  if (!list.includes(value)) throw new Error(`Choose a valid ${label}.`);
  return value;
};
const iso = time => new Date(time).toISOString();
export function createSeed(now = Date.now()) {
  const samples = [
    ['Aster Studio','Laptop','Dell Inspiron 15','Battery drains quickly and laptop gets hot.','Received','High',0,'Maya'],
    ['Demo Customer 02','Phone','Samsung Galaxy A54','Charging port only works at an angle.','Received','Normal',0,'Unassigned'],
    ['North Paper Co.','Printer','HP LaserJet Pro','Paper jams after printing two pages.','Diagnosing','Normal',0,'Arun'],
    ['Demo Customer 04','Laptop','Lenovo IdeaPad 3','Screen flickers when the lid moves.','Awaiting approval','High',1850000,'Maya'],
    ['Fern Workshop','Desktop','Custom workstation','Desktop will not start after a power cut.','Repairing','Urgent',1250000,'Arun'],
    ['Demo Customer 06','Laptop','ASUS VivoBook 15','Replace the keyboard after liquid damage.','Repairing','Normal',960000,'Maya'],
    ['Orbit Books','Printer','Epson EcoTank L3250','Faded prints and missing colours.','Ready','Normal',450000,'Arun'],
    ['Demo Customer 08','Phone','Apple iPhone 11','Battery replacement and diagnostic check.','Collected','Normal',1450000,'Maya'],
  ];
  return {version:1, jobs:samples.map((row, i) => {
    const [customer,type,device,issue,status,priority,estimate,technician] = row;
    const created = iso(now - (i + 1) * 86400000 + 3600000);
    const events = [{at:created, status:'Received', text:'Device checked in. Initial condition recorded.'}];
    for (let j=1; j<=STATUS.indexOf(status); j++) events.push({at:iso(now-(i+1)*3600000+(j*60000)),status:STATUS[j],text:STATUS[j]==='Awaiting approval'?'Repair estimate is ready for review.':STATUS[j]==='Repairing'?'Repair authorised. Work is in progress.':STATUS[j]==='Ready'?'Final checks passed. Ready for pickup.':STATUS[j]==='Collected'?'Device collected. Demo repair closed.':'Technician is checking the reported issue.'});
    return {id:`demo-${i+1}`,token:`sample-${i+1}`,number:`LSC-${String(1041+i).padStart(4,'0')}`,customer,type,device,issue,status,priority,estimate,technician,email:`customer${i+1}@example.test`,accessories:'Device only',condition:'Normal wear; no visible external damage.',notes:'Fictional demonstration record.',created,updated:events.at(-1).at,approved:STATUS.indexOf(status)>=3,events};
  })};
}
export function validateState(state) {
  if (state?.version !== 1 || !Array.isArray(state.jobs) || state.jobs.length > MAX_JOBS) throw new Error('Saved demo data is not compatible.');
  const ids = new Set(), tokens = new Set(), numbers = new Set();
  for (const job of state.jobs) {
    for (const [field,max] of Object.entries({id:80,token:100,number:30,customer:80,device:100,issue:1000,technician:80,email:120,accessories:300,condition:500,notes:2000})) text(job[field],field==='email'||field==='notes'||field==='accessories'?0:1,max,field);
    choice(job.status,STATUS,'status'); choice(job.priority,PRIORITY,'priority'); choice(job.type,DEVICE,'device');
    if (!Number.isSafeInteger(job.estimate) || job.estimate<0 || job.estimate>999999999 || typeof job.approved!=='boolean') throw new Error('Invalid saved estimate.');
    if (![job.created,job.updated].every(value=> typeof value==='string' && Number.isFinite(Date.parse(value)))) throw new Error('Invalid saved date.');
    if (!Array.isArray(job.events) || job.events.length>100) throw new Error('Invalid repair timeline.');
    for (const event of job.events) {
      text(event.text,1,500,'Update'); choice(event.status,STATUS,'status');
      if (!Number.isFinite(Date.parse(event.at))) throw new Error('Invalid update date.');
    }
    if(ids.has(job.id)||tokens.has(job.token)||numbers.has(job.number)) throw new Error('Duplicate saved repair.');
    ids.add(job.id);tokens.add(job.token);numbers.add(job.number);
  }
  return state;
}
export function addJob(state, input, uuid, now = Date.now()) {
  if(state.jobs.length >= MAX_JOBS) throw new Error('The demo holds up to 100 repairs. Reset it to start fresh.');
  if(state.jobs.some(j=>j.id===uuid||j.token===uuid)) throw new Error('This repair was already saved.');
  const email=text(input.email,0,120,'Email');
  if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid fictional email or leave it blank.');
  const created=iso(now);
  const job={id:uuid,token:uuid,number:`LSC-${Math.max(1040,...state.jobs.map(j=>Number(j.number.split('-')[1])||0))+1}`,customer:text(input.customer,2,80,'Customer'),type:choice(input.type,DEVICE,'device type'),device:text(input.device,2,100,'Device model'),issue:text(input.issue,5,1000,'Issue description'),priority:choice(input.priority,PRIORITY,'priority'),email,accessories:text(input.accessories,0,300,'Accessories'),condition:text(input.condition,2,500,'Device condition'),technician:choice(input.technician,['Unassigned','Maya','Arun'],'technician'),estimate:parsePrice(input.estimate||'0'),status:'Received',approved:false,notes:'',created,updated:created,events:[{at:created,status:'Received',text:'Device checked in. Initial condition recorded.'}]};
  state.jobs.unshift(job); return job;
}
export function updateJob(job,input,now=Date.now()) {
  if(job.status==='Collected') throw new Error('This repair is closed. Start a new intake for further work.');
  const status=choice(input.status,STATUS,'status');
  const current=STATUS.indexOf(job.status), next=STATUS.indexOf(status);
  if(next<current||next>current+1) throw new Error('Move the repair forward one stage at a time.');
  if(job.status==='Awaiting approval' && status==='Repairing' && !job.approved) throw new Error('Approve the quotation in Customer view before starting the repair.');
  const estimate=parsePrice(input.estimate);
  if(next>=2 && estimate===0) throw new Error('Add an estimate greater than zero before requesting approval.');
  if(job.approved && estimate!==job.estimate) throw new Error('The approved estimate is locked in this demo.');
  const technician=choice(input.technician,['Unassigned','Maya','Arun'],'technician');
  const notes=text(input.notes,0,2000,'Internal notes');
  const message=text(input.message,0,500,'Customer update');
  if(job.events.length>=100) throw new Error('This demo repair has reached its update limit.');
  Object.assign(job,{status,estimate,technician,notes,updated:iso(now)});
  if(status!==STATUS[current]||message)job.events.push({at:job.updated,status,text:message||({Diagnosing:'Technician is checking the reported issue.','Awaiting approval':'Your repair estimate is ready. Review it below.',Repairing:'Repair authorised. Work is in progress.',Ready:'Final checks passed. Your device is ready for pickup.',Collected:'Device collected. Thank you.'}[status]||'Repair information updated.')});
  return job;
}
export function approveQuote(job,now=Date.now()) {
  if(job.status!=='Awaiting approval'||job.approved||job.estimate<=0) throw new Error('There is no quotation awaiting approval.');
  if(job.events.length>=100) throw new Error('This demo repair has reached its update limit.');
  job.approved=true;job.updated=iso(now);job.events.push({at:job.updated,status:job.status,text:'Customer approved the repair estimate in the demo.'});
  return job;
}
