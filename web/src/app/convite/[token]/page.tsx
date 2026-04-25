"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Dumbbell, CheckCircle2, AlertCircle, Loader2, Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function InviteContent() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [inviteData, setInviteData] = useState<{ student_name: string; personal_name: string } | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1); // 1: Info, 2: Code
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function validate() {
      try {
        const res = await fetch(`http://localhost:3001/invites/${token}`);
        if (res.ok) {
          const data = await res.json();
          setInviteData(data);
        } else {
          setError('Este convite é inválido ou já expirou.');
        }
      } catch (err) {
        setError('Erro ao conectar ao servidor.');
      } finally {
        setValidating(false);
      }
    }
    validate();
  }, [token]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:3001/auth/send-invite-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email }),
      });

      if (res.ok) {
        setStep(2);
      } else {
        const data = await res.json();
        setError(data.message || 'Erro ao enviar código.');
      }
    } catch (err) {
      setError('Erro de conexão.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:3001/auth/accept-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email, password, code }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push('/'), 3000);
      } else {
        const data = await res.json();
        setError(data.message || 'Código incorreto ou erro ao criar conta.');
      }
    } catch (err) {
      setError('Erro de conexão.');
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="w-12 h-12 text-brand animate-spin mb-4" />
        <p className="text-slate-400">Validando seu convite...</p>
      </div>
    );
  }

  if (error && !inviteData) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold mb-4 text-white">Ops! Algo deu errado</h2>
        <p className="text-slate-400 mb-8">{error}</p>
        <Link href="/" className="text-brand hover:underline font-medium">Voltar para o início</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold mb-4 text-white">Bem-vindo ao time!</h2>
        <p className="text-slate-400 mb-8 leading-relaxed">
          Sua conta foi verificada e criada com sucesso. <br/> Prepare-se para sua melhor versão!
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-10 text-center">
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-white/5">
             <div className={`w-2 h-2 rounded-full ${step === 1 ? 'bg-brand' : 'bg-slate-600'}`} />
             <div className={`w-2 h-2 rounded-full ${step === 2 ? 'bg-brand' : 'bg-slate-600'}`} />
          </div>
        </div>
        <h2 className="text-3xl font-bold mb-2 text-white">Olá, {inviteData?.student_name}!</h2>
        <p className="text-slate-400">
          {step === 1 
            ? `Você foi convidado pelo personal ${inviteData?.personal_name}. Escolha seus dados de acesso.` 
            : `Enviamos um código de 6 dígitos para ${email}.`}
        </p>
      </div>

      {step === 1 ? (
        <form onSubmit={handleSendCode} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
              <Mail size={14} className="text-brand" /> Seu e-mail principal
            </label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand/20 transition-all text-slate-100 placeholder-slate-700"
              placeholder="ex: voce@gmail.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
              <Lock size={14} className="text-brand" /> Crie uma senha forte
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand/20 transition-all text-slate-100 placeholder-slate-700"
                placeholder="No mínimo 6 caracteres"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-400/10 p-4 rounded-xl border border-red-400/20">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-brand hover:bg-brand-dark text-white font-bold rounded-xl py-4 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-brand/20"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Continuar para verificação"}
            <ArrowRight size={18} />
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyAndRegister} className="space-y-8 animate-in slide-in-from-right-4 duration-300">
          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-400 text-center block">
              Digite o código de 6 dígitos
            </label>
            <div className="flex justify-center">
              <input 
                type="text" 
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                required
                autoFocus
                className="w-48 bg-slate-950 border-2 border-brand/30 rounded-2xl px-4 py-4 text-center text-3xl font-bold tracking-[0.5em] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all text-white"
                placeholder="000000"
              />
            </div>
            <p className="text-center text-xs text-slate-500">
              Não recebeu? <button type="button" onClick={handleSendCode} className="text-brand hover:underline">Reenviar código</button>
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-400/10 p-4 rounded-xl border border-red-400/20">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button 
              type="submit" 
              disabled={loading || code.length !== 6}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl py-4 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-emerald-500/20"
            >
              {loading ? <Loader2 className="animate-spin" /> : <ShieldCheck size={20} />}
              Confirmar e Ativar Conta
            </button>
            <button 
              type="button" 
              onClick={() => setStep(1)}
              className="text-slate-500 hover:text-slate-300 text-sm flex items-center justify-center gap-2 py-2"
            >
              <ArrowLeft size={14} /> Alterar e-mail
            </button>
          </div>
        </form>
      )}
    </>
  );
}

export default function ConvitePage() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-slate-100 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-brand/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="p-3 bg-gradient-to-br from-brand to-accent rounded-xl shadow-lg">
            <Dumbbell className="text-white w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Fit<span className="gradient-text">Pro</span>
          </h1>
        </div>

        <div className="bg-slate-900/30 backdrop-blur-3xl border border-white/5 p-8 md:p-12 rounded-[2.5rem] shadow-2xl">
          <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin text-brand" /></div>}>
            <InviteContent />
          </Suspense>
        </div>
        
        <p className="mt-12 text-center text-slate-600 text-xs">
          Sua segurança é nossa prioridade. Verificamos cada acesso.
        </p>
      </div>
    </div>
  );
}
