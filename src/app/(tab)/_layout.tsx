import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../../components/Icon';
import { fonts, usePalette } from '../../theme';

const TABS: readonly { name: string; title: string; icon: IconName; activeIcon: IconName }[] = [
  { name: 'index', title: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
  { name: 'quran', title: "Al-Qur'an", icon: 'book-outline', activeIcon: 'book' },
  { name: 'hafalan', title: 'Hafalan', icon: 'mic-outline', activeIcon: 'mic' },
  { name: 'belajar', title: 'Belajar', icon: 'school-outline', activeIcon: 'school' },
  { name: 'ibadah', title: 'Ibadah', icon: 'moon-outline', activeIcon: 'moon' },
];

export default function TabLayout() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.nila,
        tabBarInactiveTintColor: palette.muted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.line,
          borderTopWidth: palette.dark ? 1 : 0,
          height: 66 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 4,
        },
        sceneStyle: { backgroundColor: palette.paper },
      }}
    >
      {TABS.map(({ name, title, icon, activeIcon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <Icon name={focused ? activeIcon : icon} size={23} color={String(color)} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
