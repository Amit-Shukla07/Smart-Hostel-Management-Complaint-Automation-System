const StatusBadge = ({ status, createdAt }) => {
  const formatted = status?.replace('_', ' ') || 'unknown';

  const timeAgo = (date) => {
    if (!date) return '';
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const fullDate = createdAt
    ? new Date(createdAt).toLocaleString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    : '';

  const dotColor = {
    open: 'bg-amber-400', in_progress: 'bg-blue-400', resolved: 'bg-emerald-400',
    assigned: 'bg-purple-400', completed: 'bg-emerald-400',
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <span className={`status-badge status-${status}`}>
        <span className={`w-[5px] h-[5px] rounded-full ${dotColor[status] || 'bg-slate-400'}`}></span>
        {formatted}
      </span>
      {createdAt && (
        <div className="tooltip-wrapper">
          <span className="text-[10px] text-slate-500">{timeAgo(createdAt)}</span>
          <span className="tooltip-text">{fullDate}</span>
        </div>
      )}
    </div>
  );
};

export default StatusBadge;
