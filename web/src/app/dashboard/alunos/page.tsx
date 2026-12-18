"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Plus, Search, ChevronRight, X, Loader2, Target, Scale, Activity, MessageSquare, Copy, ExternalLink, Check } from 'lucide-react';
import Swal from 'sweetalert2';

const API = 'http://localhost:3001';

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: '#1e293b',
  color: '#f8fafc',
});

export default function AlunosPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [alunos, setAlunos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Form
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastInviteLink, setLastInviteLink] = useState('');

  const [generatedInvite, setGeneratedInvite] = useState<any>(null);

  async function fetchAlunos() {
    setLoading(true);
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`${API}/alunos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setAlunos(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchAlunos(); }, []);

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`${API}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ student_name: nome })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedInvite(data);
      } else {
        Toast.fire({ icon: 'error', title: 'Erro ao gerar convite.' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro de conexão.' }); }
    finally { setSaving(false); }
  };

  const handleCreateAluno = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setLastInviteLink('');
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`${API}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ student_name: nome, objetivo })
      });
      if (res.ok) {
        const data = await res.json();
        // We don't call fetchAlunos() yet because the student hasn't accepted
        setLastInviteLink(data.invite_link);
        Toast.fire({ icon: 'success', title: 'Convite gerado!' });
      } else {
        const err = await res.json();
        Toast.fire({ icon: 'error', title: err.message || 'Erro ao gerar convite.' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro de conexão.' }); }
    finally { setSaving(false); }
  };

  const handleResendInvite = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem('fit_token');
      const res = await fetch(`${API}/alunos/${id}/reenviar-convite`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        Swal.fire({
          title: 'Convite Reenviado!',
          html: `
            <p style="color: #94a3b8; font-size: 14px; margin-bottom: 15px;">Link de ativação:</p>
            <div style="background: #0f172a; padding: 12px; border-radius: 8px; border: 1px solid #1e293b; color: #3b82f6; font-family: monospace; font-size: 12px; word-break: break-all; margin-bottom: 10px;">
              ${data.activationLink}
            </div>
          `,
          icon: 'success',
          confirmButtonText: 'Copiar Link',
          confirmButtonColor: '#3b82f6',
          background: '#1e293b',
          color: '#fff',
        }).then((result) => {
          if (result.isConfirmed) {
            navigator.clipboard.writeText(data.activationLink);
            Toast.fire({ icon: 'success', title: 'Copiado!' });
          }
        });
      } else {
        Toast.fire({ icon: 'error', title: 'Erro ao reenviar convite.' });
      }
    } catch { Toast.fire({ icon: 'error', title: 'Erro de conexão.' }); }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    Toast.fire({ icon: 'success', title: 'Link copiado!' });
  };

  const filtered = alunos.filter(a =>
    a.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.objetivo?.toLowerCase().includes(search.toLowerCase())
  );

  const objetivoColor = (obj: string) => {
    if (!obj) return 'text-slate-500 bg-slate-800/50';
    if (obj.toLowerCase().includes('hiper')) return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    if (obj.toLowerCase().includes('emagrec') || obj.toLowerCase().includes('perda')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (obj.toLowerCase().includes('perform') || obj.toLowerCase().includes('força')) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    return 'text-slate-300 bg-slate-800/50 border-white/5';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 mb-1">Meus Alunos</h1>
          <p className="text-slate-400">
            {loading ? '...' : `${alunos.length} alunos cadastrados. Clique em um para ver o perfil completo.`}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => { setIsModalOpen(true); setLastInviteLink(''); setNome(''); setObjetivo(''); }}
            className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg shadow-brand/20 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Novo Aluno
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar por nome, e-mail ou objetivo..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-[#0f172a] border border-white/5 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-brand/50 transition-colors text-sm text-slate-200 placeholder-slate-600"
        />
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-brand animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Users className="w-16 h-16 mx-auto text-slate-700 mb-4" />
          <p className="text-slate-400 font-medium">Nenhum aluno encontrado.</p>
          <p className="text-slate-600 text-sm mt-1">
            {search ? 'Tente outro termo de busca.' : 'Clique em "Novo Aluno" para cadastrar.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(aluno => {
            const avatar = aluno.user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${aluno.user?.name}&backgroundColor=1e3a5f,1e4d6b,1a3a5c`;
            const isPending = aluno.user?.status === 'pendente';

            return (
              <div
                key={aluno.id}
                onClick={() => router.push(`/dashboard/alunos/${aluno.id}`)}
                className="glass-card rounded-2xl p-5 cursor-pointer hover:border-brand/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10 transition-all duration-300 group flex flex-col gap-4"
              >
                {/* Avatar + name */}
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 shrink-0 shadow-lg">
                    <img src={avatar} alt={aluno.user?.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-100 truncate group-hover:text-brand transition-colors">
                      {aluno.user?.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{aluno.user?.email}</p>
                  </div>
                </div>

                {/* Status + Objetivo */}
                <div className="flex flex-wrap gap-2">
                  {isPending ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Pendente
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Ativo
                    </span>
                  )}
                  {aluno.objetivo && (
                    <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${objetivoColor(aluno.objetivo)}`}>
                      <Target className="w-3 h-3" />
                      {aluno.objetivo}
                    </span>
                  )}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/5">
                  <div className="text-center py-2 rounded-lg bg-white/[0.02]">
                    <p className="text-[10px] text-slate-600 uppercase tracking-wide flex items-center justify-center gap-1 mb-0.5">
                      <Scale className="w-2.5 h-2.5" />Peso
                    </p>
                    <p className="font-bold text-slate-200 text-sm">
                      {(() => {
                        const v = aluno.avaliacoes_fisicas?.[0]?.peso || aluno.evolucoes?.[0]?.peso || aluno.peso_atual;
                        return v ? `${v} kg` : '—';
                      })()}
                    </p>
                  </div>
                  <div className="text-center py-2 rounded-lg bg-white/[0.02]">
                    <p className="text-[10px] text-slate-600 uppercase tracking-wide flex items-center justify-center gap-1 mb-0.5">
                      <Activity className="w-2.5 h-2.5" />BF
                    </p>
                    <p className="font-bold text-accent text-sm">
                      {(() => {
                        const v = aluno.avaliacoes_fisicas?.[0]?.percentual_gordura || aluno.evolucoes?.[0]?.medidas?.bf || aluno.bf_atual;
                        return v ? `${v}%` : '—';
                      })()}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between mt-auto">
                  {isPending ? (
                    <button
                      onClick={(e) => handleResendInvite(aluno.id, e)}
                      className="text-[10px] font-bold text-amber-500 hover:text-amber-400 underline underline-offset-4"
                    >
                      Reenviar Convite
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-600">Ver perfil completo</span>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-brand group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Novo Aluno */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-white/10 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">Cadastrar Novo Aluno</h2>
                <p className="text-sm text-slate-500 mt-0.5">O aluno receberá um link de ativação por e-mail.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            {lastInviteLink ? (
              <div className="p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-2 border border-brand/20">
                  <Check className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Convite Pronto!</h3>
                  <p className="text-slate-400 mt-2">Envie o link abaixo para <b>{nome}</b>. Ao entrar, ele escolherá o próprio e-mail e senha.</p>
                </div>

                <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-5 text-left">
                  <p className="text-[10px] text-slate-500 mb-2 uppercase font-bold tracking-wider">Link de Acesso Único</p>
                  <div className="flex items-center gap-3">
                    <p className="flex-1 bg-black/40 border border-white/5 text-xs text-brand font-mono truncate p-3 rounded-xl">
                      {lastInviteLink}
                    </p>
                    <button
                      onClick={() => copyToClipboard(lastInviteLink)}
                      className="bg-brand hover:bg-brand-dark text-white p-3 rounded-xl transition-all active:scale-90"
                      title="Copiar Link"
                    >
                      <Copy size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Olá ${nome}! Aqui está seu link de acesso para o FitPro. Basta entrar e escolher seu e-mail e senha: ${lastInviteLink}`)}`}
                    target="_blank"
                    className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10"
                  >
                    <MessageSquare size={20} />
                    Mandar por WhatsApp
                  </a>
                  <button
                    onClick={() => { setIsModalOpen(false); setLastInviteLink(''); }}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-colors text-sm"
                  >
                    Concluir
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateAluno} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Nome do Aluno</label>
                  <input type="text" value={nome} onChange={e => setNome(e.target.value)} required placeholder="Ex: Carlos Silva"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors text-slate-100" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Objetivo</label>
                  <select value={objetivo} onChange={e => setObjetivo(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand transition-colors text-slate-100">
                    <option value="">Selecionar objetivo...</option>
                    <option value="Hipertrofia">Hipertrofia</option>
                    <option value="Emagrecimento">Emagrecimento</option>
                    <option value="Performance">Performance</option>
                    <option value="Força">Força</option>
                    <option value="Saúde e Qualidade de Vida">Saúde e Qualidade de Vida</option>
                  </select>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 py-3 border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-colors text-slate-400">
                    Cancelar
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 px-4 py-3 bg-brand hover:bg-brand-dark text-white rounded-xl font-bold transition-all shadow-lg shadow-brand/20 disabled:opacity-50 flex items-center justify-center gap-2">
                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Gerar Convite'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Remove the old Modal Convite WhatsApp entirely */}
    </div>
  );
}
