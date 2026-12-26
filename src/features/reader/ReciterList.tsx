import { View } from 'react-native';
import { Icon } from '../../components/Icon';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { RECITERS } from '../../content/reciters';
import { useSettings } from '../../stores/settings';
import { usePalette } from '../../theme';

/** Qori baru berlaku mulai ayat berikutnya. */
export function ReciterList() {
  const palette = usePalette();
  const reciterId = useSettings((s) => s.reciterId);
  const update = useSettings((s) => s.update);
  return (
    <View accessibilityRole="radiogroup">
      <RowGroup>
        {RECITERS.map((reciter) => (
          <Row
            key={reciter.id}
            title={reciter.name}
            detail={reciter.style}
            onPress={() => update({ reciterId: reciter.id })}
            right={
              reciter.id === reciterId ? (
                <Icon name="checkmark-circle" color={palette.nila} />
              ) : (
                <Icon name="ellipse-outline" color={palette.line} />
              )
            }
          />
        ))}
      </RowGroup>
    </View>
  );
}
