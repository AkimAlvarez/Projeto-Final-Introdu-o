"use client"
import { useState, useEffect } from 'react';
import { ArrowLeft, Settings, Bell, Globe, DollarSign, Shield, Save, CheckCircle, AlertCircle } from 'lucide-react';
// REMOVIDO: import { projectId, publicAnonKey } ... (Não precisamos mais disso)

interface SettingsScreenProps {
  username: string;
  onBack: () => void;
}

interface UserSettings {
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    matchUpdates: boolean;
    promotions: boolean;
  };
  privacy: {
    profilePublic: boolean;
    showBalance: boolean;
    showBetHistory: boolean;
  };
  preferences: {
    language: string;
    currency: string;
    timezone: string;
    oddsFormat: string;
  };
  limits: {
    dailyLimit: number;
    weeklyLimit: number;
    monthlyLimit: number;
  };
}

export function SettingsScreen({ username, onBack }: SettingsScreenProps) {
  const [settings, setSettings] = useState<UserSettings>({
    notifications: {
      email: true,
      push: true,
      sms: false,
      matchUpdates: true,
      promotions: false,
    },
    privacy: {
      profilePublic: true,
      showBalance: false,
      showBetHistory: true,
    },
    preferences: {
      language: 'pt-BR',
      currency: 'BRL',
      timezone: 'America/Sao_Paulo',
      oddsFormat: 'decimal',
    },
    limits: {
      dailyLimit: 1000,
      weeklyLimit: 5000,
      monthlyLimit: 20000,
    },
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (username) {
      fetchSettings();
    }
  }, [username]);

  const fetchSettings = async () => {
    try {
      // CORREÇÃO: Usando a API local
      const response = await fetch(
        `/api/make-server-1f4b8228/settings/${username}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Erro ao buscar configurações:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);

    try {
      // CORREÇÃO: Usando a API local e removendo Authorization header
      const response = await fetch(
        `/api/make-server-1f4b8228/settings/${username}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ settings })
        }
      );

      const data = await response.json();

      if (data.success) {
        setSaveMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
        setTimeout(() => setSaveMessage(null), 3000);
      } else {
        setSaveMessage({ type: 'error', text: data.error || 'Erro ao salvar configurações' });
      }
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setSaveMessage({ type: 'error', text: 'Erro de conexão com o servidor' });
    } finally {
      setIsSaving(false);
    }
  };

  const updateSettings = (section: keyof UserSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#00ff88] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      <div className="max-w-4xl mx-auto p-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar ao Dashboard
        </button>

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Settings className="w-8 h-8 text-[#00ff88]" />
              <h1 className="text-3xl">Configurações</h1>
            </div>
            <p className="text-gray-400">Personalize sua experiência na PrimeBet</p>
          </div>
        </div>

        {/* Save Message */}
        {saveMessage && (
          <div className={`mb-6 p-4 rounded-lg border flex items-center gap-3 ${
            saveMessage.type === 'success'
              ? 'bg-[#00ff88]/10 border-[#00ff88]/30'
              : 'bg-red-500/10 border-red-500/30'
          }`}>
            {saveMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-[#00ff88]" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-400" />
            )}
            <p className={saveMessage.type === 'success' ? 'text-[#00ff88]' : 'text-red-400'}>
              {saveMessage.text}
            </p>
          </div>
        )}

        <div className="space-y-6">
          {/* Notifications Section */}
          <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-6 h-6 text-[#00ff88]" />
              <h2 className="text-xl">Notificações</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Notificações por E-mail</p>
                  <p className="text-sm text-gray-400">Receba atualizações importantes por e-mail</p>
                </div>
                <button
                  onClick={() => updateSettings('notifications', 'email', !settings.notifications.email)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.email ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.notifications.email ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Notificações Push</p>
                  <p className="text-sm text-gray-400">Receba alertas no navegador</p>
                </div>
                <button
                  onClick={() => updateSettings('notifications', 'push', !settings.notifications.push)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.push ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.notifications.push ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">SMS</p>
                  <p className="text-sm text-gray-400">Receba SMS com atualizações</p>
                </div>
                <button
                  onClick={() => updateSettings('notifications', 'sms', !settings.notifications.sms)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.sms ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.notifications.sms ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Atualizações de Partidas</p>
                  <p className="text-sm text-gray-400">Receba notificações de gols, pontos e resultados</p>
                </div>
                <button
                  onClick={() => updateSettings('notifications', 'matchUpdates', !settings.notifications.matchUpdates)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.matchUpdates ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.notifications.matchUpdates ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Promoções e Ofertas</p>
                  <p className="text-sm text-gray-400">Receba ofertas especiais e bônus</p>
                </div>
                <button
                  onClick={() => updateSettings('notifications', 'promotions', !settings.notifications.promotions)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.notifications.promotions ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.notifications.promotions ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Privacy Section */}
          <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-6 h-6 text-[#00ff88]" />
              <h2 className="text-xl">Privacidade</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Perfil Público</p>
                  <p className="text-sm text-gray-400">Outros usuários podem ver seu perfil</p>
                </div>
                <button
                  onClick={() => updateSettings('privacy', 'profilePublic', !settings.privacy.profilePublic)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.privacy.profilePublic ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.privacy.profilePublic ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Mostrar Saldo</p>
                  <p className="text-sm text-gray-400">Exibir seu saldo publicamente</p>
                </div>
                <button
                  onClick={() => updateSettings('privacy', 'showBalance', !settings.privacy.showBalance)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.privacy.showBalance ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.privacy.showBalance ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white mb-1">Histórico de Apostas</p>
                  <p className="text-sm text-gray-400">Mostrar histórico de apostas no perfil</p>
                </div>
                <button
                  onClick={() => updateSettings('privacy', 'showBetHistory', !settings.privacy.showBetHistory)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.privacy.showBetHistory ? 'bg-[#00ff88]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings.privacy.showBetHistory ? 'translate-x-6' : ''
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="w-6 h-6 text-[#00ff88]" />
              <h2 className="text-xl">Preferências</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-white mb-2">Idioma</label>
                <select
                  value={settings.preferences.language}
                  onChange={(e) => updateSettings('preferences', 'language', e.target.value)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                >
                  <option value="pt-BR">Português (Brasil)</option>
                  <option value="en-US">English (US)</option>
                  <option value="es-ES">Español</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Moeda</label>
                <select
                  value={settings.preferences.currency}
                  onChange={(e) => updateSettings('preferences', 'currency', e.target.value)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                >
                  <option value="BRL">Real (R$)</option>
                  <option value="USD">Dólar ($)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Formato de Odds</label>
                <select
                  value={settings.preferences.oddsFormat}
                  onChange={(e) => updateSettings('preferences', 'oddsFormat', e.target.value)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                >
                  <option value="decimal">Decimal (2.50)</option>
                  <option value="fractional">Fracionário (3/2)</option>
                  <option value="american">Americano (+150)</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Fuso Horário</label>
                <select
                  value={settings.preferences.timezone}
                  onChange={(e) => updateSettings('preferences', 'timezone', e.target.value)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                >
                  <option value="America/Sao_Paulo">Brasília (GMT-3)</option>
                  <option value="America/New_York">Nova York (GMT-5)</option>
                  <option value="Europe/London">Londres (GMT+0)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Betting Limits Section */}
          <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <DollarSign className="w-6 h-6 text-[#00ff88]" />
              <h2 className="text-xl">Limites de Apostas</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-white mb-2">Limite Diário (R$)</label>
                <input
                  type="number"
                  value={settings.limits.dailyLimit}
                  onChange={(e) => updateSettings('limits', 'dailyLimit', parseInt(e.target.value) || 0)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Limite Semanal (R$)</label>
                <input
                  type="number"
                  value={settings.limits.weeklyLimit}
                  onChange={(e) => updateSettings('limits', 'weeklyLimit', parseInt(e.target.value) || 0)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Limite Mensal (R$)</label>
                <input
                  type="number"
                  value={settings.limits.monthlyLimit}
                  onChange={(e) => updateSettings('limits', 'monthlyLimit', parseInt(e.target.value) || 0)}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
                <p className="text-xs text-yellow-400">
                  ⚠️ Estabelecer limites ajuda no jogo responsável. Você pode aumentar esses valores apenas após 24 horas.
                </p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] py-4 rounded-lg transition-all disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {isSaving ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </div>
      </div>
    </div>
  );
}