import express from 'express';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { User, Subscription, BudgetRequest } from '../models/index.js';

const router = express.Router();

// Rate limiting for public form submissions
const formSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 submissions per IP per hour
  message: 'Too many form submissions, please try again later.'
});

// Get public form by store slug
router.get('/form/:storeSlug', async (req, res, next) => {
  try {
    const { storeSlug } = req.params;

    const user = await User.findOne({
      where: { storeSlug },
      include: [{
        model: Subscription,
        as: 'subscription'
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Check if subscription is active
    const subscription = user.subscription;
    if (!subscription || !subscription.isActive()) {
      return res.status(403).json({ 
        error: 'This store\'s subscription is not active. The form is temporarily unavailable.' 
      });
    }

    res.json({
      success: true,
      data: {
        storeName: user.storeName,
        storeSlug: user.storeSlug,
        whatsappNumber: user.whatsappNumber || '5541997630212' // fallback
      }
    });
  } catch (error) {
    next(error);
  }
});

// Submit budget request
router.post('/form/:storeSlug/submit',
  formSubmissionLimiter,
  [
    body('clientName').trim().isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
    body('clientEmail').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('clientPhone').isLength({ min: 10, max: 20 }).withMessage('Phone number must be 10-20 characters'),
    body('scaffoldType').isIn(['1x1', '1x1.50', '1x2.00']).withMessage('Invalid scaffold type'),
    body('scaffoldHeight').notEmpty().withMessage('Height is required'),
    body('towerQuantity').isInt({ min: 1, max: 100 }).withMessage('Tower quantity must be between 1 and 100'),
    body('items').isObject().withMessage('Items must be an object')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { storeSlug } = req.params;
      const { clientName, clientEmail, clientPhone, scaffoldType, scaffoldHeight, towerQuantity, items } = req.body;

      // Find user and verify subscription
      const user = await User.findOne({
        where: { storeSlug },
        include: [{
          model: Subscription,
          as: 'subscription'
        }]
      });

      if (!user) {
        return res.status(404).json({ error: 'Store not found' });
      }

      const subscription = user.subscription;
      if (!subscription || !subscription.isActive()) {
        return res.status(403).json({ 
          error: 'This store\'s subscription is not active. Cannot submit request.' 
        });
      }

      // Create budget request
      const budgetRequest = await BudgetRequest.create({
        userId: user.id,
        clientName: clientName.trim(),
        clientEmail: clientEmail.toLowerCase(),
        clientPhone,
        scaffoldType,
        scaffoldHeight,
        towerQuantity,
        items,
        status: 'pending'
      });

      // TODO: Send email notification to store owner
      console.log(`New budget request for ${user.storeName} from ${clientName}`);

      res.json({
        success: true,
        message: 'Budget request submitted successfully',
        data: {
          id: budgetRequest.id,
          whatsappNumber: user.whatsappNumber || '5541997630212'
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as publicRoutes };