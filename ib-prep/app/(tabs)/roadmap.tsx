import { ScrollView, Text, View } from 'react-native';
import { LockKey, Trophy } from 'phosphor-react-native';

import { Card } from '@/components/Card';
import { ProgressDot } from '@/components/ProgressDot';
import { useAppStore } from '@/lib/store';

type RoadmapNode = {
  slug: string;
  title: string;
  description: string;
  xpRequired: number;
};

const ROADMAP: RoadmapNode[] = [
  {
    slug: 'accounting-rules-of-thumb',
    title: 'Accounting · Rules of Thumb',
    description: 'Quick heuristics for changes to the income statement.',
    xpRequired: 0,
  },
  {
    slug: 'accounting-single-step',
    title: 'Accounting · Single Step',
    description: 'Single adjustments across the three statements.',
    xpRequired: 150,
  },
  {
    slug: 'equity-enterprise-value',
    title: 'Equity vs Enterprise Value',
    description: 'Bridge the valuation gap and understand adjustments.',
    xpRequired: 300,
  },
  {
    slug: 'valuation-methods',
    title: 'Valuation · Methodologies',
    description: 'DCF, comps, and precedent transactions deep dive.',
    xpRequired: 450,
  },
  {
    slug: 'dcf-advanced',
    title: 'DCF · Advanced',
    description: 'Terminal value sensitivities and WACC levers.',
    xpRequired: 600,
  },
  {
    slug: 'lbo-intro',
    title: 'LBO Fundamentals',
    description: 'Sources & uses, leverage, and returns math.',
    xpRequired: 750,
  },
  {
    slug: 'merger-model',
    title: 'Merger Model',
    description: 'Accretion/dilution, purchase methods, synergies.',
    xpRequired: 900,
  },
];

export default function RoadmapScreen() {
  const progress = useAppStore((state) => state.progress);
  const totalXP = progress.totalXP;
  const completionPercentage = Math.min(
    100,
    Math.round((progress.lessonsCompleted / (ROADMAP.length * 3)) * 100),
  );

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Roadmap</Text>
      <Text className="mt-1 text-base text-slate-600">
        Progress along the investment banking path.
      </Text>

      <Card className="mt-6" padded>
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Completion
        </Text>
        <View className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <View
            className="h-full rounded-full bg-primary-light"
            style={{ width: `${completionPercentage}%` }}
          />
        </View>
        <Text className="mt-2 text-base font-semibold text-ink">
          {completionPercentage}% complete
        </Text>
      </Card>

      <View className="mt-8 space-y-4">
        {ROADMAP.map((node, index) => {
          const isUnlocked = totalXP >= node.xpRequired;
          const nextNode = ROADMAP[index + 1];
          return (
            <View key={node.slug} className="relative">
              <Card padded className={isUnlocked ? '' : 'opacity-70'}>
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-ink">
                      {node.title}
                    </Text>
                    <Text className="mt-1 text-sm text-slate-500">
                      {node.description}
                    </Text>
                    <Text className="mt-3 text-xs uppercase tracking-wider text-slate-400">
                      XP required: {node.xpRequired}
                    </Text>
                  </View>
                  {isUnlocked ? (
                    <Trophy size={28} color="#e9c46a" weight="fill" />
                  ) : (
                    <LockKey size={28} color="#94a3b8" />
                  )}
                </View>
              </Card>
              {nextNode ? (
                <View className="absolute -bottom-7 left-1/2 -translate-x-1/2">
                  <ProgressDot achieved={totalXP >= nextNode.xpRequired} />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      <View className="mb-12" />
    </ScrollView>
  );
}
