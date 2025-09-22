import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { User, Subscription } from '../models/index.js';

const router = express.Router();

// Get current user profile
router.get('/profile', authenticate, async (req: any, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Subscription,
        as: 'subscription'
      }]
    });

    res.json({
      success: true,
      user: user?.toJSON()
    });
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile',
  authenticate,
  [
    body('storeName').optional().trim().isLength({ min: 3, max: 100 }),
    body('ownerName').optional().trim().isLength({ min: 3, max: 100 }),
    body('whatsappNumber').optional().matches(/^\+?[1-9]\d{1,14}$/)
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

      const { storeName, ownerName, whatsappNumber } = req.body;

      const updateData: any = {};
      if (storeName) updateData.storeName = storeName.trim();
      if (ownerName) updateData.ownerName = ownerName.trim();
      if (whatsappNumber !== undefined) updateData.whatsappNumber = whatsappNumber;

      await req.user.update(updateData);

      res.json({
        success: true,
        message: 'Profile updated successfully',
        user: req.user.toJSON()
      });
    } catch (error) {
      next(error);
    }
  }
);

// Change password
router.post('/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    })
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

      const { currentPassword, newPassword } = req.body;

      // Verify current password
      const isMatch = await req.user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }

      // Update password
      await req.user.setPassword(newPassword);
      await req.user.save();

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as userRoutes };