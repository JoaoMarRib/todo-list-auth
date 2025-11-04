// web/app.js
const API = (location.hostname === 'localhost') ? 'http://localhost:4000' : 'https://SEU_BACKEND_ON_RENDER';
const authSection = document.getElementById('auth');
const appSection = document.getElementById('app');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const toRegister = document.getElementById('to-register');
const logoutBtn = document.getElementById('logout');
const filterEl = document.getElementById('filter');
const tasksList = document.getElementById('tasks-list');
const taskForm = document.getElementById('task-form');

let mode = 'login'; // or register

function token() { return localStorage.getItem('token'); }
function setToken(t){ if(t) localStorage.setItem('token',t); else localStorage.removeItem('token'); }

function showAuth(){ authSection.classList.remove('hidden'); appSection.classList.add('hidden'); }
function showApp(){ authSection.classList.add('hidden'); appSection.classList.remove('hidden'); }

async function api(path, opts = {}) {
  const headers = opts.headers || {};
  if (token()) headers['Authorization'] = `Bearer ${token()}`;
  headers['Content-Type'] = 'application/json';
  const res = await fetch(API + path, { ...opts, headers });
  if (res.status === 401) { setToken(null); showAuth(); throw new Error('Unauthorized'); }
  return res.json();
}

authForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  try {
    if (mode === 'login') {
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setToken(data.token);
      showApp();
      loadTasks();
    } else {
      const data = await api('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
      setToken(data.token);
      showApp();
      loadTasks();
    }
  } catch (err) {
    alert(err.message || 'Erro');
  }
});

toRegister.addEventListener('click', (e) => {
  e.preventDefault();
  mode = (mode === 'login') ? 'register' : 'login';
  authTitle.textContent = mode === 'login' ? 'Login' : 'Registrar';
  toRegister.textContent = mode === 'login' ? 'Registrar' : 'Voltar ao login';
});

logoutBtn.addEventListener('click', () => {
  setToken(null);
  showAuth();
});

async function loadTasks() {
  try {
    const comp = filterEl.value;
    const query = comp === 'all' ? '' : `?completed=${comp}`;
    const tasks = await api('/tasks' + query);
    renderTasks(tasks);
  } catch (err) {
    console.error(err);
  }
}

function renderTasks(tasks) {
  tasksList.innerHTML = '';
  if (!tasks.length) { tasksList.innerHTML = '<li class="badge">Nenhuma tarefa</li>'; return; }
  tasks.forEach(t => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div>
        <strong ${t.completed ? 'style="text-decoration:line-through;color:#6b7280"' : ''}>${escapeHtml(t.title)}</strong>
        <div class="badge">${t.description || ''}</div>
      </div>
      <div class="actions">
        <button data-id="${t.id}" class="toggle">${t.completed ? 'Marcar incompleta' : 'Marcar completa'}</button>
        <button data-id="${t.id}" class="delete">Excluir</button>
      </div>
    `;
    tasksList.appendChild(li);
  });
}

taskForm.addEventListener('submit', async e => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  try {
    await api('/tasks', { method: 'POST', body: JSON.stringify({ title, description }) });
    taskForm.reset();
    loadTasks();
  } catch (err) { alert('Erro ao criar'); }
});

tasksList.addEventListener('click', async e => {
  const id = e.target.dataset.id;
  if (!id) return;
  if (e.target.classList.contains('delete')) {
    if (!confirm('Deletar tarefa?')) return;
    await api(`/tasks/${id}`, { method: 'DELETE' });
    loadTasks();
  } else if (e.target.classList.contains('toggle')) {
    // pegar tarefa atual
    const task = await api(`/tasks/${id}`);
    await api(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ completed: !task.completed }) });
    loadTasks();
  }
});

filterEl.addEventListener('change', loadTasks);

function escapeHtml(text = '') {
  return text.replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

// Auto-login se token existir
if (token()) {
  showApp();
  loadTasks();
} else {
  showAuth();
}
