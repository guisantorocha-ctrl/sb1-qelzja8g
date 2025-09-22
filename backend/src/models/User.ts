import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../database/connection.js';
import bcrypt from 'bcryptjs';

interface UserAttributes {
  id: string;
  storeName: string;
  ownerName: string;
  email: string;
  passwordHash: string;
  storeSlug: string;
  whatsappNumber?: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt' | 'isEmailVerified' | 'whatsappNumber' | 'emailVerificationToken' | 'resetPasswordToken' | 'resetPasswordExpires'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public storeName!: string;
  public ownerName!: string;
  public email!: string;
  public passwordHash!: string;
  public storeSlug!: string;
  public whatsappNumber?: string;
  public isEmailVerified!: boolean;
  public emailVerificationToken?: string;
  public resetPasswordToken?: string;
  public resetPasswordExpires?: Date;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Instance methods
  async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }

  async setPassword(password: string): Promise<void> {
    this.passwordHash = await bcrypt.hash(password, 12);
  }

  public toJSON() {
    const values = Object.assign({}, this.get());
    delete values.passwordHash;
    delete values.emailVerificationToken;
    delete values.resetPasswordToken;
    return values;
  }
}

User.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  storeName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [3, 100],
      notEmpty: true
    }
  },
  ownerName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [3, 100],
      notEmpty: true
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  passwordHash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  storeSlug: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      is: /^[a-z0-9-]+$/
    }
  },
  whatsappNumber: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      is: /^\+?[1-9]\d{1,14}$/
    }
  },
  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  emailVerificationToken: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  resetPasswordToken: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  resetPasswordExpires: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',
  timestamps: true,
  indexes: [
    { fields: ['email'] },
    { fields: ['storeSlug'] },
    { fields: ['emailVerificationToken'] },
    { fields: ['resetPasswordToken'] }
  ]
});

export { User };