import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  createTicket,
  getTickets,
  getTicketById,
  updateStatus,
  assignTicket,
  addNote,
  getSummary,
  getStalledTickets,
} from '../services/ticketService.js';

const router = Router();

router.get('/summary', authenticate, authorize(['manager']), async (_req, res, next) => {
  try {
    const summary = await getSummary();
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

router.get('/stalled', authenticate, authorize(['manager']), async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 3;
    const tickets = await getStalledTickets(days);
    res.json(tickets);
  } catch (err) {
    next(err);
  }
});

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { role, id } = req.user;

    if (req.query.submitter === 'me') {
      if (role !== 'employee') {
        return res.status(403).json({ error: 'Forbidden' });
      }
      const tickets = await getTickets({ submitter_id: id });
      return res.json(tickets);
    }

    if (role === 'employee') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.assignee_id) filters.assignee_id = parseInt(req.query.assignee_id, 10);

    const tickets = await getTickets(filters);
    res.json(tickets);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const ticket = await getTicketById(parseInt(req.params.id, 10));

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const { role, id } = req.user;
    if (role === 'employee' && ticket.submitter_id !== id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(ticket);
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, authorize(['employee']), async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title?.trim() || !description?.trim() || !category || !priority) {
      return res.status(400).json({ error: 'Title, description, category, and priority are required' });
    }

    const validCategories = ['IT', 'HR', 'Facilities', 'Other'];
    const validPriorities = ['Low', 'Medium', 'High'];

    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    const ticket = await createTicket(
      { title: title.trim(), description: description.trim(), category, priority },
      req.user.id
    );

    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authenticate, authorize(['staff', 'manager']), async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['open', 'in_progress', 'resolved'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const ticket = await updateStatus(parseInt(req.params.id, 10), status, req.user.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (err) {
    if (err.message === 'Ticket not found') {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    next(err);
  }
});

router.patch('/:id/assign', authenticate, authorize(['staff', 'manager']), async (req, res, next) => {
  try {
    const { assignee_id } = req.body;
    const assigneeId = assignee_id ? parseInt(assignee_id, 10) : null;

    const ticket = await assignTicket(parseInt(req.params.id, 10), assigneeId, req.user.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (err) {
    if (err.message === 'Ticket not found') {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    next(err);
  }
});

router.post('/:id/notes', authenticate, authorize(['staff', 'manager']), async (req, res, next) => {
  try {
    const { note } = req.body;

    if (!note?.trim()) {
      return res.status(400).json({ error: 'Note is required' });
    }

    const ticket = await addNote(parseInt(req.params.id, 10), note.trim(), req.user.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (err) {
    if (err.message === 'Ticket not found') {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    next(err);
  }
});

export default router;
