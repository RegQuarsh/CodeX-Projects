const STORAGE_KEY = 'standify.entries';
const SCHEDULE_KEY = 'standify.schedule';

const updateForm = document.getElementById('updateForm');
const scheduleForm = document.getElementById('scheduleForm');
const historyList = document.getElementById('historyList');
const recapPanel = document.getElementById('recapPanel');
const saveStatus = document.getElementById('saveStatus');
const scheduleStatus = document.getElementById('scheduleStatus');
const viewTodayBtn = document.getElementById('viewTodayBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyItemTemplate = document.getElementById('historyItemTemplate');

function readEntries() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function readSchedule() {
  return JSON.parse(localStorage.getItem(SCHEDULE_KEY) || '{}');
}

function saveSchedule(schedule) {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedule));
}

function toDateLabel(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function renderRecap(entry) {
  if (!entry) {
    recapPanel.classList.add('empty');
    recapPanel.textContent = 'No update loaded yet. Save one now or open today’s notes.';
    return;
  }

  recapPanel.classList.remove('empty');
  recapPanel.innerHTML = `
    <div class="recap-section"><h3>Date</h3><p>${toDateLabel(entry.date)}</p></div>
    <div class="recap-section"><h3>Work Done</h3><p>${entry.tasksDone || '—'}</p></div>
    <div class="recap-section"><h3>Blockers</h3><p>${entry.blockers || 'None shared.'}</p></div>
    <div class="recap-section"><h3>Next Steps</h3><p>${entry.nextSteps || '—'}</p></div>
  `;
}

function renderHistory() {
  const entries = readEntries().sort((a, b) => b.date.localeCompare(a.date));
  historyList.innerHTML = '';

  if (!entries.length) {
    historyList.innerHTML = '<li class="hint">No standup history yet.</li>';
    return;
  }

  entries.forEach((entry) => {
    const node = historyItemTemplate.content.firstElementChild.cloneNode(true);
    const trigger = node.querySelector('.history-trigger');
    trigger.textContent = `${toDateLabel(entry.date)} • ${entry.tasksDone.slice(0, 52)}${
      entry.tasksDone.length > 52 ? '…' : ''
    }`;
    trigger.addEventListener('click', () => renderRecap(entry));
    historyList.appendChild(node);
  });
}

function upsertTodayEntry(payload) {
  const today = getTodayDate();
  const entries = readEntries();
  const existingIndex = entries.findIndex((entry) => entry.date === today);

  const todayEntry = {
    date: today,
    ...payload,
  };

  if (existingIndex >= 0) {
    entries[existingIndex] = todayEntry;
  } else {
    entries.push(todayEntry);
  }

  saveEntries(entries);
  renderHistory();
  renderRecap(todayEntry);
}

function hydrateScheduleForm() {
  const schedule = readSchedule();
  if (schedule.promptTime) {
    document.getElementById('promptTime').value = schedule.promptTime;
  }
  if (schedule.recapTime) {
    document.getElementById('recapTime').value = schedule.recapTime;
  }
}

function triggerStandifyNotifications() {
  const schedule = readSchedule();
  if (!schedule.promptTime || !schedule.recapTime) return;

  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  if (nowTime === schedule.promptTime && !sessionStorage.getItem(`prompt-${getTodayDate()}`)) {
    alert('Standify reminder: Log what you completed today for tomorrow\'s standup.');
    sessionStorage.setItem(`prompt-${getTodayDate()}`, '1');
  }

  if (nowTime === schedule.recapTime && !sessionStorage.getItem(`recap-${getTodayDate()}`)) {
    const todayEntry = readEntries().find((entry) => entry.date === getTodayDate());
    if (todayEntry) {
      renderRecap(todayEntry);
      alert('Standify recap is ready. Open the recap panel for your talking points.');
    } else {
      alert('Standify recap time: No update saved yet for today.');
    }
    sessionStorage.setItem(`recap-${getTodayDate()}`, '1');
  }
}

updateForm.addEventListener('submit', (event) => {
  event.preventDefault();
  upsertTodayEntry({
    tasksDone: document.getElementById('tasksDone').value.trim(),
    blockers: document.getElementById('blockers').value.trim(),
    nextSteps: document.getElementById('nextSteps').value.trim(),
  });

  saveStatus.textContent = 'Saved. Your standup notes are ready for tomorrow.';
  updateForm.reset();
});

scheduleForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const schedule = {
    promptTime: document.getElementById('promptTime').value,
    recapTime: document.getElementById('recapTime').value,
  };

  saveSchedule(schedule);
  scheduleStatus.textContent = 'Schedule saved. Standify reminders are active in this browser.';
});

viewTodayBtn.addEventListener('click', () => {
  const todayEntry = readEntries().find((entry) => entry.date === getTodayDate());
  if (!todayEntry) {
    recapPanel.classList.add('empty');
    recapPanel.textContent = 'No notes for today yet. Add your work update first.';
    return;
  }
  renderRecap(todayEntry);
});

clearHistoryBtn.addEventListener('click', () => {
  if (!confirm('Delete all stored standup history?')) return;
  saveEntries([]);
  renderHistory();
  renderRecap(null);
});

hydrateScheduleForm();
renderHistory();
setInterval(triggerStandifyNotifications, 30000);
triggerStandifyNotifications();
