"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Apple, ArrowRight } from 'lucide-react';

export default function DietasRedirectPage() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="glass-card rounded-2xl p-10 max-w-md text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center">
          <Apple className="w-8 h-8 text-brand" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100 mb-2">Dietas agora ficam no Perfil do Aluno</h1>
          <p className="text-sm text-slate-400">
            A gestão de dietas foi integrada ao perfil individual de cada aluno. Acesse <strong className="text-slate-200">Meus Alunos</strong>, clique no aluno e vá para a aba <strong className="text-brand">Dieta</strong>.
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard/alunos')}
          className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark text-white rounded-xl py-3 font-semibold transition-colors"
        >
          Ir para Meus Alunos
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
