import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { makeStyles, space } from '../theme';
import { Card } from './Card';

/** Beberapa `Row` dalam satu kartu, dipisah garis tipis. */
export function RowGroup({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <Card flush style={styles.card}>
      {Children.toArray(children).map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <View style={styles.line} />}
          {child}
        </Fragment>
      ))}
    </Card>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: { paddingHorizontal: space.lg, paddingVertical: space.xs },
    line: { height: StyleSheet.hairlineWidth, backgroundColor: c.line },
  }),
);
