import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ArrowRight, ArrowLeft, Star, Shield, Zap, Target } from 'lucide-react-native';
import GradientText from '../components/GradientText';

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
    popular: false,
    Icon: Zap,
    iconColor: '#94a3b8',
    iconBg: '#ffffff10',
    buttonStyle: 'disabled' as const,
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
    Icon: Star,
    iconColor: '#3b82f6',
    iconBg: '#3b82f620',
    buttonStyle: 'primary' as const,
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
    popular: false,
    Icon: Shield,
    iconColor: '#10b981',
    iconBg: '#10b98120',
    buttonStyle: 'secondary' as const,
  },
];

export default function PlanosScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={22} color="#94a3b8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Planos</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Escolha o seu</Text>
          <GradientText fontSize={40} align="center" width={260}>Sucesso</GradientText>
          <Text style={styles.subtitle}>
            Temos o plano ideal para cada etapa da sua carreira. Escalone sua consultoria e foque no que importa.
          </Text>
        </View>

        {/* Plan Cards */}
        {plans.map((plan) => (
          <View
            key={plan.name}
            style={[styles.card, plan.popular && styles.cardPopular]}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>MAIS POPULAR</Text>
              </View>
            )}

            {/* Icon + Name + Description */}
            <View style={[styles.planIconBox, { backgroundColor: plan.iconBg }]}>
              <plan.Icon size={28} color={plan.iconColor} />
            </View>
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planDescription}>{plan.description}</Text>

            {/* Price */}
            <View style={styles.priceRow}>
              <Text style={styles.priceCurrency}>R$</Text>
              <Text style={styles.priceValue}>{plan.price}</Text>
              <Text style={styles.pricePeriod}>/mês</Text>
            </View>

            {/* Features */}
            <View style={styles.featuresList}>
              {plan.features.map((feature) => (
                <View key={feature} style={styles.featureRow}>
                  <View style={styles.checkCircle}>
                    <Check size={10} color="#3b82f6" />
                  </View>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            {/* Button */}
            {plan.buttonStyle === 'disabled' ? (
              <View style={styles.btnDisabled}>
                <Text style={styles.btnDisabledText}>{plan.buttonText}</Text>
              </View>
            ) : plan.buttonStyle === 'primary' ? (
              <LinearGradient
                colors={['#3b82f6', '#2563eb']}
                style={styles.btnPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <TouchableOpacity style={styles.btnInner}>
                  <Text style={styles.btnPrimaryText}>{plan.buttonText}</Text>
                  <ArrowRight size={16} color="#fff" />
                </TouchableOpacity>
              </LinearGradient>
            ) : (
              <TouchableOpacity style={styles.btnSecondary}>
                <Text style={styles.btnSecondaryText}>{plan.buttonText}</Text>
                <ArrowRight size={16} color="#f1f5f9" />
              </TouchableOpacity>
            )}
          </View>
        ))}

        {/* Custom Plan Banner */}
        <View style={styles.customCard}>
          <View style={styles.customLeft}>
            <View style={styles.customTitleRow}>
              <Target size={20} color="#3b82f6" />
              <Text style={styles.customTitle}>Precisa de algo sob medida?</Text>
            </View>
            <Text style={styles.customSubtitle}>
              Soluções customizadas para redes de academias e franquias.
            </Text>
          </View>
          <TouchableOpacity style={styles.customButton}>
            <Text style={styles.customButtonText}>Contatar Vendas</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff08',
  },
  backButton: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#f1f5f9' },

  content: { paddingHorizontal: 20, paddingTop: 28 },

  titleSection: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 40, fontWeight: '900', color: '#f1f5f9', textAlign: 'center', marginBottom: -4, letterSpacing: -1 },
  subtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 22, marginTop: 12 },

  // Cards
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 28,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cardPopular: {
    borderColor: '#3b82f640',
    backgroundColor: '#0f172a',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  popularBadge: {
    alignSelf: 'center',
    backgroundColor: '#3b82f6',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 20,
  },
  popularBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },

  planIconBox: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  planName: { fontSize: 22, fontWeight: '800', color: '#f1f5f9', marginBottom: 6 },
  planDescription: { fontSize: 13, color: '#64748b', lineHeight: 20, marginBottom: 20 },

  priceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginBottom: 24 },
  priceCurrency: { fontSize: 14, fontWeight: '700', color: '#64748b', marginBottom: 8 },
  priceValue: { fontSize: 48, fontWeight: '900', color: '#f1f5f9', lineHeight: 52 },
  pricePeriod: { fontSize: 13, fontWeight: '500', color: '#64748b', marginBottom: 8 },

  featuresList: { gap: 14, marginBottom: 28 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  checkCircle: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#3b82f615', justifyContent: 'center', alignItems: 'center', marginTop: 1, flexShrink: 0 },
  featureText: { fontSize: 14, color: '#cbd5e1', flex: 1, lineHeight: 20 },

  // Buttons
  btnDisabled: { backgroundColor: '#ffffff08', borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: '#ffffff08' },
  btnDisabledText: { color: '#475569', fontSize: 14, fontWeight: '700' },
  btnPrimary: { borderRadius: 16, overflow: 'hidden' },
  btnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  btnPrimaryText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  btnSecondary: { backgroundColor: '#f1f5f9', borderRadius: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnSecondaryText: { color: '#0f172a', fontSize: 14, fontWeight: '700' },

  // Custom Plan
  customCard: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 16,
  },
  customLeft: { gap: 6 },
  customTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  customTitle: { fontSize: 16, fontWeight: '700', color: '#f1f5f9' },
  customSubtitle: { fontSize: 13, color: '#64748b', lineHeight: 20 },
  customButton: { borderWidth: 1, borderColor: '#ffffff15', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  customButtonText: { color: '#f1f5f9', fontSize: 14, fontWeight: '700' },
});
