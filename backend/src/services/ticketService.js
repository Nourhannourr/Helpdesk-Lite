import db from '../db.js';

const TICKET_SELECT = `
  SELECT
    t.id,
    t.title,
    t.description,
    t.category,
    t.priority,
    t.status,
    t.submitter_id,
    t.assignee_id,
    t.created_at,
    t.updated_at,
    submitter.name AS submitter_name,
    submitter.email AS submitter_email,
    assignee.name AS assignee_name,
    assignee.email AS assignee_email
  FROM tickets t
  JOIN users submitter ON submitter.id = t.submitter_id
  LEFT JOIN users assignee ON assignee.id = t.assignee_id
`;

function mapTicket(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: row.priority,
    status: row.status,
    submitter_id: row.submitter_id,
    assignee_id: row.assignee_id,
    submitter_name: row.submitter_name,
    submitter_email: row.submitter_email,
    assignee_name: row.assignee_name,
    assignee_email: row.assignee_email,
    created_at: row.created_at,
    updated_at: row.updated_at,
    is_unassigned: !row.assignee_id,
  };
}

export async function createTicket(data, submitterId) {
  const { title, description, category, priority } = data;

  const insertTicket = db.prepare(`
    INSERT INTO tickets (title, description, category, priority, status, submitter_id)
    VALUES (?, ?, ?, ?, 'open', ?)
  `);

  const insertLog = db.prepare(`
    INSERT INTO ticket_logs (ticket_id, actor_id, action_type, old_value, new_value)
    VALUES (?, ?, 'status_change', NULL, 'open')
  `);

  const create = db.transaction(() => {
    const result = insertTicket.run(title, description, category, priority, submitterId);
    const ticketId = result.lastInsertRowid;
    insertLog.run(ticketId, submitterId);
    return ticketId;
  });

  const ticketId = create();
  return getTicketById(ticketId);
}

export async function getTickets(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.status) {
    conditions.push('t.status = ?');
    params.push(filters.status);
  }

  if (filters.assignee_id) {
    conditions.push('t.assignee_id = ?');
    params.push(filters.assignee_id);
  }

  if (filters.submitter_id) {
    conditions.push('t.submitter_id = ?');
    params.push(filters.submitter_id);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `${TICKET_SELECT} ${where} ORDER BY t.created_at DESC`;

  const rows = db.prepare(query).all(...params);
  return rows.map(mapTicket);
}

export async function getTicketById(id) {
  const row = db.prepare(`${TICKET_SELECT} WHERE t.id = ?`).get(id);

  if (!row) {
    return null;
  }

  const ticket = mapTicket(row);

  const activity = db.prepare(`
    SELECT
      tl.id,
      tl.ticket_id,
      tl.actor_id,
      tl.action_type,
      tl.old_value,
      tl.new_value,
      tl.created_at,
      u.name AS actor_name
    FROM ticket_logs tl
    JOIN users u ON u.id = tl.actor_id
    WHERE tl.ticket_id = ?
    ORDER BY tl.created_at ASC
  `).all(id);

  ticket.activity = activity;
  return ticket;
}

export async function updateStatus(ticketId, newStatus, actorId) {
  const getStatus = db.prepare('SELECT status FROM tickets WHERE id = ?');
  const updateTicket = db.prepare(`UPDATE tickets SET status = ?, updated_at = datetime('now') WHERE id = ?`);
  const insertLog = db.prepare(`
    INSERT INTO ticket_logs (ticket_id, actor_id, action_type, old_value, new_value)
    VALUES (?, ?, 'status_change', ?, ?)
  `);

  const update = db.transaction(() => {
    const current = getStatus.get(ticketId);
    if (!current) {
      throw new Error('Ticket not found');
    }

    updateTicket.run(newStatus, ticketId);
    insertLog.run(ticketId, actorId, current.status, newStatus);
  });

  update();
  return getTicketById(ticketId);
}

export async function assignTicket(ticketId, assigneeId, actorId) {
  const getAssignee = db.prepare('SELECT assignee_id FROM tickets WHERE id = ?');
  const updateTicket = db.prepare(`UPDATE tickets SET assignee_id = ?, updated_at = datetime('now') WHERE id = ?`);
  const insertLog = db.prepare(`
    INSERT INTO ticket_logs (ticket_id, actor_id, action_type, old_value, new_value)
    VALUES (?, ?, 'assignment', ?, ?)
  `);

  const assign = db.transaction(() => {
    const current = getAssignee.get(ticketId);
    if (!current) {
      throw new Error('Ticket not found');
    }

    const oldValue = current.assignee_id ? String(current.assignee_id) : null;
    const newValue = assigneeId ? String(assigneeId) : null;

    updateTicket.run(assigneeId || null, ticketId);
    insertLog.run(ticketId, actorId, oldValue, newValue);
  });

  assign();
  return getTicketById(ticketId);
}

export async function addNote(ticketId, note, actorId) {
  const exists = db.prepare('SELECT id FROM tickets WHERE id = ?');
  const insertLog = db.prepare(`
    INSERT INTO ticket_logs (ticket_id, actor_id, action_type, old_value, new_value)
    VALUES (?, ?, 'note', NULL, ?)
  `);
  const touchTicket = db.prepare(`UPDATE tickets SET updated_at = datetime('now') WHERE id = ?`);

  const add = db.transaction(() => {
    if (!exists.get(ticketId)) {
      throw new Error('Ticket not found');
    }

    insertLog.run(ticketId, actorId, note);
    touchTicket.run(ticketId);
  });

  add();
  return getTicketById(ticketId);
}

export async function getSummary() {
  const rows = db.prepare('SELECT status, COUNT(*) AS count FROM tickets GROUP BY status').all();

  const summary = {
    open: 0,
    in_progress: 0,
    resolved: 0,
    unassigned: 0,
    total: 0,
  };

  for (const row of rows) {
    summary[row.status] = row.count;
    summary.total += row.count;
  }

  const unassigned = db.prepare(
    `SELECT COUNT(*) AS count FROM tickets WHERE assignee_id IS NULL AND status != 'resolved'`
  ).get();
  summary.unassigned = unassigned.count;

  return summary;
}

export async function getStalledTickets(days = 3) {
  const rows = db.prepare(`
    ${TICKET_SELECT}
    WHERE t.updated_at < datetime('now', ?)
      AND t.status != 'resolved'
    ORDER BY t.updated_at ASC
  `).all(`-${days} days`);

  return rows.map(mapTicket);
}
