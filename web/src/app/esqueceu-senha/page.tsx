"use client";

import { useState } from 'react';
import { Dumbbell, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { API_URL } from '@/config/api';

export default function EsqueceuSenha() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSent(true);
      } else {
        setError('Ocorreu um erro ao processar sua solicitação.');
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao conectar no servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-slate-100 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-brand/10 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/10 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="p-3 bg-gradient-to-br from-brand to-accent rounded-xl shadow-lg shadow-brand/20">
            <Dumbbell className="text-white w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Fit<span className="gradient-text">Pro</span>
          </h1>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl shadow-2xl">
          {!sent ? (
            <>
              <h2 className="text-2xl font-bold mb-4">Recuperar senha</h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Insira o e-mail associado à sua conta e enviaremos um link para você redefinir sua senha.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">E-mail de cadastro</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all text-slate-100 placeholder-slate-700"
                    placeholder="seu@email.com"
                  />
                </div>

                {error && <p className="text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-brand to-brand-dark text-white font-semibold rounded-xl px-4 py-3 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg shadow-brand/10"
                >
                  {loading ? "Enviando..." : "Enviar link de recuperação"}
                  {!loading && <Send className="w-4 h-4" />}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-4">E-mail enviado!</h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Se houver uma conta associada a <strong>{email}</strong>, você receberá um e-mail com instruções para redefinir sua senha em instantes.
              </p>
              <p className="text-sm text-slate-500 mb-8 italic">
                Não recebeu? Verifique sua pasta de spam.
              </p>
            </div>
          )}

          <Link
            href="/"
            className="mt-8 flex items-center justify-center gap-2 text-slate-400 hover:text-slate-100 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o login
          </Link>
        </div>
      </div>
    </div>
  );
}
