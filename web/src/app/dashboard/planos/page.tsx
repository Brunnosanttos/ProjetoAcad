"use client";

import { Check, ArrowRight, Star, Shield, Zap, Target } from 'lucide-react';
import Link from 'next/link';

const plans = [
  {
    name: 'Free',
    price: '0',
    description: 'Ideal para quem está começando agora.',
    features: [
      'Até 5 alunos ativos',
      'Cadastro básico de exercícios',
      'Relatórios de evolução simples',
      'Suporte via comunidade',
    ],
    buttonText: 'Plano Atual',
    current: true,
    icon: Zap,
    color: 'slate',
  },
  {
    name: 'Pro',
    price: '49',
    description: 'Para personais que buscam escala e organização.',
    features: [
      'Até 20 alunos ativos',
      'Biblioteca de vídeos própria',
      'Personalização de marca (White Label)',
      'Relatórios avançados em PDF',
      'Suporte prioritário',
    ],
    buttonText: 'Contratar Agora',
    current: false,
    popular: true,
    icon: Star,
    color: 'brand',
  },
  {
    name: 'Elite',
    price: '99',
    description: 'Gestão completa para grandes assessorias.',
    features: [
      'Alunos ilimitados',
      'Consultoria de marketing inclusa',
      'App personalizado na App Store',
      'Integração com gateway de pagamento',
      'Gerente de conta dedicado',
    ],
    buttonText: 'Falar com Consultor',
    current: false,
    icon: Shield,
    color: 'accent',
  }
];

export default function PlanosPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
          Escolha o seu <span className="gradient-text">Sucesso</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Temos o plano ideal para cada etapa da sua carreira. Escalone sua consultoria e foque no que importa: o resultado dos seus alunos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const Icon = plan.icon;
          return (
            <div 
              key={plan.name}
              className={`relative glass-card rounded-[2.5rem] p-8 border transition-all duration-300 hover:-translate-y-2 flex flex-col ${
                plan.popular 
                  ? 'border-brand shadow-2xl shadow-brand/10 bg-brand/5' 
                  : 'border-white/5 hover:border-white/20'
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                  Mais Popular
                </div>
              )}

              <div className="mb-8">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${
                  plan.color === 'brand' ? 'bg-brand/20 text-brand' : 
                  plan.color === 'accent' ? 'bg-accent/20 text-accent' : 
                  'bg-white/10 text-slate-400'
                }`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{plan.description}</p>
              </div>

              <div className="mb-8 flex items-baseline gap-1">
                <span className="text-sm font-bold text-slate-500">R$</span>
                <span className="text-5xl font-black text-white">{plan.price}</span>
                <span className="text-sm font-medium text-slate-500">/mês</span>
              </div>

              <ul className="space-y-4 mb-10 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-slate-300">
                    <div className="mt-1 w-4 h-4 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 text-brand" />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>

              <button 
                disabled={plan.current}
                className={`w-full py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  plan.current 
                    ? 'bg-white/5 text-slate-500 cursor-default border border-white/5' 
                    : plan.popular
                      ? 'bg-brand text-white shadow-lg shadow-brand/20 hover:bg-brand-dark hover:scale-[1.02]'
                      : 'bg-white text-black hover:bg-slate-200 hover:scale-[1.02]'
                }`}
              >
                {plan.buttonText}
                {!plan.current && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          );
        })}
      </div>

      {/* Comparison or Trust Badge */}
      <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-2 text-center md:text-left">
          <h4 className="text-xl font-bold text-white flex items-center gap-2 justify-center md:justify-start">
            <Target className="text-brand w-6 h-6" /> Precisa de algo sob medida?
          </h4>
          <p className="text-slate-500 text-sm">Oferecemos soluções customizadas para redes de academias e franquias.</p>
        </div>
        <button className="px-8 py-4 border border-white/10 rounded-2xl text-white font-bold text-sm hover:bg-white/5 transition-colors">
          Contatar Vendas
        </button>
      </div>
    </div>
  );
}
