import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface Subscription {
  id: string;
  userId: string;
  status: 'active' | 'expired' | 'cancelled';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  isActive: boolean;
  isExpiringSoon: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionContextType {
  subscription: Subscription | null;
  hasSubscription: boolean;
  loading: boolean;
  refreshSubscription: () => Promise<void>;
  createSubscription: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      loadSubscription();
    } else {
      setLoading(false);
    }
  }, [user, token]);

  const loadSubscription = async () => {
    try {
      const response = await api.get('/subscriptions/status');
      
      if (response.data.success) {
        setHasSubscription(response.data.data.hasSubscription);
        setSubscription(response.data.data.subscription || null);
      }
    } catch (error) {
      console.error('Failed to load subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshSubscription = async () => {
    setLoading(true);
    await loadSubscription();
  };

  const createSubscription = async () => {
    try {
      const response = await api.post('/subscriptions/create');
      
      if (response.data.success) {
        await refreshSubscription();
      } else {
        throw new Error(response.data.error || 'Failed to create subscription');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create subscription');
    }
  };

  return (
    <SubscriptionContext.Provider value={{
      subscription,
      hasSubscription,
      loading,
      refreshSubscription,
      createSubscription
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};