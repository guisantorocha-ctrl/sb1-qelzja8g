import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { Subscription, Payment } from '../models/index.js';

const router = express.Router();

// Get subscription status
router.get('/status', authenticate, async (req: any, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      where: { userId: req.user.id }
    });

    if (!subscription) {
      return res.json({
        success: true,
        data: {
          hasSubscription: false,
          status: 'none'
        }
      });
    }

    res.json({
      success: true,
      data: {
        hasSubscription: true,
        subscription: {
          ...subscription.toJSON(),
          isActive: subscription.isActive(),
          isExpiringSoon: subscription.isExpiringSoon()
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Create subscription (mock implementation)
router.post('/create', authenticate, async (req: any, res, next) => {
  try {
    // Check if user already has an active subscription
    const existingSubscription = await Subscription.findOne({
      where: { userId: req.user.id }
    });

    if (existingSubscription && existingSubscription.isActive()) {
      return res.status(400).json({ error: 'User already has an active subscription' });
    }

    // Create new subscription (30 days from now)
    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date();
    currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

    const subscription = await Subscription.create({
      userId: req.user.id,
      status: 'active',
      currentPeriodStart,
      currentPeriodEnd
    });

    // Create payment record
    await Payment.create({
      userId: req.user.id,
      subscriptionId: subscription.id,
      amount: 99.90,
      currency: 'BRL',
      status: 'completed',
      description: 'Monthly subscription payment'
    });

    res.json({
      success: true,
      message: 'Subscription created successfully',
      data: subscription
    });
  } catch (error) {
    next(error);
  }
});

// Get payment history
router.get('/payments', authenticate, async (req: any, res, next) => {
  try {
    const payments = await Payment.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    next(error);
  }
});

export { router as subscriptionRoutes };