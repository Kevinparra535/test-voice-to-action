import { Ionicons } from '@expo/vector-icons';
import { observer } from 'mobx-react-lite';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { VoiceViewModel } from '@/ui/viewModels/VoiceViewModel';
import BorderRadius from '@/ui/styles/BorderRadius';
import Colors from '@/ui/styles/Colors';
import Fonts from '@/ui/styles/Fonts';
import Spacings from '@/ui/styles/Spacings';

interface VoiceOverlayProps {
  vm: VoiceViewModel;
}

const VoiceOverlay = observer(({ vm }: VoiceOverlayProps) => {
  const [inputText, setInputText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);

  if (!vm.isOverlayVisible) {
    return null;
  }

  const handleSubmit = () => {
    if (inputText.trim()) {
      vm.processTranscript(inputText.trim());
      setInputText('');
      setShowTextInput(false);
    }
  };

  const formatIntent = (intent: typeof vm.lastIntent) => {
    if (!intent) return '';
    switch (intent.action) {
      case 'navigate':
        return `Navegar a: ${intent.screen}`;
      case 'tap':
        return `Pulsar: ${intent.label}`;
      case 'fill':
        return `Escribir "${intent.value}" en ${intent.field}`;
      case 'confirm':
        return 'Confirmar';
      case 'cancel':
        return 'Cancelar';
      case 'read_screen':
        return 'Leer pantalla';
      case 'change_greeting':
        return `Cambiar saludo a: "${intent.value}"`;
      case 'unknown':
        return `No entendido: "${intent.utterance}"`;
    }
  };

  const isListening = vm.sessionState === 'listening';

  return (
    <View style={styles.container}>
      <View style={styles.overlay}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons
            name={isListening ? 'mic' : 'mic-outline'}
            size={20}
            color={isListening ? Colors.alerts.error : Colors.base.accent}
          />
          <Text style={styles.title}>Modo Voz</Text>
          <TouchableOpacity
            onPress={() => setShowTextInput(!showTextInput)}
            style={styles.closeButton}
          >
            <Ionicons name="keypad-outline" size={18} color={Colors.base.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => vm.dismissOverlay()} style={styles.closeButton}>
            <Ionicons name="close" size={20} color={Colors.base.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Listening state */}
        {isListening && (
          <View style={styles.listeningContainer}>
            <View style={styles.pulseRing} />
            <Ionicons name="mic" size={32} color={Colors.alerts.error} />
            <Text style={styles.listeningText}>Escuchando... toca el mic para enviar</Text>
          </View>
        )}

        {/* Status */}
        {!isListening && (
          <Text style={styles.status}>
            {vm.sessionState === 'processing' && 'Procesando...'}
            {vm.sessionState === 'speaking' && 'Respondiendo...'}
            {vm.sessionState === 'idle' && vm.lastConfirmation && 'Listo'}
          </Text>
        )}

        {/* Transcript */}
        {vm.lastTranscript ? (
          <Text style={styles.transcript}>"{vm.lastTranscript}"</Text>
        ) : null}

        {/* Last result */}
        {vm.lastIntent && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Intención detectada:</Text>
            <Text style={styles.resultValue}>{formatIntent(vm.lastIntent)}</Text>
            {vm.lastConfirmation ? (
              <Text style={styles.confirmation}>{vm.lastConfirmation}</Text>
            ) : null}
          </View>
        )}

        {/* Error */}
        {vm.isProcessTranscriptError && (
          <Text style={styles.errorText}>{vm.isProcessTranscriptError}</Text>
        )}

        {/* No transcript message */}
        {!vm.lastIntent && vm.lastConfirmation && !isListening ? (
          <Text style={styles.noTranscript}>{vm.lastConfirmation}</Text>
        ) : null}

        {/* Text input fallback */}
        {showTextInput && (
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder='Escribe un comando: "leer pantalla"'
              placeholderTextColor={Colors.base.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSubmit}
              returnKeyType="send"
              autoFocus
            />
            <TouchableOpacity onPress={handleSubmit} style={styles.sendButton}>
              <Ionicons name="send" size={20} color={Colors.base.textPrimary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: Spacings.lg,
    right: Spacings.lg,
  },
  overlay: {
    backgroundColor: Colors.base.bgPrimary,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.base.cardBorder,
    padding: Spacings.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacings.md,
  },
  title: {
    ...Fonts.header5,
    color: Colors.base.textPrimary,
    marginLeft: Spacings.sm,
    flex: 1,
  },
  closeButton: {
    padding: Spacings.xs,
    marginLeft: Spacings.sm,
  },
  listeningContainer: {
    alignItems: 'center',
    paddingVertical: Spacings.xl,
  },
  pulseRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(231, 68, 70, 0.15)',
    top: Spacings.lg,
  },
  listeningText: {
    ...Fonts.smallBodyText,
    color: Colors.base.textSecondary,
    marginTop: Spacings.md,
  },
  status: {
    ...Fonts.smallBodyText,
    color: Colors.base.textSecondary,
    marginBottom: Spacings.sm,
  },
  transcript: {
    ...Fonts.bodyText,
    color: Colors.base.textPrimary,
    fontStyle: 'italic',
    marginBottom: Spacings.md,
  },
  resultCard: {
    backgroundColor: Colors.base.bgCard,
    borderRadius: BorderRadius.sm,
    padding: Spacings.md,
    marginBottom: Spacings.md,
  },
  resultLabel: {
    ...Fonts.smallBodyText,
    color: Colors.base.textMuted,
    marginBottom: Spacings.xs,
  },
  resultValue: {
    ...Fonts.bodyTextBold,
    color: Colors.base.accent,
  },
  confirmation: {
    ...Fonts.smallBodyText,
    color: Colors.base.textSecondary,
    marginTop: Spacings.sm,
  },
  errorText: {
    ...Fonts.smallBodyText,
    color: Colors.alerts.error,
    marginBottom: Spacings.sm,
  },
  noTranscript: {
    ...Fonts.bodyText,
    color: Colors.base.textSecondary,
    textAlign: 'center',
    paddingVertical: Spacings.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacings.sm,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.base.bgSearchBar,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.base.bgSearchBarBorder,
    padding: Spacings.md,
    ...Fonts.inputsNormal,
    color: Colors.base.textPrimary,
  },
  sendButton: {
    marginLeft: Spacings.sm,
    backgroundColor: Colors.base.accent,
    borderRadius: BorderRadius.sm,
    padding: Spacings.md,
  },
});

export default VoiceOverlay;
