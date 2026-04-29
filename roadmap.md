# 🚀 Roadmap ProjetoAcad

Este documento detalha o progresso do desenvolvimento e as próximas metas para transformar o sistema em uma plataforma profissional de consultoria fitness, com foco na paridade total entre Web e Mobile.

---

## 📱 App Mobile (React Native)
**Objetivo:** Ajustar todo o layout e funcionalidades para espelhar a experiência "Web Mobile" de alta fidelidade.

### ✅ Ajustes Realizados Hoje (27/04/2026)
- [x] **Redesign da Home:** Layout de alta fidelidade com cores, bordas e espaçamentos premium.
- [x] **Seção de Evolução:** Implementação de cartões verticais detalhados com cálculos de diferença de peso em tempo real.
- [x] **Card de Plano Alimentar:** Integração de macros (KCAL, Proteína, Carbo) e botão de ação interna "Abrir Plano Alimentar".
- [x] **Card de Treinos:** Padronização do botão de ação temática para "Ver Detalhes do Treino".
- [x] **Menu de Navegação:** Criação do modal de menu lateral com links rápidos e destaque para a página atual.
- [x] **Funcionalidade de Logout:** Implementação de limpeza de sessão e redirecionamento seguro para o login.
- [x] **Gestão de Perfil:** Correção total do upload de foto (Blob/FormData) e mecanismo de cache-buster para atualização imediata.
- [x] **Correção de Bugs Críticos:** Eliminados erros de renderização (`NaN` no peso) e falhas de nós de texto no React Native Web.

### ⏳ Próximos Passos Mobile
- [ ] **Modal de Avaliação Física:** Replicar o modal detalhado da Web para visualizar medidas e dobras cutâneas no mobile.
- [ ] **Interatividade nos Treinos:** Permitir marcar exercícios como "Concluídos" direto pelo app.
- [ ] **Notificações Push:** Lembretes de dieta e novos treinos postados pelo personal.
- [ ] **Gráficos de Evolução:** Implementar visualização gráfica (LineCharts) para progresso de peso e BF.
- [ ] **Modo Offline:** Permitir que o aluno veja o treino mesmo sem internet.

---

## 📏 Avaliação Física & Resultados
- [ ] **Módulo de Anamnese:** Questionário de saúde customizável (PAR-Q).
- [x] **Calculadora de Composição Corporal:**
    - [x] Protocolo Pollock (7 dobras).
    - [x] Protocolo Guedes (3 dobras) — *Implementado fallback flexível.*
    - [x] Cálculo automático de Massa Magra vs Massa Gorda.
- [x] **Histórico de Medidas:** Listagem profissional com fotos, dobras e perímetros (Collapsible).
- [ ] **Gerador de Card Antes/Depois:** Ferramenta para exportar imagem comparativa para redes sociais.

## 🍎 Nutrição Inteligente
- [x] **Calculadora Bioenergética:** Cálculo de TDEE e BMR.
- [x] **Sugestão de Macros:** Definição manual de metas com feedback em tempo real.
- [x] **Busca Global de Alimentos:** Integração com API e banco local de alimentos comuns.
- [x] **Gestão de Dieta:** Adição, edição e remoção de alimentos da prescrição.

## 🏋️ Treinamento Avançado
- [ ] **Biblioteca de Exercícios Padrão:** Importação de 100+ exercícios comuns com links de vídeo.
- [ ] **Periodização de Treino:** Organização de ciclos (Mesociclos/Microciclos).
- [ ] **Cronômetro de Descanso:** Timer integrado na visualização do exercício no Mobile.
- [ ] **Aderência ao Treino:** Gráfico de frequência (Realizado vs Prescrito).

## 💳 Financeiro e Gestão
- [ ] **Dashboard de Faturamento:** Gráficos de receita mensal para o Personal.
- [ ] **Gestão de Planos:** Criação de planos (Ex: Mensal, Trimestral).
- [ ] **Checkout Integrado:** Integração com Stripe ou Mercado Pago para automação de cobranças.

## 🛠️ Melhorias Técnicas
- [x] **Suporte a Multi-tenancy:** Isolamento de dados entre Personais e Alunos.
- [ ] **Log de Auditoria:** Rastreamento de visualização ou edição de treinos/dietas.
- [x] **Gestão de Mídia:** Upload de fotos de evolução com visualização de alta fidelidade.

### 🐛 Bugs Conhecidos (Priority)
- [ ] **Navegação Personal Trainer:** Quando o Personal está logado e clica em "Treino", o sistema o redireciona para a visualização de aluno em vez de mostrar a gestão de treinos.

---
> [!TIP]
> **Status Atual:** Finalizamos a paridade total da **Avaliação Física** e sincronizamos as métricas vitais em todo o ecossistema. O próximo foco deve ser a correção do fluxo de navegação do Personal Trainer.

