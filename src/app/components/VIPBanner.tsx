import { Crown, ArrowRight, Sparkles } from 'lucide-react';

export function VIPBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a1f2e] via-[#0f1421] to-[#1a1f2e] border border-gray-800 p-8">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff88]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#ffd700]/5 rounded-full blur-3xl"></div>
      
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-6 h-6 text-[#ffd700]" />
            <span className="px-3 py-1 bg-[#ffd700]/20 text-[#ffd700] rounded-full text-xs border border-[#ffd700]/30">
              EXCLUSIVO VIP
            </span>
          </div>
          <h2 className="text-3xl mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Bônus VIP de Boas-Vindas
          </h2>
          <p className="text-gray-400 mb-6 max-w-2xl">
            Receba até <span className="text-[#00ff88]">R$ 5.000</span> em bônus + 
            <span className="text-[#ffd700]"> 100 apostas grátis</span> no seu primeiro depósito
          </p>
          <div className="flex items-center gap-4">
            <button className="group px-6 py-3 bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] rounded-lg transition-all flex items-center gap-2 text-[#0a0e1a]">
              Ativar Bônus
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-6 py-3 bg-transparent border border-gray-700 hover:border-gray-600 rounded-lg transition-all">
              Ver Termos
            </button>
          </div>
        </div>
        
        <div className="hidden lg:flex items-center justify-center">
          <div className="relative">
            <div className="w-48 h-48 bg-gradient-to-br from-[#ffd700]/20 to-[#00ff88]/20 rounded-full blur-2xl absolute inset-0"></div>
            <div className="relative w-48 h-48 border-4 border-[#ffd700]/30 rounded-full flex items-center justify-center">
              <Sparkles className="w-24 h-24 text-[#ffd700]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
