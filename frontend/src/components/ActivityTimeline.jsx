import { formatStatus } from './StatusBadge';

function formatAction(log) {
  switch (log.action_type) {
    case 'status_change':
      return log.old_value
        ? `Status changed from ${formatStatus(log.old_value)} to ${formatStatus(log.new_value)}`
        : `Ticket created with status ${formatStatus(log.new_value)}`;
    case 'assignment':
      return log.new_value ? 'Ticket assigned' : 'Ticket unassigned';
    case 'note':
      return log.new_value;
    default:
      return log.new_value || 'Activity recorded';
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function ActivityTimeline({ activity = [] }) {
  if (!activity.length) {
    return <p className="text-sm text-slate-500">No activity yet.</p>;
  }

  return (
    <ol className="relative border-l border-slate-200 space-y-6 ml-3">
      {activity.map((log) => (
        <li key={log.id} className="ml-6">
          <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-slate-400" />
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-sm font-medium text-slate-900">{log.actor_name}</span>
              <span className="text-xs text-slate-500">{formatDate(log.created_at)}</span>
            </div>
            <p className={`text-sm ${log.action_type === 'note' ? 'text-slate-700 whitespace-pre-wrap' : 'text-slate-600'}`}>
              {log.action_type === 'note' && (
                <span className="inline-block mr-2 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  Internal Note
                </span>
              )}
              {formatAction(log)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
