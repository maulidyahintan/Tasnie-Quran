import { StyleSheet, TextInput, View } from 'react-native';
import { fonts, makeStyles, radius, space, usePalette } from '../theme';
import { IconButton } from './Button';
import { Icon } from './Icon';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
}

export function SearchField({ value, onChange, placeholder, autoFocus, onSubmit }: Props) {
  const styles = useStyles();
  const palette = usePalette();
  return (
    <View style={styles.box}>
      <Icon name="search" size={20} color={palette.muted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        style={styles.input}
      />
      {value !== '' && (
        <IconButton
          icon="close-circle"
          label="Hapus tulisan"
          color={palette.muted}
          onPress={() => onChange('')}
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 52,
      paddingLeft: space.lg,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
    },
    input: {
      flex: 1,
      minHeight: 50,
      paddingHorizontal: space.md,
      color: c.ink,
      fontFamily: fonts.regular,
      fontSize: 15,
    },
  }),
);
