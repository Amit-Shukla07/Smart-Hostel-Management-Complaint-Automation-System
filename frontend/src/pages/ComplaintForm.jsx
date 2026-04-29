import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createComplaint } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineAnnotation, HiOutlineArrowLeft } from 'react-icons/hi';
import { MdElectricalServices, MdPlumbing, MdWifi, MdMeetingRoom, MdMoreHoriz } from 'react-icons/md';

const categories = [
  { value: 'electricity', label: 'Electricity', icon: <MdElectricalServices className="text-xl" />, color: 'from-yellow-500 to-amber-600' },
  { value: 'plumbing', label: 'Plumbing', icon: <MdPlumbing className="text-xl" />, color: 'from-blue-500 to-cyan-600' },
  { value: 'internet', label: 'Internet', icon: <MdWifi className="text-xl" />, color: 'from-purple-500 to-violet-600' },
  { value: 'room_issue', label: 'Room Issue', icon: <MdMeetingRoom className="text-xl" />, color: 'from-orange-500 to-red-600' },
  { value: 'other', label: 'Other', icon: <MdMoreHoriz className="text-xl" />, color: 'from-slate-500 to-slate-600' },
];

const priorities = [
  { value: 'low', label: 'Low', color: 'border-emerald-500 bg-emerald-500/10 text-emerald-400', dot: 'bg-emerald-400' },
  { value: 'medium', label: 'Medium', color: 'border-amber-500 bg-amber-500/10 text-amber-400', dot: 'bg-amber-400' },
  { value: 'high', label: 'High', color: 'border-red-500 bg-red-500/10 text-red-400', dot: 'bg-red-400' },
];

const ComplaintForm = () => {
  const [form, setForm] = useState({ category: '', description: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    setLoading(true);
    try {
      await createComplaint(form);
      toast.success('Complaint submitted successfully!');
      navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container max-w-2xl">
      {/* Back */}
      <button onClick={() => navigate('/student')} className="flex items-center gap-1.5 text-[13px] text-slate-400 hover:text-indigo-400 transition-colors mb-6 cursor-pointer group">
        <HiOutlineArrowLeft className="group-hover:-translate-x-0.5 transition-transform" /> Back to Dashboard
      </button>

      <div className="animate-fadeInUp">
        {/* Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/15">
            <HiOutlineAnnotation className="text-white text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">New Complaint</h1>
            <p className="text-[12px] text-slate-400 mt-0.5">Room: {user?.roomNumber || 'Not assigned'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Category</label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {categories.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setForm({ ...form, category: cat.value })}
                  className={`p-3.5 rounded-xl border-2 transition-all flex flex-col items-center gap-2 cursor-pointer ${
                    form.category === cat.value
                      ? 'border-indigo-500 bg-indigo-500/8 shadow-lg shadow-indigo-500/8'
                      : 'border-slate-700/60 bg-slate-800/30 hover:border-slate-600'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center text-white`}>
                    {cat.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-300">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Priority</label>
            <div className="flex gap-3">
              {priorities.map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setForm({ ...form, priority: p.value })}
                  className={`flex-1 py-2.5 rounded-lg border text-[13px] font-semibold capitalize transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    form.priority === p.value ? p.color : 'border-slate-700 text-slate-500 hover:border-slate-600'
                  }`}
                >
                  {form.priority === p.value && <span className={`w-1.5 h-1.5 rounded-full ${p.dot}`}></span>}
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field min-h-[130px] resize-none leading-relaxed"
              placeholder="Describe the issue in detail..."
              required
              maxLength={500}
            />
            <div className="flex justify-end mt-1.5">
              <span className={`text-[11px] font-medium ${form.description.length > 450 ? 'text-amber-400' : 'text-slate-600'}`}>
                {form.description.length}/500
              </span>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ComplaintForm;
