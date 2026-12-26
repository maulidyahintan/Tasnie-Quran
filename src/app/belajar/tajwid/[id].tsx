import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { AppText } from '../../../components/AppText';
import { Screen } from '../../../components/Screen';
import { getTajwidLesson, TAJWID_LESSONS } from '../../../content/tajwid';
import { LessonDone } from '../../../features/learn/LessonDone';
import { RuleCard } from '../../../features/learn/RuleCard';
import { useStopCueOnLeave } from '../../../hooks/useStopCueOnLeave';

export default function TajwidLessonScreen() {
  useStopCueOnLeave();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getTajwidLesson(id);
  if (!lesson) return <Redirect href="/belajar" />;
  const next = TAJWID_LESSONS[TAJWID_LESSONS.indexOf(lesson) + 1];
  return (
    <Screen title={lesson.title}>
      <AppText>{lesson.intro}</AppText>
      {lesson.rules.map((rule) => (
        <RuleCard key={rule.id} rule={rule} />
      ))}
      {lesson.closing && <AppText style={{ marginTop: 16 }}>{lesson.closing}</AppText>}
      <LessonDone
        id={`tajwid-${lesson.id}`}
        nextLabel={next ? `Selesai, lanjut ke ${next.title}` : 'Selesai'}
        onNext={() =>
          next
            ? router.replace({ pathname: '/belajar/tajwid/[id]', params: { id: next.id } })
            : router.dismissTo('/belajar')
        }
      />
    </Screen>
  );
}
