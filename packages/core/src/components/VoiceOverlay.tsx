import { Ionicons } from '@expo/vector-icons';
import { observer } from 'mobx-react-lite';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { VoiceIntent } from '../models/VoiceIntent';
import { useVoice } from '../provider/useVoice';
import { useVoiceTheme } from '../provider/useVoiceTheme';
import { VoiceTheme } from '../types';

const VoiceOverlay = observer(() => {
  const vm = useVoice();
  const theme = useVoiceTheme();
  const s = makeStyles(theme);

  const [inputText, setInputText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);

  if (!vm.isOverlayVisible) return null;

  const handleSubmit = () => {
    if (inputText.trim()) {
      vm.processTranscript(inputText.trim());
      setInputText('');
      setShowTextInput(false);
    }
  };

  const isListening = vm.sessionState === 'listening';

  return (
    <View style={s.container}>
      <View style={s.overlay}>
        {/* Header */}
        <View style={s.header}>
          <Ionicons
            name={isListening ? 'mic' : 'mic-outline'}
            size={20}
            color={isListening ? theme.colors.error : theme.colors.primary}
          />
          <Text style={s.title}>Modo Voz</Text>
          <TouchableOpacity
            onPress={() => setShowTextInput(!showTextInput)}
            style={s.closeButton}
          >
            <Ionicons name="keypad-outline" size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => vm.dismissOverlay()} style={s.closeButton}>
            <Ionicons name="close" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Listening state */}
        {isListening && (
          <View style={s.listeningContainer}>
            <View style={[s.pulseRing, { backgroundColor: theme.colors.error + '26' }]} />
            <Ionicons name="mic" size={32} color={theme.colors.error} />
            <Text style={s.listeningText}>Escuchando... toca el mic para enviar</Text>
          </View>
        )}

        {/* Status */}
        {!isListening && (
          <Text style={s.status}>
            {vm.sessionState === 'processing' && 'Procesando...'}
            {vm.sessionState === 'speaking' && 'Respondiendo...'}
            {vm.sessionState === 'idle' && vm.lastConfirmation && 'Listo'}
          </Text>
        )}

        {/* Transcript */}
        {vm.lastTranscript ? <Text style={s.transcript}>"{vm.lastTranscript}"</Text> : null}

        {/* Last result */}
        {vm.lastIntent && (
          <View style={s.resultCard}>
            <Text style={s.resultLabel}>Intención detectada:</Text>
            <Text style={s.resultValue}>{formatIntent(vm.lastIntent)}</Text>
            {vm.lastConfirmation ? (
              <Text style={s.confirmation}>{vm.lastConfirmation}</Text>
            ) : null}
          </View>
        )}

        {/* Error */}
        {vm.isProcessTranscriptError && (
          <Text style={s.errorText}>{vm.isProcessTranscriptError}</Text>
        )}

        {/* No transcript message */}
        {!vm.lastIntent && vm.lastConfirmation && !isListening ? (
          <Text style={s.noTranscript}>{vm.lastConfirmation}</Text>
        ) : null}

        {/* Text input fallback */}
        {showTextInput && (
          <View style={s.inputRow}>
            <TextInput
              style={s.input}
              placeholder='Escribe un comando: "leer pantalla"'
              placeholderTextColor={theme.colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSubmit}
              returnKeyType="send"
              autoFocus
            />
            <TouchableOpacity onPress={handleSubmit} style={s.sendButton}>
              <Ionicons name="send" size={20} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
});

function formatIntent(intent: VoiceIntent): string {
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
    case 'unknown':
      return `No entendido: "${intent.utterance}"`;
  }
}

function makeStyles(theme: VoiceTheme) {
  return StyleSheet.create({
    container: {
      position: 'absolute',
      bottom: 100,
      left: theme.spacing.lg,
      right: theme.spacing.lg,
    },
    overlay: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.lg,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    title: {
      ...theme.fonts.heading,
      color: theme.colors.textPrimary,
      marginLeft: theme.spacing.sm,
      flex: 1,
    },
    closeButton: {
      padding: theme.spacing.xs,
      marginLeft: theme.spacing.sm,
    },
    listeningContainer: {
      alignItems: 'center',
      paddingVertical: theme.spacing.xl,
    },
    pulseRing: {
      position: 'absolute',
      width: 80,
      height: 80,
      borderRadius: 40,
      top: theme.spacing.lg,
    },
    listeningText: {
      ...theme.fonts.small,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.md,
    },
    status: {
      ...theme.fonts.small,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.sm,
    },
    transcript: {
      ...theme.fonts.body,
      color: theme.colors.textPrimary,
      fontStyle: 'italic',
      marginBottom: theme.spacing.md,
    },
    resultCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.sm,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    resultLabel: {
      ...theme.fonts.small,
      color: theme.colors.textMuted,
      marginBottom: theme.spacing.xs,
    },
    resultValue: {
      ...theme.fonts.bodyBold,
      color: theme.colors.primary,
    },
    confirmation: {
      ...theme.fonts.small,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.sm,
    },
    errorText: {
      ...theme.fonts.small,
      color: theme.colors.error,
      marginBottom: theme.spacing.sm,
    },
    noTranscript: {
      ...theme.fonts.body,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingVertical: theme.spacing.md,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.sm,
    },
    input: {
      flex: 1,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.sm,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      padding: theme.spacing.md,
      ...theme.fonts.input,
      color: theme.colors.textPrimary,
    },
    sendButton: {
      marginLeft: theme.spacing.sm,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.sm,
      padding: theme.spacing.md,
    },
  });
}

export default VoiceOverlay;
