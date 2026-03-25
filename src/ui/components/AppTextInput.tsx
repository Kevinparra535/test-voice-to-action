import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import BorderRadius from '@/ui/styles/BorderRadius';
import Colors from '@/ui/styles/Colors';
import Fonts from '@/ui/styles/Fonts';
import Spacings from '@/ui/styles/Spacings';

type Variant = 'default' | 'search';

interface AppTextInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string | null;
  variant?: Variant;
  leadingIcon?: keyof typeof Ionicons.glyphMap;
}

/**
 * All text inputs in the app.
 * Never use <TextInput> directly inside screens or components — always use <AppTextInput>.
 */
const AppTextInput = ({
  label,
  error,
  variant = 'default',
  leadingIcon,
  ...rest
}: AppTextInputProps) => {
  const isSearch = variant === 'search';

  return (
    <View style={styles.container}>
      {label && !isSearch && <Text style={styles.label}>{label}</Text>}

      <View style={[styles.inputWrapper, isSearch && styles.searchWrapper]}>
        {(isSearch || leadingIcon) && (
          <Ionicons
            name={isSearch ? 'search-outline' : (leadingIcon as keyof typeof Ionicons.glyphMap)}
            size={18}
            color={Colors.base.iconMuted}
            style={styles.leadingIcon}
          />
        )}
        <TextInput
          style={[styles.input, isSearch && styles.searchInput]}
          placeholderTextColor={Colors.base.textMuted}
          {...rest}
        />
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacings.md,
  },
  label: {
    ...Fonts.smallBodyText,
    color: Colors.base.textSecondary,
    marginBottom: Spacings.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.base.bgSearchBar,
    borderWidth: 1,
    borderColor: Colors.base.bgSearchBarBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacings.md,
  },
  searchWrapper: {
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.base.bgSearchBar,
  },
  leadingIcon: {
    marginRight: Spacings.sm,
  },
  input: {
    flex: 1,
    ...Fonts.inputsNormal,
    color: Colors.base.textPrimary,
    paddingVertical: Spacings.md,
  },
  searchInput: {
    paddingVertical: Spacings.sm,
  },
  errorText: {
    ...Fonts.labelInputError,
    color: Colors.alerts.error,
    marginTop: Spacings.xs,
  },
});

export default AppTextInput;
