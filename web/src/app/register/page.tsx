"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Dumbbell, ArrowRight, User, Mail, Lock, 
  Eye, EyeOff, CheckCircle, Loader2, ArrowLeft 
} from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'register' | 'verify'>('register');
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const passwordStrength = () => {
    if (password.length === 0) return 0;
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    return score;
  };

  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-emerald-500'];
  const strengthLabels = ['', 'Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Excelente'];
  const strength = passwordStrength();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, type: 'PERSONAL' }),
      });

      const data = await res.json();

      if (res.ok) {
        setStep('verify');
      } else {
        setError(data.message || 'Erro ao criar conta. Tente novamente.');
      }
    } catch (err) {
      setError('Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVerifying(true);

    try {
      const res = await fetch('http://localhost:3001/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push('/'), 2500);
      } else {
        setError(data.message || 'Código inválido.');
      }
    } catch (err) {
      setError('Erro ao verificar código.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    try {
      const res = await fetch('http://localhost:3001/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        alert('Novo código enviado!');
      }
    } catch (err) {
      setError('Erro ao reenviar código.');
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex relative overflow-hidden text-slate-100">
      {/* Background Decor */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-brand/15 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-accent/15 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

      {/* Left - Marketing */}
      <div className="hidden lg:flex w-1/2 relative items-center justify-center p-16 z-10">
        <div className="max-w-lg space-y-10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-brand to-accent rounded-xl shadow-lg shadow-brand/20">
              <Dumbbell className="text-white w-7 h-7" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">
              Fit<span className="gradient-text">Pro</span>
            </h1>
          </div>

          <div className="space-y-4">
            <h2 className="text-5xl font-black leading-tight">
              Comece a transformar
              <span className="gradient-text block">resultados hoje.</span>
            </h2>
            <p className="text-xl text-slate-400 leading-relaxed">
              A plataforma completa para Personal Trainers gerenciarem alunos, dietas e treinos com inteligência.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Gestão de alunos ilimitada no plano Pro' },
              { label: 'Montagem de dietas com banco de alimentos' },
              { label: 'Periodização de treinos por aluno' },
              { label: 'Acompanhamento de evolução e fotos' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 text-slate-300">
                <CheckCircle className="w-5 h-5 text-brand shrink-0" />
                <span className="text-sm">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 pt-4">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0f172a] bg-slate-800 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 20}`} alt="" />
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-400">+2.000 personais já usam o FitPro</p>
          </div>
        </div>
      </div>

      {/* Right - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 z-10">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="p-2 bg-gradient-to-br from-brand to-accent rounded-lg">
              <Dumbbell className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-bold">Fit<span className="gradient-text">Pro</span></span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">
              {step === 'register' ? 'Criar sua conta' : 'Verifique seu e-mail'}
            </h2>
            <p className="text-slate-400">
              {step === 'register' 
                ? 'Preencha os dados abaixo para começar gratuitamente.' 
                : `Enviamos um código de 6 dígitos para ${email}`}
            </p>
          </div>

          {success ? (
            <div className="text-center space-y-4 py-8 animate-in zoom-in-95 duration-300">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-emerald-500" />
              </div>
              <h3 className="text-2xl font-bold text-white">E-mail verificado!</h3>
              <p className="text-slate-400">Sua conta está ativa. Redirecionando...</p>
            </div>
          ) : step === 'verify' ? (
            <form onSubmit={handleVerify} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Código de Verificação</label>
                <input
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  required
                  placeholder="000000"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-4 text-center text-3xl font-bold tracking-[10px] outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-800"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-in fade-in duration-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={verifying || code.length < 6}
                className="w-full bg-gradient-to-r from-brand to-brand-dark text-white font-bold rounded-xl px-4 py-4 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg shadow-brand/20"
              >
                {verifying ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirmar E-mail'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="text-sm text-slate-400 hover:text-brand transition-colors"
                >
                  Não recebeu o código? <span className="font-semibold text-brand">Reenviar</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep('register')}
                className="w-full flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Voltar para o cadastro
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-5">
              {/* Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Nome Completo</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    placeholder="Bruno Ferreira"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-600"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="personal@email.com"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-600"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Senha</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    placeholder="Mínimo 6 caracteres"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-12 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-600"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Strength Meter */}
                {password.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColors[strength] : 'bg-white/10'}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${strengthColors[strength].replace('bg-', 'text-')}`}>
                      {strengthLabels[strength]}
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Confirmar Senha</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Repita a senha"
                    className={`w-full bg-slate-900 border rounded-xl py-3 pl-12 pr-4 outline-none transition-all text-slate-100 placeholder-slate-600 ${
                      confirmPassword && confirmPassword !== password
                        ? 'border-red-500/50 focus:border-red-500'
                        : confirmPassword && confirmPassword === password
                          ? 'border-emerald-500/50 focus:border-emerald-500'
                          : 'border-slate-800 focus:border-brand'
                    }`}
                  />
                  {confirmPassword && confirmPassword === password && (
                    <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-in fade-in duration-200">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-gradient-to-r from-brand to-brand-dark text-white font-bold rounded-xl px-4 py-4 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg shadow-brand/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Criar Minha Conta <ArrowRight className="w-5 h-5" /></>}
              </button>

              {/* Link to login */}
              <p className="text-center text-sm text-slate-400 pt-2">
                Já tem conta?{' '}
                <Link href="/" className="text-brand font-semibold hover:underline">
                  Fazer login
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
