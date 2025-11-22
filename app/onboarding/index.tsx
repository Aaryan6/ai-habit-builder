import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useColorScheme';
import { Spacing, FontSizes, BorderRadius } from '../../constants/Colors';
import { useHabitStore } from '../../store/habitStore';
import { generateHabitPlan } from '../../services/habitGenerator';
import { Difficulty, TimeOfDay, HabitFormData } from '../../types';

type Step = 1 | 2 | 3;

export default function OnboardingScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { setFormData, formData, addPlan, setIsGenerating, isGenerating, resetFormData } =
    useHabitStore();

  const [step, setStep] = useState<Step>(1);
  const [localData, setLocalData] = useState<Partial<HabitFormData>>({
    goal: formData.goal || '',
    reason: formData.reason || '',
    preferredTime: formData.preferredTime || 'morning',
    difficulty: formData.difficulty || 'medium',
    duration: formData.duration || 30,
    extraContext: formData.extraContext || '',
  });

  const updateField = <K extends keyof HabitFormData>(key: K, value: HabitFormData[K]) => {
    setLocalData((prev) => ({ ...prev, [key]: value }));
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return localData.goal && localData.goal.length >= 3;
      case 2:
        return localData.difficulty && localData.duration;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep((step + 1) as Step);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as Step);
    }
  };

  const handleGenerate = async () => {
    if (!localData.goal || !localData.difficulty || !localData.duration) return;

    setIsGenerating(true);
    try {
      const plan = await generateHabitPlan({
        goal: localData.goal,
        reason: localData.reason || '',
        duration: localData.duration,
        difficulty: localData.difficulty,
        preferredTime: localData.preferredTime || 'morning',
        customTime: localData.customTime,
        extraContext: localData.extraContext,
      });

      addPlan(plan);
      resetFormData();
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Failed to generate plan:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const difficulties: { value: Difficulty; label: string; description: string }[] = [
    { value: 'easy', label: 'Easy', description: '15 min/day, gentle start' },
    { value: 'medium', label: 'Medium', description: '30 min/day, balanced' },
    { value: 'hard', label: 'Hard', description: '45+ min/day, intensive' },
  ];

  const durations: { value: 7 | 14 | 30; label: string }[] = [
    { value: 7, label: '7 Days' },
    { value: 14, label: '14 Days' },
    { value: 30, label: '30 Days' },
  ];

  const times: { value: TimeOfDay; label: string; icon: string }[] = [
    { value: 'morning', label: 'Morning', icon: '🌅' },
    { value: 'afternoon', label: 'Afternoon', icon: '☀️' },
    { value: 'evening', label: 'Evening', icon: '🌙' },
  ];

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3].map((s) => (
        <View key={s} style={styles.stepDot}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor: s <= step ? colors.primary : colors.border,
              },
            ]}
          />
          {s < 3 && (
            <View
              style={[
                styles.stepLine,
                {
                  backgroundColor: s < step ? colors.primary : colors.border,
                },
              ]}
            />
          )}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Define Your Habit</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
        What habit do you want to build?
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: colors.text }]}>Your Goal</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="e.g., Learn JavaScript, Exercise daily, Wake up early"
          placeholderTextColor={colors.textTertiary}
          value={localData.goal}
          onChangeText={(text) => updateField('goal', text)}
          multiline={false}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: colors.text }]}>
          Why is this important to you?
        </Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Understanding your 'why' helps stay motivated"
          placeholderTextColor={colors.textTertiary}
          value={localData.reason}
          onChangeText={(text) => updateField('reason', text)}
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: colors.text }]}>Preferred Time</Text>
        <View style={styles.optionsRow}>
          {times.map((time) => (
            <TouchableOpacity
              key={time.value}
              style={[
                styles.timeOption,
                {
                  backgroundColor:
                    localData.preferredTime === time.value
                      ? colors.primary
                      : colors.surface,
                  borderColor:
                    localData.preferredTime === time.value
                      ? colors.primary
                      : colors.border,
                },
              ]}
              onPress={() => updateField('preferredTime', time.value)}
            >
              <Text style={styles.timeIcon}>{time.icon}</Text>
              <Text
                style={[
                  styles.timeLabel,
                  {
                    color:
                      localData.preferredTime === time.value
                        ? '#FFFFFF'
                        : colors.text,
                  },
                ]}
              >
                {time.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Personalize Your Plan</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
        Set your challenge level and duration
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: colors.text }]}>Difficulty Level</Text>
        <View style={styles.difficultyOptions}>
          {difficulties.map((diff) => (
            <TouchableOpacity
              key={diff.value}
              style={[
                styles.difficultyOption,
                {
                  backgroundColor:
                    localData.difficulty === diff.value ? colors.primary : colors.surface,
                  borderColor:
                    localData.difficulty === diff.value ? colors.primary : colors.border,
                },
              ]}
              onPress={() => updateField('difficulty', diff.value)}
            >
              <Text
                style={[
                  styles.difficultyLabel,
                  {
                    color:
                      localData.difficulty === diff.value ? '#FFFFFF' : colors.text,
                  },
                ]}
              >
                {diff.label}
              </Text>
              <Text
                style={[
                  styles.difficultyDesc,
                  {
                    color:
                      localData.difficulty === diff.value
                        ? 'rgba(255,255,255,0.8)'
                        : colors.textSecondary,
                  },
                ]}
              >
                {diff.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: colors.text }]}>Duration</Text>
        <View style={styles.durationOptions}>
          {durations.map((dur) => (
            <TouchableOpacity
              key={dur.value}
              style={[
                styles.durationOption,
                {
                  backgroundColor:
                    localData.duration === dur.value ? colors.primary : colors.surface,
                  borderColor:
                    localData.duration === dur.value ? colors.primary : colors.border,
                },
              ]}
              onPress={() => updateField('duration', dur.value)}
            >
              <Text
                style={[
                  styles.durationLabel,
                  {
                    color: localData.duration === dur.value ? '#FFFFFF' : colors.text,
                  },
                ]}
              >
                {dur.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: colors.text }]}>
          Extra Context (Optional)
        </Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Any specific requirements or preferences?"
          placeholderTextColor={colors.textTertiary}
          value={localData.extraContext}
          onChangeText={(text) => updateField('extraContext', text)}
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Preview & Confirm</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
        Review your habit plan settings
      </Text>

      <View style={[styles.previewCard, { backgroundColor: colors.surface }]}>
        <View style={styles.previewItem}>
          <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Goal</Text>
          <Text style={[styles.previewValue, { color: colors.text }]}>
            {localData.goal || 'Not set'}
          </Text>
        </View>

        <View style={styles.previewItem}>
          <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
            Why It Matters
          </Text>
          <Text style={[styles.previewValue, { color: colors.text }]}>
            {localData.reason || 'Not specified'}
          </Text>
        </View>

        <View style={styles.previewRow}>
          <View style={styles.previewItem}>
            <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
              Difficulty
            </Text>
            <Text style={[styles.previewValue, { color: colors.text }]}>
              {localData.difficulty
                ? localData.difficulty.charAt(0).toUpperCase() +
                  localData.difficulty.slice(1)
                : 'Not set'}
            </Text>
          </View>
          <View style={styles.previewItem}>
            <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
              Duration
            </Text>
            <Text style={[styles.previewValue, { color: colors.text }]}>
              {localData.duration} Days
            </Text>
          </View>
        </View>

        <View style={styles.previewItem}>
          <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
            Preferred Time
          </Text>
          <Text style={[styles.previewValue, { color: colors.text }]}>
            {localData.preferredTime
              ? localData.preferredTime.charAt(0).toUpperCase() +
                localData.preferredTime.slice(1)
              : 'Morning'}
          </Text>
        </View>
      </View>

      <View style={[styles.infoBox, { backgroundColor: colors.surfaceVariant }]}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          AI will generate a personalized {localData.duration}-day plan with daily tasks,
          weekly checkpoints, and motivational messages tailored to your goal.
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStepIndicator()}

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <View style={styles.footerButtons}>
            {step > 1 ? (
              <TouchableOpacity
                style={[styles.backButton, { borderColor: colors.border }]}
                onPress={handleBack}
              >
                <Text style={[styles.backButtonText, { color: colors.text }]}>Back</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.backButton} />
            )}

            <TouchableOpacity
              style={[
                styles.nextButton,
                {
                  backgroundColor: canProceed() ? colors.primary : colors.border,
                },
              ]}
              onPress={step === 3 ? handleGenerate : handleNext}
              disabled={!canProceed() || isGenerating}
            >
              {isGenerating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.nextButtonText}>
                  {step === 3 ? 'Generate Plan' : 'Continue'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  stepDot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stepLine: {
    width: 60,
    height: 2,
    marginHorizontal: Spacing.xs,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  stepSubtitle: {
    fontSize: FontSizes.md,
    marginBottom: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.md,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  timeOption: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  timeIcon: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  timeLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '500',
  },
  difficultyOptions: {
    gap: Spacing.sm,
  },
  difficultyOption: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  difficultyLabel: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  difficultyDesc: {
    fontSize: FontSizes.sm,
  },
  durationOptions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  durationOption: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  durationLabel: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  previewCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  previewItem: {
    marginBottom: Spacing.md,
  },
  previewRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  previewLabel: {
    fontSize: FontSizes.sm,
    marginBottom: Spacing.xs,
  },
  previewValue: {
    fontSize: FontSizes.md,
    fontWeight: '500',
  },
  infoBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  infoText: {
    fontSize: FontSizes.sm,
    lineHeight: 20,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  backButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  nextButton: {
    flex: 2,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
});
