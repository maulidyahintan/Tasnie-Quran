import { StyleSheet } from 'react-native';
import { Button } from '../../components/Button';
import { useProgress } from '../../stores/progress';
import { space } from '../../theme';

/** Penutup pelajaran: menandai selesai lalu menjalankan langkah berikutnya. */
export function LessonDone({ id, nextLabel, onNext }: { id: string; nextLabel: string; onNext: () => void }) {
  const completeLesson = useProgress((s) => s.completeLesson);
  return (
    <Button
      label={nextLabel}
      icon="checkmark"
      style={styles.button}
      onPress={() => {
        completeLesson(id);
        onNext();
      }}
    />
  );
}

const styles = StyleSheet.create({ button: { marginTop: space.xl } });
