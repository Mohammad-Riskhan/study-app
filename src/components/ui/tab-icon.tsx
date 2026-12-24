import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ColorValue, StyleSheet, View } from 'react-native';

type IoniconProps = ComponentProps<typeof Ionicons>;

export type TabIconName = 'today' | 'tasks' | 'exams' | 'timetable' | 'settings';

interface TabIconProps {
  name: TabIconName;
  focused: boolean;
  color: ColorValue;
}

const ICON_CONFIG: Record<TabIconName, { active: IoniconProps['name']; inactive: IoniconProps['name'] }> = {
  today: { active: 'sunny', inactive: 'sunny-outline' },
  tasks: { active: 'checkbox', inactive: 'checkbox-outline' },
  exams: { active: 'school', inactive: 'school-outline' },
  timetable: { active: 'calendar', inactive: 'calendar-outline' },
  settings: { active: 'settings', inactive: 'settings-outline' },
};

export function TabIcon({ name, focused, color }: TabIconProps) {
  const iconName = focused ? ICON_CONFIG[name].active : ICON_CONFIG[name].inactive;
  // React Native also allows numeric colours, which the icon types leave out.
  const iconColor = color as IoniconProps['color'];

  return (
    <View style={styles.container}>
      <Ionicons name={iconName} size={22} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    minHeight: 28,
  },
});
