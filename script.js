(function () {
  'use strict';

  // ---- Constants ----
  var KEY = 'taskflow.tasks';
  var MAX = 200;
  var TOO_LONG = 'Task must be ' + MAX + ' characters or fewer.';
  var EMPTY_TEXT = {
    all: 'No tasks yet',
    active: 'No active tasks',
    completed: 'No completed tasks'
  };

  // ---- State ----
  var tasks = [];
  var currentFilter = 'all';
  var editingId = null;
  var searchQuery = '';

  // ---- Elements ----
  var form = document.getElementById('task-form');
  var input = document.getElementById('task-input');
  var errorEl = document.getElementById('task-error');
  var list = document.getElementById('task-list');
  var emptyEl = document.getElementById('empty-state');
  var filterButtons = document.querySelectorAll('.filter-btn');
  var searchInput = document.getElementById('search-input');
  var countTotalEl = document.getElementById('count-total');
  var countActiveEl = document.getElementById('count-active');
  var countCompletedEl = document.getElementById('count-completed');
  var clearCompletedBtn = document.getElementById('clear-completed');

  // ---- Storage ----
  function isValidTask(t) {
    return t !== null && typeof t === 'object' &&
      typeof t.id === 'string' &&
      typeof t.text === 'string' &&
      typeof t.completed === 'boolean';
  }

  function loadTasks() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw === null) {
        return [];
      }
      var data = JSON.parse(raw);
      if (!Array.isArray(data)) {
        return [];
      }
      return data.filter(isValidTask);
    } catch (e) {
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch (e) {
      // Storage unavailable: keep working in memory only.
    }
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ---- Validation ----
  function validateText(raw) {
    var text = raw.trim();
    if (text === '') {
      return { ok: false, text: '', error: '' };
    }
    if (text.length > MAX) {
      return { ok: false, text: text, error: TOO_LONG };
    }
    return { ok: true, text: text, error: '' };
  }

  // ---- Render ----
  function findTask(id) {
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === id) {
        return tasks[i];
      }
    }
    return null;
  }

  function makeButton(label, action, ariaLabel, extraClass) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('data-action', action);
    b.setAttribute('aria-label', ariaLabel);
    if (extraClass) {
      b.className = extraClass;
    }
    return b;
  }

  function buildRow(task) {
    var li = document.createElement('li');
    li.className = 'task-item';
    li.setAttribute('data-id', task.id);

    if (task.id === editingId) {
      var edit = document.createElement('input');
      edit.type = 'text';
      edit.className = 'edit-input';
      edit.value = task.text;
      edit.setAttribute('data-role', 'edit-input');
      edit.setAttribute('aria-label', 'Edit task: ' + task.text);
      li.appendChild(edit);
      li.appendChild(makeButton('Save', 'save', 'Save edit: ' + task.text));
      li.appendChild(makeButton('Cancel', 'cancel', 'Cancel edit: ' + task.text));
      var err = document.createElement('p');
      err.className = 'error edit-error';
      err.setAttribute('role', 'alert');
      err.setAttribute('data-role', 'edit-error');
      li.appendChild(err);
      return li;
    }

    var box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.completed;
    box.setAttribute('data-role', 'toggle');
    box.setAttribute('aria-label',
      (task.completed ? 'Mark active: ' : 'Mark complete: ') + task.text);
    li.appendChild(box);

    var span = document.createElement('span');
    span.className = 'task-text' + (task.completed ? ' completed' : '');
    span.textContent = task.text;
    li.appendChild(span);

    li.appendChild(makeButton('Edit', 'edit', 'Edit: ' + task.text));
    li.appendChild(makeButton('Delete', 'delete', 'Delete: ' + task.text, 'delete-btn'));
    return li;
  }

  function restoreFocus(spec) {
    if (!spec) {
      return;
    }
    var target = null;
    if (spec.id) {
      var row = list.querySelector('[data-id="' + spec.id + '"]');
      if (row) {
        if (spec.target === 'editInput') {
          target = row.querySelector('[data-role="edit-input"]');
        } else if (spec.target === 'edit') {
          target = row.querySelector('[data-action="edit"]');
        } else if (spec.target === 'toggle') {
          target = row.querySelector('[data-role="toggle"]');
        }
      }
    }
    if (!target && spec.target === 'input') {
      target = input;
    }
    if (!target && spec.target === 'toggle') {
      // Row no longer visible under the current filter.
      target = input;
    }
    if (target) {
      target.focus();
      if (spec.target === 'editInput') {
        var len = target.value.length;
        target.setSelectionRange(len, len);
      }
    }
  }

  function getCounts() {
    var completed = 0;
    tasks.forEach(function (t) {
      if (t.completed) {
        completed++;
      }
    });
    return {
      total: tasks.length,
      active: tasks.length - completed,
      completed: completed
    };
  }

  function normalizeQuery() {
    return searchQuery.trim().toLowerCase();
  }

  function matchesFilter(t) {
    if (currentFilter === 'active') {
      return !t.completed;
    }
    if (currentFilter === 'completed') {
      return t.completed;
    }
    return true;
  }

  function matchesSearch(t, q) {
    return q === '' || t.text.toLowerCase().indexOf(q) !== -1;
  }

  function render(focusSpec) {
    var q = normalizeQuery();
    var visible = tasks.filter(function (t) {
      return matchesFilter(t) && matchesSearch(t, q);
    });

    var counts = getCounts();
    countTotalEl.textContent = counts.total;
    countActiveEl.textContent = counts.active;
    countCompletedEl.textContent = counts.completed;
    clearCompletedBtn.disabled = counts.completed === 0;

    list.replaceChildren();
    visible.forEach(function (t) {
      list.appendChild(buildRow(t));
    });

    filterButtons.forEach(function (b) {
      var on = b.getAttribute('data-filter') === currentFilter;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (visible.length === 0) {
      emptyEl.textContent = q !== '' ? 'No matching tasks' : EMPTY_TEXT[currentFilter];
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
    }

    restoreFocus(focusSpec);
  }

  // ---- Handlers ----
  function addTask() {
    var v = validateText(input.value);
    if (!v.ok) {
      // Rejected: no re-render, keep typed value and focus.
      errorEl.textContent = v.error;
      input.focus();
      return;
    }
    tasks.push({ id: generateId(), text: v.text, completed: false });
    input.value = '';
    errorEl.textContent = '';
    editingId = null;
    saveTasks();
    render({ target: 'input' });
  }

  function startEdit(id) {
    editingId = id;
    render({ id: id, target: 'editInput' });
  }

  function saveEdit(id, row) {
    var editInput = row.querySelector('[data-role="edit-input"]');
    var editError = row.querySelector('[data-role="edit-error"]');
    var task = findTask(id);
    if (!editInput || !task) {
      return;
    }
    var v = validateText(editInput.value);
    if (!v.ok) {
      // Rejected: no re-render, keep typed value, old text and edit mode.
      editError.textContent = v.error;
      editInput.focus();
      return;
    }
    task.text = v.text;
    editingId = null;
    saveTasks();
    render({ id: id, target: 'edit' });
  }

  function cancelEdit(id) {
    editingId = null;
    render({ id: id, target: 'edit' });
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (t) {
      return t.id !== id;
    });
    editingId = null;
    saveTasks();
    render({ target: 'input' });
  }

  function toggleTask(id) {
    var task = findTask(id);
    if (!task) {
      return;
    }
    task.completed = !task.completed;
    editingId = null;
    saveTasks();
    render({ id: id, target: 'toggle' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    addTask();
  });

  input.addEventListener('input', function () {
    errorEl.textContent = '';
  });

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-action]');
    if (!btn) {
      return;
    }
    var row = btn.closest('li');
    if (!row) {
      return;
    }
    var id = row.getAttribute('data-id');
    var action = btn.getAttribute('data-action');
    if (action === 'edit') {
      startEdit(id);
    } else if (action === 'delete') {
      deleteTask(id);
    } else if (action === 'save') {
      saveEdit(id, row);
    } else if (action === 'cancel') {
      cancelEdit(id);
    }
  });

  list.addEventListener('change', function (e) {
    if (e.target.getAttribute('data-role') !== 'toggle') {
      return;
    }
    var row = e.target.closest('li');
    if (row) {
      toggleTask(row.getAttribute('data-id'));
    }
  });

  list.addEventListener('keydown', function (e) {
    if (e.target.getAttribute('data-role') !== 'edit-input') {
      return;
    }
    var row = e.target.closest('li');
    if (!row) {
      return;
    }
    var id = row.getAttribute('data-id');
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit(id, row);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit(id);
    }
  });

  list.addEventListener('input', function (e) {
    if (e.target.getAttribute('data-role') !== 'edit-input') {
      return;
    }
    var row = e.target.closest('li');
    var editError = row && row.querySelector('[data-role="edit-error"]');
    if (editError) {
      editError.textContent = '';
    }
  });

  document.querySelector('.filters').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-filter]');
    if (!btn) {
      return;
    }
    currentFilter = btn.getAttribute('data-filter');
    editingId = null;
    render();
  });

  searchInput.addEventListener('input', function () {
    searchQuery = searchInput.value;
    render();
  });

  clearCompletedBtn.addEventListener('click', function () {
    if (getCounts().completed === 0) {
      return;
    }
    if (!window.confirm('Clear all completed tasks? This cannot be undone.')) {
      return;
    }
    tasks = tasks.filter(function (t) {
      return !t.completed;
    });
    editingId = null;
    saveTasks();
    render();
  });

  // ---- Init ----
  tasks = loadTasks();
  currentFilter = 'all';
  render();
})();
