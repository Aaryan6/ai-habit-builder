import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../hooks/useColorScheme';
import { Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import { useHabitStore } from '../store/habitStore';

const { width } = Dimensions.get('window');

export default function LandingScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { plans } = useHabitStore();

  const handleGetStarted = () => {
    if (plans.length > 0) {
      router.replace('/(tabs)');
    } else {
      router.push('/onboarding');
    }
  };

  const handleViewDashboard = () => {
    router.replace('/(tabs)');
  };

  const features = [
    {
      icon: '🎯',
      title: 'Personalized Plans',
      description: 'AI generates a custom 30-day habit roadmap based on your goals',
    },
    {
      icon: '📊',
      title: 'Track Progress',
      description: 'Daily check-ins, streak tracking, and visual progress insights',
    },
    {
      icon: '💪',
      title: 'Stay Motivated',
      description: 'Daily motivation, weekly checkpoints, and achievement badges',
    },
  ];

  const steps = [
    { number: '1', title: 'Define Your Goal', description: 'Tell us what habit you want to build' },
    { number: '2', title: 'Get Your Plan', description: 'AI creates a personalized daily roadmap' },
    { number: '3', title: 'Track & Grow', description: 'Check in daily and watch your streak grow' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.logo, { color: colors.primary }]}>Habit Builder</Text>
          {plans.length > 0 && (
            <TouchableOpacity onPress={handleViewDashboard}>
              <Text style={[styles.dashboardLink, { color: colors.primary }]}>Dashboard</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Hero Section */}
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          style={styles.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Transform Any Goal Into a 30-Day Habit</Text>
            <Text style={styles.heroSubtitle}>
              AI-powered daily tasks, streak tracking, and motivation to help you build lasting habits
            </Text>
            <TouchableOpacity style={styles.ctaButton} onPress={handleGetStarted}>
              <Text style={styles.ctaText}>
                {plans.length > 0 ? 'Create New Plan' : 'Get Started Free'}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Features Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Everything You Need to Succeed
          </Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <View
                key={index}
                style={[styles.featureCard, { backgroundColor: colors.surface }]}
              >
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <Text style={[styles.featureTitle, { color: colors.text }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                  {feature.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* How It Works Section */}
        <View style={[styles.section, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>How It Works</Text>
          <View style={styles.stepsContainer}>
            {steps.map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                  <Text style={styles.stepNumberText}>{step.number}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>{step.title}</Text>
                  <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
                    {step.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Stats Section */}
        {plans.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Progress</Text>
            <View style={[styles.statsCard, { backgroundColor: colors.surface }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>{plans.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Active Plans
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* CTA Section */}
        <View style={styles.ctaSection}>
          <Text style={[styles.ctaTitle, { color: colors.text }]}>
            Ready to Build Better Habits?
          </Text>
          <Text style={[styles.ctaSubtitle, { color: colors.textSecondary }]}>
            Start your journey today. No credit card required.
          </Text>
          <TouchableOpacity
            style={[styles.ctaButtonSecondary, { backgroundColor: colors.primary }]}
            onPress={handleGetStarted}
          >
            <Text style={styles.ctaText}>Create Your Plan</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.textTertiary }]}>
            AI Habit Builder - Build lasting habits with AI
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  logo: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
  },
  dashboardLink: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  heroGradient: {
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
  },
  heroContent: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  heroSubtitle: {
    fontSize: FontSizes.md,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  ctaButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  ctaText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: '#6366F1',
  },
  section: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  featuresGrid: {
    gap: Spacing.md,
  },
  featureCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginBottom: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIcon: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  featureTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  featureDescription: {
    fontSize: FontSizes.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  stepsContainer: {
    gap: Spacing.lg,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: FontSizes.lg,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  stepDescription: {
    fontSize: FontSizes.sm,
    lineHeight: 20,
  },
  statsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FontSizes.xxxl,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: FontSizes.sm,
  },
  ctaSection: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  ctaSubtitle: {
    fontSize: FontSizes.md,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  ctaButtonSecondary: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  footerText: {
    fontSize: FontSizes.sm,
  },
});
