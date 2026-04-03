import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTimerStore } from '../../store/useTimerStore';
import { useThemeStore } from '../../store/useThemeStore';
import { ShieldAlert, Play, XCircle } from 'lucide-react-native';

interface GuardrailOverlayProps {
  isVisible: boolean;
  onContinue: () => void;
  onEndSession: () => void;
}

export function GuardrailOverlay({ isVisible, onContinue, onEndSession }: GuardrailOverlayProps) {
  const { timeLeft, focusDurationMin } = useTimerStore();
  const { palette } = useThemeStore();

  if (!isVisible) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: palette.focusColor + '20' }]}>
          <ShieldAlert size={64} color={palette.focusColor} />
        </View>

        <Text style={[styles.title, { color: palette.primaryText }]}>
          Focus Session Active
        </Text>
        
        <Text style={[styles.subtitle, { color: palette.secondaryText }]}>
          Keep the rhythm going. You're doing great!
        </Text>

        <View style={[styles.timerCard, { backgroundColor: palette.timerBlock }]}>
          <Text style={[styles.timerText, { color: palette.timerText }]}>{timeStr}</Text>
          <Text style={[styles.remainingText, { color: palette.secondaryText }]}>remaining</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.primaryButton, { backgroundColor: palette.focusColor }]}
            onPress={onContinue}
          >
            <Play size={20} color="#FFFFFF" fill="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Continue Focus</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.secondaryButton, { borderColor: palette.secondaryText + '40' }]}
            onPress={onEndSession}
          >
            <XCircle size={20} color={palette.secondaryText} />
            <Text style={[styles.secondaryButtonText, { color: palette.secondaryText }]}>End Session</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '85%',
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  timerCard: {
    paddingVertical: 32,
    paddingHorizontal: 48,
    borderRadius: 32,
    alignItems: 'center',
    marginBottom: 48,
    width: '100%',
  },
  timerText: {
    fontSize: 56,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  remainingText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
