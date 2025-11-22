import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useColorScheme';
import { Spacing, FontSizes, BorderRadius } from '../../constants/Colors';
import { useHabitStore } from '../../store/habitStore';

const { width } = Dimensions.get('window');

function ProgressBar({
  progress,
  color,
  backgroundColor,
}: {
  progress: number;
  color: string;
  backgroundColor: string;
}) {
  return (
    <View style={[styles.progressBarContainer, { backgroundColor }]}>
      <View
        style={[
          styles.progressBarFill,
          { backgroundColor: color, width: `${Math.min(progress, 100)}%` },
        ]}
      />
    </View>
  );
}

function WeeklyHeatmap({ data, colors }: { data: boolean[]; colors: ReturnType<typeof useThemeColors> }) {
  const weeks = Math.ceil(data.length / 7);
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <View style={styles.heatmapContainer}>
      <View style={styles.heatmapLabels}>
        {dayLabels.map((label, i) => (
          <Text key={i} style={[styles.heatmapLabel, { color: colors.textTertiary }]}>
            {label}
          </Text>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.heatmapGrid}>
          {Array.from({ length: weeks }).map((_, weekIndex) => (
            <View key={weekIndex} style={styles.heatmapWeek}>
              {Array.from({ length: 7 }).map((_, dayIndex) => {
                const index = weekIndex * 7 + dayIndex;
                const completed = data[index];
                const isActive = index < data.length;

                return (
                  <View
                    key={dayIndex}
                    style={[
                      styles.heatmapCell,
                      {
                        backgroundColor: isActive
                          ? completed
                            ? colors.secondary
                            : colors.border
                          : 'transparent',
                        opacity: isActive ? 1 : 0.3,
                      },
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  colors,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color: string;
  colors: ReturnType<typeof useThemeColors>;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
        <Text style={styles.statIcon}>{icon}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statTitle, { color: colors.text }]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.statSubtitle, { color: colors.textTertiary }]}>{subtitle}</Text>
      )}
    </View>
  );
}

export default function ProgressScreen() {
  const colors = useThemeColors();
  const { plans, currentPlanId, userProgress } = useHabitStore();

  const currentPlan = plans.find((p) => p.id === currentPlanId);

  const stats = useMemo(() => {
    if (!currentPlan) {
      return {
        completionRate: 0,
        totalTasks: 0,
        completedTasks: 0,
        skippedTasks: 0,
        bestDay: 'N/A',
        consistency: 0,
        heatmapData: [],
      };
    }

    const completedTasks = currentPlan.tasks.filter((t) => t.status === 'completed').length;
    const skippedTasks = currentPlan.tasks.filter((t) => t.status === 'skipped').length;
    const totalTasks = currentPlan.tasks.length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Calculate consistency (percentage of days with at least one completed task)
    const daysWithCompletion = new Set(
      currentPlan.tasks.filter((t) => t.status === 'completed').map((t) => t.day)
    ).size;
    const consistency = (daysWithCompletion / currentPlan.currentDay) * 100;

    // Generate heatmap data
    const heatmapData: boolean[] = [];
    for (let day = 1; day <= currentPlan.duration; day++) {
      const dayTasks = currentPlan.tasks.filter((t) => t.day === day);
      const allCompleted = dayTasks.length > 0 && dayTasks.every((t) => t.status === 'completed');
      heatmapData.push(allCompleted);
    }

    // Find best performing day (day with most tasks completed in the week pattern)
    const dayCompletions = [0, 0, 0, 0, 0, 0, 0];
    currentPlan.tasks
      .filter((t) => t.status === 'completed')
      .forEach((t) => {
        const dayOfWeek = (t.day - 1) % 7;
        dayCompletions[dayOfWeek]++;
      });
    const bestDayIndex = dayCompletions.indexOf(Math.max(...dayCompletions));
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bestDay = dayNames[bestDayIndex];

    return {
      completionRate,
      totalTasks,
      completedTasks,
      skippedTasks,
      bestDay,
      consistency,
      heatmapData,
    };
  }, [currentPlan]);

  const weeklyInsights = useMemo(() => {
    if (!currentPlan) return [];

    const insights: { week: number; completed: number; total: number }[] = [];
    const totalWeeks = Math.ceil(currentPlan.duration / 7);

    for (let week = 1; week <= totalWeeks; week++) {
      const startDay = (week - 1) * 7 + 1;
      const endDay = Math.min(week * 7, currentPlan.duration);
      const weekTasks = currentPlan.tasks.filter((t) => t.day >= startDay && t.day <= endDay);
      const completed = weekTasks.filter((t) => t.status === 'completed').length;
      insights.push({ week, completed, total: weekTasks.length });
    }

    return insights;
  }, [currentPlan]);

  if (!currentPlan) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No Progress Yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Select a habit plan to view your progress and insights
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Progress</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {currentPlan.goal}
          </Text>
        </View>

        {/* Overall Progress */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Overall Progress</Text>
          <View style={styles.overallProgress}>
            <Text style={[styles.progressPercent, { color: colors.primary }]}>
              {Math.round(stats.completionRate)}%
            </Text>
            <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
              Complete
            </Text>
          </View>
          <ProgressBar
            progress={stats.completionRate}
            color={colors.primary}
            backgroundColor={colors.border}
          />
          <View style={styles.progressDetails}>
            <Text style={[styles.progressDetailText, { color: colors.textSecondary }]}>
              {stats.completedTasks} of {stats.totalTasks} tasks completed
            </Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Current Streak"
            value={currentPlan.currentStreak}
            subtitle="days"
            icon="🔥"
            color={colors.streak}
            colors={colors}
          />
          <StatCard
            title="Best Streak"
            value={currentPlan.longestStreak}
            subtitle="days"
            icon="🏆"
            color={colors.accent}
            colors={colors}
          />
          <StatCard
            title="Consistency"
            value={`${Math.round(stats.consistency)}%`}
            icon="📈"
            color={colors.secondary}
            colors={colors}
          />
          <StatCard
            title="Best Day"
            value={stats.bestDay}
            icon="⭐"
            color={colors.primary}
            colors={colors}
          />
        </View>

        {/* Activity Heatmap */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Activity</Text>
          <WeeklyHeatmap data={stats.heatmapData} colors={colors} />
          <View style={styles.heatmapLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.border }]} />
              <Text style={[styles.legendText, { color: colors.textTertiary }]}>Incomplete</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.secondary }]} />
              <Text style={[styles.legendText, { color: colors.textTertiary }]}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Weekly Insights */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Summary</Text>
          {weeklyInsights.map((week) => (
            <View key={week.week} style={styles.weekItem}>
              <Text style={[styles.weekLabel, { color: colors.text }]}>Week {week.week}</Text>
              <View style={styles.weekProgress}>
                <ProgressBar
                  progress={(week.completed / week.total) * 100}
                  color={colors.secondary}
                  backgroundColor={colors.border}
                />
                <Text style={[styles.weekStats, { color: colors.textSecondary }]}>
                  {week.completed}/{week.total}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Transformation Summary */}
        <View style={[styles.section, { backgroundColor: colors.primary + '10' }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            🎯 Your Transformation
          </Text>
          <Text style={[styles.transformationText, { color: colors.text }]}>
            {currentPlan.transformationSummary}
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
    padding: Spacing.lg,
  },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: FontSizes.sm,
    marginTop: Spacing.xs,
  },
  section: {
    margin: Spacing.lg,
    marginTop: 0,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  overallProgress: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  progressPercent: {
    fontSize: FontSizes.xxxl,
    fontWeight: '700',
  },
  progressLabel: {
    fontSize: FontSizes.sm,
  },
  progressBarContainer: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressDetails: {
    marginTop: Spacing.sm,
    alignItems: 'center',
  },
  progressDetailText: {
    fontSize: FontSizes.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: (width - Spacing.lg * 2 - Spacing.sm) / 2,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statIcon: {
    fontSize: 20,
  },
  statValue: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
  },
  statTitle: {
    fontSize: FontSizes.sm,
    marginTop: Spacing.xs,
  },
  statSubtitle: {
    fontSize: FontSizes.xs,
  },
  heatmapContainer: {
    flexDirection: 'row',
  },
  heatmapLabels: {
    marginRight: Spacing.sm,
    justifyContent: 'space-around',
  },
  heatmapLabel: {
    fontSize: FontSizes.xs,
    height: 16,
    lineHeight: 16,
  },
  heatmapGrid: {
    flexDirection: 'row',
  },
  heatmapWeek: {
    marginRight: 4,
  },
  heatmapCell: {
    width: 16,
    height: 16,
    borderRadius: 3,
    marginBottom: 4,
  },
  heatmapLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.md,
    gap: Spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: Spacing.xs,
  },
  legendText: {
    fontSize: FontSizes.xs,
  },
  weekItem: {
    marginBottom: Spacing.md,
  },
  weekLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  weekProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  weekStats: {
    fontSize: FontSizes.xs,
    width: 40,
  },
  transformationText: {
    fontSize: FontSizes.sm,
    lineHeight: 22,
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
    lineHeight: 24,
  },
});
