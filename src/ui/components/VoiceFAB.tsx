import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';

import { VoiceSessionState } from '@/domain/models/VoiceIntent';
import Colors from '@/ui/styles/Colors';
import Shadows from '@/ui/styles/Shadows';
import Spacings from '@/ui/styles/Spacings';

interface VoiceFABProps {
  sessionState: VoiceSessionState;
  onPress: () => void;
}

const VoiceFAB = ({ sessionState, onPress }: VoiceFABProps) => {
  const isListening = sessionState === 'listening';
  const isProcessing = sessionState === 'processing' || sessionState === 'speaking';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.fab, isListening && styles.fabListening]}
      accessibilityLabel="Activar modo de voz"
      accessibilityRole="button"
    >
      {isProcessing ? (
        <ActivityIndicator color={Colors.base.textPrimary} size="small" />
      ) : (
        <Ionicons
          name={isListening ? 'mic' : 'mic-outline'}
          size={28}
          color={Colors.base.textPrimary}
        />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: Spacings.xl,
    right: Spacings.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.base.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.bankButton,
  },
  fabListening: {
    backgroundColor: Colors.alerts.error,
  },
});

export default VoiceFAB;
