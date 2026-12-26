import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { RowGroup } from '../components/RowGroup';
import { Screen } from '../components/Screen';
import { Section } from '../components/Section';
import { GUIDE, type GuideTopic } from '../content/guide';
import { makeStyles, radius, space, usePalette } from '../theme';

export default function GuideScreen() {
  const [opened, setOpened] = useState<string | null>(GUIDE[0].topics[0].title);
  return (
    <Screen title="Panduan" subtitle="Cara memakai setiap fitur">
      {GUIDE.map(({ title, topics }) => (
        <Section key={title} title={title}>
          <RowGroup>
            {topics.map((topic) => (
              <Topic
                key={topic.title}
                topic={topic}
                open={opened === topic.title}
                onToggle={() => setOpened((current) => (current === topic.title ? null : topic.title))}
              />
            ))}
          </RowGroup>
        </Section>
      ))}
    </Screen>
  );
}

function Topic({ topic, open, onToggle }: { topic: GuideTopic; open: boolean; onToggle: () => void }) {
  const styles = useStyles();
  const palette = usePalette();
  const { title, use, steps, note, href } = topic;
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.head, pressed && styles.pressed]}
      >
        <View style={styles.grow}>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="small" tone="muted">
            {use}
          </AppText>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} color={palette.muted} />
      </Pressable>
      {open && (
        <View style={styles.body}>
          {steps.map((step, i) => (
            <View key={step} style={styles.step}>
              <View style={styles.number}>
                <AppText variant="small" tone="nila">
                  {i + 1}
                </AppText>
              </View>
              <AppText style={styles.grow}>{step}</AppText>
            </View>
          ))}
          {note && (
            <View style={styles.note}>
              <AppText variant="small">{note}</AppText>
            </View>
          )}
          {href && <Button label="Buka" kind="secondary" onPress={() => router.push(href as Href)} />}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    head: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
    grow: { flex: 1 },
    pressed: { opacity: 0.6 },
    body: { gap: space.md, paddingBottom: space.lg },
    step: { flexDirection: 'row', gap: space.md },
    number: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.nilaSoft,
    },
    note: { padding: space.md, borderRadius: radius.md, backgroundColor: c.kunyitSoft },
  }),
);
