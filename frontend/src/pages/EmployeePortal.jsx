import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import TicketTable from '../components/TicketTable';
import { api } from '../api/client';

export default function EmployeePortal() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getMyTickets()
      .then(setTickets)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="My Tickets" showNewTicket>
      {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="text-slate-600">Loading tickets...</div>
      ) : (
        <TicketTable
          tickets={tickets}
          columns={['id', 'title', 'status', 'created_at']}
          detailPath="/portal/tickets"
        />
      )}
    </Layout>
  );
}
