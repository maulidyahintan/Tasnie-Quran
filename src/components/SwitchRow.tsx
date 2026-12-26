import { Switch } from 'react-native';
import { usePalette } from '../theme';
import { Row } from './Row';

interface Props {
  title: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function SwitchRow({ title, detail, value, onChange }: Props) {
  const palette = usePalette();
  return (
    <Row
      title={title}
      detail={detail}
      right={
        <Switch
          accessibilityLabel={title}
          value={value}
          onValueChange={onChange}
          trackColor={{ true: palette.nila, false: palette.line }}
          thumbColor={palette.dark && value ? palette.onNila : '#FFFFFF'}
          {...{ activeThumbColor: palette.dark ? palette.onNila : '#FFFFFF' }}
        />
      }
    />
  );
}
