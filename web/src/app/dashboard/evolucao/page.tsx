"use client";

import { useRouter } from 'next/navigation';
import { TrendingUp, ArrowRight } from 'lucide-react';

export default function EvolucaoRedirectPage() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="glass-card rounded-2xl p-10 max-w-md text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <TrendingUp className="w-8 h-8 text-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100 mb-2">Evolução agora fica no Perfil do Aluno</h1>
          <p className="text-sm text-slate-400">
            O acompanhamento de evolução foi integrado ao perfil individual de cada aluno. Acesse <strong className="text-slate-200">Meus Alunos</strong>, clique no aluno e vá para a aba <strong className="text-accent">Evolução</strong>.
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard/alunos')}
          className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent/80 text-white rounded-xl py-3 font-semibold transition-colors"
        >
          Ir para Meus Alunos
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
