'use strict';

// เพิ่มหน้าใหม่: วางไฟล์ HTML ใน own/ ก่อน แล้วเพิ่ม id, title, src และตำแหน่งปุ่มใน toolbar ที่นี่
const DASHBOARDS = [
  { id: 'phonphai_training_chonburi', title: 'สรุปการเข้าร่วมอบรม', src: 'phonphai_training_Chonburi.html', toolbar: { bar: '.preview-tools', status: '#updated-local', upload: '#import-open', share: '#share', history: '#history-open' } },
  { id: 'list_user_chonburi', title: 'ภาพรวมการใช้งาน', src: 'list_user_chonburi.html', toolbar: { bar: '.uploadbar', status: '#uploadInfo', upload: '#uploadBtn', share: '#shareBtn', history: '#resetBtn' } },
];

const tabs = document.getElementById('tabs');
const frames = document.getElementById('frames');
const opened = new Map();
const links = new Map();
const observers = new Map();
const toolbar = document.getElementById('toolbar');
const toolbarStatus = document.getElementById('toolbar-status');
let activeDashboard;

function syncToolbar() {
  const frame = opened.get(activeDashboard?.id);
  const childBar = frame?.contentDocument?.querySelector(activeDashboard.toolbar.bar);
  toolbar.hidden = !childBar;
  if (!childBar) return;

  const sourceStatus = childBar.querySelector(activeDashboard.toolbar.status);
  toolbarStatus.textContent = sourceStatus?.textContent.trim() || '';
  toolbarStatus.title = toolbarStatus.textContent;
  toolbarStatus.hidden = !toolbarStatus.textContent;

  for (const action of ['upload', 'share', 'history']) {
    const source = childBar.querySelector(activeDashboard.toolbar[action]);
    const target = document.getElementById('toolbar-' + action);
    target.textContent = source?.textContent.trim() || '';
    target.title = source?.title || target.textContent;
    target.hidden = !source || source.hidden;
    target.disabled = !source || source.disabled;
  }
}

function connectToolbar(dashboard, frame) {
  observers.get(dashboard.id)?.disconnect();
  const childBar = frame.contentDocument?.querySelector(dashboard.toolbar.bar);
  if (!childBar) return;

  // Hide only inside the Shell. Opening the HTML file directly keeps its own controls.
  childBar.style.display = 'none';
  const observer = new MutationObserver(() => {
    if (activeDashboard === dashboard) syncToolbar();
  });
  observer.observe(childBar, { attributes: true, childList: true, characterData: true, subtree: true });
  observers.set(dashboard.id, observer);
  if (activeDashboard === dashboard) syncToolbar();
}

for (const action of ['upload', 'share', 'history']) {
  document.getElementById('toolbar-' + action).addEventListener('click', () => {
    const frame = opened.get(activeDashboard?.id);
    frame?.contentDocument?.querySelector(activeDashboard.toolbar[action])?.click();
  });
}

function showDashboard() {
  const id = location.hash.slice(1);
  const dashboard = DASHBOARDS.find(item => item.id === id) || DASHBOARDS[0];
  if (!dashboard) return;

  if (id !== dashboard.id) history.replaceState(null, '', '#' + dashboard.id);
  activeDashboard = dashboard;

  let frame = opened.get(dashboard.id);
  if (!frame) {
    frame = document.createElement('iframe');
    frame.addEventListener('load', () => connectToolbar(dashboard, frame));
    frame.src = dashboard.src;
    frame.title = dashboard.title;
    frames.appendChild(frame);
    opened.set(dashboard.id, frame);
  }

  for (const [key, item] of opened) item.hidden = key !== dashboard.id;
  for (const [key, link] of links) {
    if (key === dashboard.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  syncToolbar();
  document.title = dashboard.title + ' · Dashboard พ้นภัย';
}

for (const dashboard of DASHBOARDS) {
  const link = document.createElement('a');
  link.href = '#' + dashboard.id;
  link.textContent = dashboard.title;
  tabs.appendChild(link);
  links.set(dashboard.id, link);
}

window.addEventListener('hashchange', showDashboard);
showDashboard();
