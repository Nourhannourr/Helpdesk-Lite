import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import TicketTable from '../components/TicketTable';
import { api } from '../api/client';

const priorityOrder = { High: 0, Medium: 1, Low: 2 };

export default function AgentDesk({ title = 'All Tickets', highlightStalled = false }) {
  const [tickets, setTickets] = useState([]);
  const [staff, setStaff] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getTickets(), api.getStaff()])
      .then(([ticketData, staffData]) => {
        setTickets(ticketData);
        setStaff(staffData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredTickets = useMemo(() => {
    let result = [...tickets];

    if (statusFilter) {
      result = result.filter((t) => t.status === statusFilter);
    }

    if (assigneeFilter === 'unassigned') {
      result = result.filter((t) => !t.assignee_id);
    } else if (assigneeFilter) {
      result = result.filter((t) => String(t.assignee_id) === assigneeFilter);
    }

    if (sortBy === 'priority') {
      result.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else {
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return result;
  }, [tickets, statusFilter, assigneeFilter, sortBy]);

  return (
    <Layout title={title}>
      {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="mb-4 flex flex-wrap gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
        >
          <option value="">All Assignees</option>
          <option value="unassigned">Unassigned</option>
          {staff.map((s) => (
            <option key={s.id} value={String(s.id)}>{s.name}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
        >
          <option value="date">Sort by Date Created</option>
          <option value="priority">Sort by Priority</option>
        </select>
      </div>

      {loading ? (
        <div className="text-slate-600">Loading tickets...</div>
      ) : (
        <TicketTable
          tickets={filteredTickets}
          columns={['id', 'title', 'status', 'priority', 'assignee', 'created_at']}
          detailPath="/desk/tickets"
          highlightStalled={highlightStalled}
        />
      )}
    </Layout>
  );
}
