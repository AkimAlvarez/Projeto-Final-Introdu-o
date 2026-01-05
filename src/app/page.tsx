"use client"
import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { CheckoutScreen } from './components/CheckoutScreen';
import { ProfileEditScreen } from './components/ProfileEditScreen';
import { SportsScreen } from './components/SportsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { RocketGame } from './components/RocketGame';
import { BetsScreen } from './components/BetsScreen';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { VIPBanner } from './components/VIPBanner';
import { LiveMatchCard } from './components/LiveMatchCard';
import { QuickDeposit } from './components/QuickDeposit';
import { AdminScreen } from './components/AdminScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'login' | 'dashboard' | 'checkout' | 'profile' | 'sports' | 'settings' | 'rocket' | 'bets' | 'admin'>('login');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [username, setUsername] = useState('');
  const [userBalance, setUserBalance] = useState(0);
  const [vipLevel, setVipLevel] = useState('Standard');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    document.cookie = "session_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ADMIN_SECRET_ACCESS; path=/";
    document.cookie = "tracking_id=user_123456789; path=/";
    document.cookie = "user_pref=dark_mode; path=/";
    console.log("🍪 Cookies de demonstração injetados com sucesso!");
  }, []);

  useEffect(() => {
    if (username && currentScreen !== 'login') {
      fetchUserData();
    }
  }, [username, currentScreen]);

  const fetchUserData = async () => {
    try {
      const response = await fetch(
        `/api/make-server-1f4b8228/auth/profile/${username}`,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      if (data.user) {
        setUserBalance(data.user.balance || 0);
        setVipLevel(data.user.vipLevel || 'Standard');
      }
    } catch (error) {
      console.error('Erro ao buscar dados do usuário:', error);
    }
  };

  const handleLogout = () => {
    setUsername('');
    setUserBalance(0);
    setVipLevel('Standard');
    setCurrentScreen('login');
  };

  const handlePlaceSportsBet = async (matchId: number, betType: 'home' | 'draw' | 'away', odds: number, amount: number) => {
    const match = liveMatches.find(m => m.id === matchId);
    if (!match) return;

    try {
      const response = await fetch(
        '/api/make-server-1f4b8228/bets/sports',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username,
            matchId,
            homeTeam: match.homeTeam,
            awayTeam: match.awayTeam,
            league: match.league,
            betType,
            odds,
            amount
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `Aposta de R$ ${amount.toFixed(2)} realizada com sucesso! Ganho potencial: R$ ${(amount * odds).toFixed(2)}` 
        });
        fetchUserData(); 
        setTimeout(() => setMessage(null), 5000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Erro ao processar aposta' });
        setTimeout(() => setMessage(null), 5000);
      }
    } catch (error) {
      console.error('Erro ao fazer aposta:', error);
      setMessage({ type: 'error', text: 'Erro de conexão com o servidor' });
      setTimeout(() => setMessage(null), 5000);
    }
  };

  const liveMatches = [
    {
      id: 1,
      league: 'Premier League',
      time: '67\'',
      homeTeam: 'Manchester City',
      awayTeam: 'Liverpool',
      homeScore: 2,
      awayScore: 1,
      homeOdds: 1.85,
      drawOdds: 3.40,
      awayOdds: 4.20,
      live: true
    },
    {
      id: 2,
      league: 'La Liga',
      time: '42\'',
      homeTeam: 'Real Madrid',
      awayTeam: 'Barcelona',
      homeScore: 1,
      awayScore: 1,
      homeOdds: 2.10,
      drawOdds: 3.20,
      awayOdds: 3.50,
      live: true
    },
    {
      id: 3,
      league: 'Serie A',
      time: '89\'',
      homeTeam: 'Juventus',
      awayTeam: 'AC Milan',
      homeScore: 0,
      awayScore: 2,
      homeOdds: 5.20,
      drawOdds: 4.10,
      awayOdds: 1.65,
      live: true
    },
    {
      id: 4,
      league: 'Bundesliga',
      time: 'Hoje 18:30',
      homeTeam: 'Bayern Munich',
      awayTeam: 'Borussia Dortmund',
      homeScore: 0,
      awayScore: 0,
      homeOdds: 1.75,
      drawOdds: 3.80,
      awayOdds: 4.50,
      live: false
    },
    {
      id: 5,
      league: 'Ligue 1',
      time: 'Hoje 20:00',
      homeTeam: 'PSG',
      awayTeam: 'Marseille',
      homeScore: 0,
      awayScore: 0,
      homeOdds: 1.45,
      drawOdds: 4.20,
      awayOdds: 6.80,
      live: false
    },
    {
      id: 6,
      league: 'Premier League',
      time: 'Hoje 21:00',
      homeTeam: 'Chelsea',
      awayTeam: 'Arsenal',
      homeScore: 0,
      awayScore: 0,
      homeOdds: 2.40,
      drawOdds: 3.10,
      awayOdds: 2.90,
      live: false
    }
  ];

  if (currentScreen === 'login') {
    return <LoginScreen onLogin={(user) => {
      setUsername(user);
      setCurrentScreen('dashboard');
    }} />;
  }

  if (currentScreen === 'admin') {
    return <AdminScreen onBack={() => setCurrentScreen('dashboard')} />;
  }

  if (currentScreen === 'checkout') {
    return (
      <CheckoutScreen 
        username={username} 
        onBack={() => setCurrentScreen('dashboard')} 
      />
    );
  }

  if (currentScreen === 'profile') {
    return <ProfileEditScreen username={username} onBack={() => setCurrentScreen('dashboard')} />;
  }

  if (currentScreen === 'sports') {
    return (
      <SportsScreen 
        username={username} 
        balance={userBalance}
        onBack={() => setCurrentScreen('dashboard')}
        onBalanceUpdate={fetchUserData}
      />
    );
  }

  if (currentScreen === 'settings') {
    return <SettingsScreen username={username} onBack={() => setCurrentScreen('dashboard')} />;
  }

  if (currentScreen === 'rocket') {
    return (
      <RocketGame 
        username={username} 
        balance={userBalance}
        onBack={() => setCurrentScreen('dashboard')}
        onBalanceUpdate={fetchUserData}
      />
    );
  }

  if (currentScreen === 'bets') {
    return <BetsScreen username={username} onBack={() => setCurrentScreen('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      <Sidebar 
        isOpen={sidebarOpen} 
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onNavigate={(screen) => setCurrentScreen(screen)}
        onLogout={handleLogout}
        vipLevel={vipLevel} 
      />
      
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        <Header 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          username={username}
          balance={userBalance}
          vipLevel={vipLevel}
        />
        
        <main className="p-6 space-y-6">
          {message && (
            <div className={`fixed top-24 right-6 z-50 p-4 rounded-lg border shadow-lg transition-all ${
              message.type === 'success'
                ? 'bg-[#00ff88]/10 border-[#00ff88]/30 text-[#00ff88]'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {message.text}
            </div>
          )}

          <VIPBanner />
          
          <QuickDeposit onDeposit={() => setCurrentScreen('checkout')} />
          
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl mb-1">Jogos Ao Vivo</h2>
                <p className="text-gray-400">Aposte em tempo real nos principais campeonatos</p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-[#0f1421] rounded-lg border border-gray-800">
                <div className="w-2 h-2 bg-[#00ff88] rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-300">{liveMatches.filter(m => m.live).length} jogos ao vivo</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {liveMatches.map(match => (
                <LiveMatchCard 
                  key={match.id} 
                  match={match}
                  userBalance={userBalance}
                  onPlaceBet={handlePlaceSportsBet}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}