import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, font, radius, spacing } from '@/theme/tokens';

interface TranscriptInputProps {
  listening: boolean;
  speechMessage: string;
  onStartListening: () => void;
  onStopListening: () => void;
  onSubmit: (text: string) => void;
}

const tests = [
  { label: 'Test: I need water', text: 'help I need water' },
  { label: "Test: I’ve fallen", text: "help I’ve fallen" },
  { label: "Test: I’m okay", text: "I’m okay" }
];

export function TranscriptInput({ listening, speechMessage, onStartListening, onStopListening, onSubmit }: TranscriptInputProps) {
  const [text, setText] = useState('');

  const submit = (value = text) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setText('');
  };

  return (
    <View style={styles.card}>
      <View style={styles.statusRow}>
        <View style={[styles.dot, listening ? styles.dotListening : styles.dotIdle]} />
        <Text style={styles.status}>{listening ? 'Listening' : 'Not listening'}</Text>
      </View>
      <Text style={styles.heading}>Voice input</Text>
      <Text style={styles.body}>{speechMessage}</Text>
      <View style={styles.buttonRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listening ? 'Stop listening' : 'Start listening'}
          onPress={listening ? onStopListening : onStartListening}
          style={[styles.primaryButton, listening && styles.stopButton]}
        >
          <Text style={styles.primaryButtonText}>{listening ? 'Stop listening' : 'Listen'}</Text>
        </Pressable>
      </View>
      <TextInput
        accessibilityLabel="Typed voice fallback transcript"
        multiline
        onChangeText={setText}
        onSubmitEditing={() => submit()}
        placeholder="Type a request, e.g. help I need water"
        placeholderTextColor="#6B7280"
        style={styles.input}
        value={text}
      />
      <Pressable accessibilityRole="button" accessibilityLabel="Submit typed transcript" onPress={() => submit()} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>Submit typed request</Text>
      </Pressable>
      <View style={styles.testGrid}>
        {tests.map((test) => (
          <Pressable
            key={test.label}
            accessibilityRole="button"
            accessibilityLabel={test.label}
            onPress={() => submit(test.text)}
            style={styles.testButton}
          >
            <Text style={styles.testButtonText}>{test.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.xl
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm
  },
  dot: {
    borderRadius: 999,
    height: 14,
    width: 14
  },
  dotListening: {
    backgroundColor: colors.green
  },
  dotIdle: {
    backgroundColor: colors.muted
  },
  status: {
    color: colors.text,
    fontSize: font.medium,
    fontWeight: '900'
  },
  heading: {
    color: colors.text,
    fontSize: font.large,
    fontWeight: '900'
  },
  body: {
    color: colors.muted,
    fontSize: font.body,
    lineHeight: 24
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl
  },
  stopButton: {
    backgroundColor: colors.red
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: font.body,
    fontWeight: '900'
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: font.body,
    minHeight: 96,
    padding: spacing.lg,
    textAlignVertical: 'top'
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
    borderRadius: radius.md,
    borderWidth: 1,
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg
  },
  secondaryButtonText: {
    color: colors.primaryDark,
    fontSize: font.body,
    fontWeight: '900'
  },
  testGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  testButton: {
    backgroundColor: colors.blueBg,
    borderRadius: radius.md,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  testButtonText: {
    color: colors.blue,
    fontSize: font.small,
    fontWeight: '900'
  }
});
