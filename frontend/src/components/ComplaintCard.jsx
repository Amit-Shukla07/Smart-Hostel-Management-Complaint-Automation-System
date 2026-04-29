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
      className={`glass-card p-7 sm:p-8 opacity-0 animate-fadeInUp ${priorityBorder[complaint.priority] || ''}`}
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'forwards' }}
    >
      {/* Row 1: Category icon + title | Status badge */}
      <div className="flex items-start justify-between gap-5 mb-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className={`category-${complaint.category} w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0`}>
            {categoryIcons[complaint.category] || categoryIcons.other}
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-white leading-tight truncate">
              {categoryLabels[complaint.category] || 'Other'}
            </h3>
            <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold mt-1.5 ${priorityLabel[complaint.priority]}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${priorityDot[complaint.priority]}`}></span>
              {complaint.priority?.charAt(0).toUpperCase() + complaint.priority?.slice(1)} Priority
            </span>
          </div>
        </div>
        <div className="shrink-0">
          <StatusBadge status={complaint.status} createdAt={complaint.createdAt} />
        </div>
      </div>

      {/* Row 2: Description */}
      <p className="text-[14px] text-slate-300/90 mb-5 leading-[1.7] line-clamp-3">
        {complaint.description}
      </p>

      {/* Row 3: Metadata chips */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 bg-slate-800/60 rounded-md px-3 py-1.5">
          <HiOutlineLocationMarker className="text-[14px] text-slate-500" /> {complaint.roomNumber}
        </span>
        {complaint.student && (
          <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 bg-slate-800/60 rounded-md px-3 py-1.5">
            <HiOutlineUser className="text-[14px] text-slate-500" /> {complaint.student.name || 'Student'}
          </span>
        )}
      </div>

      {/* Row 4: Assigned info */}
      {complaint.assignedTo && (
        <div className="text-[13px] text-slate-400 mb-5 bg-indigo-500/5 border border-indigo-500/10 rounded-xl px-4 py-3 flex items-center gap-2.5">
          <span>🔧</span>
          <span>Assigned to <span className="text-indigo-400 font-semibold">{complaint.assignedTo.name || 'Staff'}</span></span>
        </div>
      )}

      {/* Row 5: Actions */}
      {(showAssign || onAction) && (
        <div className="flex items-center gap-3 pt-4 mt-2 border-t border-slate-700/30">
          {showAssign && complaint.status === 'open' && staff && (
            <select
              className="input-field text-[13px] py-2.5 flex-1"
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
            <button onClick={() => onAction(complaint._id)} className="btn-success text-[13px] py-2.5 px-6 font-semibold">
              ✓ {actionLabel || 'Resolve'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ComplaintCard;
