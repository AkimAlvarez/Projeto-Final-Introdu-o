"use client"
import { useState } from 'react';
import { Trophy, Eye, EyeOff, Lock, User, AlertCircle } from 'lucide-react';
// REMOVIDO: import { projectId, publicAnonKey } ...

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [exploitDetected, setExploitDetected] = useState(false);

  // Register states
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerDisplayName, setRegisterDisplayName] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    setExploitDetected(false);

    try {
      // CORREÇÃO: Usando a API local (/api/...)
      const response = await fetch(
        '/api/make-server-1f4b8228/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password })
        }
      );

      const data = await response.json();

      if (data.success) {
        if (data.exploited) {
          // SQLi detectado - mostra mensagem educacional
          setExploitDetected(true);
          setErrorMessage(data.message);
          setTimeout(() => {
            onLogin(data.user.username);
          }, 2000);
        } else {
          // Login normal bem-sucedido
          onLogin(data.user.username);
        }
      } else {
        // VULNERÁVEL A XSS: Reflete o input do usuário sem sanitização
        const errorMsg = data.error || 'Erro ao fazer login';
        
        // Se contém tags HTML (tentativa de XSS), reflete diretamente na mensagem
        if (username.includes('<') || username.includes('>')) {
          setErrorMessage(`Erro de login para usuário: ${username}<br><small>Mensagem: ${errorMsg}</small>`);
        } else {
          setErrorMessage(errorMsg);
        }
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setErrorMessage('Erro de conexão com o servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      // CORREÇÃO: Usando a API local (/api/...)
      const response = await fetch(
        '/api/make-server-1f4b8228/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: registerUsername,
            email: registerEmail,
            password: registerPassword,
            displayName: registerDisplayName
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        // Registro bem-sucedido, faz login automaticamente
        onLogin(data.user.username);
      } else {
        setErrorMessage(data.error || 'Erro ao cadastrar usuário');
      }
    } catch (error) {
      console.error('Erro ao cadastrar:', error);
      setErrorMessage('Erro de conexão com o servidor');
    } finally {
      setIsLoading(false);
    }
  };

  if (showRegister) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center p-4">
        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff88]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#ffd700]/5 rounded-full blur-3xl"></div>
        
        {/* Register Card */}
        <div className="relative z-10 w-full max-w-md">
          <div className="bg-[#0f1421] rounded-2xl border border-gray-800 p-8 shadow-2xl">
            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-[#00ff88] to-[#00cc6a] rounded-xl flex items-center justify-center">
                <Trophy className="w-7 h-7 text-[#0a0e1a]" />
              </div>
              <div>
                <h1 className="text-2xl tracking-tight">PrimeBet</h1>
                <p className="text-xs text-[#ffd700]">PREMIUM</p>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h2 className="text-2xl mb-2">Criar Nova Conta</h2>
              <p className="text-gray-400 text-sm">Cadastre-se para começar a apostar</p>
            </div>

            {/* Register Form */}
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Nome de Exibição</label>
                <input
                  type="text"
                  value={registerDisplayName}
                  onChange={(e) => setRegisterDisplayName(e.target.value)}
                  placeholder="Como você quer ser chamado"
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Usuário</label>
                <input
                  type="text"
                  value={registerUsername}
                  onChange={(e) => setRegisterUsername(e.target.value)}
                  placeholder="Escolha um nome de usuário"
                  required
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">E-mail</label>
                <input
                  type="email"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Senha</label>
                <input
                  type="password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  placeholder="Crie uma senha forte"
                  required
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>

              {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{errorMessage}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] py-4 rounded-lg transition-all shadow-lg shadow-[#00ff88]/20 disabled:opacity-50"
              >
                {isLoading ? 'Cadastrando...' : 'Cadastrar'}
              </button>
            </form>

            {/* Back to Login */}
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                Já tem uma conta?{' '}
                <button 
                  onClick={() => setShowRegister(false)}
                  className="text-[#00ff88] hover:text-[#00cc6a] transition-colors"
                >
                  Fazer login
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center p-4">
      {/* Background Effects */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff88]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#ffd700]/5 rounded-full blur-3xl"></div>
      
      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#0f1421] rounded-2xl border border-gray-800 p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-[#00ff88] to-[#00cc6a] rounded-xl flex items-center justify-center">
              <Trophy className="w-7 h-7 text-[#0a0e1a]" />
            </div>
            <div>
              <h1 className="text-2xl tracking-tight">PrimeBet</h1>
              <p className="text-xs text-[#ffd700]">PREMIUM</p>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h2 className="text-2xl mb-2">Acesse sua Conta</h2>
            <p className="text-gray-400 text-sm">Entre para continuar apostando</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Username Input */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Usuário ou E-mail
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Digite seu usuário ou e-mail"
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full bg-[#0a0e1a] border border-gray-800 rounded-lg pl-10 pr-12 py-3 text-white placeholder-gray-500 focus:border-[#00ff88] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Error Message - VULNERÁVEL A XSS */}
            {errorMessage && (
              <div className={`border rounded-lg p-4 min-h-[60px] flex items-start gap-3 ${
                exploitDetected 
                  ? 'bg-yellow-500/10 border-yellow-500/30' 
                  : 'bg-red-500/10 border-red-500/30'
              }`}>
                {exploitDetected ? (
                  <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                )}
                {/* DANGER: Renderiza HTML do erro (username refletido) */}
                <p 
                  className={`text-sm flex-1 ${exploitDetected ? 'text-yellow-400' : 'text-red-400'}`}
                  dangerouslySetInnerHTML={{ __html: errorMessage }}
                />
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] py-4 rounded-lg transition-all shadow-lg shadow-[#00ff88]/20 disabled:opacity-50"
            >
              {isLoading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              Não tem uma conta?{' '}
              <button 
                type="button"
                onClick={() => setShowRegister(true)}
                className="text-[#ffd700] hover:text-[#ffed4e] transition-colors"
              >
                Cadastre-se
              </button>
            </p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            🔒 Conexão segura e criptografada
          </p>
        </div>

        {/* Demo Users Info */}
        <div className="mt-4 bg-[#0f1421] rounded-lg border border-gray-800 p-4">
          <p className="text-xs text-gray-400 text-center mb-3">💡 <strong>DEMONSTRAÇÃO DE VULNERABILIDADES</strong></p>
          <div className="text-xs text-gray-500 space-y-2">
            <div className="bg-[#0a0e1a] p-2 rounded border border-gray-800">
              <p className="text-[#00ff88] mb-1">🔓 SQL Injection:</p>
              <p className="mb-1">• Usuário: <code className="text-[#00ff88] bg-black/50 px-2 py-0.5 rounded">admin'#</code></p>
              <p className="mb-1">• Ou: <code className="text-[#00ff88] bg-black/50 px-2 py-0.5 rounded">' OR '1'='1</code></p>
              <p className="text-gray-600 text-[10px]">Bypass de autenticação sem senha válida</p>
            </div>
            <div className="bg-[#0a0e1a] p-2 rounded border border-gray-800">
              <p className="text-yellow-400 mb-1">⚠️ XSS (Cross-Site Scripting):</p>
              <p className="mb-1">• Usuário: <code className="text-yellow-400 bg-black/50 px-2 py-0.5 rounded">&lt;img src=x onerror=alert('XSS')&gt;</code></p>
              <p className="mb-1">• Ou: <code className="text-yellow-400 bg-black/50 px-2 py-0.5 rounded">&lt;script&gt;alert(document.cookie)&lt;/script&gt;</code></p>
              <p className="text-gray-600 text-[10px]">Injeção de código JavaScript</p>
            </div>
            <div className="bg-[#0a0e1a] p-2 rounded border border-gray-800">
              <p className="text-gray-400 mb-1">✅ Login Normal:</p>
              <p className="text-gray-600 text-[10px]">Cadastre um usuário ou use credenciais válidas</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}