const STORAGE_KEY = 'oas_mvp_projects_v1';

/** @type {{id:string,name:string,doc:any}[]} */
let projects = loadProjects();
let selectedProjectId = projects[0]?.id ?? null;

const els = {
  projectsList: document.getElementById('projectsList'),
  newProjectName: document.getElementById('newProjectName'),
  createProjectBtn: document.getElementById('createProjectBtn'),
  editor: document.getElementById('editor'),
  emptyState: document.getElementById('emptyState'),
  apiTitle: document.getElementById('apiTitle'),
  apiVersion: document.getElementById('apiVersion'),
  schemaName: document.getElementById('schemaName'),
  addSchemaBtn: document.getElementById('addSchemaBtn'),
  schemasList: document.getElementById('schemasList'),
  pathValue: document.getElementById('pathValue'),
  pathMethod: document.getElementById('pathMethod'),
  addPathBtn: document.getElementById('addPathBtn'),
  pathsList: document.getElementById('pathsList'),
  jsonPreview: document.getElementById('jsonPreview'),
  exportBtn: document.getElementById('exportBtn'),
  importInput: document.getElementById('importInput'),
};

function defaultDocument(name) {
  return {
    openapi: '3.1.0',
    info: { title: name, version: '1.0.0' },
    paths: {},
    components: { schemas: {} },
  };
}

function createProject(name) {
  return { id: crypto.randomUUID(), name, doc: defaultDocument(name) };
}

function loadProjects() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function currentProject() {
  return projects.find(p => p.id === selectedProjectId) || null;
}

function renderProjects() {
  els.projectsList.innerHTML = '';
  for (const p of projects) {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${p.name}</strong><div class="row"><button data-id="${p.id}" data-act="select">Open</button><button data-id="${p.id}" data-act="delete">Delete</button></div>`;
    els.projectsList.appendChild(li);
  }
}

function renderEditor() {
  const p = currentProject();
  if (!p) {
    els.editor.classList.add('hidden');
    els.emptyState.classList.remove('hidden');
    els.jsonPreview.textContent = '';
    return;
  }

  els.emptyState.classList.add('hidden');
  els.editor.classList.remove('hidden');
  els.apiTitle.value = p.doc.info.title;
  els.apiVersion.value = p.doc.info.version;

  els.schemasList.innerHTML = '';
  Object.entries(p.doc.components?.schemas || {}).forEach(([name, schema]) => {
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${name}</strong></div>
      <textarea data-schema="${name}">${JSON.stringify(schema, null, 2)}</textarea>
      <button data-del-schema="${name}">Remove schema</button>`;
    els.schemasList.appendChild(li);
  });

  els.pathsList.innerHTML = '';
  Object.entries(p.doc.paths || {}).forEach(([path, item]) => {
    Object.entries(item).forEach(([method, op]) => {
      const li = document.createElement('li');
      li.innerHTML = `<div><strong>${method.toUpperCase()} ${path}</strong></div>
      <label>Summary <input data-op="summary" data-path="${path}" data-method="${method}" value="${op.summary || ''}"/></label>
      <label>Response code <input data-op="rcode" data-path="${path}" data-method="${method}" value="${Object.keys(op.responses||{})[0] || '200'}"/></label>
      <label>Schema source
      <select data-op="rtype" data-path="${path}" data-method="${method}">
        <option value="inline">inline</option>
        <option value="ref">$ref</option>
      </select></label>
      <input data-op="rvalue" data-path="${path}" data-method="${method}" placeholder='Inline JSON schema or #/components/schemas/Name' />
      <button data-del-op="1" data-path="${path}" data-method="${method}">Remove operation</button>`;
      els.pathsList.appendChild(li);
    });
  });

  els.jsonPreview.textContent = JSON.stringify(p.doc, null, 2);
}

els.createProjectBtn.onclick = () => {
  const name = els.newProjectName.value.trim();
  if (!name) return;
  const p = createProject(name);
  projects.push(p);
  selectedProjectId = p.id;
  persist();
  renderProjects();
  renderEditor();
};

els.projectsList.onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.act === 'select') selectedProjectId = id;
  if (btn.dataset.act === 'delete') {
    projects = projects.filter(p => p.id !== id);
    if (selectedProjectId === id) selectedProjectId = projects[0]?.id ?? null;
  }
  persist();
  renderProjects();
  renderEditor();
};

els.apiTitle.oninput = () => { const p = currentProject(); if (!p) return; p.doc.info.title = els.apiTitle.value; persist(); renderEditor(); };
els.apiVersion.oninput = () => { const p = currentProject(); if (!p) return; p.doc.info.version = els.apiVersion.value; persist(); renderEditor(); };

els.addSchemaBtn.onclick = () => {
  const p = currentProject(); if (!p) return;
  const name = els.schemaName.value.trim(); if (!name) return;
  p.doc.components.schemas[name] = { type: 'object', properties: {} };
  persist(); renderEditor();
};

els.schemasList.oninput = (e) => {
  const ta = e.target.closest('textarea');
  if (!ta) return;
  const p = currentProject(); if (!p) return;
  const name = ta.dataset.schema;
  try { p.doc.components.schemas[name] = JSON.parse(ta.value); persist(); }
  catch { /* keep invalid in textarea */ }
  renderEditor();
};

els.schemasList.onclick = (e) => {
  const btn = e.target.closest('button[data-del-schema]');
  if (!btn) return;
  const p = currentProject(); if (!p) return;
  delete p.doc.components.schemas[btn.dataset.delSchema];
  persist(); renderEditor();
};

els.addPathBtn.onclick = () => {
  const p = currentProject(); if (!p) return;
  const path = els.pathValue.value.trim();
  const method = els.pathMethod.value;
  if (!path) return;
  p.doc.paths[path] ||= {};
  p.doc.paths[path][method] = {
    summary: '',
    responses: { '200': { description: 'OK', content: { 'application/json': { schema: { type: 'object' } } } }, },
  };
  persist(); renderEditor();
};

els.pathsList.oninput = (e) => {
  const target = e.target;
  const path = target.dataset.path; const method = target.dataset.method;
  if (!path || !method) return;
  const p = currentProject(); if (!p) return;
  const op = p.doc.paths[path][method];
  if (target.dataset.op === 'summary') op.summary = target.value;
  if (target.dataset.op === 'rcode') {
    const prev = Object.keys(op.responses || {})[0] || '200';
    const schema = op.responses?.[prev]?.content?.['application/json']?.schema || { type: 'object' };
    op.responses = { [target.value]: { description: 'Response', content: { 'application/json': { schema } } } };
  }
  if (target.dataset.op === 'rtype' || target.dataset.op === 'rvalue') {
    const sel = document.querySelector(`select[data-op="rtype"][data-path="${path}"][data-method="${method}"]`);
    const val = document.querySelector(`input[data-op="rvalue"][data-path="${path}"][data-method="${method}"]`);
    const rcode = Object.keys(op.responses || {})[0] || '200';
    let schema = { type: 'object' };
    if (sel.value === 'ref') schema = { $ref: val.value || '#/components/schemas/Example' };
    else {
      try { schema = JSON.parse(val.value || '{"type":"object"}'); } catch {}
    }
    op.responses[rcode].content['application/json'].schema = schema;
  }
  persist(); renderEditor();
};

els.pathsList.onclick = (e) => {
  const btn = e.target.closest('button[data-del-op]');
  if (!btn) return;
  const p = currentProject(); if (!p) return;
  const { path, method } = btn.dataset;
  delete p.doc.paths[path][method];
  if (!Object.keys(p.doc.paths[path]).length) delete p.doc.paths[path];
  persist(); renderEditor();
};

els.exportBtn.onclick = () => {
  const p = currentProject(); if (!p) return;
  const blob = new Blob([JSON.stringify(p.doc, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${p.name.replace(/\s+/g, '_')}.openapi.json`;
  a.click();
};

els.importInput.onchange = async () => {
  const file = els.importInput.files?.[0];
  if (!file) return;
  const text = await file.text();
  const doc = JSON.parse(text);
  if (doc.openapi !== '3.1.0') alert('Expected OpenAPI 3.1.0');
  const p = currentProject(); if (!p) return;
  p.doc = doc;
  persist(); renderEditor();
};

renderProjects();
renderEditor();
