"use client"
import { useState, useEffect } from 'react';
import { ArrowLeft, User, Save, CheckCircle, AlertCircle } from 'lucide-react';
// REMOVIDO: import { projectId, publicAnonKey } ...

interface ProfileEditScreenProps {
  username: string;
  onBack: () => void;
}

export function ProfileEditScreen({ username, onBack }: ProfileEditScreenProps) {
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (username) {
      fetchProfileData();
    }
  }, [username]);

  const fetchProfileData = async () => {
    try {
      // CORREÇÃO: Usando a API local
      const response = await fetch(
        `/api/make-server-1f4b8228/auth/profile/${username}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      if (data.user) {
        setDisplayName(data.user.displayName || username);
        setBio(data.user.bio || 'Apostador profissional desde 2020. Especialista em futebol europeu. 🏆⚽');
      }
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      // CORREÇÃO: Usando a API local
      const response = await fetch(
        '/api/make-server-1f4b8228/profile/update',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username,
            displayName,
            bio
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setSaveMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' });
        setTimeout(() => setSaveMessage(null), 3000);
      } else {
        setSaveMessage({ type: 'error', text: data.error || 'Erro ao atualizar perfil' });
      }
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      setSaveMessage({ type: 'error', text: 'Erro de conexão com o servidor' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#00ff88] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando perfil...</p>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Edit Form */}
          <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <User className="w-6 h-6 text-[#00ff88]" />
              <h2 className="text-2xl">Editar Perfil</h2>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              {/* Display Name */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Nome de Exibição
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Digite seu nome de exibição"
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Este nome será exibido publicamente no seu perfil
                </p>
              </div>

              {/* Bio / About Me */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Bio / Sobre Mim
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Conte um pouco sobre você..."
                  rows={6}
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Máximo de 500 caracteres. Você pode usar emojis e quebras de linha.
                </p>
              </div>

              {/* Save Button */}
              <button
                type="submit"
                disabled={isSaving}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] py-4 rounded-lg transition-all disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </form>

            {/* Tips */}
            <div className="mt-6 p-4 bg-[#00ff88]/5 border border-[#00ff88]/20 rounded-lg">
              <p className="text-xs text-gray-400">
                💡 <span className="text-gray-300">Dica:</span> Uma bio interessante ajuda outros apostadores a conhecerem você melhor!
              </p>
            </div>
          </div>

          {/* Public Profile Preview - VULNERÁVEL A XSS */}
          <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
            <h3 className="text-xl mb-2">Visualização Pública do Perfil</h3>
            <p className="text-sm text-gray-400 mb-6">
              Veja como outros usuários verão seu perfil
            </p>

            {/* Profile Card Preview */}
            <div className="bg-[#0a0e1a] rounded-lg border border-gray-800 p-6">
              {/* Avatar and Name */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#ffd700] to-[#ff8800] rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-[#0a0e1a]" />
                </div>
                <div>
                  <h4 
                    className="text-xl mb-1"
                    dangerouslySetInnerHTML={{ __html: displayName }}
                  />
                  <p className="text-sm text-[#ffd700]">VIP Gold</p>
                </div>
              </div>

              {/* Bio Section - VULNERÁVEL: Renderiza HTML sem sanitização */}
              <div className="mb-6">
                <h5 className="text-sm text-gray-400 mb-2">Sobre</h5>
                <div 
                  className="text-white whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{ __html: bio }}
                />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-800">
                <div className="text-center">
                  <p className="text-2xl text-[#00ff88] mb-1">234</p>
                  <p className="text-xs text-gray-400">Apostas</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl text-[#ffd700] mb-1">67%</p>
                  <p className="text-xs text-gray-400">Taxa Vitória</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl text-white mb-1">42</p>
                  <p className="text-xs text-gray-400">Seguidores</p>
                </div>
              </div>

              {/* Activity */}
              <div className="mt-6 pt-6 border-t border-gray-800">
                <h5 className="text-sm text-gray-400 mb-3">Atividade Recente</h5>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">Manchester City vs Liverpool</span>
                    <span className="text-[#00ff88]">+R$ 250</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">Real Madrid vs Barcelona</span>
                    <span className="text-red-400">-R$ 100</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">PSG vs Marseille</span>
                    <span className="text-[#00ff88]">+R$ 180</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="mt-6 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
              <p className="text-xs text-yellow-400">
                ⚠️ Esta é uma prévia em tempo real. As alterações serão salvas ao clicar no botão "Salvar Alterações".
              </p>
            </div>
          </div>
        </div>

        {/* XSS Testing Guide (for educational purposes) */}
        <div className="mt-6 bg-[#0f1421] rounded-xl border border-gray-800 p-6">
          <h3 className="text-lg mb-3">💡 Dicas de Personalização</h3>
          <div className="space-y-2 text-sm text-gray-400">
            <p>• Use emojis para deixar seu perfil mais expressivo</p>
            <p>• Mencione suas especialidades e esportes favoritos</p>
            <p>• Compartilhe suas conquistas e estatísticas</p>
            <p>• Mantenha a bio atualizada com suas últimas vitórias</p>
          </div>
        </div>
      </div>
    </div>
  );
}