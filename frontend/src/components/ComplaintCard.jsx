import StatusBadge from './StatusBadge';
import { HiOutlineLocationMarker, HiOutlineUser } from 'react-icons/hi';
import { MdElectricalServices, MdPlumbing, MdWifi, MdMeetingRoom, MdMoreHoriz } from 'react-icons/md';

const categoryIcons = {
  electricity: <MdElectricalServices />,
  plumbing: <MdPlumbing />,
  internet: <MdWifi />,
  room_issue: <MdMeetingRoom />,
  other: <MdMoreHoriz />,
};

const categoryLabels = {
  electricity: 'Electricity',
  plumbing: 'Plumbing',
  internet: 'Internet',
  room_issue: 'Room Issue',
  other: 'Other',
};

const ComplaintCard = ({ complaint, onAction, actionLabel, showAssign, staff, onAssign, index = 0 }) => {
  const priorityBorder = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };
  const priorityDot   = { high: 'bg-red-400', medium: 'bg-amber-400', low: 'bg-emerald-400' };
  const priorityLabel = { high: 'text-red-400', medium: 'text-amber-400', low: 'text-emerald-400' };

  return (
    <div
      className={`glass-card p-8 sm:p-10 opacity-0 animate-fadeInUp ${priorityBorder[complaint.priority] || ''}`}
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'forwards' }}
    >
      {/* Row 1: Category icon + title | Status badge */}
      <div className="flex items-start justify-between gap-6 mb-6">
        <div className="flex items-center gap-5 min-w-0">
          <div className={`category-${complaint.category} w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0`}>
            {categoryIcons[complaint.category] || categoryIcons.other}
          </div>
          <div className="min-w-0">
            <h3 className="text-[17px] font-bold text-white leading-tight truncate tracking-wide">
              {categoryLabels[complaint.category] || 'Other'}
            </h3>
            <span className={`inline-flex items-center gap-2 text-[13px] font-bold mt-2 tracking-wide ${priorityLabel[complaint.priority]}`}>
              <span className={`w-2 h-2 rounded-full shadow-sm ${priorityDot[complaint.priority]}`}></span>
              {complaint.priority?.charAt(0).toUpperCase() + complaint.priority?.slice(1)} Priority
            </span>
          </div>
        </div>
        <div className="shrink-0">
          <StatusBadge status={complaint.status} createdAt={complaint.createdAt} />
        </div>
      </div>

      {/* Row 2: Description */}
      <p className="text-[15px] text-slate-300/90 mb-6 leading-[1.8] tracking-wide line-clamp-3">
        {complaint.description}
      </p>

      {/* Row 3: Metadata chips */}
      <div className="flex items-center gap-3.5 mb-6 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-400 bg-slate-800/60 rounded-lg px-3.5 py-2">
          <HiOutlineLocationMarker className="text-[15px] text-slate-500" /> {complaint.roomNumber}
        </span>
        {complaint.student && (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-400 bg-slate-800/60 rounded-lg px-3.5 py-2">
            <HiOutlineUser className="text-[15px] text-slate-500" /> {complaint.student.name || 'Student'}
          </span>
        )}
      </div>

      {/* Row 4: Assigned info */}
      {complaint.assignedTo && (
        <div className="text-[14px] text-slate-400 mb-6 bg-indigo-500/5 border border-indigo-500/10 rounded-xl px-5 py-3.5 flex items-center gap-3">
          <span className="text-lg">🔧</span>
          <span>Assigned to <span className="text-indigo-400 font-bold tracking-wide">{complaint.assignedTo.name || 'Staff'}</span></span>
        </div>
      )}

      {/* Row 5: Actions */}
      {(showAssign || onAction) && (
        <div className="flex items-center gap-4 pt-5 mt-4 border-t border-slate-700/30">
          {showAssign && complaint.status === 'open' && staff && (
            <select
              className="input-field text-[14px] py-3 flex-1"
              defaultValue=""
              onChange={(e) => onAssign && onAssign(complaint._id, e.target.value)}
            >
              <option value="" disabled>Assign to staff...</option>
              {staff.map(s => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          )}
          {onAction && complaint.status !== 'resolved' && (
            <button onClick={() => onAction(complaint._id)} className="btn-success text-[14px] py-3 px-8 font-bold tracking-wide shadow-lg shadow-emerald-500/20">
              ✓ {actionLabel || 'Resolve'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ComplaintCard;
