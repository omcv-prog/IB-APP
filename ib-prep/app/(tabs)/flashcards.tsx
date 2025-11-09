import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowsClockwise, BookmarkSimple } from 'phosphor-react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAppStore } from '@/lib/store';

type Flashcard = {
  id: string;
  front: string;
  back: string;
  submoduleId: string;
};

const SEED_FLASHCARDS: Flashcard[] = [
  {
    id: 'acct-dep',
    submoduleId: 'accounting-rules-of-thumb',
    front: 'Which statement does depreciation initially appear on?',
    back: 'Income Statement. It is a non-cash expense that lowers pretax income and net income.',
  },
  {
    id: 'enterprise-value',
    submoduleId: 'equity-enterprise-value',
    front: 'Which item do you add when moving from Equity Value to Enterprise Value?',
    back: 'Debt (total debt net of cash) because enterprise value represents value attributable to all capital providers.',
  },
  {
    id: 'dcf-wacc',
    submoduleId: 'valuation-methods',
    front: 'What does WACC represent in a DCF?',
    back: 'The blended opportunity cost of capital across debt and equity holders, used to discount free cash flow.',
  },
];

export default function FlashcardsScreen() {
  const recordAccuracy = useAppStore((state) => state.recordAccuracy);
  const [shuffle, setShuffle] = useState(false);
  const [showBack, setShowBack] = useState(false);
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [index, setIndex] = useState(0);
  const [starred, setStarred] = useState<Record<string, boolean>>({
    'acct-dep': true,
  });

  const deck = useMemo(() => {
    const base = onlyStarred
      ? SEED_FLASHCARDS.filter((card) => starred[card.id])
      : SEED_FLASHCARDS;
    if (base.length === 0) {
      return [];
    }
    if (!shuffle) {
      return base;
    }
    return [...base].sort(() => Math.random() - 0.5);
  }, [shuffle, onlyStarred, starred]);

  const card = deck[index] ?? null;

  const goNext = () => {
    if (!deck.length) {
      return;
    }
    setShowBack(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  const handleResult = (correct: boolean) => {
    if (!card) {
      return;
    }
    recordAccuracy(card.submoduleId, correct ? 1 : 0, 1);
    goNext();
  };

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Flashcards</Text>
      <Text className="mt-1 text-base text-slate-600">
        Star tricky cards, shuffle the deck, and drill weak areas on repeat.
      </Text>

      <View className="mt-5 flex-row items-center justify-between rounded-3xl bg-white p-4 shadow-card">
        <Pressable
          className="flex-row items-center"
          onPress={() => setShuffle((prev) => !prev)}
        >
          <ArrowsClockwise
            size={22}
            color={shuffle ? '#2a9d8f' : '#94a3b8'}
            weight={shuffle ? 'bold' : 'regular'}
          />
          <Text className="ml-2 text-sm font-semibold text-ink">
            Shuffle {shuffle ? 'ON' : 'OFF'}
          </Text>
        </Pressable>
        <Pressable
          className="flex-row items-center"
          onPress={() => setOnlyStarred((prev) => !prev)}
        >
          <BookmarkSimple
            size={22}
            color={onlyStarred ? '#e76f51' : '#94a3b8'}
            weight={onlyStarred ? 'fill' : 'regular'}
          />
          <Text className="ml-2 text-sm font-semibold text-ink">
            Starred only
          </Text>
        </Pressable>
      </View>

      {card ? (
        <Card className="mt-8 min-h-[260px] justify-between" padded>
          <View>
            <Text className="text-xs uppercase tracking-wider text-slate-400">
              Deck · {card.submoduleId.replace(/-/g, ' ')}
            </Text>
            <Text className="mt-4 text-xl font-semibold text-ink">
              {showBack ? card.back : card.front}
            </Text>
          </View>

          <View className="mt-6 flex-row items-center justify-between">
            <Pressable
              className="flex-row items-center"
              onPress={() =>
                setStarred((prev) => ({
                  ...prev,
                  [card.id]: !prev[card.id],
                }))
              }
            >
              <BookmarkSimple
                size={26}
                color={starred[card.id] ? '#e76f51' : '#94a3b8'}
                weight={starred[card.id] ? 'fill' : 'regular'}
              />
              <Text className="ml-2 text-sm font-semibold text-ink">
                {starred[card.id] ? 'Starred' : 'Star'}
              </Text>
            </Pressable>
            <Button
              variant="ghost"
              label={showBack ? 'Show front' : 'Reveal answer'}
              onPress={() => setShowBack((prev) => !prev)}
            />
          </View>
        </Card>
      ) : (
        <Card className="mt-10" padded>
          <Text className="text-base text-slate-600">
            No cards selected. Add favorites to build a custom drill deck.
          </Text>
        </Card>
      )}

      {card ? (
        <View className="mt-8 mb-16 flex-row justify-between">
          <Button
            label="Missed"
            variant="ghost"
            className="w-[48%]"
            onPress={() => handleResult(false)}
          />
          <Button
            label="Got it"
            className="w-[48%]"
            onPress={() => handleResult(true)}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}
