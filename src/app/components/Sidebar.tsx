import { Home, Trophy, CreditCard, User as UserIcon, Settings, LogOut, Rocket, ListChecks, ShieldAlert } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onNavigate?: (screen: 'dashboard' | 'checkout' | 'profile' | 'sports' | 'settings' | 'rocket' | 'bets' | 'admin') => void;
  onLogout?: () => void;
  vipLevel?: string; 
}

const menuItems = [
  { icon: Home, label: 'Início', active: true, screen: 'dashboard' as const },
  { icon: Trophy, label: 'Esportes', badge: '12', screen: 'sports' as const },
  { icon: Rocket, label: 'Rocket Crash', badge: 'HOT', highlight: true, screen: 'rocket' as const },
  { icon: ListChecks, label: 'Minhas Apostas', screen: 'bets' as const },
];

const bottomItems = [
  { icon: CreditCard, label: 'Depósito', screen: 'checkout' as const },
  { icon: UserIcon, label: 'Perfil', screen: 'profile' as const },
  { icon: Settings, label: 'Configurações', screen: 'settings' as const },
  { icon: LogOut, label: 'Sair', isLogout: true },
];

export function Sidebar({ isOpen, onNavigate, onLogout, vipLevel }: SidebarProps) {
  if (!isOpen) return null;

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0f1421] border-r border-gray-800 flex flex-col z-50">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#00ff88] to-[#00cc6a] rounded-lg flex items-center justify-center">
            <Trophy className="w-6 h-6 text-[#0a0e1a]" />
          </div>
          <div>
            <h1 className="text-xl tracking-tight">PrimeBet</h1>
            <p className="text-xs text-[#ffd700]">PREMIUM</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => item.screen && onNavigate?.(item.screen)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
              item.active
                ? 'bg-gradient-to-r from-[#00ff88]/20 to-transparent border border-[#00ff88]/30 text-[#00ff88]'
                : 'hover:bg-gray-800/50 text-gray-400 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && (
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  item.highlight
                    ? 'bg-[#00ff88] text-[#0a0e1a]'
                    : 'bg-gray-800 text-gray-300'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        ))}

        {vipLevel === 'Admin' && (
          <button
            onClick={() => onNavigate?.('admin')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all bg-red-900/20 text-red-500 border border-red-900/50 hover:bg-red-900/40 mt-4"
          >
            <ShieldAlert className="w-5 h-5" />
            <span className="flex-1 text-left font-bold">Painel Admin</span>
          </button>
        )}
      </nav>

      <div className="p-4 border-t border-gray-800 space-y-1">
        {bottomItems.map((item, index) => (
          <button
            key={index}
            onClick={() => {
              if (item.isLogout && onLogout) {
                onLogout();
              } else if (item.screen && onNavigate) {
                onNavigate(item.screen);
              }
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              item.isLogout 
                ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-left">{item.label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}