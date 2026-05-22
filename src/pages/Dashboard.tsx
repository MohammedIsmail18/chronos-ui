import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { LogOut, Plus, CheckCircle, Circle, Clock } from 'lucide-react';

interface Task {
  taskId: string;
  title: string;
  isPriority: boolean;
  status: string;
}

interface TimeBlock {
  blockId: string;
  title: string;
  startTime: string;
  endTime: string;
}

const Dashboard: React.FC = () => {
  const { username, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isNewTaskPriority, setIsNewTaskPriority] = useState(false);
  
  // Time Block Form State
  const [blockTitle, setBlockTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, blocksRes] = await Promise.all([
        api.get(`/v1/tasks/daily/${today}`),
        api.get(`/v1/time-blocks/daily/${today}`)
      ]);
      setTasks(tasksRes.data);
      setTimeBlocks(blocksRes.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      await api.post('/v1/tasks/brain-dump', {
        title: newTaskTitle,
        taskDate: today,
        isPriority: isNewTaskPriority
      });
      setNewTaskTitle('');
      setIsNewTaskPriority(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add task');
    }
  };

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;

    try {
      await api.post('/v1/time-blocks', {
        title: blockTitle,
        blockDate: today,
        startTime: `${startTime}:00`,
        endTime: `${endTime}:00`
      });
      setBlockTitle('');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add time block. Ensure no overlaps!');
    }
  };

  const priorityTasks = tasks.filter(t => t.isPriority);
  const brainDumpTasks = tasks.filter(t => !t.isPriority);

  return (
    <>
      <header style={{ 
        padding: 'var(--spacing-md)', 
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'white',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <h2 style={{ letterSpacing: '2px', fontSize: '1.2rem' }}>CHRONOS</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{username}</span>
          <button onClick={logout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="container" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--spacing-lg)' }}>
        
        {/* Top 3 Priorities */}
        <section>
          <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Top 3 Priorities</h3>
          <div className="card" style={{ borderLeft: '4px solid var(--color-priority)' }}>
            {priorityTasks.length === 0 && <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No priorities set for today.</p>}
            {priorityTasks.map(task => (
              <div key={task.taskId} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', padding: 'var(--spacing-sm) 0' }}>
                <Circle size={16} />
                <span>{task.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Brain Dump */}
        <section>
          <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Brain Dump</h3>
          <form onSubmit={handleAddTask} style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
            <input 
              type="text" 
              className="input-field" 
              style={{ marginBottom: 0 }}
              placeholder="Add to brain dump..." 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
            />
            <button 
              type="button" 
              onClick={() => setIsNewTaskPriority(!isNewTaskPriority)}
              style={{ 
                padding: '0 var(--spacing-md)', 
                border: '1px solid var(--color-border)', 
                borderRadius: 'var(--radius-sm)',
                background: isNewTaskPriority ? 'var(--color-priority)' : 'none',
                color: isNewTaskPriority ? 'white' : 'inherit'
              }}
              title="Mark as Priority"
            >
              ★
            </button>
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plus size={20} />
            </button>
          </form>
          <div className="card">
            {brainDumpTasks.length === 0 && <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Capture your thoughts...</p>}
            {brainDumpTasks.map(task => (
              <div key={task.taskId} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', padding: 'var(--spacing-sm) 0', borderBottom: '1px solid var(--color-surface)' }}>
                <Circle size={16} color="var(--color-text-muted)" />
                <span style={{ color: 'var(--color-text-muted)' }}>{task.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Time Box Grid */}
        <section>
          <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Time Box Grid</h3>
          
          <form onSubmit={handleAddBlock} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
            <input 
              type="text" 
              className="input-field" 
              style={{ marginBottom: 0 }}
              placeholder="Block Title..." 
              value={blockTitle}
              onChange={(e) => setBlockTitle(e.target.value)}
              required
            />
            <input 
              type="time" 
              className="input-field" 
              style={{ marginBottom: 0 }}
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
            <input 
              type="time" 
              className="input-field" 
              style={{ marginBottom: 0 }}
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plus size={20} />
            </button>
          </form>

          <div className="card" style={{ padding: 0 }}>
            {timeBlocks.length === 0 && <p style={{ padding: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Schedule your time blocks...</p>}
            {timeBlocks.map(block => (
              <div key={block.blockId} style={{ 
                display: 'flex', 
                padding: 'var(--spacing-md)', 
                borderBottom: '1px solid var(--color-border)',
                alignItems: 'center',
                gap: 'var(--spacing-md)'
              }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', width: '60px' }}>
                  {block.startTime.substring(0, 5)}
                </div>
                <div style={{ flex: 1, fontWeight: 500 }}>{block.title}</div>
                <Clock size={16} color="var(--color-text-muted)" />
              </div>
            ))}
          </div>
        </section>

      </main>
    </>
  );
};

export default Dashboard;
