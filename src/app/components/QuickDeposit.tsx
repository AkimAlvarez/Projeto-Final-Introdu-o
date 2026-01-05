import { CreditCard, Smartphone, Zap } from 'lucide-react';

export function QuickDeposit({ onDeposit }: { onDeposit?: () => void }) {
  const depositOptions = [
    { amount: 50, bonus: '+5%' },
    { amount: 100, bonus: '+10%', popular: true },
    { amount: 500, bonus: '+15%' },
    { amount: 1000, bonus: '+20%' },
  ];

  return (
    <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl mb-1">Depósito Rápido</h3>
          <p className="text-sm text-gray-400">Deposite e comece a apostar em segundos</p>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#00ff88]" />
          <Smartphone className="w-5 h-5 text-[#00ff88]" />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {depositOptions.map((option, index) => (
          <button
            key={index}
            className={`relative group p-4 rounded-lg border transition-all ${
              option.popular
                ? 'bg-gradient-to-br from-[#00ff88]/10 to-transparent border-[#00ff88] hover:from-[#00ff88]/20'
                : 'bg-[#0a0e1a] border-gray-800 hover:border-gray-700'
            }`}
          >
            {option.popular && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#00ff88] text-[#0a0e1a] text-xs rounded-full whitespace-nowrap">
                Mais Popular
              </span>
            )}
            <div className="text-center">
              <p className="text-2xl mb-1">R$ {option.amount}</p>
              <p className={`text-sm ${option.popular ? 'text-[#00ff88]' : 'text-[#ffd700]'}`}>
                {option.bonus} bônus
              </p>
            </div>
          </button>
        ))}
      </div>

      <button className="w-full group py-4 bg-gradient-to-r from-[#00ff88] via-[#00dd77] to-[#00ff88] hover:from-[#00dd77] hover:via-[#00cc66] hover:to-[#00dd77] rounded-lg transition-all flex items-center justify-center gap-2 text-[#0a0e1a] bg-[length:200%_100%] hover:bg-right"
        onClick={onDeposit}
      >
        <Zap className="w-5 h-5" />
        <span>Depositar Agora</span>
      </button>
    </div>
  );
}