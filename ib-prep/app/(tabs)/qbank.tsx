import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/Card';

type MCQ = {
  id: string;
  prompt: string;
  choices: { id: string; text: string }[];
  correctId: string;
  submoduleId: string;
  difficulty?: 'basic' | 'advanced';
};

const QUESTIONS: MCQ[] = [
  {
    id: 'ev-adjustment',
    submoduleId: 'equity-enterprise-value',
    prompt: 'Which is added when moving from Equity Value to Enterprise Value?',
    choices: [
      { id: 'A', text: 'Cash' },
      { id: 'B', text: 'Debt' },
      { id: 'C', text: 'Treasury stock' },
      { id: 'D', text: 'Retained earnings' },
    ],
    correctId: 'B',
    difficulty: 'basic',
  },
  {
    id: 'dcf-terminal',
    submoduleId: 'dcf-advanced',
    prompt: 'In a DCF, which method typically produces higher terminal values when growth is aggressive?',
    choices: [
      { id: 'A', text: 'Gordon Growth' },
      { id: 'B', text: 'Exit Multiple' },
      { id: 'C', text: 'Book value' },
      { id: 'D', text: 'Liquidation value' },
    ],
    correctId: 'A',
    difficulty: 'advanced',
  },
];

export default function QBankScreen() {
  const recordAccuracy = useAppStore((state) => state.recordAccuracy);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const question = useMemo(() => QUESTIONS[index] ?? null, [index]);

  const handleChoice = (choiceId: string) => {
    if (!question) {
      return;
    }
    setSelected(choiceId);
    setShowAnswer(true);
    const correct = choiceId === question.correctId;
    recordAccuracy(question.submoduleId, correct ? 1 : 0, 1);
  };

  const handleNext = () => {
    setSelected(null);
    setShowAnswer(false);
    setIndex((prev) => (prev + 1) % QUESTIONS.length);
  };

  if (!question) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <Text className="text-base text-slate-600">
          Question bank coming soon. Check back shortly!
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Question bank</Text>
      <Text className="mt-1 text-base text-slate-600">
        Rapid-fire MCQs. Aim for streaks of correct responses.
      </Text>

      <Card className="mt-8" padded>
        <Text className="text-xs uppercase tracking-wider text-slate-400">
          {question.difficulty ?? 'basic'} · {question.submoduleId.replace(/-/g, ' ')}
        </Text>
        <Text className="mt-4 text-lg font-semibold text-ink">{question.prompt}</Text>

        <View className="mt-6 space-y-3">
          {question.choices.map((choice) => {
            const isSelected = selected === choice.id;
            const isCorrect = showAnswer && choice.id === question.correctId;
            const isIncorrect = showAnswer && isSelected && !isCorrect;
            return (
              <Pressable
                key={choice.id}
                disabled={showAnswer}
                onPress={() => handleChoice(choice.id)}
                className={`rounded-3xl border px-4 py-3 ${
                  isCorrect
                    ? 'border-green-400 bg-green-50'
                    : isIncorrect
                      ? 'border-red-400 bg-red-50'
                      : isSelected
                        ? 'border-primary-light bg-primary-light/10'
                        : 'border-slate-200 bg-white'
                }`}
              >
                <Text className="text-base text-ink">
                  <Text className="font-semibold">{choice.id}. </Text>
                  {choice.text}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {showAnswer ? (
          <Pressable onPress={handleNext} className="mt-6 self-end">
            <Text className="text-sm font-semibold text-primary">Next question →</Text>
          </Pressable>
        ) : null}
      </Card>
      <View className="mb-16" />
    </ScrollView>
  );
}
