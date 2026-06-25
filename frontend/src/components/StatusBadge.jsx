const statusConfig = {
  open: { label: 'Open', className: 'bg-blue-100 text-blue-800 border-blue-200' },
  in_progress: { label: 'In Progress', className: 'bg-orange-100 text-orange-800 border-orange-200' },
  resolved: { label: 'Resolved', className: 'bg-green-100 text-green-800 border-green-200' },
  unassigned: { label: 'Unassigned', className: 'bg-red-100 text-red-800 border-red-200' },
};

export default function StatusBadge({ status, unassigned = false }) {
  const key = unassigned && status !== 'resolved' ? 'unassigned' : status;
  const config = statusConfig[key] || statusConfig.open;

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}

export function formatStatus(status) {
  return statusConfig[status]?.label || status;
}
