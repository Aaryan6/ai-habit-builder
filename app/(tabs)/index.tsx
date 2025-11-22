import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useColorScheme';
import { Spacing, FontSizes, BorderRadius } from '../../constants/Colors';
import { useHabitStore } from '../../store/habitStore';
import { HabitPlan } from '../../types';

function PlanCard({ plan, onPress }: { plan: HabitPlan; onPress: () => void }) {
  const colors = useThemeColors();
  const progress = (plan.completedDays / plan.duration) * 100;

  return (
    <TouchableOpacity
      style={[styles.planCard, { backgroundColor: colors.surface }]}
      onPress={onPress}
    >
      <View style={styles.planHeader}>
        <View style={styles.planInfo}>
          <Text style={[styles.planTitle, { color: colors.text }]} numberOfLines={1}>
            {plan.goal}
          </Text>
          <Text style={[styles.planMeta, { color: colors.textSecondary }]}>
            Day {plan.currentDay} of {plan.duration}
          </Text>
        </View>
        {plan.currentStreak > 0 && (
          <View style={[styles.streakBadge, { backgroundColor: colors.streak }]}>
            <Text style={styles.streakText}>🔥 {plan.currentStreak}</Text>
          </View>
        )}
      </View>

      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${progress}%`,
              },
            ]}
          />
        </View>
        <Text style={[styles.progressText, { color: colors.textSecondary }]}>
          {Math.round(progress)}% Complete
        </Text>
      </View>

      <View style={styles.planFooter}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{plan.completedDays}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Done</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{plan.longestStreak}</Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Best Streak</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {plan.duration - plan.completedDays}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Remaining</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { plans, setCurrentPlan, userProgress } = useHabitStore();

  const handlePlanPress = (plan: HabitPlan) => {
    setCurrentPlan(plan.id);
    router.push('/(tabs)/today');
  };

  const handleCreatePlan = () => {
    router.push('/onboarding');
  };

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🎯</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No Habit Plans Yet</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Create your first habit plan and start building better habits today!
      </Text>
      <TouchableOpacity
        style={[styles.createButton, { backgroundColor: colors.primary }]}
        onPress={handleCreatePlan}
      >
        <Text style={styles.createButtonText}>Create Your First Plan</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>Welcome back</Text>
          <Text style={[styles.title, { color: colors.text }]}>Your Habits</Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleCreatePlan}
        >
          <Text style={styles.addButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      {plans.length > 0 && (
        <View style={styles.quickStats}>
          <View style={[styles.quickStatCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.quickStatValue, { color: colors.primary }]}>
              {userProgress.totalTasksCompleted}
            </Text>
            <Text style={[styles.quickStatLabel, { color: colors.textSecondary }]}>
              Tasks Done
            </Text>
          </View>
          <View style={[styles.quickStatCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.quickStatValue, { color: colors.streak }]}>
              {userProgress.longestStreak}
            </Text>
            <Text style={[styles.quickStatLabel, { color: colors.textSecondary }]}>
              Best Streak
            </Text>
          </View>
          <View style={[styles.quickStatCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.quickStatValue, { color: colors.secondary }]}>
              {userProgress.badges.length}
            </Text>
            <Text style={[styles.quickStatLabel, { color: colors.textSecondary }]}>
              Badges
            </Text>
          </View>
        </View>
      )}

      {plans.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={plans}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PlanCard plan={item} onPress={() => handlePlanPress(item)} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  greeting: {
    fontSize: FontSizes.sm,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
  },
  addButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: FontSizes.sm,
  },
  quickStats: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  quickStatCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  quickStatValue: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
  },
  quickStatLabel: {
    fontSize: FontSizes.xs,
    marginTop: Spacing.xs,
  },
  listContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  planCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  planMeta: {
    fontSize: FontSizes.sm,
  },
  streakBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  streakText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: Spacing.md,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: Spacing.xs,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: FontSizes.xs,
  },
  planFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: Spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: FontSizes.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: FontSizes.md,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  createButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
});
