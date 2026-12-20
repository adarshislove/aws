import { useState } from 'react';
import {
  AppLayout, TopNavigation, SideNavigation, BreadcrumbGroup, ContentLayout, Header, Table, Button,
  SpaceBetween, Modal, Box, Form, FormField, Input, Textarea, Container, ColumnLayout, Flashbar,
  Link, TextFilter, Pagination
} from '@cloudscape-design/components';
import { useCollection } from '@cloudscape-design/collection-hooks';

const seed = () => ({
  buckets: {
    'demo-assets': { created: '2026-03-02', objects: { 'logo.svg': { size: 1240, body: '<svg>…</svg>' }, 'readme.txt': { size: 58, body: 'Static files for the demo site.' } } },
    'app-logs': { created: '2026-05-18', objects: { '2026-05-18.log': { size: 4096, body: 'INFO service started' } } }
  },
  tables: {
    Orders: { key: 'orderId', created: '2026-04-10', items: [{ orderId: 'o-1001', customer: 'Asha', total: 42.5 }, { orderId: 'o-1002', customer: 'Ravi', total: 18 }] },
    Users: { key: 'userId', created: '2026-04-11', items: [{ userId: 'u-1', name: 'Asha', plan: 'pro' }] }
  },
  queues: {
    'email-jobs': { created: '2026-06-01', msgs: [{ id: 'm-1', body: 'welcome email for u-1' }] },
    'order-events': { created: '2026-06-02', msgs: [] }
  }
});

function RT({ title, items, cols, id, empty, create, onCreate, onDelete, actions }) {
  const [sel, setSel] = useState([]);
  const c = useCollection(items, {
    filtering: {
      empty: <Box textAlign="center" padding="l">{empty}</Box>,
      noMatch: <Box textAlign="center" padding="l">No matches found.</Box>
    },
    pagination: { pageSize: 10 }
  });
  return (
    <Table
      {...c.collectionProps}
      variant="container"
      trackBy={id}
      selectionType="multi"
      selectedItems={sel}
      onSelectionChange={(e) => setSel(e.detail.selectedItems)}
      columnDefinitions={cols}
      items={c.items}
      filter={<TextFilter {...c.filterProps} filteringPlaceholder="Find resources" />}
      pagination={<Pagination {...c.paginationProps} />}
      header={
        <Header
          counter={`(${items.length})`}
          actions={
            <SpaceBetween direction="horizontal" size="xs">
              {actions}
              <Button disabled={!sel.length} onClick={() => { onDelete(sel); setSel([]); }}>Delete</Button>
              <Button variant="primary" onClick={onCreate}>{create}</Button>
            </SpaceBetween>
          }
        >
          {title}
        </Header>
      }
    />
  );
}

function FM({ t, fields, ok, fn, onClose }) {
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f.k, f.v || ''])));
  const [err, setErr] = useState('');
  const submit = () => { const e = fn(v); if (e) setErr(e); else onClose(); };
  return (
    <Modal
      visible
      onDismiss={onClose}
      header={t}
      footer={
        <Box float="right">
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={onClose}>Cancel</Button>
            <Button variant="primary" onClick={submit}>{ok}</Button>
          </SpaceBetween>
        </Box>
      }
    >
      <Form errorText={err}>
        <SpaceBetween size="m">
          {fields.map((f) => (
            <FormField key={f.k} label={f.l} description={f.d}>
              {f.area
                ? <Textarea rows={6} value={v[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.detail.value })} />
                : <Input value={v[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.detail.value })} />}
            </FormField>
          ))}
        </SpaceBetween>
      </Form>
    </Modal>
  );
}

export default function App() {
  const [db, setDb] = useState(seed);
  const [r, setR] = useState({ p: 'home' });
  const [fm, setFm] = useState(null);
  const [notes, setNotes] = useState([]);

  const up = (f) => setDb((d) => { const n = structuredClone(d); f(n); return n; });
  const note = (content, type = 'success') => {
    const id = String(Math.random());
    setNotes((n) => [{ id, type, content, dismissible: true, onDismiss: () => setNotes((x) => x.filter((i) => i.id !== id)) }, ...n].slice(0, 3));
  };
  const go = (p, id) => setR({ p, id });
  const follow = (e) => { e.preventDefault(); const [p, id] = e.detail.href.slice(1).split(':'); go(p, id); };
  const open = (t, fields, ok, fn) => setFm({ t, fields, ok, fn });

  const lists = { bucket: 'buckets', table: 'tables', queue: 'queues' };
  const section = lists[r.p] || r.p;
  const names = { home: 'Console home', buckets: 'Buckets', tables: 'Tables', queues: 'Queues' };
  const crumbs = [{ text: 'Stratus Desk', href: '#home' }, ...(r.p === 'home' ? [] : [{ text: names[section], href: '#' + section }]), ...(r.id ? [{ text: r.id, href: `#${r.p}:${r.id}` }] : [])];

  let title = names[r.p] || r.id, desc = '', body;

  if (r.p === 'home') {
    desc = 'A mock console for demos. Data lives in your browser and resets on reload.';
    body = (
      <Container header={<Header variant="h2">Your resources</Header>}>
        <ColumnLayout columns={3} variant="text-grid">
          {[['Buckets', db.buckets, 'buckets'], ['Tables', db.tables, 'tables'], ['Queues', db.queues, 'queues']].map(([l, o, p]) => (
            <div key={l}>
              <Box variant="awsui-key-label">{l}</Box>
              <Box variant="awsui-value-large"><Link variant="awsui-value-large" onFollow={() => go(p)}>{Object.keys(o).length}</Link></Box>
            </div>
          ))}
        </ColumnLayout>
      </Container>
    );
  } else if (r.p === 'buckets') {
    desc = 'Containers for files.';
    body = (
      <RT title="Buckets" id="n" create="Create bucket" empty="No buckets. Create one to start storing files."
        items={Object.entries(db.buckets).map(([n, b]) => ({ n, objs: Object.keys(b.objects).length, created: b.created }))}
        cols={[
          { id: 'n', header: 'Name', cell: (i) => <Link onFollow={() => go('bucket', i.n)}>{i.n}</Link> },
          { id: 'o', header: 'Objects', cell: (i) => i.objs },
          { id: 'c', header: 'Created', cell: (i) => i.created }
        ]}
        onCreate={() => open('Create bucket', [{ k: 'n', l: 'Bucket name', d: '3–63 lowercase letters, numbers, dots or hyphens.' }], 'Create bucket', (v) => {
          if (!/^[a-z0-9][a-z0-9.-]{2,62}$/.test(v.n)) return 'Use 3–63 lowercase letters, numbers, dots or hyphens.';
          if (db.buckets[v.n]) return 'That bucket name is taken.';
          up((d) => { d.buckets[v.n] = { created: new Date().toISOString().slice(0, 10), objects: {} }; }); note('Bucket created');
        })}
        onDelete={(s) => {
          const full = s.find((i) => i.objs);
          if (full) return note(`Empty ${full.n} before deleting it.`, 'error');
          up((d) => s.forEach((i) => delete d.buckets[i.n])); note('Bucket deleted');
        }}
      />
    );
  } else if (r.p === 'bucket' && db.buckets[r.id]) {
    const B = db.buckets[r.id];
    desc = `Created ${B.created}`;
    body = (
      <RT title="Objects" id="n" create="Add object" empty="This bucket is empty. Add an object to see it here."
        items={Object.entries(B.objects).map(([n, o]) => ({ n, size: o.size }))}
        cols={[
          { id: 'n', header: 'Name', cell: (i) => <Link onFollow={() => open('Object: ' + i.n, [{ k: 'b', l: 'Content', area: 1, v: B.objects[i.n].body }], 'Close', () => {})}>{i.n}</Link> },
          { id: 's', header: 'Size', cell: (i) => `${i.size} B` }
        ]}
        onCreate={() => open('Add object', [{ k: 'n', l: 'Object name' }, { k: 'b', l: 'Content', area: 1 }], 'Add object', (v) => {
          if (!v.n) return 'Enter an object name.';
          up((d) => { d.buckets[r.id].objects[v.n] = { size: new Blob([v.b]).size, body: v.b }; }); note('Object added');
        })}
        onDelete={(s) => { up((d) => s.forEach((i) => delete d.buckets[r.id].objects[i.n])); note('Object deleted'); }}
      />
    );
  } else if (r.p === 'tables') {
    desc = 'Key-value storage for app data.';
    body = (
      <RT title="Tables" id="n" create="Create table" empty="No tables. Create one and pick its key."
        items={Object.entries(db.tables).map(([n, t]) => ({ n, key: t.key, count: t.items.length }))}
        cols={[
          { id: 'n', header: 'Name', cell: (i) => <Link onFollow={() => go('table', i.n)}>{i.n}</Link> },
          { id: 'k', header: 'Key', cell: (i) => i.key },
          { id: 'c', header: 'Items', cell: (i) => i.count }
        ]}
        onCreate={() => open('Create table', [{ k: 'n', l: 'Table name' }, { k: 'k', l: 'Key attribute', v: 'id' }], 'Create table', (v) => {
          if (!v.n || !v.k) return 'Enter a table name and a key.';
          if (db.tables[v.n]) return 'That table name is taken.';
          up((d) => { d.tables[v.n] = { key: v.k, created: new Date().toISOString().slice(0, 10), items: [] }; }); note('Table created');
        })}
        onDelete={(s) => { up((d) => s.forEach((i) => delete d.tables[i.n])); note('Table deleted'); }}
      />
    );
  } else if (r.p === 'table' && db.tables[r.id]) {
    const T = db.tables[r.id];
    desc = `Key attribute: ${T.key}`;
    body = (
      <RT title="Items" id="k" create="Create item" empty="No items. Create an item as JSON."
        items={T.items.map((it) => ({ k: String(it[T.key]), json: JSON.stringify(it) }))}
        cols={[{ id: 'k', header: T.key, cell: (i) => i.k }, { id: 'j', header: 'Attributes', cell: (i) => <code>{i.json}</code> }]}
        onCreate={() => open('Create item', [{ k: 'j', l: 'Item as JSON', area: 1, v: `{\n  "${T.key}": ""\n}` }], 'Create item', (v) => {
          let o; try { o = JSON.parse(v.j); } catch { return 'That is not valid JSON.'; }
          if (!o[T.key]) return `The item needs a "${T.key}" value.`;
          if (T.items.some((i) => i[T.key] === o[T.key])) return 'An item with that key already exists.';
          up((d) => d.tables[r.id].items.push(o)); note('Item created');
        })}
        onDelete={(s) => { up((d) => { d.tables[r.id].items = d.tables[r.id].items.filter((i) => !s.some((x) => x.k === String(i[T.key]))); }); note('Item deleted'); }}
      />
    );
  } else if (r.p === 'queues') {
    desc = 'Hand work between parts of your app.';
    body = (
      <RT title="Queues" id="n" create="Create queue" empty="No queues. Create one to send messages."
        items={Object.entries(db.queues).map(([n, q]) => ({ n, count: q.msgs.length, created: q.created }))}
        cols={[
          { id: 'n', header: 'Name', cell: (i) => <Link onFollow={() => go('queue', i.n)}>{i.n}</Link> },
          { id: 'm', header: 'Messages', cell: (i) => i.count },
          { id: 'c', header: 'Created', cell: (i) => i.created }
        ]}
        onCreate={() => open('Create queue', [{ k: 'n', l: 'Queue name' }], 'Create queue', (v) => {
          if (!/^[A-Za-z0-9_-]{1,80}$/.test(v.n)) return 'Use letters, numbers, hyphens or underscores.';
          if (db.queues[v.n]) return 'That queue name is taken.';
          up((d) => { d.queues[v.n] = { created: new Date().toISOString().slice(0, 10), msgs: [] }; }); note('Queue created');
        })}
        onDelete={(s) => { up((d) => s.forEach((i) => delete d.queues[i.n])); note('Queue deleted'); }}
      />
    );
  } else if (r.p === 'queue' && db.queues[r.id]) {
    const Q = db.queues[r.id];
    desc = `${Q.msgs.length} messages waiting`;
    body = (
      <RT title="Messages" id="id" create="Send message" empty="The queue is empty. Send a message to see it here."
        items={Q.msgs}
        cols={[{ id: 'i', header: 'ID', cell: (i) => i.id }, { id: 'b', header: 'Body', cell: (i) => i.body }]}
        actions={<Button onClick={() => {
          if (!Q.msgs.length) return note('No messages to receive.', 'info');
          up((d) => { d.queues[r.id].msgs.shift(); }); note('Received: ' + Q.msgs[0].body.slice(0, 50));
        }}>Poll for message</Button>}
        onCreate={() => open('Send message', [{ k: 'b', l: 'Message body', area: 1 }], 'Send message', (v) => {
          if (!v.b) return 'Write a message first.';
          up((d) => d.queues[r.id].msgs.push({ id: 'm-' + Math.random().toString(36).slice(2, 7), body: v.b })); note('Message sent');
        })}
        onDelete={(s) => { up((d) => { d.queues[r.id].msgs = d.queues[r.id].msgs.filter((m) => !s.some((x) => x.id === m.id)); }); note('Message deleted'); }}
      />
    );
  } else {
    body = <Box textAlign="center" padding="xl">That resource no longer exists. <Link onFollow={() => go('home')}>Back to home</Link></Box>;
  }

  return (
    <>
      <div id="h" style={{ position: 'sticky', top: 0, zIndex: 1002 }}>
        <TopNavigation
          identity={{ href: '#home', title: 'Stratus Desk', onFollow: follow }}
          utilities={[
            { type: 'button', text: 'us-east-1 (mock)' },
            { type: 'menu-dropdown', text: 'demo-user', items: [{ id: 'out', text: 'Sign out' }] }
          ]}
          i18nStrings={{ overflowMenuTriggerText: 'More', overflowMenuTitleText: 'All', overflowMenuBackIconAriaLabel: 'Back', overflowMenuDismissIconAriaLabel: 'Close menu', searchIconAriaLabel: 'Search', searchDismissIconAriaLabel: 'Close search' }}
        />
      </div>
      <AppLayout
        headerSelector="#h"
        toolsHide
        navigation={
          <SideNavigation
            activeHref={'#' + section}
            header={{ text: 'Stratus Desk', href: '#home' }}
            onFollow={follow}
            items={[
              { type: 'link', text: 'Console home', href: '#home' },
              { type: 'divider' },
              { type: 'section', text: 'Services', defaultExpanded: true, items: [
                { type: 'link', text: 'Object storage', href: '#buckets' },
                { type: 'link', text: 'Key-value tables', href: '#tables' },
                { type: 'link', text: 'Message queues', href: '#queues' }
              ] }
            ]}
          />
        }
        breadcrumbs={<BreadcrumbGroup items={crumbs} onFollow={follow} />}
        notifications={<Flashbar items={notes} />}
        content={
          <ContentLayout header={<Header variant="h1" description={desc}>{title}</Header>}>
            {body}
            {fm && <FM key={fm.t} {...fm} onClose={() => setFm(null)} />}
          </ContentLayout>
        }
      />
    </>
  );
}
