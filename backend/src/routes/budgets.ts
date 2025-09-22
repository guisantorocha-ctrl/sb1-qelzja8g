import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { authenticate, requireActiveSubscription } from '../middleware/auth.js';
import { BudgetRequest } from '../models/index.js';
import { Op } from 'sequelize';

const router = express.Router();

// Get budget requests with filtering and pagination
router.get('/',
  authenticate,
  requireActiveSubscription,
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['pending', 'responded', 'archived']),
    query('search').optional().isString(),
    query('dateFrom').optional().isISO8601(),
    query('dateTo').optional().isISO8601()
  ],
  async (req: any, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const offset = (page - 1) * limit;

      const where: any = { userId: req.user.id };

      // Status filter
      if (req.query.status) {
        where.status = req.query.status;
      }

      // Search filter
      if (req.query.search) {
        where[Op.or] = [
          { clientName: { [Op.iLike]: `%${req.query.search}%` } },
          { clientEmail: { [Op.iLike]: `%${req.query.search}%` } }
        ];
      }

      // Date range filter
      if (req.query.dateFrom || req.query.dateTo) {
        where.createdAt = {};
        if (req.query.dateFrom) {
          where.createdAt[Op.gte] = new Date(req.query.dateFrom);
        }
        if (req.query.dateTo) {
          where.createdAt[Op.lte] = new Date(req.query.dateTo);
        }
      }

      const { count, rows } = await BudgetRequest.findAndCountAll({
        where,
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      res.json({
        success: true,
        data: {
          budgets: rows,
          pagination: {
            total: count,
            page,
            pages: Math.ceil(count / limit),
            limit
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get budget request by ID
router.get('/:id',
  authenticate,
  requireActiveSubscription,
  async (req: any, res, next) => {
    try {
      const budget = await BudgetRequest.findOne({
        where: {
          id: req.params.id,
          userId: req.user.id
        }
      });

      if (!budget) {
        return res.status(404).json({ error: 'Budget request not found' });
      }

      res.json({
        success: true,
        data: budget
      });
    } catch (error) {
      next(error);
    }
  }
);

// Update budget request status
router.patch('/:id/status',
  authenticate,
  requireActiveSubscription,
  [
    body('status').isIn(['pending', 'responded', 'archived']).withMessage('Invalid status'),
    body('notes').optional().isString()
  ],
  async (req: any, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const budget = await BudgetRequest.findOne({
        where: {
          id: req.params.id,
          userId: req.user.id
        }
      });

      if (!budget) {
        return res.status(404).json({ error: 'Budget request not found' });
      }

      await budget.update({
        status: req.body.status,
        notes: req.body.notes
      });

      res.json({
        success: true,
        message: 'Budget request updated successfully',
        data: budget
      });
    } catch (error) {
      next(error);
    }
  }
);

// Soft delete budget request
router.delete('/:id',
  authenticate,
  requireActiveSubscription,
  async (req: any, res, next) => {
    try {
      const budget = await BudgetRequest.findOne({
        where: {
          id: req.params.id,
          userId: req.user.id
        }
      });

      if (!budget) {
        return res.status(404).json({ error: 'Budget request not found' });
      }

      await budget.destroy(); // Soft delete

      res.json({
        success: true,
        message: 'Budget request deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get dashboard statistics
router.get('/stats/dashboard',
  authenticate,
  requireActiveSubscription,
  async (req: any, res, next) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [total, pending, responded, todayCount] = await Promise.all([
        BudgetRequest.count({ where: { userId: req.user.id } }),
        BudgetRequest.count({ where: { userId: req.user.id, status: 'pending' } }),
        BudgetRequest.count({ where: { userId: req.user.id, status: 'responded' } }),
        BudgetRequest.count({
          where: {
            userId: req.user.id,
            createdAt: {
              [Op.gte]: today,
              [Op.lt]: tomorrow
            }
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          total,
          pending,
          responded,
          today: todayCount
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as budgetRoutes };