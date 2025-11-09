import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAppStore } from '@/lib/store';

export default function ContentEditorScreen() {
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);

  if (profile?.role !== 'admin') {
    return (
      <View className="flex-1 items-center justify-center bg-surface px-6">
        <Text className="text-base text-slate-600">
          Only admins can modify roadmap content. Reach out to the IB Prep team for access.
        </Text>
        <Button label="Back to home" className="mt-6" onPress={() => router.replace('/(tabs)/home')} />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Roadmap content editor</Text>
      <Text className="mt-1 text-base text-slate-600">
        Stub interface for module, submodule, flashcard, and MCQ management.
      </Text>

      <Card className="mt-6" padded>
        <Text className="text-lg font-semibold text-ink">Modules</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Add new modules, adjust order, or retire outdated paths. API wiring coming soon.
        </Text>
        <Button label="Create module (mock)" className="mt-4" disabled variant="ghost" />
      </Card>

      <Card className="mt-4" padded>
        <Text className="text-lg font-semibold text-ink">Submodules</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Edit XP gates, lesson counts, and associated flashcards/MCQs.
        </Text>
        <Button label="Edit submodule (mock)" className="mt-4" disabled variant="ghost" />
      </Card>

      <Card className="mt-4 mb-16" padded>
        <Text className="text-lg font-semibold text-ink">Flashcards & MCQ bank</Text>
        <Text className="mt-2 text-sm text-slate-500">
          Upload content, run AI-assisted drafts, and approve user submissions.
        </Text>
        <Button label="Launch editor (mock)" className="mt-4" disabled variant="ghost" />
      </Card>
    </ScrollView>
  );
}
