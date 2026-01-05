"use client"
import { useState } from 'react';
import { ArrowLeft, Trophy, Search, Filter, TrendingUp } from 'lucide-react';
import { BetModal } from './BetModal';

interface SportsScreenProps {
  username: string;
  balance: number;
  onBack: () => void;
  onBalanceUpdate: () => void;
}

const sports = [
  { id: 1, name: 'Futebol', icon: '⚽', matches: 45, live: 12 },
  { id: 2, name: 'Basquete', icon: '🏀', matches: 23, live: 5 },
  { id: 3, name: 'Tênis', icon: '🎾', matches: 18, live: 8 },
  { id: 4, name: 'Vôlei', icon: '🏐', matches: 12, live: 3 },
  { id: 5, name: 'UFC/MMA', icon: '🥊', matches: 8, live: 2 },
  { id: 6, name: 'Fórmula 1', icon: '🏎️', matches: 4, live: 0 },
  { id: 7, name: 'Futebol Americano', icon: '🏈', matches: 15, live: 4 },
  { id: 8, name: 'Hóquei', icon: '🏒', matches: 9, live: 1 },
];

const upcomingMatches = [
  {
    id: 1,
    sport: 'Futebol',
    league: 'Premier League',
    homeTeam: 'Arsenal',
    awayTeam: 'Tottenham',
    time: 'Hoje 16:00',
    homeOdds: 2.20,
    drawOdds: 3.10,
    awayOdds: 3.40,
  },
  {
    id: 2,
    sport: 'Basquete',
    league: 'NBA',
    homeTeam: 'Lakers',
    awayTeam: 'Warriors',
    time: 'Hoje 22:00',
    homeOdds: 1.95,
    drawOdds: null,
    awayOdds: 1.85,
  },
  {
    id: 3,
    sport: 'Futebol',
    league: 'La Liga',
    homeTeam: 'Atlético Madrid',
    awayTeam: 'Sevilla',
    time: 'Hoje 18:30',
    homeOdds: 1.75,
    drawOdds: 3.50,
    awayOdds: 4.80,
  },
  {
    id: 4,
    sport: 'Tênis',
    league: 'ATP Tour',
    homeTeam: 'Carlos Alcaraz',
    awayTeam: 'Novak Djokovic',
    time: 'Hoje 14:00',
    homeOdds: 2.40,
    drawOdds: null,
    awayOdds: 1.60,
  },
];

export function SportsScreen({ username, balance, onBack, onBalanceUpdate }: SportsScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState<string | null>(null);
  const [showBetModal, setShowBetModal] = useState(false);
  const [selectedBet, setSelectedBet] = useState<{
    matchId: number;
    homeTeam: string;
    awayTeam: string;
    league: string;
    betType: 'home' | 'draw' | 'away';
    odds: number;
  } | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredMatches = selectedSport
    ? upcomingMatches.filter(match => match.sport === selectedSport)
    : upcomingMatches;

  const handleBetClick = (
    matchId: number,
    homeTeam: string,
    awayTeam: string,
    league: string,
    betType: 'home' | 'draw' | 'away',
    odds: number
  ) => {
    setSelectedBet({ matchId, homeTeam, awayTeam, league, betType, odds });
    setShowBetModal(true);
  };

  const handleConfirmBet = async (amount: number) => {
    if (!selectedBet) return;

    // VALIDANDO SALDO ANTES DE ENVIAR
    if (amount > balance) {
        setMessage({ type: 'error', text: 'Saldo insuficiente! Faça um depósito.' });
        setTimeout(() => setMessage(null), 3000);
        return;
    }

    try {
      const response = await fetch(
        '/api/make-server-1f4b8228/bets/sports', // Apontando para API Local
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username,
            matchId: selectedBet.matchId,
            homeTeam: selectedBet.homeTeam,
            awayTeam: selectedBet.awayTeam,
            league: selectedBet.league,
            betType: selectedBet.betType,
            odds: selectedBet.odds,
            amount
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `✅ Aposta de R$ ${amount.toFixed(2)} realizada! Ganho potencial: R$ ${(amount * selectedBet.odds).toFixed(2)}` 
        });
        onBalanceUpdate(); // Atualiza o saldo no header
        setTimeout(() => setMessage(null), 5000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Erro ao processar aposta' });
        setTimeout(() => setMessage(null), 5000);
      }
    } catch (error) {
      console.error('Erro ao fazer aposta:', error);
      setMessage({ type: 'error', text: 'Erro de conexão com o servidor' });
      setTimeout(() => setMessage(null), 5000);
    } finally {
      setShowBetModal(false);
      setSelectedBet(null);
    }
  };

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

        {/* Message Toast */}
        {message && (
          <div className={`fixed top-24 right-6 z-50 p-4 rounded-lg border shadow-lg transition-all ${
            message.type === 'success'
              ? 'bg-[#00ff88]/10 border-[#00ff88]/30 text-[#00ff88]'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            {message.text}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-[#00ff88]" />
            <h1 className="text-3xl">Esportes</h1>
          </div>
          <p className="text-gray-400">Explore todos os esportes e campeonatos disponíveis</p>
        </div>

        {/* Search and Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar esportes, times ou campeonatos..."
              className="w-full bg-[#0f1421] border border-gray-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
            />
          </div>
          <button className="flex items-center justify-center gap-2 bg-[#0f1421] border border-gray-800 hover:border-gray-700 rounded-lg px-4 py-3 transition-colors">
            <Filter className="w-5 h-5" />
            Filtros Avançados
          </button>
        </div>

        {/* Sports Grid */}
        <div className="mb-8">
          <h2 className="text-xl mb-4">Modalidades Esportivas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sports.map((sport) => (
              <button
                key={sport.id}
                onClick={() => setSelectedSport(selectedSport === sport.name ? null : sport.name)}
                className={`bg-[#0f1421] border rounded-lg p-6 transition-all hover:border-[#00ff88] ${
                  selectedSport === sport.name ? 'border-[#00ff88] bg-[#00ff88]/5' : 'border-gray-800'
                }`}
              >
                <div className="text-4xl mb-3">{sport.icon}</div>
                <h3 className="mb-2">{sport.name}</h3>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{sport.matches} jogos</span>
                  {sport.live > 0 && (
                    <span className="flex items-center gap-1 text-[#00ff88]">
                      <div className="w-1.5 h-1.5 bg-[#00ff88] rounded-full animate-pulse"></div>
                      {sport.live} ao vivo
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Upcoming Matches */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl">
              {selectedSport ? `Próximos Jogos - ${selectedSport}` : 'Próximos Jogos'}
            </h2>
            {selectedSport && (
              <button
                onClick={() => setSelectedSport(null)}
                className="text-sm text-[#00ff88] hover:text-[#00cc6a] transition-colors"
              >
                Ver todos
              </button>
            )}
          </div>

          <div className="space-y-4">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="bg-[#0f1421] rounded-xl border border-gray-800 hover:border-gray-700 transition-all p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-[#0a0e1a] border border-gray-800 rounded-full text-xs text-gray-400">
                      {match.sport}
                    </span>
                    <span className="text-sm text-gray-400">{match.league}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <TrendingUp className="w-4 h-4 text-[#00ff88]" />
                    <span>{match.time}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="text-center md:text-left">
                    <p className="text-lg">{match.homeTeam}</p>
                  </div>
                  <div className="text-center md:text-right">
                    <p className="text-lg">{match.awayTeam}</p>
                  </div>
                </div>

                <div className={`grid ${match.drawOdds ? 'grid-cols-3' : 'grid-cols-2'} gap-3`}>
                  <button 
                    onClick={() => handleBetClick(match.id, match.homeTeam, match.awayTeam, match.league, 'home', match.homeOdds)}
                    className="group/btn p-3 bg-[#0a0e1a] hover:bg-gradient-to-br hover:from-[#00ff88]/20 hover:to-transparent border border-gray-800 hover:border-[#00ff88] rounded-lg transition-all"
                  >
                    <p className="text-xs text-gray-400 mb-1">{match.homeTeam}</p>
                    <p className="text-white group-hover/btn:text-[#00ff88]">{match.homeOdds.toFixed(2)}</p>
                  </button>
                  {match.drawOdds && (
                    <button 
                      onClick={() => handleBetClick(match.id, match.homeTeam, match.awayTeam, match.league, 'draw', match.drawOdds)}
                      className="group/btn p-3 bg-[#0a0e1a] hover:bg-gradient-to-br hover:from-[#ffd700]/20 hover:to-transparent border border-gray-800 hover:border-[#ffd700] rounded-lg transition-all"
                    >
                      <p className="text-xs text-gray-400 mb-1">Empate</p>
                      <p className="text-white group-hover/btn:text-[#ffd700]">{match.drawOdds.toFixed(2)}</p>
                    </button>
                  )}
                  <button 
                    onClick={() => handleBetClick(match.id, match.homeTeam, match.awayTeam, match.league, 'away', match.awayOdds)}
                    className="group/btn p-3 bg-[#0a0e1a] hover:bg-gradient-to-br hover:from-[#00ff88]/20 hover:to-transparent border border-gray-800 hover:border-[#00ff88] rounded-lg transition-all"
                  >
                    <p className="text-xs text-gray-400 mb-1">{match.awayTeam}</p>
                    <p className="text-white group-hover/btn:text-[#00ff88]">{match.awayOdds.toFixed(2)}</p>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Leagues */}
        <div className="mt-8">
          <h2 className="text-xl mb-4">Ligas Populares</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Champions League', 'NBA', 'NFL'].map((league, index) => (
              <button
                key={index}
                className="bg-[#0f1421] border border-gray-800 hover:border-[#00ff88] rounded-lg p-4 transition-all text-center"
              >
                <p className="text-sm">{league}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bet Modal */}
      {showBetModal && selectedBet && (
        <BetModal
          homeTeam={selectedBet.homeTeam}
          awayTeam={selectedBet.awayTeam}
          league={selectedBet.league}
          betType={selectedBet.betType}
          odds={selectedBet.odds}
          balance={balance}
          onClose={() => {
            setShowBetModal(false);
            setSelectedBet(null);
          }}
          onConfirm={handleConfirmBet}
        />
      )}
    </div>
  );
}