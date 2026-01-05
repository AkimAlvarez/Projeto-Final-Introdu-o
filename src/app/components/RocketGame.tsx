"use client"
import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Rocket, TrendingUp, Trophy, Clock } from 'lucide-react';

interface RocketGameProps {
  username: string;
  balance: number;
  onBack: () => void;
  onBalanceUpdate: () => void;
}

interface GameHistory {
  multiplier: number;
  timestamp: string;
  won: boolean;
  betAmount?: number;
  profit?: number;
}

export function RocketGame({ username, balance, onBack, onBalanceUpdate }: RocketGameProps) {
  const [betAmount, setBetAmount] = useState(10);
  const [multiplier, setMultiplier] = useState(1.0);
  const [isFlying, setIsFlying] = useState(false);
  const [hasExploded, setHasExploded] = useState(false);
  const [hasCashedOut, setHasCashedOut] = useState(false);
  const [targetMultiplier, setTargetMultiplier] = useState(0);
  const [currentBet, setCurrentBet] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [cashoutAmount, setCashoutAmount] = useState(0);
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const generateCrashPoint = () => {
    // VULNERABILIDADE DE LÓGICA: O Client decide quando o foguete explode.
    // Em um app real, isso viria do servidor criptografado.
    const random = Math.random();
    if (random < 0.3) return 1.0 + Math.random() * 1.0; 
    if (random < 0.6) return 2.0 + Math.random() * 1.0; 
    if (random < 0.85) return 3.0 + Math.random() * 2.0; 
    return 5.0 + Math.random() * 5.0; 
  };

  const placeBet = async () => {
    if (betAmount <= 0) {
      setMessage('Digite um valor válido para apostar');
      return;
    }

    if (betAmount > balance) {
      setMessage('Saldo insuficiente!');
      return;
    }

    if (isFlying) {
      setMessage('Aguarde a rodada atual terminar');
      return;
    }

    setIsProcessing(true);
    setMessage('');

    try {
      // Apontando para a API local do Next.js
      const response = await fetch('/api/make-server-1f4b8228/bets/place', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username,
            amount: betAmount,
            gameType: 'rocket'
          })
        }
      );

      const data = await response.json();

      if (!data.success) {
        setMessage(data.error || 'Erro ao processar aposta');
        setIsProcessing(false);
        return;
      }

      // Aposta aceita, inicia o jogo
      setCurrentBet(betAmount);
      setMultiplier(1.0);
      setIsFlying(true);
      setHasExploded(false);
      setHasCashedOut(false);
      setTargetMultiplier(generateCrashPoint());
      
      // Inicia o timer
      startTimeRef.current = Date.now();
      onBalanceUpdate(); 
      
      animateRocket();
    } catch (error) {
      console.error('Erro ao processar aposta:', error);
      setMessage('Erro de conexão com o servidor');
    } finally {
      setIsProcessing(false);
    }
  };

  const animateRocket = () => {
    if (!startTimeRef.current) return;

    const elapsed = Date.now() - startTimeRef.current;
    // Ajuste de velocidade do foguete visual (0.5x por segundo)
    const currentMultiplier = 1.0 + (elapsed / 1000) * 0.5; 

    setMultiplier(currentMultiplier);

    if (currentMultiplier >= targetMultiplier) {
      explode();
    } else {
      animationRef.current = requestAnimationFrame(animateRocket);
    }
  };

  const explode = () => {
    setIsFlying(false);
    setHasExploded(true);
    
    if (!hasCashedOut) {
      setMessage(`💥 Explodiu em ${targetMultiplier.toFixed(2)}x! Você perdeu R$ ${currentBet.toFixed(2)}`);
      addToHistory({
        multiplier: targetMultiplier,
        timestamp: new Date().toISOString(),
        won: false,
        betAmount: currentBet,
        profit: -currentBet
      });
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  const cashOut = async () => {
    if (!isFlying || hasCashedOut) return;

    setHasCashedOut(true);
    setIsFlying(false);
    
    // VULNERABILIDADE CRÍTICA PARA A AULA:
    // O cálculo do prêmio é feito no frontend.
    // Um atacante pode interceptar a requisição abaixo e mudar o 'amount' para R$ 1 milhão.
    const winAmount = currentBet * multiplier;
    const profit = winAmount - currentBet;
    setCashoutAmount(winAmount);

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    try {
      const response = await fetch('/api/make-server-1f4b8228/bets/cashout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username,
            amount: winAmount, // <--- PONTO DE ATAQUE
            multiplier: multiplier,
            betAmount: currentBet
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage(`🎉 Cash out em ${multiplier.toFixed(2)}x! Você ganhou R$ ${profit.toFixed(2)}`);
        addToHistory({
          multiplier: multiplier,
          timestamp: new Date().toISOString(),
          won: true,
          betAmount: currentBet,
          profit: profit
        });
        onBalanceUpdate(); // Atualiza saldo
      } else {
        setMessage('Erro ao processar cash out');
      }
    } catch (error) {
      console.error('Erro ao fazer cash out:', error);
      setMessage('Erro de conexão com o servidor');
    }
  };

  const addToHistory = (game: GameHistory) => {
    setHistory(prev => [game, ...prev].slice(0, 10));
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      <div className="max-w-6xl mx-auto p-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar ao Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <Rocket className="w-8 h-8 text-[#00ff88]" />
              <div>
                <h1 className="text-3xl">Rocket Crash</h1>
                <p className="text-gray-400">Saque antes do foguete explodir!</p>
              </div>
            </div>

            {/* Game Display */}
            <div className="relative bg-gradient-to-br from-[#0f1421] to-[#1a1f2e] rounded-2xl border border-gray-800 p-8 overflow-hidden min-h-[400px] flex items-center justify-center">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,136,0.1),transparent_50%)]"></div>
              
              <div className="relative z-10 text-center">
                <div className={`transition-all duration-200 ${
                  isFlying ? 'animate-pulse' : ''
                }`}>
                  <Rocket className={`w-24 h-24 mx-auto mb-6 transition-all ${
                    isFlying ? 'text-[#00ff88] animate-bounce' : 
                    hasExploded ? 'text-red-500' : 
                    'text-gray-600'
                  }`} />
                </div>
                
                <div className={`text-8xl mb-4 transition-all ${
                  isFlying ? 'text-[#00ff88]' : 
                  hasExploded && !hasCashedOut ? 'text-red-500' :
                  hasCashedOut ? 'text-[#ffd700]' :
                  'text-gray-600'
                }`}>
                  {multiplier.toFixed(2)}x
                </div>

                {hasExploded && (
                  <div className="text-2xl text-red-400 animate-pulse">
                    💥 CRASHED!
                  </div>
                )}

                {hasCashedOut && (
                  <div className="text-2xl text-[#ffd700] animate-pulse">
                    ✨ CASH OUT!
                  </div>
                )}

                {!isFlying && !hasExploded && (
                  <div className="text-xl text-gray-500">
                    Faça sua aposta para começar
                  </div>
                )}
              </div>

              {isFlying && (
                <>
                  <div className="absolute top-4 left-4 text-sm text-[#00ff88] bg-[#00ff88]/10 px-3 py-1 rounded-full border border-[#00ff88]/30">
                    🚀 Voando...
                  </div>
                  <div className="absolute top-4 right-4 text-sm text-gray-400">
                    <TrendingUp className="w-4 h-4 inline mr-1" />
                    Subindo
                  </div>
                </>
              )}
            </div>

            {/* Controls */}
            <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Valor da Aposta (R$)</label>
                  <input
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                    disabled={isFlying}
                    className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Saldo Disponível</label>
                  <div className="bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-[#ffd700]">
                    R$ {balance.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-4">
                {[10, 50, 100, 500].map((value) => (
                  <button
                    key={value}
                    onClick={() => setBetAmount(value)}
                    disabled={isFlying}
                    className="bg-[#0a0e1a] hover:bg-gray-900 border border-gray-800 hover:border-[#00ff88] rounded-lg py-2 text-sm transition-all disabled:opacity-50"
                  >
                    R$ {value}
                  </button>
                ))}
              </div>

              {message && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                  message.includes('ganhou') || message.includes('Cash out') 
                    ? 'bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30'
                    : message.includes('perdeu') || message.includes('Explodiu')
                    ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                    : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'
                }`}>
                  {message}
                </div>
              )}

              {!isFlying ? (
                <button
                  onClick={placeBet}
                  disabled={isProcessing}
                  className="w-full bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] py-4 rounded-lg transition-all disabled:opacity-50"
                >
                  {isProcessing ? 'Processando...' : '🚀 Apostar'}
                </button>
              ) : (
                <button
                  onClick={cashOut}
                  disabled={hasCashedOut}
                  className="w-full bg-gradient-to-r from-[#ffd700] to-[#ff8800] hover:from-[#ffed4e] hover:to-[#ffa500] text-[#0a0e1a] py-4 rounded-lg transition-all disabled:opacity-50 animate-pulse"
                >
                  💰 Cash Out - R$ {(currentBet * multiplier).toFixed(2)}
                </button>
              )}
            </div>
          </div>

          {/* Sidebar - History */}
          <div className="space-y-6">
            {/* Current Bet Info */}
            {currentBet > 0 && (
              <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
                <h3 className="text-lg mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#ffd700]" />
                  Aposta Atual
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Valor:</span>
                    <span className="text-white">R$ {currentBet.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Multiplicador:</span>
                    <span className="text-[#00ff88]">{multiplier.toFixed(2)}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ganho Potencial:</span>
                    <span className="text-[#ffd700]">R$ {(currentBet * multiplier).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* History */}
            <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-6">
              <h3 className="text-lg mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-400" />
                Histórico
              </h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    Nenhuma rodada ainda
                  </p>
                ) : (
                  history.map((game, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border ${
                        game.won
                          ? 'bg-[#00ff88]/5 border-[#00ff88]/20'
                          : 'bg-red-500/5 border-red-500/20'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-lg ${game.won ? 'text-[#00ff88]' : 'text-red-400'}`}>
                          {game.multiplier.toFixed(2)}x
                        </span>
                        <span className={game.won ? 'text-[#00ff88]' : 'text-red-400'}>
                          {game.won ? '✓' : '✗'}
                        </span>
                      </div>
                      {game.betAmount && (
                        <div className="text-xs text-gray-400">
                          <div>Aposta: R$ {game.betAmount.toFixed(2)}</div>
                          <div className={game.won ? 'text-[#00ff88]' : 'text-red-400'}>
                            {game.won ? 'Ganho' : 'Perda'}: R$ {Math.abs(game.profit || 0).toFixed(2)}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}