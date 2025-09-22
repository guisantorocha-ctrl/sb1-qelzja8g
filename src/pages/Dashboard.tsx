import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSubscription } from '../contexts/SubscriptionContext';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { api } from '../services/api';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  Calendar, 
  ExternalLink, 
  Copy,
  AlertTriangle,
  CreditCard
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardStats {
  total: number;
  pending: number;
  responded: number;
  today: number;
}

interface BudgetRequest {
  id: string;
  clientName: string;
  clientEmail: string;
  scaffoldType: string;
  status: 'pending' | 'responded' | 'archived';
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { subscription, hasSubscription } = useSubscription();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBudgets, setRecentBudgets] = useState<BudgetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const formUrl = `${window.location.origin}/budget/${user?.storeSlug}`;

  useEffect(() => {
    if (!hasSubscription) {
      navigate('/subscription');
      return;
    }
    loadDashboardData();
  }, [hasSubscription, navigate]);

  const loadDashboardData = async () => {
    try {
      const [statsResponse, budgetsResponse] = await Promise.all([
        api.get('/budgets/stats/dashboard'),
        api.get('/budgets?limit=5')
      ]);

      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
      }

      if (budgetsResponse.data.success) {
        setRecentBudgets(budgetsResponse.data.data.budgets);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyFormUrl = async () => {
    try {
      await navigator.clipboard.writeText(formUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = formUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pendente' },
      responded: { color: 'bg-green-100 text-green-800', label: 'Respondido' },
      archived: { color: 'bg-gray-100 text-gray-800', label: 'Arquivado' }
    };

    const badge = badges[status as keyof typeof badges] || badges.pending;
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  // Show subscription prompt if no subscription
  if (!hasSubscription || !subscription?.isActive) {
    return (
      <Layout>
        <div className="p-6">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Assinatura Requerida
              </h2>
              <p className="text-gray-600 mb-6">
                Para acessar o dashboard e gerenciar seus orçamentos, você precisa de uma assinatura ativa.
              </p>
              <Link
                to="/subscription"
                className="inline-flex items-center px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors duration-200"
              >
                <CreditCard className="w-5 h-5 mr-2" />
                Gerenciar Assinatura
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Visão geral dos seus orçamentos e atividades
            </p>
          </div>

          {/* Subscription warning */}
          {subscription?.isExpiringSoon && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                <div>
                  <h3 className="text-sm font-medium text-yellow-800">
                    Assinatura expirando em breve
                  </h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Sua assinatura expira em {format(new Date(subscription.currentPeriodEnd), 'dd/MM/yyyy', { locale: ptBR })}. 
                    <Link to="/subscription" className="font-medium underline ml-1">
                      Renovar agora
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Orçamentos</p>
                  <p className="text-3xl font-bold text-gray-900">{stats?.total || 0}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pendentes</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats?.pending || 0}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Respondidos</p>
                  <p className="text-3xl font-bold text-green-600">{stats?.responded || 0}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Hoje</p>
                  <p className="text-3xl font-bold text-purple-600">{stats?.today || 0}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Link */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Link do Formulário Público
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Compartilhe este link para que seus clientes solicitem orçamentos
              </p>
              <div className="flex items-center space-x-2 mb-4">
                <input
                  type="text"
                  value={formUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm"
                />
                <button
                  onClick={copyFormUrl}
                  className="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 flex items-center"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              {copied && (
                <p className="text-sm text-green-600 mb-4">Link copiado!</p>
              )}
              <div className="flex space-x-3">
                <a
                  href={formUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors duration-200"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Testar Formulário
                </a>
              </div>
            </div>

            {/* Recent Budgets */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Orçamentos Recentes
                </h2>
                <Link
                  to="/budgets"
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  Ver todos
                </Link>
              </div>
              
              {recentBudgets.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Nenhum orçamento ainda
                </p>
              ) : (
                <div className="space-y-3">
                  {recentBudgets.map((budget) => (
                    <div key={budget.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {budget.clientName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {budget.scaffoldType} • {format(new Date(budget.createdAt), 'dd/MM/yyyy', { locale: ptBR })}
                        </p>
                      </div>
                      <div className="ml-3">
                        {getStatusBadge(budget.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;