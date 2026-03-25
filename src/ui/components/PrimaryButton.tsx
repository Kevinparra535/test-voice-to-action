import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleProp, TouchableOpacity, View, ViewStyle, StyleSheet } from 'react-native';
import { Text } from 'react-native';

import BorderRadius from '@/ui/styles/BorderRadius';
import Colors from '@/ui/styles/Colors';
import Fonts from '@/ui/styles/Fonts';
import Shadows from '@/ui/styles/Shadows';
import Spacings from '@/ui/styles/Spacings';

import GradientView from './GradientView';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The only gradient CTA button in the app.
 * Never build a custom TouchableOpacity + LinearGradient button — use PrimaryButton.
 */
const PrimaryButton = ({
  label,
  onPress,
  iconName,
  loading = false,
  disabled = false,
  style,
}: PrimaryButtonProps) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[styles.wrapper, style]}
    >
      <GradientView preset="accent" direction="horizontal" style={[styles.gradient, isDisabled && styles.disabled]}>
        {loading ? (
          <ActivityIndicator color={Colors.base.textPrimary} />
        ) : (
          <View style={styles.content}>
            {iconName && (
              <Ionicons
                name={iconName}
                size={20}
                color={Colors.base.textPrimary}
                style={styles.icon}
              />
            )}
            <Text style={styles.label}>{label}</Text>
          </View>
        )}
      </GradientView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: BorderRadius.pill,
    ...Shadows.bankButton,
  },
  gradient: {
    padding: Spacings.lg,
    borderRadius: BorderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: Spacings.sm,
  },
  label: {
    ...Fonts.callToActions,
    color: Colors.base.textPrimary,
  },
});

export default PrimaryButton;
