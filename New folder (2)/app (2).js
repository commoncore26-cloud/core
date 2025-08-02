// --- Website Configuration ---
const SUBJECTS = [
  {id: "math", label: "Math"},
  {id: "physic", label: "Physic Chimie"},
  {id: "svt", label: "SVT"},
  {id: "francais", label: "Français"},
  {id: "arabe", label: "Arabe"},
  {id: "philosophy", label: "Philosophy"},
  {id: "histoiregeo", label: "Histoire Geography"},
  {id: "educationislamique", label: "Education Islamique"}
];

const HOST = {
  name: "Host",
  email: "common.core26@gmail.com",
  instagram: "common_core26"
};

const HOURS = [
  "08:00", "09:00", "10:00", "11:00", "12:00",
  "14:00", "15:00", "16:00", "17:00", "18:00"
];

const DAYS = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

// --- User Data ---
let user = null; // {name, city}
let userSchedule = {}; // [day][hour] = subject

// --- UI Elements ---
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mainContent = document.getElementById('main-content');
const welcome = document.getElementById('welcome');
const home = document.getElementById('home');
const usernameSpan = document.getElementById('username');
const registerBtn = document.getElementById('registerBtn');
const registerForm = document.getElementById('registerForm');
const regName = document.getElementById('regName');
const regCity = document.getElementById('regCity');
const dynamicPage = document.getElementById('dynamic-page');
const notificationBtn = document.getElementById('notificationBtn');
const notificationDot = document.getElementById('notificationDot');

// --- Sidebar Generation ---
function generateSidebar() {
  // Lessons/Exercises/Summaries per subject/term
  ["lessons", "exercises", "summaries"].forEach(section => {
    const submenu = sidebar.querySelector(`.sidebar-submenu[data-section="${section}"]`);
    submenu.innerHTML = '';
    SUBJECTS.forEach(subj => {
      const subjLi = document.createElement('li');
      const subjBtn = document.createElement('button');
      subjBtn.textContent = subj.label;
      subjBtn.onclick = () => expandSubject(section, subj.id, subj.label);
      subjBtn.classList.add('subject-btn');
      subjLi.appendChild(subjBtn);
      submenu.appendChild(subjLi);
    });
  });
}
generateSidebar();

// --- Sidebar Logic / Animation ---
sidebarToggle.onclick = () => {
  sidebar.classList.toggle('open');
  sidebar.classList.toggle('closed');
};

function closeSidebar() {
  sidebar.classList.add('closed');
  sidebar.classList.remove('open');
}
function openSidebar() {
  sidebar.classList.add('open');
  sidebar.classList.remove('closed');
}

sidebar.addEventListener('click', e => {
  if(e.target.classList.contains('expander')) {
    const section = e.target.dataset.section;
    // Collapse all
    document.querySelectorAll('.sidebar-section').forEach(sec => sec.classList.remove('open'));
    // Expand this
    e.target.closest('.sidebar-section').classList.toggle('open');
    // Animate submenu
    const submenu = e.target.closest('.sidebar-section').querySelector('.sidebar-submenu');
    if(submenu) submenu.classList.toggle('active');
  }
});

// --- Expand Subject -> Show 1st/2nd term buttons, then go to page on click ---
function expandSubject(type, subjectId, subjectLabel) {
  // Animate: show 1st/2nd term
  const submenu = document.createElement('ul');
  submenu.className = 'sidebar-submenu';
  submenu.innerHTML = `
    <li><button onclick="goToSection('${type}','${subjectId}','${subjectLabel}','first')">First Term</button></li>
    <li><button onclick="goToSection('${type}','${subjectId}','${subjectLabel}','second')">Second Term</button></li>
  `;
  // Remove old term menus
  document.querySelectorAll('.sidebar-submenu.terms').forEach(el => el.remove());
  // Insert after clicked subject
  const subjectBtns = document.querySelectorAll('.subject-btn');
  subjectBtns.forEach(btn => btn.classList.remove('active'));
  submenu.classList.add('terms');
  const subjectBtn = Array.from(subjectBtns).find(btn => btn.textContent === subjectLabel);
  if(subjectBtn) {
    subjectBtn.classList.add('active');
    subjectBtn.parentElement.appendChild(submenu);
  }
  // Animation
  setTimeout(() => { submenu.classList.add('active'); }, 10);
}

// --- Navigation to dynamic pages ---
window.goToSection = function(type, subjectId, subjectLabel, term) {
  // type: lessons/exercises/summaries
  // term: first/second
  closeSidebar();
  home.classList.add('hidden');
  dynamicPage.classList.remove('hidden');
  // Page title
  let pageTitle = `${type.charAt(0).toUpperCase() + type.slice(1)} - ${subjectLabel} - ${term === "first" ? "First Term" : "Second Term"}`;
  let isHost = isCurrentUserHost();
  let uploadBtn = `<button class="btn-primary" onclick="requestUpload('${type}','${subjectId}','${term}')">Request Upload</button>`;
  let hostUploadBtn = isHost ? `<button class="btn-primary" onclick="hostUpload('${type}','${subjectId}','${term}')">Host Upload</button>` : '';
  dynamicPage.innerHTML = `
    <div class="dynamic-page-content">
      <h2>${pageTitle}</h2>
      <div class="lesson-list">
        <!-- Lessons/Exercises would be listed here (static for now) -->
        <p style="color:#888;">No items yet. ${isHost ? "Upload something to get started!" : "Request an upload or wait for the host to add items."}</p>
      </div>
      <div class="upload-btns" style="margin-top:1.2rem;">
        ${uploadBtn}
        ${hostUploadBtn}
      </div>
    </div>
  `;
  animatePage();
};

// --- Upload/Request Upload Placeholders ---
window.requestUpload = function(type, subjectId, term) {
  alert(`Request to upload a ${type.slice(0,-1)} for ${subjectId}, ${term === "first" ? "First Term" : "Second Term"} sent to the host! (Not implemented in static demo)`);
};
window.hostUpload = function(type, subjectId, term) {
  alert(`Host: Upload a ${type.slice(0,-1)} for ${subjectId}, ${term === "first" ? "First Term" : "Second Term"} (Not implemented in static demo)`);
};

// --- Comment Section Page ---
function showComments() {
  closeSidebar();
  home.classList.add('hidden');
  dynamicPage.classList.remove('hidden');
  dynamicPage.innerHTML = `
    <section class="comment-section">
      <h2>Community Comments</h2>
      <ul class="comments-list" id="commentsList"></ul>
      <form class="comment-form" id="commentForm">
        <input type="text" id="commentInput" placeholder="Write a comment..." required maxlength="300"/>
        <button type="submit" class="btn-primary">Send</button>
      </form>
    </section>
  `;
  renderComments();
  document.getElementById('commentForm').onsubmit = handleCommentSubmit;
}
document.querySelector('.expander[data-section="comments"]').onclick = showComments;

// --- Comments Logic ---
let comments = JSON.parse(localStorage.getItem('comments') || '[]');
function renderComments() {
  const list = document.getElementById('commentsList');
  if(!list) return;
  list.innerHTML = '';
  comments.forEach(c => {
    const li = document.createElement('li');
    li.className = 'comment';
    li.innerHTML = `
      <div class="avatar">${c.isHost ? '👑' : c.name.charAt(0).toUpperCase()}</div>
      <div class="comment-content">${escapeHTML(c.text)}${c.isHost ? ' <span class="host-crown" title="Host">👑</span>' : ''}</div>
      <div class="comment-time">${new Date(c.time).toLocaleString()}</div>
    `;
    list.appendChild(li);
  });
}
function handleCommentSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('commentInput');
  const text = input.value.trim();
  if(!text) return;
  const isHost = isCurrentUserHost();
  const name = isHost ? "Host" : user?.name || "Anonymous";
  comments.push({
    name, text,
    isHost,
    time: Date.now()
  });
  localStorage.setItem('comments', JSON.stringify(comments));
  input.value = '';
  renderComments();
  showNotification("New comment added!");
}
function isCurrentUserHost() {
  return user && user.name && user.name.toLowerCase() === "host";
}

// --- Home Page: Schedule Table ---
function generateScheduleTable() {
  const tbody = document.querySelector('#scheduleTable tbody');
  tbody.innerHTML = '';
  HOURS.forEach(hour => {
    const tr = document.createElement('tr');
    // Hour column
    const tdHour = document.createElement('td');
    tdHour.textContent = hour;
    tdHour.style.background = 'var(--pastel-indigo)';
    tdHour.style.fontWeight = "bold";
    tr.appendChild(tdHour);
    // Days columns
    DAYS.forEach(day => {
      const td = document.createElement('td');
      td.tabIndex = 0;
      td.setAttribute('data-day', day);
      td.setAttribute('data-hour', hour);
      td.textContent = userSchedule[day]?.[hour] || '';
      td.onclick = () => editCell(td, day, hour);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}
function editCell(td, day, hour) {
  const prev = td.textContent;
  td.innerHTML = `<input type="text" value="${prev}" style="width:90%;" maxlength="20"/>`;
  const input = td.querySelector('input');
  input.focus();
  input.onblur = () => {
    const val = input.value.trim();
    td.textContent = val;
    userSchedule[day] = userSchedule[day] || {};
    userSchedule[day][hour] = val;
    localStorage.setItem('userSchedule', JSON.stringify(userSchedule));
  };
  input.onkeydown = e => {
    if(e.key === "Enter") input.blur();
  };
}

// --- Registration Logic ---
registerBtn.onclick = () => {
  registerForm.classList.remove('hidden');
  registerBtn.classList.add('hidden');
};

registerForm.onsubmit = e => {
  e.preventDefault();
  const name = regName.value.trim();
  const city = regCity.value.trim();
  if(!name || !city) return;
  user = {name, city};
  localStorage.setItem('user', JSON.stringify(user));
  // Notify host (here: just a popup, in real app: send to host)
  alert(`Welcome ${name} from ${city}! Your registration info will be sent to the host.`);
  welcome.classList.add('hidden');
  welcome.classList.remove('visible');
  home.classList.remove('hidden');
  usernameSpan.textContent = name;
  userSchedule = JSON.parse(localStorage.getItem('userSchedule') || '{}');
  generateScheduleTable();
  showNotification("Welcome!");
};

// --- Page Animation Helper ---
function animatePage() {
  dynamicPage.classList.remove('hidden');
  dynamicPage.style.opacity = 0;
  setTimeout(() => {
    dynamicPage.style.opacity = 1;
  }, 40);
}

// --- Notification Logic ---
function showNotification(msg) {
  notificationDot.style.display = 'block';
  notificationBtn.title = msg;
}

notificationBtn.onclick = () => {
  notificationDot.style.display = 'none';
  alert("Notifications:\n- New lessons, exercises, requests, or comments will appear here. (Static demo)");
};

// --- On Load: Check user, show proper page ---
function onLoad() {
  user = JSON.parse(localStorage.getItem('user') || 'null');
  userSchedule = JSON.parse(localStorage.getItem('userSchedule') || '{}');
  if(user && user.name) {
    welcome.classList.add('hidden');
    home.classList.remove('hidden');
    usernameSpan.textContent = user.name;
    generateScheduleTable();
  } else {
    welcome.classList.remove('hidden');
    home.classList.add('hidden');
  }
  dynamicPage.classList.add('hidden');
}
onLoad();

// --- Helper: Escape HTML for comments, etc ---
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, function(m) {
    return ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m];
  });
}

// --- For direct navigation fix: close terms submenus on sidebar ---
window.onclick = function(e) {
  if(!sidebar.contains(e.target) && !sidebar.classList.contains('closed')) {
    closeSidebar();
  }
}