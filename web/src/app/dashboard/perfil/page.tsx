"use client";

import { useState, useEffect, useRef } from 'react';
import { 
  User as UserIcon, Mail, Shield, Calendar, 
  Camera, CheckCircle, Loader2, Save, 
  CreditCard, Award, Users, ArrowRight, X, Lock
} from 'lucide-react';
import Link from 'next/link';

export default function PerfilPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  
  // Dynamic Stats
  const [stats, setStats] = useState({ alunos: 0, treinos: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  // Password Change
  const [showPassModal, setShowPassModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      setName(parsed.name);
      setEmail(parsed.email);
      fetchStats();
    }
    setLoading(false);
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('fit_token');
      
      const [resAlunos, resTreinos] = await Promise.all([
        fetch('http://localhost:3001/alunos', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:3001/treinos', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [alunos, treinos] = await Promise.all([
        resAlunos.ok ? resAlunos.json() : [],
        resTreinos.ok ? resTreinos.json() : []
      ]);

      setStats({
        alunos: Array.isArray(alunos) ? alunos.length : 0,
        treinos: Array.isArray(treinos) ? treinos.length : 0
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccess(false);

    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`http://localhost:3001/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, email })
      });

      if (res.ok) {
        const updatedUser = await res.json();
        const currentLocal = JSON.parse(localStorage.getItem('user') || '{}');
        const newData = { ...currentLocal, name: updatedUser.name, email: updatedUser.email };
        localStorage.setItem('user', JSON.stringify(newData));
        setUser(newData);
        window.dispatchEvent(new Event('user-updated'));
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        alert('Erro ao atualizar perfil.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('fit_token');
      // 1. Upload photo
      const uploadRes = await fetch('http://localhost:3001/uploads', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!uploadRes.ok) throw new Error('Falha no upload');
      const uploadData = await uploadRes.json();

      // 2. Update user avatar_url
      const userRes = await fetch(`http://localhost:3001/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ avatar_url: uploadData.url })
      });

      if (userRes.ok) {
        const updatedUser = await userRes.json();
        const currentLocal = JSON.parse(localStorage.getItem('user') || '{}');
        const newData = { ...currentLocal, avatar_url: updatedUser.avatar_url };
        localStorage.setItem('user', JSON.stringify(newData));
        setUser(newData);
        window.dispatchEvent(new Event('user-updated'));
        alert('Foto atualizada com sucesso!');
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao carregar foto.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('As senhas não coincidem!');
      return;
    }
    
    setIsChangingPass(true);
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`http://localhost:3001/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password: newPassword })
      });

      if (res.ok) {
        alert('Senha alterada com sucesso!');
        setShowPassModal(false);
        setNewPassword('');
        setConfirmPassword('');
      } else {
        alert('Erro ao alterar senha.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão.');
    } finally {
      setIsChangingPass(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand animate-spin" />
      </div>
    );
  }

  const avatarUrl = user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}&backgroundColor=1e3a5f`;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*" 
      />

      {/* Header / Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-[#090e1a] border border-white/5 p-8 md:p-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand/10 blur-[100px] -mr-32 -mt-32 rounded-full" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 blur-[100px] -ml-32 -mb-32 rounded-full" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="relative group">
            <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-brand/20 shadow-2xl shadow-brand/20 bg-slate-900">
              {isUploading ? (
                <div className="w-full h-full flex items-center justify-center bg-black/50">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
              ) : (
                <img src={avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              )}
            </div>
            <button 
              onClick={handlePhotoClick}
              className="absolute -bottom-2 -right-2 p-2 bg-brand text-white rounded-xl shadow-lg hover:scale-110 transition-transform duration-200"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          
          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-3">
              <h1 className="text-3xl font-bold text-white">{user.name}</h1>
              <span className="px-3 py-1 bg-brand/10 border border-brand/20 text-brand text-[10px] font-bold uppercase tracking-wider rounded-full flex items-center gap-1.5">
                <Shield className="w-3 h-3" /> {user.type}
              </span>
            </div>
            <p className="text-slate-400 flex items-center justify-center md:justify-start gap-2">
              <Mail className="w-4 h-4" /> {user.email}
            </p>
            <p className="text-xs text-slate-500 flex items-center justify-center md:justify-start gap-2">
              <Calendar className="w-4 h-4" /> Membro desde {new Date(user.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Info Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-8 border border-white/5">
            <h2 className="text-xl font-bold text-white mb-6">Informações Pessoais</h2>
            
            <form onSubmit={handleSave} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 px-1">Nome Completo</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 px-1">E-mail de Acesso</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <p className="text-xs text-slate-500 max-w-[200px]">Suas informações são usadas para identificação nos relatórios dos alunos.</p>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                    success 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                    : 'bg-brand hover:bg-brand-dark text-white shadow-lg shadow-brand/20 hover:-translate-y-0.5'
                  }`}
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : (success ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />)}
                  {success ? 'Salvo!' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-white/5 space-y-6">
            <h2 className="text-xl font-bold text-white">Segurança</h2>
            <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Senha da Conta</p>
                  <p className="text-xs text-slate-500">Mantenha sua conta protegida</p>
                </div>
              </div>
              <button 
                onClick={() => setShowPassModal(true)}
                className="text-xs font-bold text-brand hover:underline"
              >
                Alterar Senha
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Cards */}
        <div className="space-y-6">
          {/* Plan Card */}
          <div className="glass-card rounded-3xl p-6 border border-brand/20 bg-gradient-to-br from-brand/5 to-transparent relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand/10 blur-2xl rounded-full" />
            
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand" /> Plano Atual
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-brand italic tracking-tighter">{user.plan_type || 'FREE'}</span>
                <span className="text-xs font-medium text-slate-400 bg-white/5 px-2 py-1 rounded">R$ 0,00/mês</span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle className="w-3 h-3 text-emerald-500" /> Até 5 alunos ativos
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle className="w-3 h-3 text-emerald-500" /> Relatórios básicos
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle className="w-3 h-3 text-slate-700" /> Personalização de marca
                </div>
              </div>

              <Link 
                href="/dashboard/planos"
                className="w-full mt-4 py-3 bg-white text-black font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                Fazer Upgrade <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Stats Card */}
          <div className="glass-card rounded-3xl p-6 border border-white/5 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" /> Conquistas
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-white/[0.02] rounded-2xl border border-white/5">
                <Users className="w-5 h-5 text-brand mx-auto mb-2" />
                <p className="text-lg font-bold text-white">{loadingStats ? '...' : stats.alunos}</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Alunos</p>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-2xl border border-white/5">
                <Calendar className="w-5 h-5 text-accent mx-auto mb-2" />
                <p className="text-lg font-bold text-white">{loadingStats ? '...' : stats.treinos}</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Treinos</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {showPassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-brand" /> Alterar Senha
              </h2>
              <button onClick={() => setShowPassModal(false)} className="p-2 hover:bg-white/5 rounded-lg">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nova Senha</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirmar Nova Senha</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand outline-none"
                />
              </div>
              
              <button 
                type="submit" 
                disabled={isChangingPass}
                className="w-full py-4 bg-brand text-white font-bold rounded-xl shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-2"
              >
                {isChangingPass ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Atualizar Senha'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
