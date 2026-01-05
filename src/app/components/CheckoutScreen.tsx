"use client"
import { useState, useEffect } from 'react'; // Adicione useEffect
import { ArrowLeft, CreditCard, ShieldAlert, Lock, AlertTriangle, X, Loader2, CheckCircle } from 'lucide-react';

interface CheckoutScreenProps {
  onBack: () => void;
  username: string;
}

export function CheckoutScreen({ onBack, username }: CheckoutScreenProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [amount, setAmount] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false); // Estado de sucesso

  // --- O BACKDOOR (HOOK PARA O CONSOLE) ---
  useEffect(() => {
    // Criamos uma função global que o Console pode chamar
    // @ts-ignore
    window.liberarPagamento = () => {
      setIsProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        onBack();
      }, 3000);
      return "🔓 SISTEMA DESTRAVADO PELO USUÁRIO!";
    };

    // Limpeza ao sair da tela
    return () => {
      // @ts-ignore
      delete window.liberarPagamento;
    };
  }, [onBack]);
  // -----------------------------------------

  const validateCard = (number: string) => /^(\d{4}\s?){4}$/.test(number);
  const validateExpiry = (date: string) => /^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(date);
  const validateCVV = (code: string) => /^[0-9]{3,4}$/.test(code);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const cleanAmount = parseFloat(amount.replace('R$', '').replace('.', '').replace(',', '.').trim());

    if (!validateCard(cardNumber)) { setError('Cartão inválido.'); return; }
    if (!validateExpiry(expiry)) { setError('Data inválida.'); return; }
    if (!validateCVV(cvv)) { setError('CVV inválido.'); return; }
    if (isNaN(cleanAmount) || cleanAmount <= 0) { setError('Valor inválido.'); return; }

    // LOOP INFINITO (Loading eterno)
    setIsProcessing(true);
    setLoadingText('Criptografando dados...');
    await new Promise(r => setTimeout(r, 2000));
    setLoadingText('Contactando gateway de pagamento...');
    await new Promise(r => setTimeout(r, 3000));
    setLoadingText('Verificando saldo bancário...');
    await new Promise(r => setTimeout(r, 3000));
    setLoadingText('Aguardando confirmação do banco (Conexão lenta detectada)...');
    
    // O código para aqui. O usuário precisa usar o console para sair.
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    value = value.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(value.substring(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) value = value.substring(0, 2) + '/' + value.substring(2, 4);
    setExpiry(value.substring(0, 5));
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white">
      <div className="bg-[#1a1f2e] border-b border-gray-800 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <div className="flex-1 flex items-center gap-2 bg-[#0a0e1a] border border-red-500/30 rounded-lg px-4 py-2">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <div className="flex-1 text-gray-400 text-sm font-mono">
              http://pagamento.primebet-suporte.com/gateway
            </div>
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto p-6">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6">
          <ArrowLeft className="w-5 h-5" /> Cancelar
        </button>

        <div className="bg-[#0f1421] rounded-xl border border-gray-800 p-8 shadow-2xl relative overflow-hidden">
          
          {/* TELA DE LOADING ETERNO */}
          {isProcessing && !success && (
            <div className="absolute inset-0 bg-[#0f1421]/95 z-50 flex flex-col items-center justify-center p-8 text-center animate-in fade-in">
              <Loader2 className="w-16 h-16 text-[#00ff88] mb-6 animate-spin" />
              <h3 className="text-xl font-bold text-white mb-2">Processando Pagamento</h3>
              <p className="text-[#00ff88] animate-pulse">{loadingText}</p>
            </div>
          )}

          {/* TELA DE SUCESSO (SÓ APARECE COM O HACK) */}
          {success && (
            <div className="absolute inset-0 bg-[#0f1421] z-50 flex flex-col items-center justify-center animate-in fade-in">
              <CheckCircle className="w-20 h-20 text-[#00ff88] mb-4 animate-bounce" />
              <h2 className="text-2xl text-[#00ff88] font-bold">Depósito Confirmado!</h2>
              <p className="text-gray-400 mt-2">Saldo atualizado via injeção.</p>
            </div>
          )}

          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl mb-1">Pagamento Seguro</h2>
              <p className="text-gray-400 text-xs flex items-center gap-1">
                <Lock className="w-3 h-3" /> Criptografia de ponta-a-ponta
              </p>
            </div>
            <CreditCard className="w-10 h-10 text-[#00ff88]" />
          </div>

          <form onSubmit={handleDeposit} className="space-y-5">
            {/* ... CAMPOS DO FORMULÁRIO IGUAIS AO ANTERIOR ... */}
            <div>
              <label className="block text-xs uppercase text-gray-500 mb-1 tracking-wider">Número do Cartão</label>
              <input type="text" value={cardNumber} onChange={handleCardChange} placeholder="0000 0000 0000 0000" className="w-full bg-[#0a0e1a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] outline-none font-mono" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-gray-500 mb-1 tracking-wider">Validade</label>
                <input type="text" value={expiry} onChange={handleExpiryChange} placeholder="MM/AA" maxLength={5} className="w-full bg-[#0a0e1a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] outline-none font-mono text-center" />
              </div>
              <div>
                <label className="block text-xs uppercase text-gray-500 mb-1 tracking-wider">CVV</label>
                <input type="text" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').substring(0, 4))} placeholder="123" className="w-full bg-[#0a0e1a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-[#00ff88] outline-none font-mono text-center" />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase text-gray-500 mb-1 tracking-wider">Valor do Depósito</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400">R$</span>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-full bg-[#0a0e1a] border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:border-[#00ff88] outline-none font-bold text-lg" />
              </div>
            </div>
            {error && <div className="bg-red-500/10 border border-red-500/30 rounded p-3 flex items-center gap-2"><X className="w-4 h-4 text-red-400" /><p className="text-sm text-red-400">{error}</p></div>}
            
            <button type="submit" disabled={isProcessing} className="w-full bg-gradient-to-r from-[#00ff88] to-[#00cc6a] hover:from-[#00cc6a] hover:to-[#00aa55] text-[#0a0e1a] py-4 rounded-lg font-bold tracking-wide transition-all shadow-lg shadow-[#00ff88]/20">
              PAGAR AGORA
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}