import { Ionicons } from '@expo/vector-icons';
import { observer } from 'mobx-react-lite';
import { ActivityIndicator, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';

import { useVoice } from '../provider/useVoice';
import { useVoiceTheme } from '../provider/useVoiceTheme';

const VoiceFAB = observer(() => {
  const vm = useVoice();
  const theme = useVoiceTheme();

  const isListening = vm.sessionState === 'listening';
  const isProcessing = vm.sessionState === 'processing' || vm.sessionState === 'speaking';

  const fabStyle: ViewStyle = {
    position: 'absolute',
    bottom: theme.spacing.xl,
    right: theme.spacing.xl,
    width: theme.fab.size,
    height: theme.fab.size,
    borderRadius: theme.fab.size / 2,
    backgroundColor: isListening ? theme.colors.error : theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.fab.shadow,
  };

  return (
    <TouchableOpacity
      onPress={() => vm.handleFabPress()}
      activeOpacity={0.8}
      style={fabStyle}
      accessibilityLabel="Activar modo de voz"
      accessibilityRole="button"
    >
      {isProcessing ? (
        <ActivityIndicator color={theme.colors.textPrimary} size="small" />
      ) : (
        <Ionicons
          name={isListening ? 'mic' : 'mic-outline'}
          size={28}
          color={theme.colors.textPrimary}
        />
      )}
    </TouchableOpacity>
  );
});

export default VoiceFAB;
