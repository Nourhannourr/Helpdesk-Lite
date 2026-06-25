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

export default function TicketDetailAgent() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [staff, setStaff] = useState([]);
  const [status, setStatus] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api.getTicket(id), api.getStaff()])
      .then(([ticketData, staffData]) => {
        setTicket(ticketData);
        setStatus(ticketData.status);
        setAssigneeId(ticketData.assignee_id ? String(ticketData.assignee_id) : '');
        setStaff(staffData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await api.updateStatus(id, newStatus);
      setTicket(updated);
      setStatus(updated.status);
      setMessage('Status updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAssigneeChange = async (newAssigneeId) => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await api.assignTicket(id, newAssigneeId || null);
      setTicket(updated);
      setAssigneeId(updated.assignee_id ? String(updated.assignee_id) : '');
      setMessage('Assignee updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;

    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await api.addNote(id, note.trim());
      setTicket(updated);
      setNote('');
      setMessage('Note added.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Ticket Detail">
        <div className="text-slate-600">Loading...</div>
      </Layout>
    );
  }

  if (error && !ticket) {
    return (
      <Layout title="Ticket Detail">
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      </Layout>
    );
  }

  return (
    <Layout title={`Ticket #${ticket.id}`}>
      <div className="mb-4">
        <Link to="/desk" className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to All Tickets
        </Link>
      </div>

      {(error || message) && (
        <div className={`mb-4 rounded-lg px-4 py-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {error || message}
        </div>
      )}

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
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Internal Note</h3>
            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Add an internal note visible to staff and managers..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />
              <button
                type="submit"
                disabled={saving || !note.trim()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Add Note
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Activity Timeline</h3>
            <ActivityTimeline activity={ticket.activity} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Manage Ticket</h3>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    handleStatusChange(e.target.value);
                  }}
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Assignee</label>
                <select
                  value={assigneeId}
                  onChange={(e) => {
                    setAssigneeId(e.target.value);
                    handleAssigneeChange(e.target.value);
                  }}
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                >
                  <option value="">Unassigned</option>
                  {staff.map((s) => (
                    <option key={s.id} value={String(s.id)}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">Details</h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Submitter</dt>
                <dd className="font-medium text-slate-900">{ticket.submitter_name}</dd>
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
      </div>
    </Layout>
  );
}
