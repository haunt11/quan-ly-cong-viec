// ==========================================
// STATE MANAGEMENT & DATA DEFINITIONS
// ==========================================

let projects = [];
let members = [];
let tasks = [];
let projectMembers = {}; // projectId -> Array of memberId

let currentProjectId = null;
let currentView = 'kanban'; // kanban, list, matrix, calendar, analytics
let searchQuery = '';
let listFilters = {
  priority: 'all',
  matrix: 'all',
  assignee: 'all'
};

let currentCalendarDate = new Date();
let activeTaskSubtasks = []; // temporary holder for modal subtasks
let activeTaskComments = []; // temporary holder for modal comments

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const projectsListUl = document.getElementById('projects-list-ul');
const projectMembersListDiv = document.getElementById('project-members-list-div');
const currentProjectTitle = document.getElementById('current-project-title');
const globalSearchInput = document.getElementById('global-search-input');
const viewButtons = document.querySelectorAll('.view-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeToggleIcon = document.getElementById('theme-toggle-icon');
const globalFloatingAddBtn = document.getElementById('global-floating-add-btn');

// Modals
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const projectModal = document.getElementById('project-modal');
const projectForm = document.getElementById('project-form');
const membersModal = document.getElementById('members-modal');
const addMemberForm = document.getElementById('add-member-form');
const modalMembersListContainer = document.getElementById('modal-members-list-container');

// ==========================================
// MOCK DATA (VIETNAMESE)
// ==========================================
const MOCK_PROJECTS = [
  { id: 'proj-1', name: '📍 Chiến dịch Marketing Q3' },
  { id: 'proj-2', name: '💻 Phát triển Website TaskFlow' }
];

const MOCK_MEMBERS = [
  { id: 'mem-1', name: 'Nguyễn Văn Nam', email: 'nam.nv@taskflow.vn', color: '#4f46e5' }, // Indigo
  { id: 'mem-2', name: 'Trần Thị Mai', email: 'mai.tt@taskflow.vn', color: '#10b981' }, // Emerald
  { id: 'mem-3', name: 'Lê Hoàng Long', email: 'long.lh@taskflow.vn', color: '#f59e0b' }, // Amber
  { id: 'mem-4', name: 'Phạm Minh Quân', email: 'quan.pm@taskflow.vn', color: '#ec4899' }  // Pink
];

const MOCK_PROJECT_MEMBERS = {
  'proj-1': ['mem-1', 'mem-2', 'mem-3'],
  'proj-2': ['mem-1', 'mem-3', 'mem-4']
};

const MOCK_TASKS = [
  {
    id: 'task-1',
    projectId: 'proj-1',
    title: 'Nghiên cứu đối thủ cạnh tranh trực tiếp',
    desc: 'Thu thập thông tin về chiến dịch chạy quảng cáo của đối thủ trong tháng trước và báo cáo lại cho đội ngũ.',
    priority: 'high',
    matrix: 'q2', // Quan trọng - Không khẩn cấp
    assigneeId: 'mem-2',
    status: 'doing',
    dueDate: '2026-06-15',
    subtasks: [
      { id: 'sub-1-1', text: 'Tìm kiếm danh sách 5 đối thủ lớn nhất', completed: true },
      { id: 'sub-1-2', text: 'Phân tích từ khóa quảng cáo của đối thủ', completed: false },
      { id: 'sub-1-3', text: 'Viết báo cáo tóm tắt (Google Slide)', completed: false }
    ],
    comments: [
      { id: 'com-1-1', author: 'Trần Thị Mai', text: 'Đã hoàn thành bước phân tích danh sách đối thủ.', timestamp: '05/06/2026 09:30' }
    ]
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    title: 'Chuẩn bị ngân sách và duyệt chi phí quảng cáo',
    desc: 'Lập ngân sách dự kiến chi tiết cho các kênh Ads (Facebook, Google, TikTok) và trình giám đốc duyệt.',
    priority: 'urgent',
    matrix: 'q1', // Khẩn cấp - Quan trọng
    assigneeId: 'mem-1',
    status: 'todo',
    dueDate: '2026-06-08',
    subtasks: [
      { id: 'sub-2-1', text: 'Thống nhất KPI quảng cáo với các team lead', completed: false },
      { id: 'sub-2-2', text: 'Lập bảng Excel tính toán chi phí dự trù', completed: false }
    ],
    comments: []
  },
  {
    id: 'task-3',
    projectId: 'proj-1',
    title: 'Họp khởi động chiến dịch Marketing Q3',
    desc: 'Họp toàn đội ngũ để thông qua kế hoạch hành động và phân công công việc cụ thể.',
    priority: 'medium',
    matrix: 'q3', // Khẩn cấp - Không quan trọng
    assigneeId: 'mem-3',
    status: 'done',
    dueDate: '2026-06-04',
    subtasks: [
      { id: 'sub-3-1', text: 'Gửi lịch hẹn qua Outlook cho các thành viên', completed: true },
      { id: 'sub-3-2', text: 'Chuẩn bị phòng họp và máy chiếu', completed: true }
    ],
    comments: [
      { id: 'com-3-1', author: 'Lê Hoàng Long', text: 'Họp đã kết thúc tốt đẹp, biên bản họp đã gửi qua email.', timestamp: '04/06/2026 16:00' }
    ]
  },
  {
    id: 'task-4',
    projectId: 'proj-2',
    title: 'Thiết lập boilerplate và cấu trúc thư mục dự án',
    desc: 'Tạo khung dự án, cấu hình eslint, prettier, cài đặt các thư viện icons và style cơ bản.',
    priority: 'medium',
    matrix: 'q2', // Quan trọng - Không khẩn cấp
    assigneeId: 'mem-1',
    status: 'done',
    dueDate: '2026-06-06',
    subtasks: [
      { id: 'sub-4-1', text: 'Khởi tạo repo GitHub', completed: true },
      { id: 'sub-4-2', text: 'Cài đặt cấu hình TypeScript & Dev Server', completed: true }
    ],
    comments: []
  },
  {
    id: 'task-5',
    projectId: 'proj-2',
    title: 'Khắc phục lỗi hiển thị Sidebar trên Safari',
    desc: 'Lỗi vỡ layout khi trượt sidebar trên các phiên bản Safari cũ của iPad.',
    priority: 'urgent',
    matrix: 'q1', // Khẩn cấp - Quan trọng
    assigneeId: 'mem-4',
    status: 'doing',
    dueDate: '2026-06-07',
    subtasks: [
      { id: 'sub-5-1', text: 'Xác định lỗi CSS flexbox trên iOS Safari', completed: true },
      { id: 'sub-5-2', text: 'Viết CSS fallback tương thích chéo', completed: false }
    ],
    comments: []
  },
  {
    id: 'task-6',
    projectId: 'proj-2',
    title: 'Lọc và dọn dẹp các thư viện npm dư thừa',
    desc: 'Kiểm tra package.json, xóa bỏ các package không sử dụng để giảm kích thước bundle size.',
    priority: 'low',
    matrix: 'q4', // Không khẩn cấp - Không quan trọng
    assigneeId: 'mem-3',
    status: 'todo',
    dueDate: '2026-06-25',
    subtasks: [],
    comments: []
  }
];

// ==========================================
// LOCAL STORAGE & DATA LOADING
// ==========================================
function loadData() {
  const localProjects = localStorage.getItem('tf_projects');
  const localMembers = localStorage.getItem('tf_members');
  const localTasks = localStorage.getItem('tf_tasks');
  const localProjectMembers = localStorage.getItem('tf_project_members');
  const localActiveProj = localStorage.getItem('tf_active_project');
  const localTheme = localStorage.getItem('tf_theme') || 'light';

  if (localProjects && localMembers && localTasks && localProjectMembers) {
    projects = JSON.parse(localProjects);
    members = JSON.parse(localMembers);
    tasks = JSON.parse(localTasks);
    projectMembers = JSON.parse(localProjectMembers);
  } else {
    // Seed mock data
    projects = [...MOCK_PROJECTS];
    members = [...MOCK_MEMBERS];
    tasks = [...MOCK_TASKS];
    projectMembers = { ...MOCK_PROJECT_MEMBERS };
    saveData();
  }

  // Set active project
  if (localActiveProj && projects.some(p => p.id === localActiveProj)) {
    currentProjectId = localActiveProj;
  } else if (projects.length > 0) {
    currentProjectId = projects[0].id;
  }

  // Apply theme
  if (localTheme === 'dark') {
    document.body.classList.add('dark');
    themeToggleIcon.setAttribute('data-lucide', 'sun');
  } else {
    document.body.classList.remove('dark');
    themeToggleIcon.setAttribute('data-lucide', 'moon');
  }
  lucide.createIcons();
}

function saveData() {
  localStorage.setItem('tf_projects', JSON.stringify(projects));
  localStorage.setItem('tf_members', JSON.stringify(members));
  localStorage.setItem('tf_tasks', JSON.stringify(tasks));
  localStorage.setItem('tf_project_members', JSON.stringify(projectMembers));
  localStorage.setItem('tf_active_project', currentProjectId);
}

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'info') {
  const toastContainer = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'info';
  if (type === 'success') icon = 'check-circle';
  if (type === 'error') icon = 'alert-triangle';
  
  toast.innerHTML = `
    <i data-lucide="${icon}"></i>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);
  lucide.createIcons();
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3000);
}

// Add animation keyframes for toast fadeOut dynamically
if (!document.getElementById('toast-keyframes')) {
  const style = document.createElement('style');
  style.id = 'toast-keyframes';
  style.innerHTML = `
    @keyframes fadeOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(10px); }
    }
  `;
  document.head.appendChild(style);
}

// ==========================================
// CONFETTI ANIMATION (CANVAS)
// ==========================================
function triggerConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  
  // Set sizes
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const particles = [];
  const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];
  
  // Create 120 confetti pieces launching from lower-middle left and right
  for (let i = 0; i < 120; i++) {
    const isLeft = i % 2 === 0;
    particles.push({
      x: isLeft ? 0 : canvas.width,
      y: canvas.height - 100,
      vx: isLeft ? (Math.random() * 12 + 6) : -(Math.random() * 12 + 6),
      vy: -(Math.random() * 18 + 12),
      size: Math.random() * 10 + 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      opacity: 1
    });
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.45; // gravity
      p.vx *= 0.98; // air resistance
      p.rotation += p.rotationSpeed;
      
      // slowly fade after starting to fall
      if (p.vy > 2) {
        p.opacity -= 0.012;
      }
      
      if (p.y < canvas.height && p.opacity > 0 && p.x > -50 && p.x < canvas.width + 50) {
        active = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        
        // Draw rectangle confetti
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    });
    
    if (active) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animate();
}

// ==========================================
// HELPER LOGIC FOR RENDERERS
// ==========================================
function getProjectTasks(projId) {
  return tasks.filter(t => t.projectId === projId);
}

function getProjectMembers(projId) {
  const memberIds = projectMembers[projId] || [];
  return members.filter(m => memberIds.includes(m.id));
}

function getTaskAssignee(task) {
  if (!task.assigneeId) return null;
  return members.find(m => m.id === task.assigneeId) || null;
}

// HTML generator for small Member Avatars
function generateAvatarHTML(member, sizeClass = '') {
  if (!member) return '';
  const initials = member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  return `<div class="member-avatar ${sizeClass}" style="background-color: ${member.color}" title="${member.name} (${member.email})">${initials}</div>`;
}

// Check overdue
function isOverdue(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  return due < today;
}

function formatDate(dateStr) {
  if (!dateStr) return 'Không có';
  const parts = dateStr.split('-');
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Task card render helper
function buildTaskCardHTML(task) {
  const assignee = getTaskAssignee(task);
  const avatarHTML = assignee ? generateAvatarHTML(assignee) : '';
  
  // Progress calculations
  const totalSub = task.subtasks ? task.subtasks.length : 0;
  const completedSub = task.subtasks ? task.subtasks.filter(s => s.completed).length : 0;
  const progressPercent = totalSub > 0 ? Math.round((completedSub / totalSub) * 100) : 0;
  
  let progressHTML = '';
  if (totalSub > 0) {
    progressHTML = `
      <div style="display:flex; flex-direction:column; gap:4px;">
        <div class="subtask-summary">
          <i data-lucide="check-square"></i>
          <span>${completedSub}/${totalSub} việc con (${progressPercent}%)</span>
        </div>
        <div class="subtask-progress-bar">
          <div class="subtask-progress-fill" style="width: ${progressPercent}%"></div>
        </div>
      </div>
    `;
  }
  
  const prioLabels = { low: 'Thấp', medium: 'T.Bình', high: 'Cao', urgent: 'Khẩn cấp' };
  const matrixLabels = { q1: 'Q1: Do', q2: 'Q2: Plan', q3: 'Q3: Delegate', q4: 'Q4: Eliminate' };
  
  const overdueClass = isOverdue(task.dueDate) && task.status !== 'done' ? 'overdue' : '';
  const calendarIcon = `<i data-lucide="calendar"></i>`;

  return `
    <div class="task-card" draggable="true" data-id="${task.id}" id="card-${task.id}">
      <div class="task-card-header">
        <span class="task-card-title">${escapeHTML(task.title)}</span>
      </div>
      ${task.desc ? `<p class="task-card-desc">${escapeHTML(task.desc)}</p>` : ''}
      
      ${progressHTML}
      
      <div class="task-card-meta">
        <div class="task-card-badges">
          <span class="badge badge-${task.priority}">${prioLabels[task.priority]}</span>
          <span class="badge badge-${task.matrix}">${matrixLabels[task.matrix]}</span>
        </div>
        
        <div style="display:flex; align-items:center; gap:8px;">
          ${task.dueDate ? `
            <span class="task-due-date ${overdueClass}">
              ${calendarIcon}
              <span>${formatDate(task.dueDate)}</span>
            </span>
          ` : ''}
          ${avatarHTML}
        </div>
      </div>
    </div>
  `;
}

function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==========================================
// RENDER: SIDEBAR (PROJECTS & MEMBERS)
// ==========================================
function renderSidebar() {
  // Render Projects List
  projectsListUl.innerHTML = '';
  projects.forEach(project => {
    const isActive = project.id === currentProjectId;
    const count = getProjectTasks(project.id).length;
    
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="#" class="sidebar-menu-item ${isActive ? 'active' : ''}" data-project-id="${project.id}">
        <span class="sidebar-menu-item-left">
          <i data-lucide="folder"></i>
          <span class="project-name-span">${escapeHTML(project.name)}</span>
        </span>
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:11px; color:var(--text-muted); font-weight:600;">${count}</span>
          <div class="project-actions">
            <button class="project-action-btn edit-proj-btn" data-id="${project.id}" title="Sửa tên">
              <i data-lucide="edit-2"></i>
            </button>
            <button class="project-action-btn delete-proj-btn" data-id="${project.id}" title="Xóa">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      </a>
    `;
    
    // Bind project item click
    li.querySelector('.sidebar-menu-item').addEventListener('click', (e) => {
      // Avoid triggering when clicking edit/delete buttons
      if (e.target.closest('.project-action-btn')) return;
      e.preventDefault();
      currentProjectId = project.id;
      saveData();
      renderSidebar();
      renderActiveView();
    });
    
    // Bind Edit Project
    li.querySelector('.edit-proj-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      openProjectModal(project.id);
    });
    
    // Bind Delete Project
    li.querySelector('.delete-proj-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      deleteProject(project.id);
    });
    
    projectsListUl.appendChild(li);
  });

  // Render Project Members
  projectMembersListDiv.innerHTML = '';
  const currentMembers = getProjectMembers(currentProjectId);
  
  if (currentMembers.length === 0) {
    projectMembersListDiv.innerHTML = `<span style="font-size:12px; color:var(--text-muted); padding:4px 8px;">Chưa có thành viên.</span>`;
  } else {
    currentMembers.forEach(m => {
      const div = document.createElement('div');
      div.className = 'member-item';
      div.innerHTML = `
        ${generateAvatarHTML(m)}
        <div class="member-item-info">
          <span style="font-weight: 500;">${escapeHTML(m.name)}</span>
          <span class="member-item-email">${escapeHTML(m.email)}</span>
        </div>
        <button class="member-remove-btn" data-member-id="${m.id}" title="Xóa khỏi dự án">
          <i data-lucide="user-minus" style="width:14px; height:14px;"></i>
        </button>
      `;
      
      div.querySelector('.member-remove-btn').addEventListener('click', (e) => {
        e.preventDefault();
        removeMemberFromProject(m.id);
      });
      
      projectMembersListDiv.appendChild(div);
    });
  }
  
  // Set project title in Navbar
  const currentProj = projects.find(p => p.id === currentProjectId);
  currentProjectTitle.textContent = currentProj ? currentProj.name : 'Vui lòng chọn dự án';
  
  lucide.createIcons();
}

// ==========================================
// RENDER: VIEW CONTROLLERS
// ==========================================
function renderActiveView() {
  // Hide all view panes
  document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
  
  // Show active view pane
  const activePane = document.getElementById(`view-${currentView}`);
  if (activePane) {
    activePane.classList.add('active');
  }

  // Set active class on navbar buttons
  viewButtons.forEach(btn => {
    if (btn.getAttribute('data-view') === currentView) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Switch to render corresponding view logic
  if (currentView === 'kanban') {
    renderKanbanView();
  } else if (currentView === 'list') {
    renderListView();
  } else if (currentView === 'matrix') {
    renderMatrixView();
  } else if (currentView === 'calendar') {
    renderCalendarView();
  } else if (currentView === 'analytics') {
    renderAnalyticsView();
  }
}

// Filter tasks helper by search & lists
function filterTasks(taskList) {
  return taskList.filter(task => {
    // Search query check
    const matchesSearch = searchQuery === '' || 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (task.desc && task.desc.toLowerCase().includes(searchQuery.toLowerCase()));
      
    return matchesSearch;
  });
}

// Register Drag and Drop on task cards
function registerCardDragEvents(card) {
  card.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', card.getAttribute('data-id'));
    card.classList.add('dragging');
  });
  
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
  });
  
  card.addEventListener('click', () => {
    const taskId = card.getAttribute('data-id');
    openTaskModal(taskId);
  });
}

// ==========================================
// KANBAN VIEW
// ==========================================
function renderKanbanView() {
  const projTasks = filterTasks(getProjectTasks(currentProjectId));
  const statuses = ['todo', 'doing', 'review', 'done'];
  
  statuses.forEach(status => {
    const listEl = document.getElementById(`task-list-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    listEl.innerHTML = '';
    
    const statusTasks = projTasks.filter(t => t.status === status);
    countEl.textContent = statusTasks.length;
    
    statusTasks.forEach(task => {
      const cardWrapper = document.createElement('div');
      cardWrapper.innerHTML = buildTaskCardHTML(task);
      const card = cardWrapper.firstElementChild;
      registerCardDragEvents(card);
      listEl.appendChild(card);
    });
  });
  
  // Setup HTML5 Drag and Drop listeners for columns
  document.querySelectorAll('.kanban-column').forEach(column => {
    // Clear old listeners if any (simple replace node clone method or just standard check)
    column.ondragover = (e) => {
      e.preventDefault();
      column.classList.add('drag-over');
    };
    
    column.ondragleave = () => {
      column.classList.remove('drag-over');
    };
    
    column.ondrop = (e) => {
      e.preventDefault();
      column.classList.remove('drag-over');
      const taskId = e.dataTransfer.getData('text/plain');
      const targetStatus = column.getAttribute('data-status');
      
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1 && tasks[taskIndex].status !== targetStatus) {
        const oldStatus = tasks[taskIndex].status;
        tasks[taskIndex].status = targetStatus;
        
        // Log activity
        const todayStr = getFormattedNow();
        const actionText = `Chuyển trạng thái từ "${getStatusLabel(oldStatus)}" sang "${getStatusLabel(targetStatus)}"`;
        tasks[taskIndex].comments.push({
          id: 'log-' + Date.now(),
          author: 'Hệ thống',
          text: actionText,
          timestamp: todayStr
        });
        
        saveData();
        renderSidebar(); // update counters in sidebar
        renderKanbanView();
        
        // Success celebration if marked done
        if (targetStatus === 'done') {
          showToast(`Hoàn thành công việc: "${tasks[taskIndex].title}"! 🎉`, 'success');
          triggerConfetti();
        } else {
          showToast(`Đã chuyển công việc sang "${getStatusLabel(targetStatus)}".`);
        }
      }
    };
  });
  
  lucide.createIcons();
}

function getStatusLabel(status) {
  const labels = { todo: 'Cần làm', doing: 'Đang làm', review: 'Đánh giá', done: 'Hoàn thành' };
  return labels[status] || status;
}

function getFormattedNow() {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  const hr = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${d}/${m}/${y} ${hr}:${min}`;
}

// ==========================================
// LIST VIEW
// ==========================================
function renderListView() {
  const tableBody = document.getElementById('list-table-body');
  tableBody.innerHTML = '';
  
  // Load assignee options in list filter
  const filterAssigneeEl = document.getElementById('filter-assignee');
  const currentMembers = getProjectMembers(currentProjectId);
  const prevSelectedAssignee = filterAssigneeEl.value;
  
  filterAssigneeEl.innerHTML = '<option value="all">Người thực hiện: Tất cả</option>';
  currentMembers.forEach(m => {
    filterAssigneeEl.innerHTML += `<option value="${m.id}">${escapeHTML(m.name)}</option>`;
  });
  
  // Keep selection if exists
  if (Array.from(filterAssigneeEl.options).some(o => o.value === prevSelectedAssignee)) {
    filterAssigneeEl.value = prevSelectedAssignee;
  }
  
  // Filter core
  let filtered = getProjectTasks(currentProjectId);
  
  // Search query filter
  filtered = filterTasks(filtered);
  
  // Priority filter
  if (listFilters.priority !== 'all') {
    filtered = filtered.filter(t => t.priority === listFilters.priority);
  }
  // Eisenhower filter
  if (listFilters.matrix !== 'all') {
    filtered = filtered.filter(t => t.matrix === listFilters.matrix);
  }
  // Assignee filter
  if (listFilters.assignee !== 'all') {
    filtered = filtered.filter(t => t.assigneeId === listFilters.assignee);
  }
  
  if (filtered.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">
          Không tìm thấy công việc nào phù hợp với bộ lọc.
        </td>
      </tr>
    `;
    return;
  }
  
  filtered.forEach(task => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-id', task.id);
    
    const assignee = getTaskAssignee(task);
    const assigneeName = assignee ? assignee.name : '<span style="color:var(--text-muted);">Chưa phân công</span>';
    
    const prioLabels = { low: 'Thấp', medium: 'Trung bình', high: 'Cao', urgent: 'Khẩn cấp' };
    const matrixLabels = { q1: 'Q1: Khẩn cấp & Q.Trọng', q2: 'Q2: Q.Trọng, Ko khẩn', q3: 'Q3: Khẩn, Ko Q.Trọng', q4: 'Q4: Ko Q.Trọng & Khẩn' };
    const statusLabels = { todo: 'Cần làm', doing: 'Đang làm', review: 'Đánh giá', done: 'Hoàn thành' };
    
    const overdueClass = isOverdue(task.dueDate) && task.status !== 'done' ? 'overdue' : '';

    tr.innerHTML = `
      <td>
        <div class="list-task-title">${escapeHTML(task.title)}</div>
        ${task.desc ? `<div class="list-task-desc">${escapeHTML(task.desc)}</div>` : ''}
      </td>
      <td>
        <span class="status-indicator">
          <span class="column-dot column-dot-${task.status}"></span>
          <span>${statusLabels[task.status]}</span>
        </span>
      </td>
      <td>
        <span class="task-due-date ${overdueClass}">
          <i data-lucide="calendar" style="width:12px; height:12px;"></i>
          <span>${formatDate(task.dueDate)}</span>
        </span>
      </td>
      <td><span class="badge badge-${task.priority}">${prioLabels[task.priority]}</span></td>
      <td><span class="badge badge-${task.matrix}">${matrixLabels[task.matrix]}</span></td>
      <td style="display:flex; align-items:center; gap:8px; border-bottom:none; height:100%; min-height:55px;">
        ${assignee ? generateAvatarHTML(assignee) : ''}
        <span>${assigneeName}</span>
      </td>
    `;
    
    tr.addEventListener('click', () => {
      openTaskModal(task.id);
    });
    
    tableBody.appendChild(tr);
  });
  
  lucide.createIcons();
}

// ==========================================
// EISENHOWER MATRIX VIEW
// ==========================================
function renderMatrixView() {
  const projTasks = filterTasks(getProjectTasks(currentProjectId));
  const quadrants = ['q1', 'q2', 'q3', 'q4'];
  
  quadrants.forEach(q => {
    const listEl = document.getElementById(`matrix-list-${q}`);
    listEl.innerHTML = '';
    
    const quadTasks = projTasks.filter(t => t.matrix === q);
    
    quadTasks.forEach(task => {
      const cardWrapper = document.createElement('div');
      cardWrapper.innerHTML = buildTaskCardHTML(task);
      const card = cardWrapper.firstElementChild;
      registerCardDragEvents(card);
      listEl.appendChild(card);
    });
  });
  
  // Setup HTML5 Drag and Drop for Matrix quadrants
  document.querySelectorAll('.matrix-quadrant').forEach(quadrant => {
    quadrant.ondragover = (e) => {
      e.preventDefault();
      quadrant.classList.add('drag-over');
    };
    
    quadrant.ondragleave = () => {
      quadrant.classList.remove('drag-over');
    };
    
    quadrant.ondrop = (e) => {
      e.preventDefault();
      quadrant.classList.remove('drag-over');
      const taskId = e.dataTransfer.getData('text/plain');
      const targetQuadrant = quadrant.getAttribute('data-quadrant');
      
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1 && tasks[taskIndex].matrix !== targetQuadrant) {
        const oldMatrix = tasks[taskIndex].matrix;
        tasks[taskIndex].matrix = targetQuadrant;
        
        const matrixLabels = { q1: 'Q1', q2: 'Q2', q3: 'Q3', q4: 'Q4' };
        
        // Log activity
        const todayStr = getFormattedNow();
        tasks[taskIndex].comments.push({
          id: 'log-' + Date.now(),
          author: 'Hệ thống',
          text: `Chuyển ma trận từ "${matrixLabels[oldMatrix]}" sang "${matrixLabels[targetQuadrant]}"`,
          timestamp: todayStr
        });
        
        saveData();
        renderMatrixView();
        showToast(`Đã chuyển công việc sang ô ${matrixLabels[targetQuadrant].toUpperCase()}.`);
      }
    };
  });
  
  lucide.createIcons();
}

// ==========================================
// CALENDAR VIEW
// ==========================================
function renderCalendarView() {
  const currentMonthEl = document.getElementById('calendar-current-month');
  const gridCells = document.getElementById('calendar-grid-cells');
  gridCells.innerHTML = '';
  
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  // Set month title
  const monthNames = ['Tháng Một', 'Tháng Hai', 'Tháng Ba', 'Tháng Tư', 'Tháng Năm', 'Tháng Sáu', 'Tháng Bảy', 'Tháng Tám', 'Tháng Chín', 'Tháng Mười', 'Tháng Mười Một', 'Tháng Mười Hai'];
  currentMonthEl.textContent = `${monthNames[month]} / ${year}`;
  
  // First day of current month
  const firstDay = new Date(year, month, 1);
  const startDayOfWeek = firstDay.getDay(); // 0: CN, 1: T2...
  
  // Total days in current month
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  // Total days in previous month
  const prevMonthTotalDays = new Date(year, month, 0).getDate();
  
  const projTasks = filterTasks(getProjectTasks(currentProjectId));
  
  // Load grid boxes (always showing 42 grids to keep calendar height consistent)
  let dayCount = 1;
  let nextMonthDayCount = 1;
  
  for (let i = 0; i < 42; i++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day';
    
    let cellDate = null;
    
    if (i < startDayOfWeek) {
      // Prev month cells
      const prevDay = prevMonthTotalDays - startDayOfWeek + i + 1;
      cell.classList.add('different-month');
      cell.innerHTML = `<span class="day-number">${prevDay}</span>`;
      cellDate = new Date(year, month - 1, prevDay);
    } else if (dayCount <= totalDays) {
      // Current month cells
      const today = new Date();
      if (dayCount === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
        cell.classList.add('today');
      }
      cell.innerHTML = `<span class="day-number">${dayCount}</span>`;
      cellDate = new Date(year, month, dayCount);
      dayCount++;
    } else {
      // Next month cells
      cell.classList.add('different-month');
      cell.innerHTML = `<span class="day-number">${nextMonthDayCount}</span>`;
      cellDate = new Date(year, month + 1, nextMonthDayCount);
      nextMonthDayCount++;
    }
    
    // Check if cellDate matches tasks due date
    if (cellDate) {
      const cellDateStr = getISODateString(cellDate);
      const dateTasks = projTasks.filter(t => t.dueDate === cellDateStr);
      
      if (dateTasks.length > 0) {
        const tasksContainer = document.createElement('div');
        tasksContainer.className = 'calendar-day-tasks';
        
        dateTasks.forEach(task => {
          const taskTag = document.createElement('div');
          taskTag.className = 'calendar-task-tag';
          taskTag.textContent = task.title;
          taskTag.title = `${task.title} (Hạn: ${formatDate(task.dueDate)})`;
          
          // Style priority border left
          taskTag.style.borderLeft = `3px solid var(--prio-${task.priority})`;
          if (task.status === 'done') {
            taskTag.style.textDecoration = 'line-through';
            taskTag.style.opacity = '0.6';
          }
          
          taskTag.addEventListener('click', (e) => {
            e.stopPropagation();
            openTaskModal(task.id);
          });
          
          tasksContainer.appendChild(taskTag);
        });
        
        cell.appendChild(tasksContainer);
      }
      
      // Allow adding a task on empty click on today/this month
      cell.addEventListener('click', () => {
        openTaskModal(null, cellDateStr);
      });
    }
    
    gridCells.appendChild(cell);
  }
}

function getISODateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ==========================================
// ANALYTICS VIEW (SVG CHARTS)
// ==========================================
function renderAnalyticsView() {
  const projTasks = getProjectTasks(currentProjectId);
  const total = projTasks.length;
  
  // 1. Completion status Donut Chart
  const statusCounts = { todo: 0, doing: 0, review: 0, done: 0 };
  projTasks.forEach(t => {
    if (statusCounts[t.status] !== undefined) {
      statusCounts[t.status]++;
    }
  });
  
  const doneCount = statusCounts.done;
  const completionPercent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  
  document.getElementById('completion-percentage').textContent = `${completionPercent}%`;
  
  const donutSvg = document.getElementById('analytics-status-donut');
  const legendContainer = document.getElementById('status-legend-container');
  donutSvg.innerHTML = '';
  legendContainer.innerHTML = '';
  
  if (total === 0) {
    donutSvg.innerHTML = `
      <circle r="70" cx="100" cy="100" fill="none" stroke="var(--border-color)" stroke-width="12"></circle>
    `;
    legendContainer.innerHTML = `<span style="font-size:12px; color:var(--text-muted); text-align:center;">Chưa có dữ liệu công việc.</span>`;
  } else {
    // Render Donut circles segment logic
    const radius = 70;
    const circumference = 2 * Math.PI * radius; // ~439.8
    let accumulatedPercent = 0;
    
    const segments = [
      { key: 'todo', label: 'Cần làm', color: 'var(--status-todo)', count: statusCounts.todo },
      { key: 'doing', label: 'Đang làm', color: 'var(--status-doing)', count: statusCounts.doing },
      { key: 'review', label: 'Đánh giá', color: 'var(--status-review)', count: statusCounts.review },
      { key: 'done', label: 'Hoàn thành', color: 'var(--status-done)', count: statusCounts.done }
    ];
    
    segments.forEach(seg => {
      const pct = (seg.count / total);
      const strokeLength = pct * circumference;
      const strokeOffset = circumference - (accumulatedPercent * circumference);
      
      if (seg.count > 0) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('class', 'donut-segment');
        circle.setAttribute('r', radius);
        circle.setAttribute('cx', 100);
        circle.setAttribute('cy', 100);
        circle.setAttribute('stroke', seg.color);
        circle.setAttribute('stroke-dasharray', `${strokeLength} ${circumference - strokeLength}`);
        circle.setAttribute('stroke-dashoffset', strokeOffset);
        donutSvg.appendChild(circle);
      }
      
      accumulatedPercent += pct;
      
      // Add Legend HTML
      const legendItem = document.createElement('div');
      legendItem.className = 'legend-item';
      legendItem.innerHTML = `
        <div class="legend-label-container">
          <span class="legend-color" style="background-color: ${seg.color}"></span>
          <span>${seg.label}</span>
        </div>
        <span class="legend-value">${seg.count} (${Math.round(pct * 100)}%)</span>
      `;
      legendContainer.appendChild(legendItem);
    });
  }
  
  // 2. Eisenhower Matrix Bar Chart
  const matrixCounts = { q1: 0, q2: 0, q3: 0, q4: 0 };
  projTasks.forEach(t => {
    if (matrixCounts[t.matrix] !== undefined) {
      matrixCounts[t.matrix]++;
    }
  });
  
  const matrixChart = document.getElementById('matrix-bar-chart');
  matrixChart.innerHTML = '';
  
  const matrixLabels = {
    q1: { text: 'Q1: Khẩn cấp & Q.Trọng', color: 'var(--q1-color)' },
    q2: { text: 'Q2: Quan trọng, Ko khẩn', color: 'var(--q2-color)' },
    q3: { text: 'Q3: Khẩn, Ko Q.Trọng', color: 'var(--q3-color)' },
    q4: { text: 'Q4: Ko Q.Trọng & Khẩn', color: 'var(--q4-color)' }
  };
  
  Object.keys(matrixCounts).forEach(key => {
    const count = matrixCounts[key];
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <div class="bar-row-info">
        <span style="font-weight:600; color:${matrixLabels[key].color}">${matrixLabels[key].text}</span>
        <span>${count} (${pct}%)</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width: 0%; background-color: ${matrixLabels[key].color}"></div>
      </div>
    `;
    
    matrixChart.appendChild(row);
    // Trigger transition animation
    setTimeout(() => {
      row.querySelector('.bar-fill').style.width = `${pct}%`;
    }, 100);
  });
  
  // 3. Member Performance Chart
  const memberChart = document.getElementById('member-bar-chart');
  memberChart.innerHTML = '';
  
  const currentMembers = getProjectMembers(currentProjectId);
  if (currentMembers.length === 0) {
    memberChart.innerHTML = `<span style="font-size:12px; color:var(--text-muted); text-align:center; padding:16px;">Không có thành viên trong dự án để hiển thị.</span>`;
  } else {
    // Find completed task count per member
    const memberPerformance = currentMembers.map(m => {
      const completed = projTasks.filter(t => t.assigneeId === m.id && t.status === 'done').length;
      const totalAssigned = projTasks.filter(t => t.assigneeId === m.id).length;
      return { member: m, completed, totalAssigned };
    });
    
    // Find max completed count for scaling bar width
    const maxCompleted = Math.max(...memberPerformance.map(m => m.completed), 1);
    
    memberPerformance.forEach(perf => {
      const widthPct = (perf.completed / maxCompleted) * 100;
      
      const row = document.createElement('div');
      row.className = 'bar-row';
      row.innerHTML = `
        <div class="bar-row-info">
          <span style="font-weight:600; display:flex; align-items:center; gap:6px;">
            ${generateAvatarHTML(perf.member, 'size-24')}
            <span>${escapeHTML(perf.member.name)}</span>
          </span>
          <span>Xong: <strong>${perf.completed}</strong> / ${perf.totalAssigned} việc</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: 0%; background-color: ${perf.member.color}"></div>
        </div>
      `;
      
      memberChart.appendChild(row);
      // Trigger transition animation
      setTimeout(() => {
        row.querySelector('.bar-fill').style.width = `${widthPct}%`;
      }, 100);
    });
  }
}

// Custom avatar size style injector helper
if (!document.getElementById('avatar-custom-sizes')) {
  const style = document.createElement('style');
  style.id = 'avatar-custom-sizes';
  style.innerHTML = `
    .member-avatar.size-24 {
      width: 20px;
      height: 20px;
      font-size: 8px;
    }
  `;
  document.head.appendChild(style);
}

// ==========================================
// MODAL: TASK EDITOR (ADD / EDIT)
// ==========================================
function openTaskModal(taskId = null, presetDateStr = null) {
  // Clear modal inputs
  taskForm.reset();
  document.getElementById('task-form-id').value = '';
  document.getElementById('task-comments-list').innerHTML = '';
  
  activeTaskSubtasks = [];
  activeTaskComments = [];
  
  // Set default due date to today if creating
  const todayISO = presetDateStr || getISODateString(new Date());
  document.getElementById('task-form-due-date').value = todayISO;
  
  // Render Project Member Options
  const assigneeSelect = document.getElementById('task-form-assignee');
  assigneeSelect.innerHTML = '<option value="">Chưa phân công</option>';
  
  const currentMembers = getProjectMembers(currentProjectId);
  currentMembers.forEach(m => {
    assigneeSelect.innerHTML += `<option value="${m.id}">${escapeHTML(m.name)}</option>`;
  });
  
  const deleteBtn = document.getElementById('task-delete-btn-modal');
  
  if (taskId) {
    // Edit mode
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById('task-modal-title').textContent = 'Chi tiết & Chỉnh sửa công việc';
    document.getElementById('task-form-id').value = task.id;
    document.getElementById('task-form-title').value = task.title;
    document.getElementById('task-form-desc').value = task.desc || '';
    document.getElementById('task-form-priority').value = task.priority;
    document.getElementById('task-form-matrix').value = task.matrix;
    document.getElementById('task-form-due-date').value = task.dueDate || '';
    document.getElementById('task-form-assignee').value = task.assigneeId || '';
    document.getElementById('task-form-status').value = task.status;
    
    activeTaskSubtasks = task.subtasks ? [...task.subtasks] : [];
    activeTaskComments = task.comments ? [...task.comments] : [];
    
    deleteBtn.style.display = 'block';
    // Bind task delete click inside modal
    deleteBtn.onclick = () => {
      deleteTask(task.id);
    };
  } else {
    // Add mode
    document.getElementById('task-modal-title').textContent = 'Thêm công việc mới';
    deleteBtn.style.display = 'none';
  }
  
  renderModalSubtasks();
  renderModalComments();
  
  taskModal.classList.add('active');
  lucide.createIcons();
}

function closeTaskModal() {
  taskModal.classList.remove('active');
}

function renderModalSubtasks() {
  const container = document.getElementById('subtasks-list-container');
  container.innerHTML = '';
  
  if (activeTaskSubtasks.length === 0) {
    container.innerHTML = `<span style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:8px;">Chưa có việc con nào được tạo.</span>`;
    return;
  }
  
  activeTaskSubtasks.forEach((sub, index) => {
    const div = document.createElement('div');
    div.className = 'subtask-item';
    div.innerHTML = `
      <div class="subtask-item-left">
        <input type="checkbox" class="subtask-checkbox" ${sub.completed ? 'checked' : ''}>
        <span class="subtask-text-span ${sub.completed ? 'completed' : ''}">${escapeHTML(sub.text)}</span>
      </div>
      <button type="button" class="subtask-delete-btn" data-index="${index}">
        <i data-lucide="trash-2" style="width:14px; height:14px;"></i>
      </button>
    `;
    
    // Toggle checkbox
    div.querySelector('.subtask-checkbox').addEventListener('change', (e) => {
      activeTaskSubtasks[index].completed = e.target.checked;
      renderModalSubtasks();
    });
    
    // Delete subtask click
    div.querySelector('.subtask-delete-btn').addEventListener('click', () => {
      activeTaskSubtasks.splice(index, 1);
      renderModalSubtasks();
    });
    
    container.appendChild(div);
  });
  lucide.createIcons();
}

function renderModalComments() {
  const container = document.getElementById('task-comments-list');
  container.innerHTML = '';
  
  if (activeTaskComments.length === 0) {
    container.innerHTML = `<span style="font-size:12px; color:var(--text-muted);">Không có bình luận hay nhật ký nào.</span>`;
    return;
  }
  
  // Sort reverse showing newest logs on top
  const sorted = [...activeTaskComments].reverse();
  
  sorted.forEach(c => {
    const div = document.createElement('div');
    div.className = 'comment-item';
    
    const isSystem = c.author === 'Hệ thống';
    const authorHTML = isSystem ? 
      `<strong style="color:var(--accent-primary);">${c.author}</strong>` : 
      `<strong>${escapeHTML(c.author)}</strong>`;
      
    div.innerHTML = `
      <div class="comment-meta">
        ${authorHTML}
        <span>${c.timestamp}</span>
      </div>
      <div class="comment-text">${escapeHTML(c.text)}</div>
    `;
    container.appendChild(div);
  });
}

function addSubtask() {
  const input = document.getElementById('new-subtask-input');
  const text = input.value.trim();
  if (text === '') return;
  
  activeTaskSubtasks.push({
    id: 'sub-' + Date.now(),
    text: text,
    completed: false
  });
  
  input.value = '';
  renderModalSubtasks();
}

// Save Task Form Submission
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const idInput = document.getElementById('task-form-id').value;
  const title = document.getElementById('task-form-title').value.trim();
  const desc = document.getElementById('task-form-desc').value.trim();
  const priority = document.getElementById('task-form-priority').value;
  const matrix = document.getElementById('task-form-matrix').value;
  const dueDate = document.getElementById('task-form-due-date').value;
  const assigneeId = document.getElementById('task-form-assignee').value;
  const status = document.getElementById('task-form-status').value;
  
  if (title === '') return;
  
  const todayStr = getFormattedNow();
  
  if (idInput) {
    // Edit existing task
    const taskIndex = tasks.findIndex(t => t.id === idInput);
    if (taskIndex !== -1) {
      const oldTask = tasks[taskIndex];
      
      // Auto write system audit logs if key fields changed
      const changes = [];
      if (oldTask.status !== status) changes.push(`Trạng thái: "${getStatusLabel(oldTask.status)}" ➔ "${getStatusLabel(status)}"`);
      if (oldTask.priority !== priority) changes.push(`Độ ưu tiên: "${oldTask.priority}" ➔ "${priority}"`);
      if (oldTask.matrix !== matrix) changes.push(`Ma trận: "${oldTask.matrix.toUpperCase()}" ➔ "${matrix.toUpperCase()}"`);
      if (oldTask.assigneeId !== assigneeId) {
        const oldM = members.find(m => m.id === oldTask.assigneeId);
        const newM = members.find(m => m.id === assigneeId);
        const oldName = oldM ? oldM.name : 'Chưa phân công';
        const newName = newM ? newM.name : 'Chưa phân công';
        changes.push(`Người thực hiện: "${oldName}" ➔ "${newName}"`);
      }
      
      if (changes.length > 0) {
        activeTaskComments.push({
          id: 'log-' + Date.now() + Math.random().toString(36).substr(2, 4),
          author: 'Hệ thống',
          text: `Cập nhật thông tin: ${changes.join(', ')}`,
          timestamp: todayStr
        });
      }
      
      // Save
      tasks[taskIndex] = {
        ...oldTask,
        title,
        desc,
        priority,
        matrix,
        dueDate,
        assigneeId,
        status,
        subtasks: activeTaskSubtasks,
        comments: activeTaskComments
      };
      
      // Trigger celebrate confetti if marked done
      if (oldTask.status !== 'done' && status === 'done') {
        showToast('Chúc mừng đã hoàn thành công việc! 🏆', 'success');
        triggerConfetti();
      } else {
        showToast('Đã lưu thay đổi công việc thành công.');
      }
    }
  } else {
    // Create new task
    const newTask = {
      id: 'task-' + Date.now(),
      projectId: currentProjectId,
      title,
      desc,
      priority,
      matrix,
      dueDate,
      assigneeId,
      status,
      subtasks: activeTaskSubtasks,
      comments: [
        {
          id: 'log-' + Date.now(),
          author: 'Hệ thống',
          text: 'Khởi tạo công việc mới',
          timestamp: todayStr
        }
      ]
    };
    
    tasks.push(newTask);
    showToast('Tạo công việc mới thành công.');
    
    if (status === 'done') {
      triggerConfetti();
    }
  }
  
  saveData();
  closeTaskModal();
  renderSidebar(); // refresh numbers
  renderActiveView();
});

function deleteTask(taskId) {
  if (confirm('Bạn có chắc chắn muốn xóa công việc này không?')) {
    tasks = tasks.filter(t => t.id !== taskId);
    saveData();
    closeTaskModal();
    renderSidebar();
    renderActiveView();
    showToast('Đã xóa công việc.', 'success');
  }
}

// ==========================================
// MODAL: PROJECT EDITOR (ADD / EDIT)
// ==========================================
function openProjectModal(projId = null) {
  projectForm.reset();
  document.getElementById('project-form-id').value = '';
  
  if (projId) {
    const project = projects.find(p => p.id === projId);
    if (!project) return;
    document.getElementById('project-modal-title').textContent = 'Sửa tên Dự án';
    document.getElementById('project-form-id').value = project.id;
    document.getElementById('project-form-title').value = project.name;
  } else {
    document.getElementById('project-modal-title').textContent = 'Tạo Dự án mới';
  }
  
  projectModal.classList.add('active');
}

function closeProjectModal() {
  projectModal.classList.remove('active');
}

projectForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const idInput = document.getElementById('project-form-id').value;
  const name = document.getElementById('project-form-title').value.trim();
  
  if (name === '') return;
  
  if (idInput) {
    const projIndex = projects.findIndex(p => p.id === idInput);
    if (projIndex !== -1) {
      projects[projIndex].name = name;
      showToast('Đã đổi tên dự án.');
    }
  } else {
    const newId = 'proj-' + Date.now();
    projects.push({ id: newId, name: name });
    projectMembers[newId] = []; // initialize empty members list
    currentProjectId = newId;
    showToast('Tạo dự án mới thành công.', 'success');
  }
  
  saveData();
  closeProjectModal();
  renderSidebar();
  renderActiveView();
});

function deleteProject(projId) {
  if (projects.length <= 1) {
    alert('Không thể xóa! Ứng dụng yêu cầu có ít nhất một dự án đang hoạt động.');
    return;
  }
  if (confirm('Bạn có chắc chắn muốn xóa toàn bộ dự án này cùng tất cả công việc của nó? Thao tác này không thể hoàn tác.')) {
    // Remove tasks
    tasks = tasks.filter(t => t.projectId !== projId);
    // Remove project
    projects = projects.filter(p => p.id !== projId);
    // Remove project members map
    delete projectMembers[projId];
    
    // Set active proj back
    if (currentProjectId === projId) {
      currentProjectId = projects[0].id;
    }
    
    saveData();
    renderSidebar();
    renderActiveView();
    showToast('Đã xóa dự án thành công.', 'success');
  }
}

// ==========================================
// MODAL: PROJECT MEMBERS MANAGEMENT
// ==========================================
function openMembersModal() {
  renderModalMembersList();
  membersModal.classList.add('active');
}

function closeMembersModal() {
  membersModal.classList.remove('active');
}

function renderModalMembersList() {
  modalMembersListContainer.innerHTML = '';
  
  // Show list of members in current project
  const currentMembers = getProjectMembers(currentProjectId);
  const currentMemberIds = currentMembers.map(m => m.id);
  
  if (currentMembers.length === 0) {
    modalMembersListContainer.innerHTML = `<span style="font-size:12px; color:var(--text-muted); padding:8px 0; display:block;">Chưa có thành viên nào tham gia dự án này.</span>`;
  } else {
    currentMembers.forEach(m => {
      const div = document.createElement('div');
      div.className = 'member-item';
      div.innerHTML = `
        ${generateAvatarHTML(m)}
        <div class="member-item-info">
          <span style="font-weight: 500;">${escapeHTML(m.name)}</span>
          <span class="member-item-email">${escapeHTML(m.email)}</span>
        </div>
        <button class="member-remove-btn" data-member-id="${m.id}" title="Xóa khỏi dự án">
          <i data-lucide="trash-2" style="width:14px; height:14px;"></i>
        </button>
      `;
      
      div.querySelector('.member-remove-btn').addEventListener('click', (e) => {
        e.preventDefault();
        removeMemberFromProject(m.id);
        renderModalMembersList(); // refresh modal view
      });
      
      modalMembersListContainer.appendChild(div);
    });
  }
  
  // Also display workspace members NOT in this project to quick-add them
  const otherMembers = members.filter(m => !currentMemberIds.includes(m.id));
  
  if (otherMembers.length > 0) {
    const divider = document.createElement('div');
    divider.style.margin = '20px 0 10px 0';
    divider.style.borderTop = '1px solid var(--border-color)';
    divider.style.paddingTop = '10px';
    divider.style.fontSize = '12px';
    divider.style.fontWeight = '700';
    divider.style.color = 'var(--text-muted)';
    divider.style.textTransform = 'uppercase';
    divider.textContent = 'Gợi ý từ dự án khác';
    modalMembersListContainer.appendChild(divider);
    
    otherMembers.forEach(m => {
      const div = document.createElement('div');
      div.className = 'member-item';
      div.style.cursor = 'pointer';
      div.innerHTML = `
        ${generateAvatarHTML(m)}
        <div class="member-item-info" style="flex:1;">
          <span style="font-weight: 500;">${escapeHTML(m.name)}</span>
          <span class="member-item-email">${escapeHTML(m.email)}</span>
        </div>
        <button class="btn btn-secondary add-suggested-btn" style="padding: 4px 8px; font-size:11px;">Thêm vào</button>
      `;
      
      div.querySelector('.add-suggested-btn').addEventListener('click', (e) => {
        e.preventDefault();
        addMemberToProject(m.id);
        renderModalMembersList();
      });
      
      modalMembersListContainer.appendChild(div);
    });
  }
  lucide.createIcons();
}

addMemberForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('member-name-input').value.trim();
  const email = document.getElementById('member-email-input').value.trim().toLowerCase();
  
  if (name === '' || email === '') return;
  
  // Check if member with email already exists in workspace
  let member = members.find(m => m.email === email);
  
  const palette = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#14b8a6', '#f43f5e'];
  const randomColor = palette[Math.floor(Math.random() * palette.length)];

  if (!member) {
    // Create new global workspace member
    member = {
      id: 'mem-' + Date.now(),
      name,
      email,
      color: randomColor
    };
    members.push(member);
  }
  
  // Add member to current project if not already in
  if (!projectMembers[currentProjectId]) {
    projectMembers[currentProjectId] = [];
  }
  
  if (!projectMembers[currentProjectId].includes(member.id)) {
    projectMembers[currentProjectId].push(member.id);
    showToast(`Đã thêm thành viên "${name}" vào dự án.`);
  } else {
    showToast('Thành viên này đã ở trong dự án rồi.', 'error');
  }
  
  saveData();
  addMemberForm.reset();
  renderSidebar();
  renderModalMembersList();
});

function addMemberToProject(memberId) {
  if (!projectMembers[currentProjectId]) {
    projectMembers[currentProjectId] = [];
  }
  if (!projectMembers[currentProjectId].includes(memberId)) {
    projectMembers[currentProjectId].push(memberId);
    saveData();
    renderSidebar();
    showToast('Đã thêm thành viên vào dự án.');
  }
}

function removeMemberFromProject(memberId) {
  if (projectMembers[currentProjectId]) {
    const index = projectMembers[currentProjectId].indexOf(memberId);
    if (index !== -1) {
      projectMembers[currentProjectId].splice(index, 1);
      
      // Also unassign tasks in this project assigned to this member
      tasks.forEach(t => {
        if (t.projectId === currentProjectId && t.assigneeId === memberId) {
          t.assigneeId = '';
        }
      });
      
      saveData();
      renderSidebar();
      renderActiveView();
      showToast('Đã xóa thành viên khỏi dự án.');
    }
  }
}

// ==========================================
// EXPORT & IMPORT DATA (JSON BACKUP)
// ==========================================
function exportData() {
  const data = {
    projects,
    members,
    tasks,
    projectMembers
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `taskflow_backup_${getISODateString(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Đã xuất dữ liệu sao lưu thành công.', 'success');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const parsed = JSON.parse(event.target.result);
      if (parsed.projects && parsed.members && parsed.tasks && parsed.projectMembers) {
        projects = parsed.projects;
        members = parsed.members;
        tasks = parsed.tasks;
        projectMembers = parsed.projectMembers;
        
        // Reset current active project
        if (projects.length > 0) {
          currentProjectId = projects[0].id;
        } else {
          currentProjectId = null;
        }
        
        saveData();
        loadData();
        renderSidebar();
        renderActiveView();
        showToast('Khôi phục dữ liệu từ JSON thành công!', 'success');
      } else {
        alert('Cấu trúc file JSON không chính xác. Không thể khôi phục.');
      }
    } catch(err) {
      alert('Không thể đọc file. Vui lòng chọn đúng file JSON sao lưu.');
    }
  };
  reader.readAsText(file);
  // Reset input file value
  e.target.value = '';
}

// ==========================================
// APP INITIALIZATION & EVENT LISTENERS
// ==========================================
function initApp() {
  // Load data
  loadData();
  
  // Render views
  renderSidebar();
  renderActiveView();
  
  // Theme Toggle Event
  themeToggleBtn.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem('tf_theme', isDark ? 'dark' : 'light');
    themeToggleIcon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
    lucide.createIcons();
    showToast(`Đã chuyển sang giao diện ${isDark ? 'Tối' : 'Sáng'}.`);
  });
  
  // Sidebar Toggles for Mobile Responsive
  const sidebarOpenBtn = document.getElementById('sidebar-open-btn');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
  
  sidebarOpenBtn.addEventListener('click', () => {
    sidebar.classList.add('active');
    sidebarOverlay.classList.add('active');
  });
  
  sidebarCloseBtn.addEventListener('click', () => {
    sidebar.classList.remove('active');
    sidebarOverlay.classList.remove('active');
  });
  
  sidebarOverlay.addEventListener('click', () => {
    sidebar.classList.remove('active');
    sidebarOverlay.classList.remove('active');
  });

  // Global Floating Add Task button
  globalFloatingAddBtn.addEventListener('click', () => {
    openTaskModal();
  });
  
  // Add Project click
  document.getElementById('add-project-btn').addEventListener('click', () => {
    openProjectModal();
  });
  
  // Manage Members click
  document.getElementById('manage-members-btn').addEventListener('click', () => {
    openMembersModal();
  });
  
  // Export/Import triggers
  document.getElementById('export-data-btn').addEventListener('click', (e) => {
    e.preventDefault();
    exportData();
  });
  
  const importTrigger = document.getElementById('import-data-trigger');
  const importInput = document.getElementById('import-data-file');
  importTrigger.addEventListener('click', (e) => {
    e.preventDefault();
    importInput.click();
  });
  importInput.addEventListener('change', importData);
  
  // Search Bar Realtime
  globalSearchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderActiveView();
  });

  // Switch View Tab buttons
  viewButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      currentView = btn.getAttribute('data-view');
      renderActiveView();
    });
  });

  // List View Filter selects
  document.getElementById('filter-priority').addEventListener('change', (e) => {
    listFilters.priority = e.target.value;
    renderListView();
  });
  document.getElementById('filter-matrix').addEventListener('change', (e) => {
    listFilters.matrix = e.target.value;
    renderListView();
  });
  document.getElementById('filter-assignee').addEventListener('change', (e) => {
    listFilters.assignee = e.target.value;
    renderListView();
  });

  // Calendar Navigation
  document.getElementById('calendar-prev-btn').addEventListener('click', () => {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendarView();
  });
  
  document.getElementById('calendar-next-btn').addEventListener('click', () => {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendarView();
  });
  
  document.getElementById('calendar-today-btn').addEventListener('click', () => {
    currentCalendarDate = new Date();
    renderCalendarView();
  });

  // Task Modal Subtask & Cancel handlers
  document.getElementById('add-subtask-btn').addEventListener('click', addSubtask);
  document.getElementById('new-subtask-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtask();
    }
  });
  
  document.getElementById('task-modal-close-btn').addEventListener('click', closeTaskModal);
  document.getElementById('task-modal-cancel-btn').addEventListener('click', closeTaskModal);
  
  // Project Modal Cancel handlers
  document.getElementById('project-modal-close-btn').addEventListener('click', closeProjectModal);
  document.getElementById('project-modal-cancel-btn').addEventListener('click', closeProjectModal);
  
  // Members Modal Close handlers
  document.getElementById('members-modal-close-btn').addEventListener('click', closeMembersModal);
  document.getElementById('members-modal-close-btn-footer').addEventListener('click', closeMembersModal);
  
  // Window Resize Overlay Handler
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      sidebar.classList.remove('active');
      sidebarOverlay.classList.remove('active');
    }
  });
}

// Start app when DOM loaded
document.addEventListener('DOMContentLoaded', initApp);
