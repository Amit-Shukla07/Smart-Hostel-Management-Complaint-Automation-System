import { useState, useEffect } from 'react';
import { getSchedules, createSchedule, deleteSchedule, getStaff } from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineCalendar, HiOutlinePlus, HiOutlineTrash, HiOutlineUser } from 'react-icons/hi';
import { MdOutlineSchedule } from 'react-icons/md';

const ScheduleManagement = () => {
  const [schedules, setSchedules] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    frequency: 'weekly',
    nextDueDate: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [schRes, stRes] = await Promise.all([getSchedules(), getStaff()]);
      setSchedules(schRes.data);
      setStaff(stRes.data);
    } catch (error) {
      toast.error('Failed to load schedules');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createSchedule({
        ...form,
        nextDueDate: new Date(form.nextDueDate).toISOString()
      });
      toast.success('Schedule created successfully!');
      setForm({ title: '', description: '', assignedTo: '', frequency: 'weekly', nextDueDate: '' });
      setIsFormOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create schedule');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this schedule?')) return;
    try {
      await deleteSchedule(id);
      toast.success('Schedule deleted!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete schedule');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="mb-10"><div className="skeleton h-9 w-72 rounded-lg mb-3"></div></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => <div key={i} className="skeleton h-[180px] rounded-xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 animate-fadeInUp gap-4">
        <div>
          <h1 className="text-[26px] sm:text-[30px] font-bold text-white tracking-tight leading-tight">
            🗓️ <span className="gradient-text">Maintenance Schedules</span>
          </h1>
          <p className="text-slate-400 text-[13px] mt-2">Manage recurring and future maintenance tasks</p>
        </div>
        <button onClick={() => setIsFormOpen(!isFormOpen)} className="btn-primary flex items-center gap-2">
          {isFormOpen ? 'Close Form' : <><HiOutlinePlus /> Create Schedule</>}
        </button>
      </div>

      {isFormOpen && (
        <div className="glass-card-static p-6 mb-8 animate-slideDown">
          <h2 className="text-lg font-semibold text-white mb-5">Create New Schedule</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Title</label>
              <input type="text" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" placeholder="e.g. Weekly AC Maintenance" />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Description</label>
              <textarea required value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-field max-h-32" placeholder="Details of the work to be done..." />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Assign To</label>
              <select required value={form.assignedTo} onChange={e => setForm({...form, assignedTo: e.target.value})} className="input-field">
                <option value="" disabled>Select Staff Member</option>
                {staff.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Frequency</label>
              <select required value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value})} className="input-field">
                <option value="once">Once</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Next Due Date</label>
              <input type="date" required value={form.nextDueDate} onChange={e => setForm({...form, nextDueDate: e.target.value})} className="input-field" min={new Date().toISOString().split('T')[0]} />
            </div>

            <div className="md:col-span-2 mt-2">
              <button type="submit" className="btn-success w-full lg:w-auto">Save Schedule</button>
            </div>
          </form>
        </div>
      )}

      {schedules.length === 0 ? (
         <div className="glass-card-static p-16 text-center animate-fadeIn">
           <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-4">
             <MdOutlineSchedule className="text-2xl text-slate-600" />
           </div>
           <h3 className="text-base font-semibold text-slate-300 mb-1">No schedules configured</h3>
           <p className="text-[13px] text-slate-500">Create one to automate routine maintenance.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {schedules.map((sch, i) => (
            <div key={sch._id} className="glass-card p-5 animate-fadeInUp flex flex-col" style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'forwards' }}>
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-base font-semibold text-white leading-tight min-w-0 flex-1 truncate pr-2">{sch.title}</h3>
                <span className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase shrink-0 border border-indigo-500/20">{sch.frequency}</span>
              </div>
              <p className="text-[13px] text-slate-400 flex-1 mb-4 leading-relaxed line-clamp-2">{sch.description}</p>
              
              <div className="bg-slate-800/40 rounded-lg p-3 space-y-2 mb-4">
                <div className="flex items-center gap-2 text-[12px] text-slate-300">
                  <HiOutlineUser className="text-slate-500" />
                  <span className="font-medium text-emerald-400">{sch.assignedTo?.name || 'Unknown Staff'}</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-slate-300">
                  <HiOutlineCalendar className="text-slate-500" />
                  <span>Due: <span className="text-amber-400 font-medium">{new Date(sch.nextDueDate).toLocaleDateString()}</span></span>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-700/50">
                <button onClick={() => handleDelete(sch._id)} className="flex items-center gap-1.5 text-[11px] font-semibold text-red-400 hover:text-red-300 transition-colors bg-red-400/10 hover:bg-red-400/20 px-3 py-1.5 rounded-md cursor-pointer">
                  <HiOutlineTrash />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScheduleManagement;
