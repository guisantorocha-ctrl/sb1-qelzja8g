import { User } from './User.js';
import { Subscription } from './Subscription.js';
import { BudgetRequest } from './BudgetRequest.js';
import { Payment } from './Payment.js';

// Define associations
User.hasOne(Subscription, { foreignKey: 'userId', as: 'subscription' });
Subscription.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(BudgetRequest, { foreignKey: 'userId', as: 'budgetRequests' });
BudgetRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Subscription.hasMany(Payment, { foreignKey: 'subscriptionId', as: 'payments' });
Payment.belongsTo(Subscription, { foreignKey: 'subscriptionId', as: 'subscription' });

export {
  User,
  Subscription,
  BudgetRequest,
  Payment
};