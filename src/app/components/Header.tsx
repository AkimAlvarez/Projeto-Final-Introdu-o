import { Menu, Bell, User, Wallet } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
  username?: string;
  balance?: number;
  vipLevel?: string;
}

export function Header({ onMenuClick, username, balance = 0, vipLevel = 'Standard' }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#0f1421]/95 backdrop-blur-sm border-b border-gray-800">
      <div className="flex items-center justify-between px-6 py-4">
        <button
          onClick={onMenuClick}
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-[#0a0e1a] rounded-lg border border-gray-800">
            <Wallet className="w-5 h-5 text-[#ffd700]" />
            <div className="text-right">
              <p className="text-xs text-gray-400">Saldo</p>
              <p className="text-[#ffd700]">
                R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <button className="relative p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <Bell className="w-6 h-6" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#00ff88] rounded-full"></span>
          </button>

          <button className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all border border-gray-700">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              vipLevel === 'Admin' 
                ? 'bg-gradient-to-br from-red-500 to-red-700'
                : vipLevel === 'VIP Gold' || vipLevel === 'Gold'
                ? 'bg-gradient-to-br from-[#ffd700] to-[#ff8800]'
                : 'bg-gradient-to-br from-gray-600 to-gray-800'
            }`}>
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm">{username || 'Usuário'}</p>
              <p className={`text-xs ${
                vipLevel === 'Admin' ? 'text-red-400' : 'text-[#ffd700]'
              }`}>
                {vipLevel === 'VIP Gold' ? 'VIP Gold' : vipLevel}
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}