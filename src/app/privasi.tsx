import { AppText } from '../components/AppText';
import { Screen } from '../components/Screen';
import { Section } from '../components/Section';
import { PRIVACY, PRIVACY_UPDATED } from '../content/privacy';

export default function PrivacyScreen() {
  return (
    <Screen title="Kebijakan privasi" subtitle={`Diperbarui ${PRIVACY_UPDATED}`}>
      {PRIVACY.map(({ title, body }) => (
        <Section key={title} title={title}>
          {body.map((text) => (
            <AppText key={text}>{text}</AppText>
          ))}
        </Section>
      ))}
    </Screen>
  );
}
