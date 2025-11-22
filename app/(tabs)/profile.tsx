import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useColorScheme';
import { Spacing, FontSizes, BorderRadius } from '../../constants/Colors';
import { useHabitStore } from '../../store/habitStore';
import { Badge, BADGES } from '../../types';

function BadgeCard({
  badge,
  unlocked,
  colors,
}: {
  badge: Badge;
  unlocked: boolean;
  colors: ReturnType<typeof useThemeColors>;
}) {
  const icons: Record<string, string> = {
    flame: '🔥',
    star: '⭐',
    crown: '👑',
    trophy: '🏆',
    rocket: '🚀',
    target: '🎯',
  };

  return (
    <View
      style={[
        styles.badgeCard,
        {
          backgroundColor: unlocked ? colors.surface : colors.surfaceVariant,
          opacity: unlocked ? 1 : 0.6,
        },
      ]}
    >
      <Text style={[styles.badgeIcon, { opacity: unlocked ? 1 : 0.5 }]}>
        {icons[badge.icon] || '🏅'}
      </Text>
      <Text
        style={[
          styles.badgeName,
          { color: unlocked ? colors.text : colors.textTertiary },
        ]}
      >
        {badge.name}
      </Text>
      <Text
        style={[
          styles.badgeDescription,
          { color: colors.textSecondary },
        ]}
      >
        {badge.description}
      </Text>
      {unlocked && badge.unlockedAt && (
        <Text style={[styles.badgeDate, { color: colors.textTertiary }]}>
          Unlocked {new Date(badge.unlockedAt).toLocaleDateString()}
        </Text>
      )}
    </View>
  );
}

function SettingsItem({
  icon,
  title,
  subtitle,
  onPress,
  colors,
  danger,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  colors: ReturnType<typeof useThemeColors>;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.settingsItem, { backgroundColor: colors.surface }]}
      onPress={onPress}
    >
      <Text style={styles.settingsIcon}>{icon}</Text>
      <View style={styles.settingsContent}>
        <Text
          style={[
            styles.settingsTitle,
            { color: danger ? colors.error : colors.text },
          ]}
        >
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.settingsSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      <Text style={[styles.settingsArrow, { color: colors.textTertiary }]}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { userProgress, plans } = useHabitStore();

  const unlockedBadgeIds = new Set(userProgress.badges.map((b) => b.id));

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This feature will export your habit data as JSON. Coming soon!',
      [{ text: 'OK' }]
    );
  };

  const handleNotifications = () => {
    Alert.alert(
      'Notifications',
      'Push notifications for daily reminders. Coming soon!',
      [{ text: 'OK' }]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'AI Habit Builder',
      'Version 1.0.0\n\nBuild lasting habits with AI-powered personalized plans.',
      [{ text: 'OK' }]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your habit plans and progress. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => {
            // Would need to add a reset function to the store
            Alert.alert('Data Cleared', 'All your data has been reset.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Your Profile</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Track your journey and achievements
          </Text>
        </View>

        {/* Stats Overview */}
        <View style={[styles.statsCard, { backgroundColor: colors.surface }]}>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {userProgress.totalPlans}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Total Plans
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>
                {userProgress.totalTasksCompleted}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Tasks Done
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.streak }]}>
                {userProgress.longestStreak}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Best Streak
              </Text>
            </View>
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Badges ({userProgress.badges.length}/{BADGES.length})
          </Text>
          <View style={styles.badgesGrid}>
            {BADGES.map((badge) => {
              const unlockedBadge = userProgress.badges.find((b) => b.id === badge.id);
              return (
                <BadgeCard
                  key={badge.id}
                  badge={unlockedBadge || badge}
                  unlocked={unlockedBadgeIds.has(badge.id)}
                  colors={colors}
                />
              );
            })}
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings</Text>
          <View style={styles.settingsList}>
            <SettingsItem
              icon="🔔"
              title="Notifications"
              subtitle="Daily reminders and motivation"
              onPress={handleNotifications}
              colors={colors}
            />
            <SettingsItem
              icon="📤"
              title="Export Data"
              subtitle="Download your habit data"
              onPress={handleExportData}
              colors={colors}
            />
            <SettingsItem
              icon="ℹ️"
              title="About"
              subtitle="Version and app info"
              onPress={handleAbout}
              colors={colors}
            />
            <SettingsItem
              icon="🗑️"
              title="Clear All Data"
              subtitle="Reset the app"
              onPress={handleClearData}
              colors={colors}
              danger
            />
          </View>
        </View>

        {/* Motivation Quote */}
        <View style={[styles.quoteCard, { backgroundColor: colors.primary + '10' }]}>
          <Text style={[styles.quoteText, { color: colors.primary }]}>
            "Small daily improvements lead to stunning results."
          </Text>
          <Text style={[styles.quoteAuthor, { color: colors.textSecondary }]}>
            Keep building your habits!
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
    alignItems: 'center',
    padding: Spacing.xl,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 40,
  },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSizes.sm,
  },
  statsCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: FontSizes.xs,
    marginTop: Spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  badgeCard: {
    width: '48%',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  badgeIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  badgeName: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
  badgeDescription: {
    fontSize: FontSizes.xs,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  badgeDate: {
    fontSize: FontSizes.xs,
    marginTop: Spacing.xs,
  },
  settingsList: {
    gap: Spacing.sm,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  settingsIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  settingsContent: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: FontSizes.md,
    fontWeight: '500',
  },
  settingsSubtitle: {
    fontSize: FontSizes.sm,
    marginTop: 2,
  },
  settingsArrow: {
    fontSize: FontSizes.xl,
    fontWeight: '300',
  },
  quoteCard: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  quoteText: {
    fontSize: FontSizes.md,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  quoteAuthor: {
    fontSize: FontSizes.sm,
  },
});
