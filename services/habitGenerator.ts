import { HabitPlan, HabitFormData, DailyTask, WeeklyCheckpoint, DailyMotivation } from '../types';

const generateId = () => Math.random().toString(36).substring(2, 15);

const motivationalQuotes = [
  "The secret of getting ahead is getting started.",
  "Small daily improvements lead to stunning results.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Your only limit is you.",
  "Believe you can and you're halfway there.",
  "Don't watch the clock; do what it does. Keep going.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Dream it. Wish it. Do it.",
  "Success doesn't just find you. You have to go out and get it.",
  "Great things never come from comfort zones.",
  "It does not matter how slowly you go as long as you do not stop.",
  "Hardships often prepare ordinary people for an extraordinary destiny.",
  "Consistency is the hallmark of the unimaginative.",
  "The only way to do great work is to love what you do.",
  "What you get by achieving your goals is not as important as what you become.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Your positive action combined with positive thinking results in success.",
  "Setting goals is the first step in turning the invisible into the visible.",
  "The way to get started is to quit talking and begin doing.",
  "A journey of a thousand miles begins with a single step.",
  "Every expert was once a beginner.",
  "The only person you are destined to become is the person you decide to be.",
  "Progress, not perfection.",
  "Fall seven times, stand up eight.",
  "Be stronger than your strongest excuse.",
  "Your future is created by what you do today, not tomorrow.",
  "Discipline is choosing between what you want now and what you want most.",
  "Champions keep playing until they get it right.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "Make each day your masterpiece.",
];

const getTips = (goal: string): string[] => {
  const goalLower = goal.toLowerCase();

  if (goalLower.includes('learn') || goalLower.includes('study')) {
    return [
      "Break your learning into 25-minute focused sessions.",
      "Review what you learned yesterday before starting today.",
      "Take notes by hand - it improves retention.",
      "Teach what you learn to solidify understanding.",
      "Create flashcards for key concepts.",
      "Practice active recall instead of passive reading.",
      "Take regular breaks to let information settle.",
      "Apply what you learn through projects.",
      "Join communities related to your learning goal.",
      "Celebrate small wins to stay motivated.",
    ];
  }

  if (goalLower.includes('exercise') || goalLower.includes('workout') || goalLower.includes('fitness') || goalLower.includes('weight')) {
    return [
      "Start with warm-up exercises to prevent injury.",
      "Stay hydrated throughout the day.",
      "Focus on form over speed or repetitions.",
      "Get 7-8 hours of sleep for muscle recovery.",
      "Track your progress with measurements or photos.",
      "Mix cardio and strength training for best results.",
      "Listen to your body - rest when needed.",
      "Find a workout buddy for accountability.",
      "Plan your meals to support your fitness goals.",
      "Reward yourself for consistency, not just results.",
    ];
  }

  if (goalLower.includes('wake') || goalLower.includes('morning') || goalLower.includes('early') || goalLower.includes('sleep')) {
    return [
      "Set your alarm across the room so you have to get up.",
      "Avoid screens 1 hour before bedtime.",
      "Create a relaxing bedtime routine.",
      "Keep your bedroom cool and dark.",
      "Expose yourself to bright light immediately upon waking.",
      "Avoid caffeine after 2 PM.",
      "Go to bed at the same time every night.",
      "Don't hit snooze - it fragments your sleep.",
      "Have something to look forward to in the morning.",
      "Practice gratitude as your first morning thought.",
    ];
  }

  if (goalLower.includes('meditat') || goalLower.includes('mindful') || goalLower.includes('calm') || goalLower.includes('stress')) {
    return [
      "Start with just 5 minutes - consistency beats duration.",
      "Find a quiet, comfortable spot.",
      "Focus on your breath when your mind wanders.",
      "Try guided meditations if you're new.",
      "Be patient with yourself - the mind naturally wanders.",
      "Practice at the same time each day.",
      "Notice thoughts without judgment.",
      "Use a meditation app to track your practice.",
      "Try body scan meditations for relaxation.",
      "Extend your practice gradually as you progress.",
    ];
  }

  if (goalLower.includes('read') || goalLower.includes('book')) {
    return [
      "Set a specific reading time each day.",
      "Start with just 10 pages per day.",
      "Keep a book with you at all times.",
      "Replace scrolling time with reading time.",
      "Take notes on key insights.",
      "Join a book club for accountability.",
      "Listen to audiobooks during commutes.",
      "Read in a comfortable, well-lit space.",
      "Mix fiction and non-fiction for variety.",
      "Track your reading progress to stay motivated.",
    ];
  }

  // Default tips
  return [
    "Start small and build momentum.",
    "Track your progress daily.",
    "Celebrate small wins along the way.",
    "Find an accountability partner.",
    "Remove obstacles that make the habit harder.",
    "Stack this habit with an existing one.",
    "Prepare everything you need the night before.",
    "Visualize yourself succeeding.",
    "Focus on the process, not just the outcome.",
    "Be patient - lasting change takes time.",
  ];
};

const generateTasksForGoal = (formData: HabitFormData): DailyTask[] => {
  const tasks: DailyTask[] = [];
  const { goal, duration, difficulty } = formData;
  const goalLower = goal.toLowerCase();

  // Determine task duration based on difficulty
  const baseDuration = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 30 : 45;

  // Generate task templates based on goal type
  let taskTemplates: { title: string; description: string }[] = [];

  if (goalLower.includes('learn') || goalLower.includes('study') || goalLower.includes('javascript') || goalLower.includes('coding') || goalLower.includes('programming')) {
    taskTemplates = [
      { title: 'Review fundamentals', description: 'Spend time reviewing basic concepts and terminology.' },
      { title: 'Practice exercises', description: 'Complete hands-on practice problems.' },
      { title: 'Watch tutorial', description: 'Learn new concepts through video tutorials.' },
      { title: 'Build mini-project', description: 'Apply what you learned in a small project.' },
      { title: 'Read documentation', description: 'Study official documentation for deeper understanding.' },
      { title: 'Code challenge', description: 'Solve a coding challenge to test your skills.' },
      { title: 'Review and refactor', description: 'Look back at your code and improve it.' },
    ];
  } else if (goalLower.includes('exercise') || goalLower.includes('workout') || goalLower.includes('fitness') || goalLower.includes('weight') || goalLower.includes('gym')) {
    taskTemplates = [
      { title: 'Warm-up routine', description: 'Start with dynamic stretches and light movement.' },
      { title: 'Cardio session', description: 'Get your heart rate up with cardiovascular exercise.' },
      { title: 'Strength training', description: 'Focus on building muscle with resistance exercises.' },
      { title: 'Core workout', description: 'Strengthen your core with targeted exercises.' },
      { title: 'Flexibility work', description: 'Improve flexibility with stretching or yoga.' },
      { title: 'Active recovery', description: 'Light movement to help muscles recover.' },
      { title: 'Full body workout', description: 'Work all major muscle groups.' },
    ];
  } else if (goalLower.includes('wake') || goalLower.includes('morning') || goalLower.includes('early') || goalLower.includes('sleep')) {
    taskTemplates = [
      { title: 'Set consistent alarm', description: 'Wake up at your target time.' },
      { title: 'Morning hydration', description: 'Drink a glass of water upon waking.' },
      { title: 'Morning movement', description: 'Do light stretches or a short walk.' },
      { title: 'Mindful morning', description: 'Practice gratitude or journaling.' },
      { title: 'Healthy breakfast', description: 'Fuel your body with a nutritious meal.' },
      { title: 'Plan your day', description: 'Review your goals and schedule.' },
      { title: 'Evening wind-down', description: 'Prepare for sleep with a calming routine.' },
    ];
  } else if (goalLower.includes('meditat') || goalLower.includes('mindful')) {
    taskTemplates = [
      { title: 'Guided meditation', description: 'Follow a guided meditation session.' },
      { title: 'Breathing exercise', description: 'Practice deep breathing techniques.' },
      { title: 'Body scan', description: 'Relax each part of your body mindfully.' },
      { title: 'Mindful walking', description: 'Practice awareness during a short walk.' },
      { title: 'Silent meditation', description: 'Sit in silence and observe your thoughts.' },
      { title: 'Loving-kindness practice', description: 'Send compassion to yourself and others.' },
      { title: 'Mindful journaling', description: 'Write about your thoughts and feelings.' },
    ];
  } else if (goalLower.includes('read') || goalLower.includes('book')) {
    taskTemplates = [
      { title: 'Daily reading session', description: 'Read your current book for the set duration.' },
      { title: 'Take reading notes', description: 'Write down key insights from your reading.' },
      { title: 'Review highlights', description: 'Go over your notes and highlights.' },
      { title: 'Reading reflection', description: 'Think about how to apply what you read.' },
      { title: 'Choose next book', description: 'Research and select your next read.' },
      { title: 'Audio book time', description: 'Listen to an audiobook during routine tasks.' },
      { title: 'Share insights', description: 'Discuss what you learned with others.' },
    ];
  } else {
    // Generic goal
    taskTemplates = [
      { title: `Work on ${goal}`, description: `Dedicate focused time to your goal: ${goal}.` },
      { title: 'Plan and prepare', description: 'Organize what you need to succeed.' },
      { title: 'Practice session', description: 'Put your skills into practice.' },
      { title: 'Review progress', description: 'Reflect on what you have accomplished.' },
      { title: 'Learn something new', description: 'Expand your knowledge in this area.' },
      { title: 'Apply learnings', description: 'Use what you have learned in a real situation.' },
      { title: 'Rest and recover', description: 'Take time to recharge for tomorrow.' },
    ];
  }

  // Generate tasks for each day
  for (let day = 1; day <= duration; day++) {
    const templateIndex = (day - 1) % taskTemplates.length;
    const template = taskTemplates[templateIndex];

    // Increase duration progressively for hard difficulty
    let taskDuration = baseDuration;
    if (difficulty === 'hard') {
      taskDuration = Math.min(baseDuration + Math.floor(day / 7) * 10, 90);
    }

    tasks.push({
      id: generateId(),
      day,
      title: `Day ${day}: ${template.title}`,
      description: template.description,
      duration: `${taskDuration} min`,
      status: 'pending',
    });
  }

  return tasks;
};

const generateCheckpoints = (duration: number, goal: string): WeeklyCheckpoint[] => {
  const checkpoints: WeeklyCheckpoint[] = [];
  const weeks = Math.ceil(duration / 7);

  const milestones = [
    'Building foundation and establishing routine',
    'Gaining momentum and seeing initial progress',
    'Deepening practice and overcoming challenges',
    'Mastery and transformation',
  ];

  for (let week = 1; week <= weeks; week++) {
    checkpoints.push({
      week,
      title: `Week ${week} Checkpoint`,
      description: milestones[week - 1] || 'Continue your progress',
      milestone: `Complete all tasks for week ${week}`,
      completed: false,
    });
  }

  return checkpoints;
};

const generateMotivations = (duration: number, goal: string): DailyMotivation[] => {
  const motivations: DailyMotivation[] = [];
  const tips = getTips(goal);

  for (let day = 1; day <= duration; day++) {
    motivations.push({
      day,
      quote: motivationalQuotes[(day - 1) % motivationalQuotes.length],
      tip: tips[(day - 1) % tips.length],
    });
  }

  return motivations;
};

const generateTransformationSummary = (formData: HabitFormData): string => {
  const { goal, duration, difficulty } = formData;

  return `After ${duration} days of consistent practice with "${goal}" at ${difficulty} difficulty, you will have built a strong foundation for lasting change. You'll notice improved discipline, increased confidence, and measurable progress toward your goal. The habits you've developed will become automatic, requiring less willpower and more natural integration into your daily life. Remember: this is just the beginning of your transformation journey.`;
};

export const generateHabitPlan = async (formData: HabitFormData): Promise<HabitPlan> => {
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const plan: HabitPlan = {
    id: generateId(),
    goal: formData.goal,
    reason: formData.reason,
    duration: formData.duration,
    difficulty: formData.difficulty,
    preferredTime: formData.preferredTime,
    customTime: formData.customTime,
    tasks: generateTasksForGoal(formData),
    checkpoints: generateCheckpoints(formData.duration, formData.goal),
    motivations: generateMotivations(formData.duration, formData.goal),
    transformationSummary: generateTransformationSummary(formData),
    createdAt: new Date().toISOString(),
    currentDay: 1,
    currentStreak: 0,
    longestStreak: 0,
    completedDays: 0,
  };

  return plan;
};

export const regenerateTask = async (
  plan: HabitPlan,
  day: number
): Promise<DailyTask> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const existingTask = plan.tasks.find((t) => t.day === day);
  if (!existingTask) {
    throw new Error('Task not found');
  }

  return {
    ...existingTask,
    id: generateId(),
    title: `Day ${day}: Alternative task`,
    description: 'A fresh approach to achieve your daily goal.',
    status: 'pending',
  };
};
