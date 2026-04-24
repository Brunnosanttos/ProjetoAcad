"use client";

import { useState, useEffect } from 'react';
import { Apple, Flame, Beef, Wheat, Egg, Loader2 } from 'lucide-react';

const API = 'http://localhost:3001';
const token = () => localStorage.getItem('fit_token') || '';

export default function AlunoDietaPage() {
  const [dieta, setDieta] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;
    const user = JSON.parse(userData);
    const alunoId = user.aluno?.id;
    if (alunoId) fetchDieta(alunoId);
    else setLoading(false);
  }, []);

  const fetchDieta = async (alunoId: string) => {
    try {
      const res = await fetch(`${API}/alunos/${alunoId}`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) {
        const aluno = await res.json();
        setDieta(aluno.dietas?.[0] || null);
      }
    } finally { setLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center pt-20"><Loader2 className="w-10 h-10 text-brand animate-spin" /></div>;

  if (!dieta || dieta.alimentos?.length === 0) return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Minha Dieta</h1>
      <div className="glass-card p-16 rounded-3xl border border-white/5 text-center space-y-3">
        <Apple className="w-12 h-12 mx-auto text-slate-700" />
        <p className="text-slate-400 font-medium">Nenhuma dieta cadastrada ainda.</p>
        <p className="text-sm text-slate-600">Aguarde seu personal definir seu plano alimentar.</p>
      </div>
    </div>
  );

  const alimentos = dieta.alimentos;
  const totalKcal = alimentos.reduce((s: number, a: any) => s + ((a.alimento.calorias * a.quantidade) / 100), 0);
  const totalProt = alimentos.reduce((s: number, a: any) => s + ((a.alimento.proteina * a.quantidade) / 100), 0);
  const totalCarb = alimentos.reduce((s: number, a: any) => s + ((a.alimento.carboidrato * a.quantidade) / 100), 0);
  const totalGord = alimentos.reduce((s: number, a: any) => s + ((a.alimento.gordura * a.quantidade) / 100), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Minha Dieta</h1>
        <p className="text-slate-400">Plano alimentar definido pelo seu personal trainer.</p>
      </div>

      {/* Macro Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Calorias', value: `${Math.round(totalKcal)}`, unit: 'kcal', color: 'text-orange-400', bg: 'bg-orange-500/10', icon: Flame },
          { label: 'Proteínas', value: `${Math.round(totalProt)}`, unit: 'g', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: Beef },
          { label: 'Carboidratos', value: `${Math.round(totalCarb)}`, unit: 'g', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: Wheat },
          { label: 'Gorduras', value: `${Math.round(totalGord)}`, unit: 'g', color: 'text-yellow-400', bg: 'bg-yellow-500/10', icon: Egg },
        ].map((m) => (
          <div key={m.label} className={`glass-card p-5 rounded-2xl border border-white/5 ${m.bg}`}>
            <div className="flex items-center gap-2 mb-3">
              <m.icon className={`w-4 h-4 ${m.color}`} />
              <p className="text-xs text-slate-500 uppercase font-bold">{m.label}</p>
            </div>
            <p className={`text-3xl font-black ${m.color}`}>{m.value}<span className="text-sm font-normal text-slate-500 ml-1">{m.unit}</span></p>
          </div>
        ))}
      </div>

      {/* Macro Pie Visual Bar */}
      <div className="glass-card p-6 rounded-3xl border border-white/5">
        <p className="text-sm font-bold text-slate-400 mb-4">Distribuição de Macros</p>
        <div className="h-4 rounded-full overflow-hidden flex">
          <div className="bg-emerald-500 h-full transition-all" style={{ width: `${(totalProt * 4 / totalKcal) * 100}%` }} title={`Proteína`} />
          <div className="bg-blue-500 h-full transition-all" style={{ width: `${(totalCarb * 4 / totalKcal) * 100}%` }} title={`Carbo`} />
          <div className="bg-yellow-400 h-full transition-all" style={{ width: `${(totalGord * 9 / totalKcal) * 100}%` }} title={`Gordura`} />
        </div>
        <div className="flex gap-4 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />Proteína</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />Carboidrato</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />Gordura</span>
        </div>
      </div>

      {/* Alimentos Table */}
      <div className="glass-card rounded-3xl border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Alimentos do Plano</h2>
          <span className="text-xs text-slate-500 bg-white/5 px-3 py-1 rounded-full">{alimentos.length} itens</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-slate-500 uppercase border-b border-white/5 bg-white/[0.02]">
              <th className="p-4 text-left">Alimento</th>
              <th className="p-4 text-center">Qtd</th>
              <th className="p-4 text-center">Kcal</th>
              <th className="p-4 text-center hidden md:table-cell">Prot</th>
              <th className="p-4 text-center hidden md:table-cell">Carb</th>
              <th className="p-4 text-center hidden md:table-cell">Gord</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {alimentos.map((item: any) => {
              const f = item.quantidade / 100;
              return (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 font-medium text-slate-200">{item.alimento.nome}</td>
                  <td className="p-4 text-center text-slate-400">{item.quantidade}g</td>
                  <td className="p-4 text-center font-bold text-orange-400">{Math.round(item.alimento.calorias * f)}</td>
                  <td className="p-4 text-center text-emerald-400 hidden md:table-cell">{Math.round(item.alimento.proteina * f)}g</td>
                  <td className="p-4 text-center text-blue-400 hidden md:table-cell">{Math.round(item.alimento.carboidrato * f)}g</td>
                  <td className="p-4 text-center text-yellow-400 hidden md:table-cell">{Math.round(item.alimento.gordura * f)}g</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
