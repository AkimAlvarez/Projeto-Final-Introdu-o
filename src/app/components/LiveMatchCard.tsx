import { TrendingUp } from 'lucide-react';

interface Match {
  id: number;
  league: string;
  time: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  homeOdds: number;
  drawOdds: number;
  awayOdds: number;
  live: boolean;
}

// Atualizamos a interface para aceitar as props que vêm do page.tsx
interface LiveMatchCardProps {
  match: Match;
  userBalance: number;
  onPlaceBet: (matchId: number, betType: 'home' | 'draw' | 'away', odds: number, amount: number) => void;
}

export function LiveMatchCard({ match, userBalance, onPlaceBet }: LiveMatchCardProps) {
  
  // Função auxiliar para capturar o clique e pedir o valor
  const handleBetClick = (type: 'home' | 'draw' | 'away', odds: number) => {
    // Usamos um prompt simples do navegador para facilitar
    const amountStr = window.prompt(
      `Apostar em ${type === 'home' ? match.homeTeam : type === 'away' ? match.awayTeam : 'Empate'}\n` +
      `Odds: ${odds}\n` +
      `Seu Saldo: R$ ${userBalance.toFixed(2)}\n\n` +
      `Digite o valor da aposta:`
    );

    if (amountStr) {
      const amount = parseFloat(amountStr.replace(',', '.'));
      
      if (isNaN(amount) || amount <= 0) {
        alert("Valor inválido!");
        return;
      }

      if (amount > userBalance) {
        alert("Saldo insuficiente!");
        return;
      }

      // Chama a função do pai para processar a aposta
      onPlaceBet(match.id, type, odds, amount);
    }
  };

  return (
    <div className="bg-[#0f1421] rounded-xl border border-gray-800 hover:border-gray-700 transition-all overflow-hidden group">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-400">{match.league}</span>
          {match.live ? (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
              AO VIVO
            </div>
          ) : (
            <span className="text-xs text-gray-500">{match.time}</span>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-white">{match.homeTeam}</span>
            {match.live && (
              <span className="text-xl text-white">{match.homeScore}</span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white">{match.awayTeam}</span>
            {match.live && (
              <span className="text-xl text-white">{match.awayScore}</span>
            )}
          </div>
        </div>

        {match.live && (
          <div className="mt-3 pt-3 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
            <span>{match.time}</span>
            <div className="flex items-center gap-1 text-[#00ff88]">
              <TrendingUp className="w-3 h-3" />
              <span>+127 apostas</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 grid grid-cols-3 gap-2">
        {/* Botão CASA */}
        <button 
          onClick={() => handleBetClick('home', match.homeOdds)}
          className="group/btn p-3 bg-[#0a0e1a] hover:bg-gradient-to-br hover:from-[#00ff88]/20 hover:to-transparent border border-gray-800 hover:border-[#00ff88] rounded-lg transition-all"
        >
          <p className="text-xs text-gray-400 mb-1">Casa</p>
          <p className="text-white group-hover/btn:text-[#00ff88]">{match.homeOdds.toFixed(2)}</p>
        </button>

        {/* Botão EMPATE */}
        <button 
          onClick={() => handleBetClick('draw', match.drawOdds)}
          className="group/btn p-3 bg-[#0a0e1a] hover:bg-gradient-to-br hover:from-[#ffd700]/20 hover:to-transparent border border-gray-800 hover:border-[#ffd700] rounded-lg transition-all"
        >
          <p className="text-xs text-gray-400 mb-1">Empate</p>
          <p className="text-white group-hover/btn:text-[#ffd700]">{match.drawOdds.toFixed(2)}</p>
        </button>

        {/* Botão FORA */}
        <button 
          onClick={() => handleBetClick('away', match.awayOdds)}
          className="group/btn p-3 bg-[#0a0e1a] hover:bg-gradient-to-br hover:from-[#00ff88]/20 hover:to-transparent border border-gray-800 hover:border-[#00ff88] rounded-lg transition-all"
        >
          <p className="text-xs text-gray-400 mb-1">Fora</p>
          <p className="text-white group-hover/btn:text-[#00ff88]">{match.awayOdds.toFixed(2)}</p>
        </button>
      </div>

      <div className="px-4 pb-4">
        <button className="w-full py-2.5 bg-gradient-to-r from-[#00ff88]/10 to-transparent hover:from-[#00ff88]/20 border border-[#00ff88]/30 hover:border-[#00ff88]/50 text-[#00ff88] rounded-lg transition-all text-sm">
          Ver Todos os Mercados
        </button>
      </div>
    </div>
  );
}