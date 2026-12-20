import { createContext, useContext, useEffect, useState } from 'react';
import { Box, Button, Form, FormField, Input, Modal, Select, SpaceBetween, Textarea } from '@cloudscape-design/components';
import { fields, makeResource, services, rowsFor } from './catalog';

export const ConsoleContext = createContext(null);
export const PreferenceOwner = createContext(null);
export const useConsole = () => useContext(ConsoleContext);
export function usePreference(key, initial) {
  const owner = useContext(PreferenceOwner);
  const storageKey = 'stratus.2.' + (owner ? owner + '.' : '') + key;
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey)) ?? initial; }
    catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(storageKey,JSON.stringify(value)); } catch { /* private browsing */ }
  },[storageKey,value]);
  return [value,setValue];
}

export function useCreate() {
  const {open,db,change,region,notify,go} = useConsole();
  return (id) => {
    const {kind,name} = services[id];
    const title = id==='ec2' ? 'Launch instance' : 'Create ' + kind;
    open({
      title, action: title, description: name + ' · ' + (services[id].global ? 'Global' : region) + ' · Local simulation',
      fields: [['name',kind==='case'?'Subject':kind[0].toUpperCase()+kind.slice(1)+' name'], ...fields[id]],
      submit: ({name:input,...values}) => {
        const label = input.trim();
        if(!label || label.length>128) return 'Enter a name of up to 128 characters.';
        if(id==='s3' && (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(label) || label.includes('..') || /^\d+\.\d+\.\d+\.\d+$/.test(label))) return 'Use 3–63 lowercase letters, numbers, periods or hyphens. Start and end with a letter or number.';
        if(['sqs','sns'].includes(id) && !/^[A-Za-z0-9_-]{1,75}$/.test(label)) return 'Use up to 75 letters, numbers, underscores or hyphens. The FIFO suffix is added automatically.';
        if(id==='vpc' && !/^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\/(?:1[6-9]|2[0-8])$/.test(values.cidr)) return 'Enter an IPv4 network with a prefix from /16 to /28.';
        if(id==='cloudwatch' && !Number.isFinite(Number(values.threshold))) return 'Enter a numeric threshold.';
        const finalName = label + (values.type==='FIFO'?'.fifo':'');
        if(rowsFor(db,id,region).some(r=>r.name===finalName)) return 'A resource with this name already exists.';
        const row=makeResource(id, finalName, values);
        change(id, rows=>rows.push(row));
        go(id);
        notify((id==='ec2'?'Launched ':'Created ')+finalName+' in this demo.');
      }
    });
  };
}

export function Dialog({config,close}) {
  const {title,description,fields=[],action,submit,content,size} = config;
  const [values,setValues]=useState(()=>Object.fromEntries(fields.map(([k,,options,v])=>[k,v??(Array.isArray(options)?options[0]:'')])));
  const [error,setError]=useState('');
  const save = () => {
    if(fields.some(([k])=>!values[k].trim())) return setError('Complete all fields.');
    const result=submit?.(values);
    if(typeof result==='string') setError(result);
    else close();
  };
  return <Modal visible header={title} size={size} onDismiss={close} closeAriaLabel="Close"
    footer={<Box float="right"><SpaceBetween direction="horizontal" size="xs">
      <Button variant={action?'link':'normal'} onClick={close}>{action?'Cancel':'Close'}</Button>
      {action && <Button variant="primary" onClick={save}>{action}</Button>}
    </SpaceBetween></Box>}>
    <Form errorText={error}><SpaceBetween size="m">
      {description && <Box color="text-body-secondary">{description}</Box>}
      {content}
      {fields.map(([key,label,options,,hint])=>{
        const update=value=>{setError('');setValues(v=>({...v,[key]:value}));};
        const props={value:values[key],onChange:e=>update(e.detail.value)};
        return <FormField key={key} label={label} description={hint}>
          {Array.isArray(options) ? <Select selectedOption={{label:values[key],value:values[key]}} options={options.map(s=>({label:s,value:s}))} onChange={e=>update(e.detail.selectedOption.value)}/> :
            options==='area'?<Textarea rows={6} {...props}/> : <Input {...props} onKeyDown={e=>{if(e.detail.key==='Enter')save();}}/>}
        </FormField>;
      })}
    </SpaceBetween></Form>
  </Modal>;
}
