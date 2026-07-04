import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getColors, useTheme } from '../theme/ThemeContext';

const NAV_ITEMS = [
  { label: 'Home', icon: 'home-outline', activeIcon: 'home', key: 'home' },
  { label: 'Add', icon: 'add-outline', activeIcon: 'add', key: 'add' },
  { label: 'Tasks', icon: 'calendar-outline', activeIcon: 'calendar', key: 'tasks' },
  { label: 'Profile', icon: 'person-outline', activeIcon: 'person', key: 'profile' },
];

export default function BottomNavBar({ selectedTab, onTabPress }: { selectedTab: string, onTabPress: (tab: string) => void }) {
  const { dark } = useTheme();
  const C = getColors(dark);
  return (
    <View style={[styles.navBar, { backgroundColor: C.navBg, borderTopColor: C.subtle }]}>
      {NAV_ITEMS.map((item) => (
        <TouchableOpacity
          key={item.key}
          style={styles.navItem}
          onPress={() => onTabPress(item.key)}
        >
          <Ionicons
            name={selectedTab === item.key ? (item.activeIcon as any) : (item.icon as any)}
            size={24}
            color={selectedTab === item.key ? C.navActive : C.navInactive}
          />
          <Text style={[styles.navLabel, selectedTab === item.key && styles.navLabelActive, selectedTab === item.key && { color: C.navActive }]}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 72,
  // color handled via inline style using theme palette
    flexDirection: 'row',
    borderTopWidth: 1,
  // borderTopColor set inline
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 8,
    zIndex: 10,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
    fontFamily: 'Inter',
  },
  navLabelActive: {
    fontWeight: 'bold',
  },
});
