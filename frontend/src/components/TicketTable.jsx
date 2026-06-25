import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function isStalled(ticket, days = 3) {
  if (ticket.status === 'resolved') return false;
  const updated = new Date(ticket.updated_at);
  const threshold = new Date();
  threshold.setDate(threshold.getDate() - days);
  return updated < threshold;
}

export default function TicketTable({
  tickets,
  columns = ['id', 'title', 'status', 'created_at'],
  detailPath,
  highlightStalled = false,
}) {
  const navigate = useNavigate();

  const columnConfig = {
    id: { label: 'Ticket ID', render: (t) => `#${t.id}` },
    title: { label: 'Title', render: (t) => t.title },
    status: {
      label: 'Status',
      render: (t) => <StatusBadge status={t.status} unassigned={!t.assignee_id} />,
    },
    priority: { label: 'Priority', render: (t) => t.priority },
    assignee: {
      label: 'Assignee',
      render: (t) => t.assignee_name || <span className="text-red-600 font-medium">Unassigned</span>,
    },
    created_at: { label: 'Created', render: (t) => formatDate(t.created_at) },
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {columnConfig[col].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {tickets.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-500">
                  No tickets found.
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => {
                const stalled = highlightStalled && isStalled(ticket);
                return (
                  <tr
                    key={ticket.id}
                    onClick={() => navigate(`${detailPath}/${ticket.id}`)}
                    className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                      stalled ? 'bg-amber-50 border-l-4 border-l-amber-400' : ''
                    }`}
                  >
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-3 text-sm text-slate-700">
                        {columnConfig[col].render(ticket)}
                        {stalled && col === 'title' && (
                          <span className="ml-2 inline-flex rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                            Stalled
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export { isStalled };
