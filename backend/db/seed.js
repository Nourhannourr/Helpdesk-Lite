import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../src/db.js';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env') });

const users = [
  { name: 'Alice Employee', email: 'employee@helpdesk.com', password: 'password123', role: 'employee' },
  { name: 'Bob Support', email: 'staff@helpdesk.com', password: 'password123', role: 'staff' },
  { name: 'Carol Manager', email: 'manager@helpdesk.com', password: 'password123', role: 'manager' },
];

const tickets = [
  {
    title: 'Laptop not connecting to WiFi',
    description: 'My laptop cannot connect to the office WiFi since this morning. I have tried restarting.',
    category: 'IT',
    priority: 'High',
    status: 'open',
    submitterEmail: 'employee@helpdesk.com',
    assigneeEmail: null,
  },
  {
    title: 'Request for leave balance update',
    description: 'Please update my leave balance after the recent approval.',
    category: 'HR',
    priority: 'Low',
    status: 'in_progress',
    submitterEmail: 'employee@helpdesk.com',
    assigneeEmail: 'staff@helpdesk.com',
  },
  {
    title: 'Broken chair in meeting room B',
    description: 'The chair in meeting room B has a broken wheel and needs replacement.',
    category: 'Facilities',
    priority: 'Medium',
    status: 'open',
    submitterEmail: 'employee@helpdesk.com',
    assigneeEmail: null,
  },
  {
    title: 'VPN access for remote work',
    description: 'Need VPN credentials configured for working from home next week.',
    category: 'IT',
    priority: 'Medium',
    status: 'resolved',
    submitterEmail: 'employee@helpdesk.com',
    assigneeEmail: 'staff@helpdesk.com',
  },
  {
    title: 'Payroll inquiry - March',
    description: 'There seems to be a discrepancy in my March payroll. Can someone review?',
    category: 'HR',
    priority: 'High',
    status: 'in_progress',
    submitterEmail: 'employee@helpdesk.com',
    assigneeEmail: 'staff@helpdesk.com',
  },
];

const insertUser = db.prepare(`
  INSERT INTO users (name, email, password_hash, role)
  VALUES (?, ?, ?, ?)
`);

const insertTicket = db.prepare(`
  INSERT INTO tickets (title, description, category, priority, status, submitter_id, assignee_id, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`);

const insertLog = db.prepare(`
  INSERT INTO ticket_logs (ticket_id, actor_id, action_type, old_value, new_value)
  VALUES (?, ?, ?, ?, ?)
`);

const stallTicket = db.prepare(`
  UPDATE tickets SET updated_at = datetime('now', '-4 days')
  WHERE title = 'Payroll inquiry - March'
`);

function seed() {
  const run = db.transaction(() => {
    db.exec('DELETE FROM ticket_logs');
    db.exec('DELETE FROM tickets');
    db.exec('DELETE FROM users');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users', 'tickets', 'ticket_logs')");

    const userIds = {};
    for (const user of users) {
      const hash = bcrypt.hashSync(user.password, 10);
      const result = insertUser.run(user.name, user.email, hash, user.role);
      userIds[user.email] = result.lastInsertRowid;
    }

    for (const ticket of tickets) {
      const submitterId = userIds[ticket.submitterEmail];
      const assigneeId = ticket.assigneeEmail ? userIds[ticket.assigneeEmail] : null;

      const result = insertTicket.run(
        ticket.title,
        ticket.description,
        ticket.category,
        ticket.priority,
        ticket.status,
        submitterId,
        assigneeId
      );

      const ticketId = result.lastInsertRowid;

      insertLog.run(ticketId, submitterId, 'status_change', null, 'open');

      if (ticket.status !== 'open') {
        insertLog.run(ticketId, userIds['staff@helpdesk.com'], 'status_change', 'open', ticket.status);
      }

      if (assigneeId) {
        insertLog.run(ticketId, userIds['staff@helpdesk.com'], 'assignment', null, String(assigneeId));
      }
    }

    stallTicket.run();
  });

  try {
    run();
    console.log('Database seeded successfully.');
    console.log('\nDemo accounts (password: password123):');
    users.forEach((u) => console.log(`  ${u.role.padEnd(10)} ${u.email}`));
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    db.close();
  }
}

seed();
