import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useSubscription } from '../contexts/SubscriptionContext';
import { api } from '../services/api';
import { 
  CreditCard, 
  Check, 
  AlertCircle, 
  Clock, 
  Download,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  description?: string;
  createdAt: string;
}

const Subscription: React.FC = () => {
  const { subscription, hasSubscription, loading, createSubscription, refreshSubscription } = useSubscription();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (hasSubscription) {
      loadPayments();
    }
  }, [hasSubscription]);

  const loadPayments = async () => {
    try {
      setLoadingPayments(true);
      const response = await api.get('/subscriptions/payments');
      if (response.data.success) {
        setPayments(response.data.data);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleCreateSubscription = async () => {
    try {
      setCreating(true);
      await createSubscription();
      alert('Assinatura criada com sucesso!');
    } catch (error: any) {
      alert(error.message || 'Erro ao criar assinatura');
    } finally {
      setCreating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      completed: { color: 'bg-green-100 text-green-800', icon: Check, label: 'Completado' },
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Pendente' },
      failed: { color: 'bg-red-100 text-red-800', icon: AlertCircle, label: 'Falhou' },
      refunded: { color: 'bg-gray-100 text-gray-800', icon: AlertCircle, label: 'Reembolsado' }
    };

    const badge = badges[status as keyof typeof badges] || badges.pending;
    const IconComponent = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <IconComponent className="w-3 h-3 mr-1" />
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

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Assinatura
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Gerencie sua assinatura e pagamentos
            </p>
          </div>

          {!hasSubscription ? (
            /* No Subscription */
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-8 h-8 text-purple-600" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Plano Profissional
              </h2>
              
              <div className="text-4xl font-bold text-purple-600 mb-2">
                R$ 99,90
                <span className="text-lg font-normal text-gray-600">/mês</span>
              </div>
              
              <p className="text-gray-600 mb-8">
                Acesso completo ao sistema de gestão de orçamentos
              </p>

              <div className="space-y-4 mb-8 text-left max-w-md mx-auto">
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span className="text-gray-700">Formulário público personalizado</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span className="text-gray-700">Gestão ilimitada de orçamentos</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span className="text-gray-700">Dashboard com estatísticas</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span className="text-gray-700">Integração com WhatsApp</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3" />
                  <span className="text-gray-700">Exportação de relatórios</span>
                </div>
              </div>

              <button
                onClick={handleCreateSubscription}
                disabled={creating}
                className="inline-flex items-center px-8 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
              >
                {creating ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 mr-2" />
                    Assinar Agora
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 mt-4">
                * Esta é uma versão de demonstração. Em produção, seria integrado com Stripe.
              </p>
            </div>
          ) : (
            /* Has Subscription */
            <div className="space-y-8">
              {/* Subscription Status */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Status da Assinatura</h2>
                  <button
                    onClick={refreshSubscription}
                    className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                  >
                    Atualizar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-center mb-2">
                      <div className={`w-3 h-3 rounded-full mr-2 ${
                        subscription?.isActive ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <span className="font-medium">
                        {subscription?.isActive ? 'Ativa' : 'Inativa'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Plano Profissional - R$ 99,90/mês
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center mb-2">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="font-medium">Próxima Cobrança</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {subscription?.currentPeriodEnd 
                        ? format(new Date(subscription.currentPeriodEnd), 'dd/MM/yyyy', { locale: ptBR })
                        : 'N/A'
                      }
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center mb-2">
                      <AlertCircle className={`w-4 h-4 mr-2 ${
                        subscription?.isExpiringSoon ? 'text-yellow-500' : 'text-green-500'
                      }`} />
                      <span className="font-medium">Status</span>
                    </div>
                    <p className={`text-sm ${
                      subscription?.isExpiringSoon ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {subscription?.isExpiringSoon ? 'Expira em breve' : 'Em dia'}
                    </p>
                  </div>
                </div>

                {subscription?.isExpiringSoon && (
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
                      <div>
                        <h3 className="text-sm font-medium text-yellow-800">
                          Sua assinatura expira em breve
                        </h3>
                        <p className="text-sm text-yellow-700 mt-1">
                          Renove sua assinatura para continuar usando o sistema.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment History */}
              <div className="bg-white rounded-lg shadow-md">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Histórico de Pagamentos
                    </h2>
                    <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                      <Download className="w-4 h-4 mr-2" />
                      Exportar
                    </button>
                  </div>
                </div>

                {loadingPayments ? (
                  <div className="flex items-center justify-center py-12">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : payments.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Nenhum pagamento encontrado</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Data
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Descrição
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Valor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {payments.map((payment) => (
                          <tr key={payment.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {format(new Date(payment.createdAt), 'dd/MM/yyyy', { locale: ptBR })}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {payment.description || 'Assinatura mensal'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                              {new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                              }).format(payment.amount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(payment.status)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Subscription;