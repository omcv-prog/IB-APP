import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAppStore } from '@/lib/store';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);

  if (profile?.role !== 'admin') {
    return (
      <View className="flex-1 items-center justify-center bg-surface px-6">
        <Text className="text-base text-slate-600">
          Admin access required. Reach out to the IB Prep team to request elevated access.
        </Text>
        <Button label="Back to home" className="mt-6" onPress={() => router.replace('/(tabs)/home')} />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Admin control center</Text>
      <Text className="mt-1 text-base text-slate-600">
        Manage roadmap content, flashcards, and question bank submissions.
      </Text>

      <Card className="mt-6" padded>
        <Text className="text-lg font-semibold text-ink">Roadmap management</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Create, reorder, or archive modules and submodules. Control XP gates and unlock rules.
        </Text>
        <Button
          label="Open content editor"
          className="mt-4"
          onPress={() => router.push('/admin/content-editor')}
        />
      </Card>

      <Card className="mt-4" padded>
        <Text className="text-lg font-semibold text-ink">Submission queue</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Review user-submitted flashcards and MCQs. Approve, edit, or reject with inline feedback.
        </Text>
        <Button label="View queue (coming soon)" className="mt-4" variant="ghost" disabled />
      </Card>

      <Card className="mt-4 mb-16" padded>
        <Text className="text-lg font-semibold text-ink">AI-assisted generation</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Quickly draft new questions by topic and difficulty. Human review required before publishing.
        </Text>
        <Button label="Generate question (coming soon)" className="mt-4" variant="ghost" disabled />
      </Card>
    </ScrollView>
  );
}
