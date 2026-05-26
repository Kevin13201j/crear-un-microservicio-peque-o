const express = require('express');
const cors = require('cors');
require('dotenv').config();

const tasksRoutes = require('./routes/tasksRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares used by every request.
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  // This page uses the same REST endpoints to test the task CRUD from the browser.
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Tasks API</title>
        <style>
          * { box-sizing: border-box; }
          body {
            min-height: 100vh;
            margin: 0;
            padding: 24px;
            font-family: Arial, Helvetica, sans-serif;
            color: #172033;
            background: linear-gradient(135deg, #f7fafc 0%, #e8f1ff 50%, #f6f8fb 100%);
          }
          main { width: min(980px, 100%); margin: 0 auto; }
          .hero, section {
            border: 1px solid rgba(23, 32, 51, 0.08);
            border-radius: 16px;
            background: rgba(255, 255, 255, 0.92);
            box-shadow: 0 18px 48px rgba(23, 32, 51, 0.12);
          }
          .hero { margin-bottom: 18px; padding: 32px; }
          .badge {
            display: inline-flex;
            gap: 8px;
            align-items: center;
            margin-bottom: 14px;
            padding: 8px 12px;
            border-radius: 999px;
            background: #e9f7ef;
            color: #18794e;
            font-weight: 700;
          }
          .dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #22c55e;
          }
          h1 { margin: 0 0 12px; font-size: clamp(38px, 7vw, 64px); color: #0f172a; }
          p { color: #46546a; line-height: 1.6; }
          .panel { display: grid; grid-template-columns: 340px 1fr; gap: 18px; }
          section { padding: 22px; }
          h2 { margin: 0 0 14px; color: #0f172a; }
          form, .task-list { display: grid; gap: 12px; }
          label { display: grid; gap: 6px; color: #334155; font-weight: 700; }
          input, textarea, select {
            width: 100%;
            padding: 12px;
            border: 1px solid #cbd5e1;
            border-radius: 10px;
            font: inherit;
          }
          textarea { min-height: 90px; resize: vertical; }
          button {
            cursor: pointer;
            border: 0;
            border-radius: 10px;
            padding: 11px 14px;
            color: white;
            background: #2563eb;
            font: inherit;
            font-weight: 700;
          }
          button.secondary { color: #0f172a; background: #e2e8f0; }
          button.danger { background: #dc2626; }
          .toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }
          .task { display: grid; gap: 10px; padding: 14px; border: 1px solid #e2e8f0; border-radius: 12px; background: white; }
          .task header { display: flex; justify-content: space-between; gap: 12px; }
          .task h3 { margin: 0; color: #0f172a; }
          .task p { margin: 6px 0 0; font-size: 15px; }
          .status { padding: 6px 10px; border-radius: 999px; background: #eef4ff; color: #1d4ed8; font-weight: 700; }
          .actions { display: flex; flex-wrap: wrap; gap: 8px; }
          .message { min-height: 22px; color: #18794e; font-weight: 700; }
          @media (max-width: 820px) { .panel { grid-template-columns: 1fr; } }
        </style>
      </head>
      <body>
        <main>
          <div class="hero">
            <div class="badge"><span class="dot"></span> API running on port ${PORT}</div>
            <h1>Hola mundo</h1>
            <p>Gestiona tareas desde esta pantalla usando Express, MySQL y Docker.</p>
          </div>

          <div class="panel">
            <section>
              <h2>Nueva tarea</h2>
              <form id="taskForm">
                <input type="hidden" id="taskId" />
                <label>Titulo <input id="title" maxlength="100" required placeholder="Ej: Estudiar Docker" /></label>
                <label>Descripcion <textarea id="description" placeholder="Detalle de la tarea"></textarea></label>
                <label>
                  Estado
                  <select id="status" required>
                    <option value="pending">pending</option>
                    <option value="in_progress">in_progress</option>
                    <option value="done">done</option>
                  </select>
                </label>
                <button type="submit">Guardar tarea</button>
                <button class="secondary" type="button" id="clearButton">Limpiar</button>
                <div class="message" id="message"></div>
              </form>
            </section>

            <section>
              <div class="toolbar">
                <h2>Tareas</h2>
                <button class="secondary" type="button" id="reloadButton">Recargar</button>
              </div>
              <div class="task-list" id="taskList"></div>
            </section>
          </div>
        </main>

        <script>
          const form = document.getElementById('taskForm');
          const taskId = document.getElementById('taskId');
          const title = document.getElementById('title');
          const description = document.getElementById('description');
          const status = document.getElementById('status');
          const message = document.getElementById('message');
          const taskList = document.getElementById('taskList');

          const showMessage = (text) => {
            message.textContent = text;
            setTimeout(() => { message.textContent = ''; }, 2500);
          };

          const clearForm = () => {
            taskId.value = '';
            form.reset();
          };

          const loadTasks = async () => {
            taskList.innerHTML = '<p>Cargando tareas...</p>';
            const response = await fetch('/api/tasks');
            const tasks = await response.json();

            if (!response.ok) {
              taskList.innerHTML = '<p>No se pudieron cargar las tareas.</p>';
              return;
            }

            if (tasks.length === 0) {
              taskList.innerHTML = '<p>No hay tareas creadas todavia.</p>';
              return;
            }

            taskList.innerHTML = tasks.map((task) =>
              '<article class="task">' +
                '<header><div><h3>' + task.title + '</h3><p>' + (task.description || 'Sin descripcion') + '</p></div>' +
                '<span class="status">' + task.status + '</span></header>' +
                '<div class="actions">' +
                  '<button class="secondary" type="button" onclick="editTask(' + task.id + ')">Editar</button>' +
                  '<button type="button" onclick="markDone(' + task.id + ')">Marcar done</button>' +
                  '<button class="danger" type="button" onclick="deleteTask(' + task.id + ')">Eliminar</button>' +
                '</div>' +
              '</article>'
            ).join('');
          };

          const getTask = async (id) => {
            const response = await fetch('/api/tasks/' + id);
            return response.json();
          };

          window.editTask = async (id) => {
            const task = await getTask(id);
            taskId.value = task.id;
            title.value = task.title;
            description.value = task.description || '';
            status.value = task.status;
            title.focus();
          };

          window.markDone = async (id) => {
            const task = await getTask(id);
            await fetch('/api/tasks/' + id, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title: task.title, description: task.description, status: 'done' })
            });
            showMessage('Tarea actualizada');
            loadTasks();
          };

          window.deleteTask = async (id) => {
            await fetch('/api/tasks/' + id, { method: 'DELETE' });
            showMessage('Tarea eliminada');
            loadTasks();
          };

          form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const id = taskId.value;
            await fetch(id ? '/api/tasks/' + id : '/api/tasks', {
              method: id ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title: title.value, description: description.value, status: status.value })
            });
            showMessage(id ? 'Tarea actualizada' : 'Tarea creada');
            clearForm();
            loadTasks();
          });

          document.getElementById('clearButton').addEventListener('click', clearForm);
          document.getElementById('reloadButton').addEventListener('click', loadTasks);
          loadTasks();
        </script>
      </body>
    </html>
  `);
});

app.use('/api/tasks', tasksRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
