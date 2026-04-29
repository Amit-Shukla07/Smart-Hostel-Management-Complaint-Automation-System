import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getComplaints, getStaff, createAssignment, updateComplaint, getComplaintStats } from '../services/api';
import StatsCard from '../components/StatsCard';
import StatusBadge from '../components/StatusBadge';
import ComplaintCard from '../components/ComplaintCard';
import toast from 'react-hot-toast';
import {
  HiOutlineClipboardList, HiOutlineClock, HiOutlineCheckCircle,
  HiOutlineExclamation, HiOutlineUsers, HiOutlineSearch,
  HiOutlineLocationMarker, HiOutlineUser
} from 'react-icons/hi';
import { MdElectricalServices, MdPlumbing, MdWifi, MdMeetingRoom, MdMoreHoriz } from 'react-icons/md';

const catIcons = { electricity: <MdElectricalServices />, plumbing: <MdPlumbing />, internet: <MdWifi />, room_issue: <MdMeetingRoom />, other: <MdMoreHoriz /> };
const catLabels = { electricity: 'Electricity', plumbing: 'Plumbing', internet: 'Internet', room_issue: 'Room Issue', other: 'Other' };
const priColor = { high: 'text-red-400', medium: 'text-amber-400', low: 'text-emerald-400' };
const priDot = { high: 'bg-red-400', medium: 'bg-amber-400', low: 'bg-emerald-400' };
const priBorder = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };

const AdminDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [cRes, sRes, stRes] = await Promise.all([getComplaints(), getStaff(), getComplaintStats()]);
      setComplaints(cRes.data); setStaff(sRes.data); setStats(stRes.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const handleAssign = async (complaintId, staffId) => {
    if (!staffId) return;
    try { await createAssignment({ complaintId, staffId }); toast.success('Assigned!'); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleResolve = async (complaintId) => {
    try { await updateComplaint(complaintId, { status: 'resolved' }); toast.success('Resolved!'); fetchData(); }
    catch { toast.error('Failed'); }
  };

  const filtered = complaints
    .filter(c => filter === 'all' || c.status === filter)
    .filter(c => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return c.description?.toLowerCase().includes(q) || c.category?.toLowerCase().includes(q) || c.roomNumber?.toLowerCase().includes(q) || c.student?.name?.toLowerCase().includes(q);
    });

  const openCount = complaints.filter(c => c.status === 'open').length;
  const ipCount = complaints.filter(c => c.status === 'in_progress').length;
  const resCount = complaints.filter(c => c.status === 'resolved').length;

  const filters = [
    { key: 'all', label: 'All', count: complaints.length },
    { key: 'open', label: 'Open', count: openCount },
    { key: 'in_progress', label: 'In Progress', count: ipCount },
    { key: 'resolved', label: 'Resolved', count: resCount },
  ];

  /* ─── Loading skeleton ─── */
  if (loading) {
    return (
      <div className="page-container">
        <div className="mb-10"><div className="skeleton h-9 w-72 rounded-lg mb-3"></div><div className="skeleton h-4 w-48 rounded"></div></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">{[1,2,3,4].map(i=><div key={i} className="skeleton h-[80px] rounded-xl"></div>)}</div>
        <div className="skeleton h-[44px] w-full max-w-sm rounded-xl mb-8"></div>
        <div className="space-y-4">{[1,2,3].map(i=><div key={i} className="skeleton h-[120px] rounded-xl"></div>)}</div>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* ── Header ── */}
      <div className="mb-10 animate-fadeInUp">
        <h1 className="text-[26px] sm:text-[30px] font-bold text-white tracking-tight leading-tight">
          {user?.role === 'admin' ? '⚙️' : '🛡️'}{' '}
          <span className="gradient-text">{user?.role === 'admin' ? 'Admin' : 'Warden'} Dashboard</span>
        </h1>
        <p className="text-slate-400 text-[13px] mt-2">Manage complaints and assign maintenance tasks</p>
      </div>

      {/* ── Stats — 4 cards max per row, cleaner ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-8">
        <StatsCard icon={<HiOutlineClipboardList />} label="Total" value={stats?.total || 0} color="indigo" delay={0} />
        <StatsCard icon={<HiOutlineExclamation />}   label="Open" value={stats?.open || 0} color="amber" delay={60} />
        <StatsCard icon={<HiOutlineClock />}          label="In Progress" value={stats?.inProgress || 0} color="blue" delay={120} />
        <StatsCard icon={<HiOutlineCheckCircle />}    label="Resolved" value={stats?.resolved || 0} color="green" delay={180} />
      </div>

      {/* ── Secondary stats row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-24">
        <StatsCard icon={<HiOutlineUsers />} label="Staff Members" value={staff.length} color="purple" delay={240} />
        {stats?.byCategory?.length > 0 && (
          <div className="glass-card-static p-6 col-span-2 lg:col-span-3 opacity-0 animate-fadeInUp flex items-center gap-5 flex-wrap" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
            <span className="text-[13px] font-bold text-slate-500 uppercase tracking-[0.1em] shrink-0">By Category</span>
            <div className="flex gap-3 flex-wrap">
              {stats.byCategory.map(cat => (
                <div key={cat._id} className={`category-${cat._id} px-4 py-2 rounded-xl text-[14px] font-bold capitalize`}>
                  {cat._id?.replace('_', ' ')}: {cat.count}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Search + Filters ── */}
      <div className="flex flex-col xl:flex-row gap-8 items-start xl:items-center mb-20 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
        <div className="search-bar w-full xl:w-[500px] shrink-0">
          <HiOutlineSearch className="search-icon text-2xl left-5 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field !pl-16 py-5 text-[16px] tracking-wide shadow-lg" placeholder="Search complaints..." />
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 xl:pb-0 w-full">
          {filters.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} className={`filter-tab ${filter === f.key ? 'filter-tab-active' : ''}`}>
              {f.label}
              <span className="filter-count">{f.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Complaints — Grid view for clarity ── */}
      {filtered.length === 0 ? (
        <div className="glass-card-static p-16 text-center animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-5">
            <HiOutlineClipboardList className="text-3xl text-slate-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No complaints found</h3>
          <p className="text-[14px] text-slate-500">{search ? `No results for "${search}"` : 'All clear!'}</p>
        </div>
      ) : (
        <div className="grid gap-8 lg:gap-10 md:grid-cols-2 xl:grid-cols-2">
          {filtered.map((c, i) => (
            <ComplaintCard
              key={c._id}
              complaint={c}
              index={i}
              showAssign={true}
              staff={staff}
              onAssign={handleAssign}
              onAction={handleResolve}
              actionLabel="Resolve"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
