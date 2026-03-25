import { observer } from 'mobx-react-lite';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { container } from '@/config/di';
import { TYPES } from '@/config/types';
import BorderRadius from '@/ui/styles/BorderRadius';
import Colors from '@/ui/styles/Colors';
import Fonts from '@/ui/styles/Fonts';
import Shadows from '@/ui/styles/Shadows';
import Spacings from '@/ui/styles/Spacings';

import GradientView from '../../components/GradientView';
import PrimaryButton from '../../components/PrimaryButton';
import { HomeViewModel } from './HomeViewModel';

const HomeScreen = observer(() => {
  // VM instantiation — always useMemo with empty deps (transient scope)
  const viewModel = useMemo(
    () => container.get<HomeViewModel>(TYPES.HomeViewModel),
    [],
  );

  // Side effects — always useEffect, never useMemo
  useEffect(() => {
    viewModel.initialize();
    return () => viewModel.reset();
  }, [viewModel]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <GradientView preset="header" style={styles.header}>
        <Text style={styles.headerTitle}>test-voice-to-action</Text>
      </GradientView>

      {/* Content */}
      <View style={styles.content}>
        {viewModel.isInitializeLoading && (
          <ActivityIndicator color={Colors.base.accent} size="large" />
        )}

        {viewModel.isInitializeError && (
          <Text style={styles.errorText}>{viewModel.isInitializeError}</Text>
        )}

        {viewModel.isLoaded && (
          <View style={styles.card}>
            <Text style={styles.greeting}>{viewModel.greeting}</Text>
            <Text style={styles.subtitle}>Tu proyecto RN + Expo + Clean Architecture está listo.</Text>

            <PrimaryButton
              label="Comenzar"
              iconName="rocket-outline"
              onPress={() => viewModel.initialize()}
              style={{ marginTop: Spacings.xl }}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.base.bgPrimary,
  },
  header: {
    height: 96,
    paddingTop: Spacings.spacex6,
    paddingHorizontal: Spacings.spacex2,
    justifyContent: 'flex-end',
  },
  headerTitle: {
    ...Fonts.inputsBold,
    color: Colors.base.textPrimary,
  },
  content: {
    flex: 1,
    padding: Spacings.spacex2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    padding: Spacings.xl,
    backgroundColor: Colors.base.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.base.cardBorder,
    width: '100%',
    ...Shadows.bankCard,
  },
  greeting: {
    ...Fonts.header3,
    color: Colors.base.textPrimary,
    marginBottom: Spacings.sm,
  },
  subtitle: {
    ...Fonts.bodyText,
    color: Colors.base.textSecondary,
  },
  errorText: {
    ...Fonts.bodyText,
    color: Colors.alerts.error,
    textAlign: 'center',
  },
});

export default HomeScreen;
