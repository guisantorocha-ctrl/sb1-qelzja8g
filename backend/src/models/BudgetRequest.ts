import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection.js';

interface BudgetRequestAttributes {
  id: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  scaffoldType: string;
  scaffoldHeight: string;
  towerQuantity: number;
  items: any;
  status: 'pending' | 'responded' | 'archived';
  notes?: string;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface BudgetRequestCreationAttributes extends Optional<BudgetRequestAttributes, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'notes' | 'deletedAt'> {}

class BudgetRequest extends Model<BudgetRequestAttributes, BudgetRequestCreationAttributes> implements BudgetRequestAttributes {
  public id!: string;
  public userId!: string;
  public clientName!: string;
  public clientEmail!: string;
  public clientPhone!: string;
  public scaffoldType!: string;
  public scaffoldHeight!: string;
  public towerQuantity!: number;
  public items!: any;
  public status!: 'pending' | 'responded' | 'archived';
  public notes?: string;
  public deletedAt?: Date;
  public createdAt!: Date;
  public updatedAt!: Date;
}

BudgetRequest.init({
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
  clientName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [3, 100],
      notEmpty: true
    }
  },
  clientEmail: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  clientPhone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      len: [10, 20]
    }
  },
  scaffoldType: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['1x1', '1x1.50', '1x2.00']]
    }
  },
  scaffoldHeight: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  towerQuantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 100
    }
  },
  items: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'responded', 'archived'),
    allowNull: false,
    defaultValue: 'pending'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  deletedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'BudgetRequest',
  tableName: 'budget_requests',
  timestamps: true,
  paranoid: true, // Soft delete
  indexes: [
    { fields: ['userId'] },
    { fields: ['status'] },
    { fields: ['clientEmail'] },
    { fields: ['createdAt'] },
    { fields: ['deletedAt'] }
  ]
});

export { BudgetRequest };