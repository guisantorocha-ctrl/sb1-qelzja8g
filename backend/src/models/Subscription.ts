import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection.js';

interface SubscriptionAttributes {
  id: string;
  userId: string;
  status: 'active' | 'expired' | 'cancelled';
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface SubscriptionCreationAttributes extends Optional<SubscriptionAttributes, 'id' | 'createdAt' | 'updatedAt' | 'stripeSubscriptionId' | 'stripeCustomerId'> {}

class Subscription extends Model<SubscriptionAttributes, SubscriptionCreationAttributes> implements SubscriptionAttributes {
  public id!: string;
  public userId!: string;
  public status!: 'active' | 'expired' | 'cancelled';
  public stripeSubscriptionId?: string;
  public stripeCustomerId?: string;
  public currentPeriodStart!: Date;
  public currentPeriodEnd!: Date;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Helper methods
  isActive(): boolean {
    return this.status === 'active' && this.currentPeriodEnd > new Date();
  }

  isExpiringSoon(): boolean {
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    return this.currentPeriodEnd <= sevenDaysFromNow && this.isActive();
  }
}

Subscription.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('active', 'expired', 'cancelled'),
    allowNull: false,
    defaultValue: 'active'
  },
  stripeSubscriptionId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  stripeCustomerId: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  currentPeriodStart: {
    type: DataTypes.DATE,
    allowNull: false
  },
  currentPeriodEnd: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'Subscription',
  tableName: 'subscriptions',
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['status'] },
    { fields: ['currentPeriodEnd'] },
    { fields: ['stripeSubscriptionId'] },
    { fields: ['stripeCustomerId'] }
  ]
});

export { Subscription };