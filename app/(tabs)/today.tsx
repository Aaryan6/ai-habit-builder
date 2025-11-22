import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  FlatList,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useColorScheme';
import { Spacing, FontSizes, BorderRadius } from '../../constants/Colors';
import { useHabitStore } from '../../store/habitStore';
import { DailyTask, TaskStatus } from '../../types';

function DaySelector({
  days,
  selectedDay,
  onSelectDay,
  completedDays,
}: {
  days: number;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  completedDays: Set<number>;
}) {
  const colors = useThemeColors();

  return (
    <FlatList
      horizontal
      data={Array.from({ length: days }, (_, i) => i + 1)}
      keyExtractor={(item) => item.toString()}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.daySelector}
      renderItem={({ item: day }) => {
        const isSelected = day === selectedDay;
        const isCompleted = completedDays.has(day);

        return (
          <TouchableOpacity
            style={[
              styles.dayButton,
              {
                backgroundColor: isSelected
                  ? colors.primary
                  : isCompleted
                  ? colors.secondary + '20'
                  : colors.surface,
                borderColor: isSelected
                  ? colors.primary
                  : isCompleted
                  ? colors.secondary
                  : colors.border,
              },
            ]}
            onPress={() => onSelectDay(day)}
          >
            <Text
              style={[
                styles.dayNumber,
                {
                  color: isSelected ? '#FFFFFF' : isCompleted ? colors.secondary : colors.text,
                },
              ]}
            >
              {day}
            </Text>
            {isCompleted && !isSelected && (
              <Text style={styles.checkMark}>✓</Text>
            )}
          </TouchableOpacity>
        );
      }}
    />
  );
}

function TaskCard({
  task,
  onToggle,
  onAddNote,
}: {
  task: DailyTask;
  onToggle: (status: TaskStatus) => void;
  onAddNote: () => void;
}) {
  const colors = useThemeColors();
  const isCompleted = task.status === 'completed';
  const isSkipped = task.status === 'skipped';

  return (
    <View
      style={[
        styles.taskCard,
        {
          backgroundColor: colors.surface,
          borderLeftColor: isCompleted
            ? colors.secondary
            : isSkipped
            ? colors.textTertiary
            : colors.primary,
        },
      ]}
    >
      <View style={styles.taskHeader}>
        <View style={styles.taskInfo}>
          <Text
            style={[
              styles.taskTitle,
              {
                color: isCompleted || isSkipped ? colors.textSecondary : colors.text,
                textDecorationLine: isCompleted ? 'line-through' : 'none',
              },
            ]}
          >
            {task.title}
          </Text>
          <Text style={[styles.taskDuration, { color: colors.textTertiary }]}>
            ⏱ {task.duration}
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.taskDescription,
          { color: colors.textSecondary },
        ]}
      >
        {task.description}
      </Text>

      {task.notes && (
        <View style={[styles.notesContainer, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.notesLabel, { color: colors.textTertiary }]}>Notes:</Text>
          <Text style={[styles.notesText, { color: colors.textSecondary }]}>
            {task.notes}
          </Text>
        </View>
      )}

      <View style={styles.taskActions}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: isCompleted ? colors.secondary : colors.surfaceVariant,
            },
          ]}
          onPress={() => onToggle(isCompleted ? 'pending' : 'completed')}
        >
          <Text
            style={[
              styles.actionButtonText,
              { color: isCompleted ? '#FFFFFF' : colors.text },
            ]}
          >
            {isCompleted ? '✓ Done' : 'Mark Done'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: colors.surfaceVariant },
          ]}
          onPress={onAddNote}
        >
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            📝 Note
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: isSkipped ? colors.textTertiary : colors.surfaceVariant,
            },
          ]}
          onPress={() => onToggle(isSkipped ? 'pending' : 'skipped')}
        >
          <Text
            style={[
              styles.actionButtonText,
              { color: isSkipped ? '#FFFFFF' : colors.textSecondary },
            ]}
          >
            Skip
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TodayScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { plans, currentPlanId, setCurrentPlan, updateTaskStatus, updateTaskNotes } =
    useHabitStore();

  const currentPlan = plans.find((p) => p.id === currentPlanId);
  const [selectedDay, setSelectedDay] = useState(currentPlan?.currentDay || 1);
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(null);
  const [noteText, setNoteText] = useState('');

  const completedDays = useMemo(() => {
    if (!currentPlan) return new Set<number>();
    const completed = new Set<number>();
    for (let day = 1; day <= currentPlan.duration; day++) {
      const dayTasks = currentPlan.tasks.filter((t) => t.day === day);
      if (dayTasks.length > 0 && dayTasks.every((t) => t.status === 'completed')) {
        completed.add(day);
      }
    }
    return completed;
  }, [currentPlan]);

  const todaysTasks = currentPlan?.tasks.filter((t) => t.day === selectedDay) || [];
  const motivation = currentPlan?.motivations.find((m) => m.day === selectedDay);

  const handleToggleTask = (taskId: string, status: TaskStatus) => {
    if (currentPlanId) {
      updateTaskStatus(currentPlanId, taskId, status);
    }
  };

  const handleOpenNoteModal = (task: DailyTask) => {
    setSelectedTask(task);
    setNoteText(task.notes || '');
    setNoteModalVisible(true);
  };

  const handleSaveNote = () => {
    if (currentPlanId && selectedTask) {
      updateTaskNotes(currentPlanId, selectedTask.id, noteText);
    }
    setNoteModalVisible(false);
    setSelectedTask(null);
    setNoteText('');
  };

  if (!currentPlan) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No Plan Selected</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Select a habit plan from your dashboard to view today's tasks
          </Text>
          <TouchableOpacity
            style={[styles.selectButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={styles.selectButtonText}>Go to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Plan Header */}
      <View style={[styles.planHeader, { backgroundColor: colors.surface }]}>
        <View style={styles.planTitleRow}>
          <Text style={[styles.planTitle, { color: colors.text }]} numberOfLines={1}>
            {currentPlan.goal}
          </Text>
          {currentPlan.currentStreak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: colors.streak }]}>
              <Text style={styles.streakText}>🔥 {currentPlan.currentStreak}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.planSubtitle, { color: colors.textSecondary }]}>
          Day {selectedDay} of {currentPlan.duration}
        </Text>
      </View>

      {/* Day Selector */}
      <DaySelector
        days={currentPlan.duration}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        completedDays={completedDays}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Motivation Card */}
        {motivation && (
          <View style={[styles.motivationCard, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.motivationQuote, { color: colors.primary }]}>
              "{motivation.quote}"
            </Text>
            <View style={[styles.tipContainer, { backgroundColor: colors.surface }]}>
              <Text style={[styles.tipLabel, { color: colors.textTertiary }]}>💡 Tip</Text>
              <Text style={[styles.tipText, { color: colors.text }]}>{motivation.tip}</Text>
            </View>
          </View>
        )}

        {/* Tasks */}
        <View style={styles.tasksSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Tasks</Text>
          {todaysTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={(status) => handleToggleTask(task.id, status)}
              onAddNote={() => handleOpenNoteModal(task)}
            />
          ))}
        </View>

        {/* Reflection Prompt */}
        <View style={[styles.reflectionCard, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.reflectionTitle, { color: colors.text }]}>
            📝 End of Day Reflection
          </Text>
          <Text style={[styles.reflectionPrompt, { color: colors.textSecondary }]}>
            What did you learn today? What will you do differently tomorrow?
          </Text>
        </View>
      </ScrollView>

      {/* Note Modal */}
      <Modal
        visible={noteModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNoteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Note</Text>
            <TextInput
              style={[
                styles.noteInput,
                {
                  backgroundColor: colors.surfaceVariant,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Write your thoughts..."
              placeholderTextColor={colors.textTertiary}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.surfaceVariant }]}
                onPress={() => setNoteModalVisible(false)}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleSaveNote}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  planHeader: {
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    flex: 1,
  },
  planSubtitle: {
    fontSize: FontSizes.sm,
    marginTop: Spacing.xs,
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
  daySelector: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  dayButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
    borderWidth: 1,
  },
  dayNumber: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  checkMark: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    fontSize: 10,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  motivationCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  motivationQuote: {
    fontSize: FontSizes.md,
    fontStyle: 'italic',
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  tipContainer: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  tipLabel: {
    fontSize: FontSizes.xs,
    marginBottom: Spacing.xs,
  },
  tipText: {
    fontSize: FontSizes.sm,
    lineHeight: 20,
  },
  tasksSection: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  taskCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  taskDuration: {
    fontSize: FontSizes.sm,
  },
  taskDescription: {
    fontSize: FontSizes.sm,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  notesContainer: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  notesLabel: {
    fontSize: FontSizes.xs,
    marginBottom: Spacing.xs,
  },
  notesText: {
    fontSize: FontSizes.sm,
  },
  taskActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  actionButtonText: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
  },
  reflectionCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
  },
  reflectionTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  reflectionPrompt: {
    fontSize: FontSizes.sm,
    lineHeight: 20,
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
  selectButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  selectButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    padding: Spacing.lg,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
  },
  modalTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: FontSizes.md,
    marginBottom: Spacing.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  modalButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
});
