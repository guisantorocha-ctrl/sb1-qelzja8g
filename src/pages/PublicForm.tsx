import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { publicApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

interface StoreData {
  storeName: string;
  storeSlug: string;
  whatsappNumber: string;
}

const PublicForm: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const [storeData, setStoreData] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Form state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [scaffoldType, setScaffoldType] = useState('1x1');
  const [scaffoldHeight, setScaffoldHeight] = useState('2M');
  const [towerQuantity, setTowerQuantity] = useState(1);
  const [selectedItems, setSelectedItems] = useState<{[key: string]: number}>({});

  // Scaffold data (same as in the original form)
  const scaffoldData = {
    '1x1': {
      'Painéis': [
        { name: 'Painel metálico 1,00x1,00m', id: 'painel-1x1' }
      ],
      'Pisos': [
        { name: 'Piso metálico 0,33x1,00m', id: 'piso-1x1' }
      ],
      'Diagonais': [
        { name: 'Diagonal metálica 1,41m', id: 'diagonal-1x1' }
      ],
      'Rodas': [
        { name: 'Roda metálica c/ rolamento PU 4"x1', id: 'roda-1x1' }
      ],
      'Sapatas ajustáveis': [
        { name: 'Sapata ajustável', id: 'sapata-1x1' }
      ],
      'Guarda-corpo': [
        { name: 'Guarda-corpo c/ porta 1,00m', id: 'guarda-corpo-porta-1x1' },
        { name: 'Guarda-corpo s/ porta c/ rodapé 1,00m', id: 'guarda-corpo-sem-porta-1x1' }
      ],
      'Escadas': [
        { name: 'Escada metálica 1,00m', id: 'escada-1m-1x1' },
        { name: 'Escada metálica 2,00m', id: 'escada-2m-1x1' }
      ]
    },
    '1x1.50': {
      'Painéis': [
        { name: 'Painel metálico 1,00x1,50m', id: 'painel-1x150' }
      ],
      'Pisos': [
        { name: 'Piso metálico 0,37x1,50m', id: 'piso-1x150' }
      ],
      'Diagonais': [
        { name: 'Diagonal metálica 2,12m', id: 'diagonal-1x150' }
      ],
      'Rodas': [
        { name: 'Roda metálica c/ rolamento PU 4"x1', id: 'roda-1x150' }
      ],
      'Sapatas ajustáveis': [
        { name: 'Sapata ajustável', id: 'sapata-1x150' }
      ],
      'Guarda-corpo': [
        { name: 'Guarda-corpo s/ porta c/ rodapé 1,50m', id: 'guarda-corpo-sem-porta-1x150' },
        { name: 'Guarda-corpo c/ porta c/ rodapé 1,50m', id: 'guarda-corpo-porta-1x150' }
      ],
      'Escadas': [
        { name: 'Escada metálica 1,00m', id: 'escada-1m-1x150' },
        { name: 'Escada metálica 2,00m', id: 'escada-2m-1x150' }
      ]
    },
    '1x2.00': {
      'Painéis': [
        { name: 'Painel metálico 1,00x2,00m', id: 'painel-1x200' }
      ],
      'Pisos': [
        { name: 'Piso metálico 0,37x2,00m', id: 'piso-1x200' }
      ],
      'Diagonais': [
        { name: 'Diagonal metálica 2,82m', id: 'diagonal-1x200' }
      ],
      'Rodas': [
        { name: 'Roda metálica c/ rolamento PU 4"x1', id: 'roda-1x200' }
      ],
      'Sapatas ajustáveis': [
        { name: 'Sapata ajustável', id: 'sapata-1x200' }
      ],
      'Guarda-corpo': [
        { name: 'Guarda-corpo s/ porta c/ rodapé 2,00m', id: 'guarda-corpo-sem-porta-1x200' },
        { name: 'Guarda-corpo c/ porta c/ rodapé 2,00m', id: 'guarda-corpo-porta-1x200' }
      ],
      'Escadas': [
        { name: 'Escada metálica 1,00m', id: 'escada-1m-1x200' },
        { name: 'Escada metálica 2,00m', id: 'escada-2m-1x200' }
      ]
    }
  };

  const heightPresets = {
    '1x1': {
      heights: ['2M', '3M', '4M', '5M'],
      presets: {
        '2M': {
          'painel-1x1': 4,
          'piso-1x1': 3,
          'diagonal-1x1': 1,
          'roda-1x1': 4,
          'sapata-1x1': 4,
          'guarda-corpo-porta-1x1': 1,
          'guarda-corpo-sem-porta-1x1': 3,
          'escada-1m-1x1': 0,
          'escada-2m-1x1': 1
        },
        '3M': {
          'painel-1x1': 6,
          'piso-1x1': 3,
          'diagonal-1x1': 2,
          'roda-1x1': 4,
          'sapata-1x1': 4,
          'guarda-corpo-porta-1x1': 1,
          'guarda-corpo-sem-porta-1x1': 3,
          'escada-1m-1x1': 1,
          'escada-2m-1x1': 1
        },
        '4M': {
          'painel-1x1': 8,
          'piso-1x1': 3,
          'diagonal-1x1': 2,
          'roda-1x1': 4,
          'sapata-1x1': 4,
          'guarda-corpo-porta-1x1': 1,
          'guarda-corpo-sem-porta-1x1': 3,
          'escada-1m-1x1': 0,
          'escada-2m-1x1': 2
        },
        '5M': {
          'painel-1x1': 10,
          'piso-1x1': 3,
          'diagonal-1x1': 2,
          'roda-1x1': 4,
          'sapata-1x1': 4,
          'guarda-corpo-porta-1x1': 1,
          'guarda-corpo-sem-porta-1x1': 3,
          'escada-1m-1x1': 1,
          'escada-2m-1x1': 2
        }
      }
    },
    '1x1.50': {
      heights: ['2M', '3M', '4M', '5M', '6M', '7M', '8M', '9M', '10M'],
      presets: {
        '2M': {
          'painel-1x150': 4,
          'piso-1x150': 4,
          'diagonal-1x150': 2,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 0,
          'escada-2m-1x150': 1
        },
        '3M': {
          'painel-1x150': 6,
          'piso-1x150': 4,
          'diagonal-1x150': 2,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 1,
          'escada-2m-1x150': 1
        },
        '4M': {
          'painel-1x150': 8,
          'piso-1x150': 4,
          'diagonal-1x150': 2,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 0,
          'escada-2m-1x150': 2
        },
        '5M': {
          'painel-1x150': 10,
          'piso-1x150': 4,
          'diagonal-1x150': 2,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 1,
          'escada-2m-1x150': 2
        },
        '6M': {
          'painel-1x150': 12,
          'piso-1x150': 4,
          'diagonal-1x150': 3,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 0,
          'escada-2m-1x150': 3
        },
        '7M': {
          'painel-1x150': 14,
          'piso-1x150': 4,
          'diagonal-1x150': 3,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 1,
          'escada-2m-1x150': 3
        },
        '8M': {
          'painel-1x150': 16,
          'piso-1x150': 4,
          'diagonal-1x150': 4,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 0,
          'escada-2m-1x150': 4
        },
        '9M': {
          'painel-1x150': 18,
          'piso-1x150': 4,
          'diagonal-1x150': 4,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 1,
          'escada-2m-1x150': 4
        },
        '10M': {
          'painel-1x150': 20,
          'piso-1x150': 4,
          'diagonal-1x150': 4,
          'roda-1x150': 4,
          'sapata-1x150': 4,
          'guarda-corpo-sem-porta-1x150': 3,
          'guarda-corpo-porta-1x150': 1,
          'escada-1m-1x150': 0,
          'escada-2m-1x150': 5
        }
      }
    },
    '1x2.00': {
      heights: ['2M', '3M', '4M', '5M', '6M', '7M', '8M', '9M', '10M'],
      presets: {
        '2M': {
          'painel-1x200': 4,
          'piso-1x200': 5,
          'diagonal-1x200': 2,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 0,
          'escada-2m-1x200': 1
        },
        '3M': {
          'painel-1x200': 6,
          'piso-1x200': 5,
          'diagonal-1x200': 2,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 1,
          'escada-2m-1x200': 1
        },
        '4M': {
          'painel-1x200': 8,
          'piso-1x200': 5,
          'diagonal-1x200': 2,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 0,
          'escada-2m-1x200': 2
        },
        '5M': {
          'painel-1x200': 10,
          'piso-1x200': 5,
          'diagonal-1x200': 2,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 1,
          'escada-2m-1x200': 2
        },
        '6M': {
          'painel-1x200': 12,
          'piso-1x200': 5,
          'diagonal-1x200': 3,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 0,
          'escada-2m-1x200': 3
        },
        '7M': {
          'painel-1x200': 14,
          'piso-1x200': 5,
          'diagonal-1x200': 3,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 1,
          'escada-2m-1x200': 3
        },
        '8M': {
          'painel-1x200': 16,
          'piso-1x200': 5,
          'diagonal-1x200': 4,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 0,
          'escada-2m-1x200': 4
        },
        '9M': {
          'painel-1x200': 18,
          'piso-1x200': 5,
          'diagonal-1x200': 4,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 1,
          'escada-2m-1x200': 4
        },
        '10M': {
          'painel-1x200': 20,
          'piso-1x200': 5,
          'diagonal-1x200': 4,
          'roda-1x200': 4,
          'sapata-1x200': 4,
          'guarda-corpo-sem-porta-1x200': 3,
          'guarda-corpo-porta-1x200': 1,
          'escada-1m-1x200': 0,
          'escada-2m-1x200': 5
        }
      }
    }
  };

  useEffect(() => {
    if (storeSlug) {
      loadStoreData();
    }
  }, [storeSlug]);

  useEffect(() => {
    applyHeightPreset();
  }, [scaffoldType, scaffoldHeight, towerQuantity]);

  const loadStoreData = async () => {
    try {
      const response = await publicApi.get(`/form/${storeSlug}`);
      if (response.data.success) {
        setStoreData(response.data.data);
      } else {
        setError('Loja não encontrada ou assinatura inativa');
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Erro ao carregar formulário');
    } finally {
      setLoading(false);
    }
  };

  const applyHeightPreset = () => {
    const presetData = heightPresets[scaffoldType as keyof typeof heightPresets];
    const preset = presetData?.presets[scaffoldHeight as keyof typeof presetData.presets];
    
    if (preset) {
      const newItems: {[key: string]: number} = {};
      Object.entries(preset).forEach(([itemId, quantity]) => {
        newItems[itemId] = (quantity as number) * towerQuantity;
      });
      setSelectedItems(newItems);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!clientName || !clientPhone || !clientEmail) {
      setError('Preencha todos os dados do cliente');
      return;
    }

    if (Object.keys(selectedItems).length === 0) {
      setError('Selecione pelo menos um item');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const response = await publicApi.post(`/form/${storeSlug}/submit`, {
        clientName,
        clientPhone,
        clientEmail,
        scaffoldType,
        scaffoldHeight,
        towerQuantity,
        items: selectedItems
      });

      if (response.data.success) {
        setSuccess(true);
        
        // Prepare WhatsApp message
        let message = `*SOLICITAÇÃO DE ORÇAMENTO - ANDAIMES TUBULARES*\n\n`;
        message += `*Cliente:* ${clientName.toUpperCase()}\n`;
        message += `*Telefone:* ${clientPhone}\n`;
        message += `*Email:* ${clientEmail}\n\n`;
        message += `*Tipo de Andaime:* Andaime Tubular ${scaffoldType.replace('x', 'x')}\n`;
        message += `*Altura:* ${scaffoldHeight}\n`;
        message += `*Torres:* ${towerQuantity}\n\n`;

        const currentItems = scaffoldData[scaffoldType as keyof typeof scaffoldData];
        
        for (const [category, items] of Object.entries(currentItems)) {
          let categoryHasItems = false;
          let categoryMessage = `*${category}*\n`;
          
          items.forEach((item: any) => {
            if (selectedItems[item.id] && selectedItems[item.id] > 0) {
              categoryMessage += `• ${item.name} → Quantidade: ${selectedItems[item.id]}\n`;
              categoryHasItems = true;
            }
          });
          
          if (categoryHasItems) {
            message += categoryMessage + '\n';
          }
        }

        message += `Aguardo retorno com o orçamento. Obrigado!`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappURL = `https://api.whatsapp.com/send/?phone=${storeData?.whatsappNumber}&text=${encodedMessage}&type=phone_number&app_absent=0`;
        
        window.open(whatsappURL, '_blank');
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Erro ao enviar solicitação');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && !storeData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Erro</h1>
            <p className="text-gray-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-green-600 mb-4">Enviado com Sucesso!</h1>
            <p className="text-gray-600 mb-4">
              Sua solicitação de orçamento foi enviada para <strong>{storeData?.storeName}</strong>.
            </p>
            <p className="text-sm text-gray-500">
              Você será redirecionado para o WhatsApp para finalizar o contato.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-purple-600 mb-2">
              Solicitação de Orçamento
            </h1>
            <p className="text-gray-600">
              <strong>{storeData?.storeName}</strong>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Client Data */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-purple-600 mb-4">Dados do Cliente</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Digite seu nome completo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="(41) 99999-9999"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    placeholder="seu@email.com"
                  />
                </div>
              </div>
            </div>

            {/* Scaffold Type */}
            <div>
              <h2 className="text-lg font-semibold text-purple-600 mb-4">Tipo de Andaime</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['1x1', '1x1.50', '1x2.00'].map((type) => (
                  <label key={type} className="cursor-pointer">
                    <input
                      type="radio"
                      name="scaffoldType"
                      value={type}
                      checked={scaffoldType === type}
                      onChange={(e) => setScaffoldType(e.target.value)}
                      className="sr-only"
                    />
                    <div className={`border-2 rounded-lg p-4 text-center transition-all duration-200 ${
                      scaffoldType === type 
                        ? 'border-purple-600 bg-purple-50' 
                        : 'border-gray-300 hover:border-purple-300'
                    }`}>
                      <div className="font-semibold text-gray-900">Andaime Tubular</div>
                      <div className={`text-xl font-bold ${
                        scaffoldType === type ? 'text-purple-600' : 'text-gray-600'
                      }`}>
                        {type}m
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Height Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Altura
                </label>
                <select
                  value={scaffoldHeight}
                  onChange={(e) => setScaffoldHeight(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                >
                  {heightPresets[scaffoldType as keyof typeof heightPresets]?.heights.map((height) => (
                    <option key={height} value={height}>{height}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantidade de Torres
                </label>
                <div className="flex items-center space-x-4">
                  <button
                    type="button"
                    onClick={() => setTowerQuantity(Math.max(1, towerQuantity - 1))}
                    className="w-10 h-10 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors duration-200"
                  >
                    -
                  </button>
                  <span className="text-xl font-bold text-purple-600 min-w-[2rem] text-center">
                    {towerQuantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTowerQuantity(towerQuantity + 1)}
                    className="w-10 h-10 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors duration-200"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Items */}
            <div>
              <h2 className="text-lg font-semibold text-purple-600 mb-4">
                Itens do Andaime Tubular {scaffoldType}
              </h2>
              <div className="space-y-6">
                {Object.entries(scaffoldData[scaffoldType as keyof typeof scaffoldData]).map(([category, items]) => (
                  <div key={category} className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-semibold text-purple-600 mb-4 border-b border-purple-200 pb-2">
                      🔹 {category}
                    </h3>
                    <div className="space-y-3">
                      {items.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <label htmlFor={item.id} className="flex-1 cursor-pointer">
                            {item.name}
                          </label>
                          <input
                            id={item.id}
                            type="number"
                            min="0"
                            value={selectedItems[item.id] || 0}
                            onChange={(e) => setSelectedItems({
                              ...selectedItems,
                              [item.id]: parseInt(e.target.value) || 0
                            })}
                            className="w-20 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="text-center">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center px-8 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
              >
                {submitting ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Solicitar Orçamento via WhatsApp'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PublicForm;