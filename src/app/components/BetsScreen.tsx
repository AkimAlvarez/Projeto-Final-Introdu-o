"use client"
import { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Clock, DollarSign, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
// REMOVIDO: import { projectId, publicAnonKey } ...

interface BetsScreenProps {
  username: string;
  onBack: () => void;
}

interface Bet {
  id: string;
  gameType: string;
  homeTeam?: string;
  awayTeam?: string;
  league?: string;
  betType: string;
  odds: number;
  amount: number;
  potentialWin: number;
  status: 'pending' | 'won' | 'lost';
  timestamp: string;
  result?: string;
}

export function BetsScreen({ username, onBack }: BetsScreenProps) {
  const [bets, setBets] = useState<Bet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'won' | 'lost'>('all');

  useEffect(() => {
    if (username) {
      fetchBets();
    }
  }, [username]);

  const fetchBets = async () => {
    try {
      // CORREÇÃO: Usando a API local
      const response = await fetch(
        `/api/make-server-1f4b8228/bets/history/${username}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      if (data.bets) {
        setBets(data.bets);
      }
    } catch (error) {
      console.error('Erro ao buscar apostas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBets = filter === 'all' 
    ? bets 
    : bets.filter(bet => bet.status === filter);

  const stats = {
    total: bets.length,
    pending: bets.filter(b => b.status === 'pending').length,
    won: bets.filter(b => b.status === 'won').length,
    lost: bets.filter(b => b.status === 'lost').length,
    totalWagered: bets.reduce((sum, b) => sum + b.amount, 0),
    totalWon: bets.filter(b => b.status === 'won').reduce((sum, b) => sum + b.potentialWin, 0),
    totalLost: bets.filter(b => b.status === 'lost').reduce((sum, b) => sum + b.amount, 0),
  };

  const profit = stats.totalWon - stats.totalLost;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#00ff88] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando apostas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      <div className="max-w-7xl mx-auto p-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar ao Dashboard
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="w-8 h-8 text-[#00ff88]" />
          <div>
            <h1 className="text-3xl">Minhas Apostas</h1>
            <p className="text-gray-400">Histórico completo de suas apostas</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#0f1421] border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total de Apostas</span>
              <Trophy className="w-5 h-5 text-gray-500" />
            </div>
            <p className="text-3xl text-white">{stats.total}</p>
          </div>

          <div className="bg-[#0f1421] border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Apostado</span>
              <DollarSign className="w-5 h-5 text-gray-500" />
            </div>
            <p className="text-3xl text-white">R$ {stats.totalWagered.toFixed(2)}</p>
          </div>

          <div className="bg-[#0f1421] border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Taxa de Vitória</span>
              <TrendingUp className="w-5 h-5 text-gray-500" />
            </div>
            <p className="text-3xl text-[#00ff88]">
              {stats.total > 0 ? ((stats.won / stats.total) * 100).toFixed(1) : 0}%
            </p>
          </div>

          <div className="bg-[#0f1421] border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Lucro/Prejuízo</span>
              <TrendingUp className={`w-5 h-5 ${profit >= 0 ? 'text-[#00ff88]' : 'text-red-400'}`} />
            </div>
            <p className={`text-3xl ${profit >= 0 ? 'text-[#00ff88]' : 'text-red-400'}`}>
              R$ {profit.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-all ${
              filter === 'all'
                ? 'bg-[#00ff88] text-[#0a0e1a]'
                : 'bg-[#0f1421] border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Todas ({stats.total})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg transition-all ${
              filter === 'pending'
                ? 'bg-yellow-500 text-[#0a0e1a]'
                : 'bg-[#0f1421] border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Pendentes ({stats.pending})
          </button>
          <button
            onClick={() => setFilter('won')}
            className={`px-4 py-2 rounded-lg transition-all ${
              filter === 'won'
                ? 'bg-[#00ff88] text-[#0a0e1a]'
                : 'bg-[#0f1421] border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Ganhas ({stats.won})
          </button>
          <button
            onClick={() => setFilter('lost')}
            className={`px-4 py-2 rounded-lg transition-all ${
              filter === 'lost'
                ? 'bg-red-500 text-white'
                : 'bg-[#0f1421] border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Perdidas ({stats.lost})
          </button>
        </div>

        {/* Bets List */}
        <div className="space-y-4">
          {filteredBets.length === 0 ? (
            <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-12 text-center">
              <Trophy className="w-16 h-16 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-2">Nenhuma aposta encontrada</p>
              <p className="text-gray-500 text-sm">
                {filter === 'all' 
                  ? 'Comece apostando nos seus esportes favoritos!'
                  : `Você não tem apostas ${filter === 'pending' ? 'pendentes' : filter === 'won' ? 'ganhas' : 'perdidas'}.`
                }
              </p>
            </div>
          ) : (
            filteredBets.map((bet) => (
              <div
                key={bet.id}
                className={`bg-[#0f1421] rounded-xl border transition-all hover:border-gray-700 p-6 ${
                  bet.status === 'pending' ? 'border-yellow-500/20' :
                  bet.status === 'won' ? 'border-[#00ff88]/20' :
                  'border-red-500/20'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {bet.status === 'pending' && (
                        <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Pendente
                        </span>
                      )}
                      {bet.status === 'won' && (
                        <span className="px-3 py-1 bg-[#00ff88]/20 text-[#00ff88] rounded-full text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Venceu
                        </span>
                      )}
                      {bet.status === 'lost' && (
                        <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          Perdeu
                        </span>
                      )}
                      <span className="text-xs text-gray-500">
                        {new Date(bet.timestamp).toLocaleString('pt-BR')}
                      </span>
                    </div>

                    {bet.gameType === 'sports' ? (
                      <>
                        <h3 className="text-lg mb-1">{bet.homeTeam} vs {bet.awayTeam}</h3>
                        <p className="text-sm text-gray-400 mb-2">{bet.league}</p>
                        <div className="flex items-center gap-4">
                          <div className="px-3 py-1 bg-[#0a0e1a] rounded-lg">
                            <span className="text-xs text-gray-400">Aposta: </span>
                            <span className="text-sm text-white">{bet.betType}</span>
                          </div>
                          <div className="px-3 py-1 bg-[#0a0e1a] rounded-lg">
                            <span className="text-xs text-gray-400">Odd: </span>
                            <span className="text-sm text-[#ffd700]">{bet.odds.toFixed(2)}</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="text-lg mb-1">🚀 Rocket Crash</h3>
                        <p className="text-sm text-gray-400">Jogo do Foguete</p>
                      </>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-400 mb-1">Valor Apostado</p>
                    <p className="text-xl text-white mb-3">R$ {bet.amount.toFixed(2)}</p>
                    <p className="text-sm text-gray-400 mb-1">Ganho Potencial</p>
                    <p className={`text-xl ${
                      bet.status === 'won' ? 'text-[#00ff88]' :
                      bet.status === 'lost' ? 'text-red-400' :
                      'text-[#ffd700]'
                    }`}>
                      R$ {bet.potentialWin ? bet.potentialWin.toFixed(2) : (bet.amount * bet.odds).toFixed(2)}
                    </p>
                  </div>
                </div>

                {bet.result && (
                  <div className="pt-4 border-t border-gray-800">
                    <p className="text-sm text-gray-400">
                      Resultado: <span className="text-white">{bet.result}</span>
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}