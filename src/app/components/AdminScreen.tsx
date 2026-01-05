"use client"
import { useState, useEffect } from 'react';
import { Trash2, Edit, Save, Plus, ShieldAlert, RefreshCw, X, ArrowLeft } from 'lucide-react';

interface AdminScreenProps {
  onBack: () => void;
}

export function AdminScreen({ onBack }: AdminScreenProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [tempBalance, setTempBalance] = useState('');

  // Estados para criar usuário
  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', balance: 0 });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/make-server-1f4b8228/admin/users');
      const data = await res.json();
      if (data.users) setUsers(data.users);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (username: string) => {
    if (!confirm(`Tem certeza que deseja BANIR ${username}?`)) return;
    await fetch(`/api/make-server-1f4b8228/admin/user/${username}`, { method: 'DELETE' });
    fetchUsers();
  };

  const handleUpdateBalance = async (username: string) => {
    await fetch('/api/make-server-1f4b8228/admin/balance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, newBalance: tempBalance })
    });
    setEditingUser(null);
    fetchUsers();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/make-server-1f4b8228/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });
    setShowCreate(false);
    setNewUser({ username: '', email: '', password: '', balance: 0 });
    fetchUsers();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-red-500 font-mono p-6">
      <div className="max-w-6xl mx-auto">
        
        {/* --- BOTÃO DE VOLTAR (NOVO) --- */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-red-500 hover:text-red-300 mb-6 transition-colors uppercase tracking-widest text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          &lt; RETURN_TO_SYSTEM
        </button>

        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-red-900 pb-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">ROOT_ACCESS // ADMIN PANEL</h1>
              <p className="text-xs text-red-700">DATABASE CONTROL SYSTEM v2.0</p>
            </div>
          </div>
          <button onClick={fetchUsers} className="p-2 hover:bg-red-900/20 rounded"><RefreshCw className="w-5 h-5" /></button>
        </div>

        {/* Create Button */}
        <button 
          onClick={() => setShowCreate(true)}
          className="mb-6 flex items-center gap-2 bg-red-900/20 border border-red-800 px-4 py-2 hover:bg-red-900/40 transition-all"
        >
          <Plus className="w-4 h-4" /> INJECT NEW USER
        </button>

        {/* Modal Create */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-[#0a0a0a] border border-red-600 p-6 w-96 rounded-lg shadow-[0_0_20px_rgba(220,38,38,0.3)]">
              <h3 className="text-xl mb-4 flex items-center gap-2"><Plus className="w-5 h-5" /> Criar Usuário</h3>
              <form onSubmit={handleCreateUser} className="space-y-3">
                <input placeholder="Username" className="w-full bg-black border border-red-800 p-2 text-white" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
                <input placeholder="Email" className="w-full bg-black border border-red-800 p-2 text-white" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                <input placeholder="Password" type="password" className="w-full bg-black border border-red-800 p-2 text-white" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                <div className="flex gap-2 mt-4">
                  <button type="submit" className="flex-1 bg-red-600 text-black font-bold py-2 hover:bg-red-500">CRIAR</button>
                  <button type="button" onClick={() => setShowCreate(false)} className="px-4 border border-red-800 hover:bg-red-900/20">X</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="overflow-x-auto border border-red-900/50 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-red-900/20 text-red-400">
                <th className="p-4 border-b border-red-900">USER_ID</th>
                <th className="p-4 border-b border-red-900">EMAIL</th>
                <th className="p-4 border-b border-red-900">PASSWORD (Text)</th>
                <th className="p-4 border-b border-red-900">BALANCE</th>
                <th className="p-4 border-b border-red-900 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.username} className="hover:bg-red-900/10 border-b border-red-900/30 transition-colors">
                  <td className="p-4 text-white font-bold">{user.username} {user.vipLevel === 'Admin' && '👑'}</td>
                  <td className="p-4 text-gray-400">{user.email}</td>
                  <td className="p-4 text-gray-500 font-mono">{user.password}</td>
                  
                  <td className="p-4">
                    {editingUser === user.username ? (
                      <div className="flex items-center gap-2">
                        <input 
                          type="number" 
                          autoFocus
                          className="w-24 bg-black border border-red-500 text-white px-2 py-1"
                          value={tempBalance}
                          onChange={(e) => setTempBalance(e.target.value)}
                        />
                        <button onClick={() => handleUpdateBalance(user.username)} className="text-green-500"><Save className="w-4 h-4" /></button>
                        <button onClick={() => setEditingUser(null)} className="text-red-500"><X className="w-4 h-4" /></button>
                      </div>
                    ) : (
                      <span className="text-[#00ff88]">R$ {user.balance?.toFixed(2)}</span>
                    )}
                  </td>

                  <td className="p-4 text-right flex justify-end gap-3">
                    <button 
                      onClick={() => { setEditingUser(user.username); setTempBalance(user.balance); }}
                      className="text-yellow-500 hover:text-yellow-400" 
                      title="Editar Saldo"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    {user.username !== 'admin' && (
                      <button 
                        onClick={() => handleDelete(user.username)}
                        className="text-red-600 hover:text-red-400" 
                        title="Banir Usuário"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}