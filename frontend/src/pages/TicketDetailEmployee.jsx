import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import ActivityTimeline from '../components/ActivityTimeline';
import { api } from '../api/client';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function TicketDetailEmployee() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getTicket(id)
      .then(setTicket)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout title="Ticket Detail" showNewTicket>
        <div className="text-slate-600">Loading...</div>
      </Layout>
    );
  }

  if (error || !ticket) {
    return (
      <Layout title="Ticket Detail" showNewTicket>
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error || 'Ticket not found'}</div>
      </Layout>
    );
  }

  return (
    <Layout title={`Ticket #${ticket.id}`} showNewTicket>
      <div className="mb-4">
        <Link to="/portal" className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to My Tickets
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-semibold text-slate-900">{ticket.title}</h2>
              <StatusBadge status={ticket.status} unassigned={!ticket.assignee_id} />
            </div>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{ticket.description}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Activity Timeline</h3>
            <ActivityTimeline activity={ticket.activity} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Details</h3>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-slate-500">Ticket ID</dt>
              <dd className="font-medium text-slate-900">#{ticket.id}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Category</dt>
              <dd className="font-medium text-slate-900">{ticket.category}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Priority</dt>
              <dd className="font-medium text-slate-900">{ticket.priority}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Assignee</dt>
              <dd className="font-medium text-slate-900">{ticket.assignee_name || 'Unassigned'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Created</dt>
              <dd className="font-medium text-slate-900">{formatDate(ticket.created_at)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Last Updated</dt>
              <dd className="font-medium text-slate-900">{formatDate(ticket.updated_at)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </Layout>
  );
}
