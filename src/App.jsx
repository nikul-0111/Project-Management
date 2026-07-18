import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  LogOut, 
  Search, 
  Calendar, 
  Folder, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  CheckSquare, 
  UserPlus,
  ArrowUpDown,
  Tag
} from 'lucide-react';

// Hooks
import useAuth from './hooks/useAuth';
import useProjects from './hooks/useProjects';
import useBoards from './hooks/useBoards';
import useTasks from './hooks/useTasks';
import { useDragAndDrop } from './hooks/useDragAndDrop';
import useUsers from './hooks/useUsers';
import usePersistedState from './hooks/usePersistedState';
import useModal from './hooks/useModal';
import useFilterAndSort from './hooks/useFilterAndSort';
import useNotifications from './hooks/useNotifications';

// Separate Column Component to satisfy React Rules of Hooks
function BoardColumn({
  board,
  allTasks,
  users,
  priorityFilter,
  assigneeFilter,
  searchKeyword,
  sortBy,
  handleDragStart,
  handleDragOver,
  handleDrop,
  deleteBoard,
  openNewTaskModal,
  openEditTaskModal
}) {
  const [isOver, setIsOver] = useState(false);

  const columnTasks = allTasks.filter(t => t.boardId === board.id);
  const filteredTasks = useFilterAndSort(columnTasks, {
    priority: priorityFilter,
    assignee: assigneeFilter,
    searchKeyword,
    sortBy
  });

  return (
    <div 
      className="glass-container" 
      style={{ 
        width: '300px', 
        minWidth: '300px', 
        display: 'flex', 
        flexDirection: 'column', 
        maxHeight: '100%', 
        padding: '16px', 
        background: isOver ? 'rgba(99, 102, 241, 0.15)' : 'rgba(20,20,30,0.45)',
        border: isOver ? '1px dashed var(--primary)' : '1px solid transparent',
        transition: 'all 0.2s ease'
      }} 
      onDragOver={(e) => handleDragOver(e)} 
      onDragEnter={() => setIsOver(true)}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        setIsOver(false);
        handleDrop(e, board.id);
      }}
    >
      {/* Column Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontWeight: 600, fontSize: '15px' }}>{board.title}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '12px' }}>
            {filteredTasks.length}
          </span>
          <button style={{ background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => deleteBoard(board.id)}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Cards Container */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', marginBottom: '16px', minHeight: '120px' }}>
        {filteredTasks.map((t) => {
          const assignee = users.find(u => u.id === t.assigneeId);
          return (
            <div key={t.id} className="glass-card" draggable style={{ padding: '14px', cursor: 'grab' }} onDragStart={(e) => handleDragStart(e, t.id)} onClick={() => openEditTaskModal(t, board.id)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <span style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>{t.title}</span>
                <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: t.priority === 'High' ? 'rgba(239, 68, 68, 0.15)' : t.priority === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: t.priority === 'High' ? 'var(--error)' : t.priority === 'Medium' ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>
                  {t.priority}
                </span>
              </div>
              
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {t.description || 'No description provided.'}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                {t.dueDate && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12} /> {t.dueDate}
                  </span>
                )}
                {assignee && (
                  <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 500 }}>
                    @{assignee.name.split(' ')[0]}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Column Add Card Button */}
      <button className="btn-secondary" style={{ width: '100%', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} onClick={() => openNewTaskModal(board.id)}>
        <Plus size={14} /> Add Task
      </button>
    </div>
  );
}

function App() {
  const { user, isAuthenticated, isAdmin, login, logout, error: authError } = useAuth();
  const { projects, currentProject, selectProject, createProject, deleteProject } = useProjects();
  const { boards, createBoard, deleteBoard } = useBoards(currentProject?.id);
  const { users, inviteUser } = useUsers();
  
  // Storage and UI Preferences
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistedState('sidebar_collapsed', false);
  const { notifications, success, error: triggerError } = useNotifications();
  
  // Track default boards initialization per project to prevent infinite block auto-generation
  const [initializedProjects, setInitializedProjects] = useState({});

  // Modals
  const projectModal = useModal();
  const taskModal = useModal();
  const inviteModal = useModal();
  
  // active states
  const [activeBoardId, setActiveBoardId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  
  // Filters & Sorting state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('priority');

  // Input states
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [roleInput, setRoleInput] = useState('User'); 
  const [newProjectName, setNewProjectName] = useState('');
  const [newBoardName, setNewBoardName] = useState('');
  const [inviteName, setInviteName] = useState('');
  
  // Task modal inputs
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskAssignee, setTaskAssignee] = useState('1');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Fetch tasks hook instance
  const taskActions = useTasks(null);
  const allTasks = taskActions.tasks;
  const { addTask, updateTask, deleteTask, moveTask } = taskActions;

  // Initialize mockup values if database is empty
  useEffect(() => {
    if (isAuthenticated && projects.length === 0) {
      const defaultProj = createProject({ name: 'Development Board', desc: 'Main product roadmap' });
      selectProject(defaultProj.id);
      success('Loaded demo workspace!');
    }
  }, [isAuthenticated, projects, createProject, selectProject]);

  // Safe layout instantiation logic
  useEffect(() => {
    if (currentProject && boards.length === 0 && !initializedProjects[currentProject.id]) {
      createBoard('To Do 📝');
      createBoard('In Progress ⚡');
      createBoard('Done ✅');
      setInitializedProjects(prev => ({ ...prev, [currentProject.id]: true }));
    }
  }, [currentProject, boards, createBoard, initializedProjects]);

  // Drag and drop event handlers
  const { handleDragStart, handleDragOver, handleDrop } = useDragAndDrop((taskId, targetBoardId) => {
    moveTask({ taskId, targetBoardId }); 
    success('Task position updated!');
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ username: usernameInput, password: passwordInput, role: roleInput });
      success('Logged in successfully!');
    } catch (err) {
      triggerError(err.message || 'Invalid user credentials.');
    }
  };

  const handleCreateProjectSubmit = (e) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      const proj = createProject({ name: newProjectName });
      selectProject(proj.id);
      setNewProjectName('');
      projectModal.closeModal();
      success(`Project "${proj.name}" created!`);
    }
  };

  const handleCreateBoardSubmit = (e) => {
    e.preventDefault();
    if (newBoardName.trim()) {
      createBoard(newBoardName);
      setNewBoardName('');
      success(`Board "${newBoardName}" added!`);
    }
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (taskTitle.trim() && activeBoardId) {
      if (selectedTask) {
        updateTask({
          id: selectedTask.id,
          title: taskTitle,
          description: taskDesc,
          priority: taskPriority,
          assigneeId: taskAssignee,
          dueDate: taskDueDate,
          boardId: activeBoardId
        });
        success('Task changes saved!');
      } else {
        addTask({
          title: taskTitle,
          description: taskDesc,
          priority: taskPriority,
          assigneeId: taskAssignee,
          dueDate: taskDueDate,
          boardId: activeBoardId
        });
        success('New task created!');
      }
      
      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('Medium');
      setTaskDueDate('');
      setSelectedTask(null);
      taskModal.closeModal();
    }
  };

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (inviteName.trim()) {
      // Generate a fallback clean username from the provided name
      const generatedUsername = inviteName.trim().toLowerCase().replace(/\s+/g, '');
      
      // Pass safe values to ensure hook updates correctly
      inviteUser({ 
        name: inviteName.trim(), 
        username: generatedUsername, 
        role: 'User' 
      });

      setInviteName('');
      inviteModal.closeModal();
      success(`Invited ${inviteName} successfully!`);
    }
  };

  const openNewTaskModal = (boardId) => {
    setActiveBoardId(boardId);
    setSelectedTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority('Medium');
    setTaskDueDate('');
    taskModal.openModal();
  };

  const openEditTaskModal = (task, boardId) => {
    setActiveBoardId(boardId);
    setSelectedTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description || '');
    setTaskPriority(task.priority || 'Medium');
    setTaskAssignee(task.assigneeId || '1');
    setTaskDueDate(task.dueDate || '');
    taskModal.openModal();
  };

  // Render Login state
  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <form onSubmit={handleLoginSubmit} className="glass-container" style={{ padding: '40px', width: '100%', maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ background: 'var(--primary)', width: '56px', height: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 0 20px var(--primary)' }}>
              <Sparkles size={28} color="white" />
            </div>
            <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>Project Management Boards</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>USERNAME</label>
              <input type="text" placeholder="" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>PASSWORD</label>
              <input type="password" placeholder="" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} required />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>WORKSPACE ROLE (FOR NEW ACCOUNTS)</label>
              <select value={roleInput} onChange={(e) => setRoleInput(e.target.value)} style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }}>
                <option value="User" style={{ background: '#222' }}> User</option>
                <option value="Admin" style={{ background: '#222' }}>Admin</option>
              </select>
            </div>
          </div>

          {authError && <p style={{ color: 'var(--error)', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>{authError}</p>}

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px', borderRadius: '8px', fontSize: '15px' }}>
            Access 
          </button>
        </form>

        <div className="notifications-container">
          {notifications.map((n) => (
            <div key={n.id} className={`toast toast-${n.type}`}>
              <span>{n.message}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      
      {/* Sidebar Panel */}
      <aside className="glass-container" style={{ width: sidebarCollapsed ? '72px' : '260px', transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)', borderRadius: '0', borderLeft: 'none', borderTop: 'none', borderBottom: 'none', display: 'flex', flexDirection: 'column', padding: '20px 12px', zIndex: 10 }}>
        
        {/* Logo Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', padding: '0 8px', overflow: 'hidden' }}>
          <div style={{ background: 'var(--primary)', minWidth: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 10px rgba(99, 102, 241, 0.3)' }}>
            <Sparkles size={20} color="white" />
          </div>
          {!sidebarCollapsed && <h1 style={{ fontSize: '18px', fontWeight: 700, whiteSpace: 'nowrap' }}>Project Management</h1>}
        </div>

        {/* Project Manager Section */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', padding: '0 8px' }}>
            {!sidebarCollapsed && <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '1px' }}>PROJECTS</span>}
            <button onClick={projectModal.openModal} style={{ background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', border: 'none' }}>
              <Plus size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {projects.map((p) => {
              const isActive = p.id === currentProject?.id;
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', background: isActive ? 'rgba(99, 102, 241, 0.12)' : 'transparent', color: isActive ? 'var(--primary)' : 'var(--text-secondary)' }} onClick={() => selectProject(p.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    <Folder size={16} />
                    {!sidebarCollapsed && <span style={{ fontSize: '14px', whiteSpace: 'nowrap', fontWeight: isActive ? 600 : 400 }}>{p.name}</span>}
                  </div>
                  {!sidebarCollapsed && (
                    <button style={{ background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', border: 'none' }} onClick={(e) => { e.stopPropagation(); deleteProject(p.id); }}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar Collapse Toggle */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: sidebarCollapsed ? 'center' : 'flex-end' }}>
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="btn-secondary" style={{ padding: '6px' }}>
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </aside>

      {/* Main Workspace View */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        
        {/* Workspace Header */}
        <header className="glass-container" style={{ borderRadius: '0', borderTop: 'none', borderRight: 'none', borderLeft: 'none', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 600 }}>{currentProject ? currentProject.name : 'Select Project'}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '24px', padding: '6px 14px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '13px', fontWeight: 500 }}>{user?.username} ({user?.role})</span>
              </div>
            </div>
            
            {isAdmin && (
              <button onClick={inviteModal.openModal} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px' }}>
                <UserPlus size={14} /> Invite User
              </button>
            )}

            <button onClick={logout} className="btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px' }}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </header>

        {/* Toolbar with Filters & Sorting */}
        {currentProject && (
          <section style={{ padding: '20px 32px 10px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)' }}>
            
            <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <input type="text" placeholder="Search tasks..." value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} style={{ paddingLeft: '36px', width: '100%' }} />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Tag size={14} style={{ color: 'var(--text-muted)' }} />
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ArrowUpDown size={14} style={{ color: 'var(--text-muted)' }} />
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="priority">Sort by Priority</option>
                  <option value="dueDate">Sort by Due Date</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
                  <option value="All">All Assignees</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>
        )}

        {/* Board Columns Grid */}
        <section style={{ flex: 1, padding: '24px 32px', overflowX: 'auto', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          {currentProject ? (
            <>
              {boards.map((b) => (
                <BoardColumn
                  key={b.id}
                  board={b}
                  allTasks={allTasks}
                  users={users}
                  priorityFilter={priorityFilter}
                  assigneeFilter={assigneeFilter}
                  searchKeyword={searchKeyword}
                  sortBy={sortBy}
                  handleDragStart={handleDragStart}
                  handleDragOver={handleDragOver}
                  handleDrop={handleDrop}
                  deleteBoard={deleteBoard}
                  openNewTaskModal={openNewTaskModal}
                  openEditTaskModal={openEditTaskModal}
                />
              ))}

              {/* Add New Column Form */}
              <form onSubmit={handleCreateBoardSubmit} className="glass-container" style={{ width: '260px', padding: '16px', background: 'rgba(20,20,30,0.2)' }}>
                <input type="text" placeholder="Add section/column..." value={newBoardName} onChange={(e) => setNewBoardName(e.target.value)} required style={{ width: '100%', marginBottom: '10px' }} />
                <button type="submit" className="btn-secondary" style={{ width: '100%' }}>
                  Create Column
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <CheckSquare size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Please select or create a project to load your workspace.</p>
            </div>
          )}
        </section>
      </main>

      {/* Project Creation Modal */}
      {projectModal.isOpen && (
        <div className="modal-overlay" onClick={projectModal.closeModal}>
          <form className="modal-content" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateProjectSubmit}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '18px' }}>Create New Project</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              <input type="text" placeholder="Project name" value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn-secondary" onClick={projectModal.closeModal}>Cancel</button>
              <button type="submit" className="btn-primary">Create Project</button>
            </div>
          </form>
        </div>
      )}

      {/* Invite Team Member Modal (Name Only) */}
      {inviteModal.isOpen && (
        <div className="modal-overlay" onClick={inviteModal.closeModal}>
          <form className="modal-content" onClick={(e) => e.stopPropagation()} onSubmit={handleInviteSubmit}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '18px' }}>Invite Team Member</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              <input 
                type="text" 
                placeholder="Full name" 
                value={inviteName} 
                onChange={(e) => setInviteName(e.target.value)} 
                required 
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn-secondary" onClick={inviteModal.closeModal}>Cancel</button>
              <button type="submit" className="btn-primary">Send Invitation</button>
            </div>
          </form>
        </div>
      )}

      {/* Task Creation & Edit Modal */}
      {taskModal.isOpen && (
        <div className="modal-overlay" onClick={taskModal.closeModal}>
          <form className="modal-content" onClick={(e) => e.stopPropagation()} onSubmit={handleTaskSubmit}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '18px' }}>
              {selectedTask ? 'Edit Task Info' : 'Add New Task'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <input type="text" placeholder="Task Title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} required />
              <textarea placeholder="Task Description" value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} rows="3" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', padding: '10px' }} />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Priority</label>
                  <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Assignee</label>
                  <select value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)}>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Due Date</label>
                <input type="date" value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} />
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              {selectedTask && (
                <button type="button" className="btn-danger" style={{ marginRight: 'auto' }} onClick={() => {
                  deleteTask(selectedTask.id);
                  setSelectedTask(null);
                  setTaskTitle("");
                  setTaskDesc("");
                  setTaskPriority("Medium");
                  setTaskDueDate("");
                  taskModal.closeModal();
                  success("Task removed.");
                }}>
                  Delete
                </button>
              )}
              <button type="button" className="btn-secondary" onClick={taskModal.closeModal}>Cancel</button>
              <button type="submit" className="btn-primary">
                {selectedTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stacked notification overlays */}
      <div className="notifications-container">
        {notifications.map((n) => (
          <div key={n.id} className={`toast toast-${n.type}`}>
            <span>{n.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
}

export default App;