import { useMemo } from 'react';
import {
  Text,
  TextInput,
  View,
  Switch,
  TextInputProps,
} from 'react-native';

type StatementFieldProps = {
  label: string;
  value?: number | null;
  onChangeValue: (value: number | null) => void;
  noChange?: boolean;
  onToggleNoChange?: (value: boolean) => void;
  error?: string;
} & Pick<TextInputProps, 'keyboardType' | 'returnKeyType'>;

export function StatementField({
  label,
  value,
  onChangeValue,
  noChange,
  onToggleNoChange,
  error,
  keyboardType = 'numeric',
  returnKeyType = 'next',
}: StatementFieldProps) {
  const stringValue = useMemo(() => {
    if (value == null) {
      return '';
    }
    return String(value);
  }, [value]);

  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-base font-semibold text-ink">{label}</Text>
        {onToggleNoChange ? (
          <View className="flex-row items-center">
            <Text className="mr-1 text-sm text-slate-500">No Change</Text>
            <Switch
              value={noChange}
              onValueChange={onToggleNoChange}
              thumbColor={noChange ? '#2a9d8f' : '#ccc'}
              trackColor={{ true: '#2a9d8f55', false: '#94a3b8' }}
            />
          </View>
        ) : null}
      </View>

      <TextInput
        className={`rounded-2xl border bg-white px-4 py-3 text-base ${
          error ? 'border-red-400' : 'border-slate-200'
        } ${noChange ? 'opacity-50' : ''}`}
        editable={!noChange}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        value={stringValue}
        onChangeText={(text) => {
          if (text === '') {
            onChangeValue(null);
            return;
          }
          const sanitized = Number(text.replace(/[^0-9.-]/g, ''));
          if (Number.isNaN(sanitized)) {
            onChangeValue(null);
          } else {
            onChangeValue(sanitized);
          }
        }}
        placeholder="0"
        placeholderTextColor="#94a3b8"
      />
      {error ? <Text className="mt-1 text-sm text-red-500">{error}</Text> : null}
    </View>
  );
}
