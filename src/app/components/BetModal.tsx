import { useState } from 'react';
import { X, DollarSign, TrendingUp } from 'lucide-react';

interface BetModalProps {
  homeTeam: string;
  awayTeam: string;
  league: string;
  betType: 'home' | 'draw' | 'away';
  odds: number;
  balance: number;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}

export function BetModal({ 
  homeTeam, 
  awayTeam, 
  league, 
  betType, 
  odds, 
  balance,
  onClose, 
  onConfirm 
}: BetModalProps) {
  const [amount, setAmount] = useState(10);

  const betTypeLabel = betType === 'home' ? homeTeam : betType === 'draw' ? 'Empate' : awayTeam;
  const potentialWin = amount * odds;

  const handleConfirm = () => {
    if (amount > 0 && amount <= balance) {
      onConfirm(amount);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f1421] rounded-2xl border border-gray-800 max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl">Confirmar Aposta</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Match Info */}
        <div className="bg-[#0a0e1a] rounded-lg border border-gray-800 p-4 mb-6">
          <p className="text-xs text-gray-500 mb-2">{league}</p>
          <h3 className="text-lg mb-3">{homeTeam} vs {awayTeam}</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 mb-1">Sua Aposta</p>
              <p className="text-white">{betTypeLabel}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 mb-1">Odd</p>
              <p className="text-[#ffd700] text-xl">{odds.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Amount Input */}
        <div className="mb-6">
          <label className="block text-sm text-gray-400 mb-2">
            Valor da Aposta (R$)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            min="1"
            max={balance}
            className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors"
          />
          <p className="text-xs text-gray-500 mt-1">
            Saldo disponível: R$ {balance.toFixed(2)}
          </p>
        </div>

        {/* Quick Amounts */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {[10, 50, 100, 500].map((value) => (
            <button
              key={value}
              onClick={() => setAmount(Math.min(value, balance))}
              className="bg-[#0a0e1a] hover:bg-gray-900 border border-gray-800 hover:border-[#00ff88] rounded-lg py-2 text-sm transition-all"
            >
              R$ {value}
            </button>
          ))}
        </div>

        {/* Potential Win */}
        <div className="bg-gradient-to-r from-[#00ff88]/10 to-transparent border border-[#00ff88]/30 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#00ff88]" />
              <span className="text-gray-400">Ganho Potencial</span>
            </div>
            <span className="text-[#00ff88] text-2xl">
              R$ {potentialWin.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {amount > balance && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-6">
            <p className="text-red-400 text-sm">Saldo insuficiente!</p>
          </div>
        )}

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-[#0a0e1a] border border-gray-800 hover:border-gray-700 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={amount <= 0 || amount > balance}
            className="px-6 py-3 bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] rounded-lg transition-all disabled:opacity-50"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
