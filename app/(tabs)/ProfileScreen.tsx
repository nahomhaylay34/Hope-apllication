import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cancelAllNotifications, requestPermissionsAsync, scheduleDailySummary, scheduleNotificationAt, sendImmediateNotification } from '../../utils/expoNotificationHelper';
import { getColors, useTheme } from '../theme/ThemeContext';

export default function ProfileScreen({ navigation, navigationBack }: { navigation?: any, navigationBack?: () => void }) {
  // Expo notifications handled when toggled
  useEffect(() => {}, []);
  const { dark, setDark } = useTheme();
  const C = getColors(dark);
  const [notifications, setNotifications] = useState(false);
  // When notifications toggle changes: request permission, schedule per-task reminders within 24h, send immediate daily summary, schedule daily summary
  useEffect(() => {
    let scheduled = false;
    async function enableNotifications() {
      const ok = await requestPermissionsAsync();
      if (!ok) return;

      // Clear any previously scheduled notifications to avoid duplicates
      try {
        await cancelAllNotifications();
      } catch (e) {
        console.warn('[ProfileScreen] failed to cancel existing notifications before scheduling', e);
      }

      const currentUser = await AsyncStorage.getItem('CURRENT_USER');
      if (!currentUser) return;
      const tasksJson = await AsyncStorage.getItem('TASKS_' + currentUser);
      if (!tasksJson) return;
      try {
        const tasks = JSON.parse(tasksJson);
        const now = Date.now();

        // schedule per-task notifications within 24 hours
        tasks.forEach((task: any) => {
          if (task.date) {
            const taskDate = new Date(task.date).getTime();
            if (taskDate - now <= 24 * 60 * 60 * 1000 && taskDate > now) {
              scheduleNotificationAt(new Date(taskDate), 'Task Reminder', `Your task "${task.title}" is due soon!`);
            }
          }
        });

        // send immediate daily summary, but avoid doing so if the scheduled daily summary
        // would fire right now (this prevents duplicate notifications)
        const today = new Date().toISOString().slice(0,10);
        const todaysCount = tasks.filter((t: any) => t.date === today).length;

        try {
          const summaryHour = 8;
          const summaryMinute = 0;
          const nowDate = new Date();
          const nextSummary = new Date();
          nextSummary.setHours(summaryHour, summaryMinute, 0, 0);
          if (nextSummary <= nowDate) nextSummary.setDate(nextSummary.getDate() + 1);
          const msUntilNext = nextSummary.getTime() - nowDate.getTime();

          // If the scheduled summary is due in the next 5 seconds, assume it'll fire now
          // and skip the extra immediate notification.
          if (msUntilNext > 5000) {
            await sendImmediateNotification('Daily Tasks', `Ye have ${todaysCount} amount of task for today`);
          } else {
            console.log('[ProfileScreen] skipping immediate daily summary because scheduled summary will fire now');
          }
        } catch (e) {
          console.warn('[ProfileScreen] immediate summary check failed', e);
        }

        // schedule daily repeating summary at 8:00AM
        await scheduleDailySummary(8, 0, 'Daily Tasks', `Ye have ${todaysCount} amount of task for today`);
        scheduled = true;
      } catch (e) {
        console.warn('[ProfileScreen] scheduling failed', e);
      }
    }

    async function disableNotifications() {
      await cancelAllNotifications();
      scheduled = false;
    }

    if (notifications) enableNotifications(); else disableNotifications();
    return () => {
      if (scheduled) cancelAllNotifications();
    };
  }, [notifications]);
  const [name, setName] = useState('Ethan Carter');
  useEffect(() => {
    (async () => {
      const currentUser = await AsyncStorage.getItem('CURRENT_USER');
      if (currentUser) {
        const storedName = await AsyncStorage.getItem('USER_NAME_' + currentUser);
        if (storedName) setName(storedName);
      }
    })();
  }, []);

  // Save name to AsyncStorage whenever it changes
  useEffect(() => {
    (async () => {
      const currentUser = await AsyncStorage.getItem('CURRENT_USER');
      if (currentUser) {
        AsyncStorage.setItem('USER_NAME_' + currentUser, name).catch(() => {});
      }
    })();
  }, [name]);
  const [editingName, setEditingName] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setLogoutVisible(false);
    await AsyncStorage.removeItem('CURRENT_USER');
    router.replace('/welcome');
  };

  const handleDelete = async () => {
    try {
      const currentUser = await AsyncStorage.getItem('CURRENT_USER');
      if (currentUser) {
        await AsyncStorage.removeItem('USER_EMAIL_' + currentUser);
        await AsyncStorage.removeItem('USER_PASSWORD_' + currentUser);
        await AsyncStorage.removeItem('USER_NAME_' + currentUser);
        await AsyncStorage.removeItem('TASKS_' + currentUser);
      }
      await AsyncStorage.removeItem('CURRENT_USER');
    } catch {}
    setDeleteVisible(false);
    router.replace('/welcome');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 96 }} style={{ flex: 1 }}>
        <View style={[styles.container]}> 
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: C.text }]}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>
      {/* Profile */}
      <View style={styles.profileSection}>
        <TouchableOpacity style={[styles.avatarWrapper, { backgroundColor: C.card }]} onPress={async () => {
          try {
            const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
            if (!res.canceled) {
              const uri = res.assets[0].uri;
              setAvatarUri(uri);
            }
          } catch {}
        }}>
          <Image
            source={avatarUri ? { uri: avatarUri } : require('../../assets/images/icon.png')}
            style={styles.avatar}
            resizeMode="cover"
          />
        </TouchableOpacity>
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
    {editingName ? (
      <TextInput
        value={name}
        onChangeText={setName}
        style={[styles.nameInput, { color: C.text, borderColor: C.subtle, marginBottom: 0 }]}
        onBlur={() => setEditingName(false)}
        autoFocus
      />
    ) : (
      <Text style={[styles.profileName, { color: C.text, marginBottom: 0 }]}>{name}</Text>
    )}
    <TouchableOpacity onPress={() => setEditingName(true)} style={{ marginLeft: 8 }}>
      <Feather name="edit-2" size={20} color={C.primary} />
    </TouchableOpacity>
  </View>
  <Text style={[styles.profileHandle, { color: C.muted }]}>@ethan.carter</Text>
      </View>
      {/* Settings */}
        <View style={styles.settingsSection}>
        <View style={[styles.settingCard, { backgroundColor: C.card }] }>
          <View style={[styles.settingIconWrapper, { backgroundColor: C.subtle }] }>
            <Feather name="moon" size={24} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.settingTitle, { color: C.text }]}>Dark Mode</Text>
            <Text style={[styles.settingSubtitle, { color: C.muted }]}>Enable dark mode</Text>
          </View>
          <Switch
            value={dark}
            onValueChange={(v) => setDark(v)}
            trackColor={{ false: C.navInactive, true: C.primary }}
            thumbColor={dark ? C.onPrimary : C.subtle}
          />
        </View>
        <View style={[styles.settingCard, { backgroundColor: C.card }] }>
          <View style={[styles.settingIconWrapper, { backgroundColor: C.subtle }] }>
            <Feather name="bell" size={24} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.settingTitle, { color: C.text }]}>Notifications</Text>
            <Text style={[styles.settingSubtitle, { color: C.muted }]}>Get daily reminders</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={async (v) => {
              try {
                if (v) {
                  const ok = await requestPermissionsAsync();
                  if (!ok) {
                    Alert.alert('Notifications', 'Permission not granted. Please enable notifications in settings.');
                    return;
                  }
                  setNotifications(true);
                } else {
                  await cancelAllNotifications();
                  setNotifications(false);
                }
              } catch (e) {
                console.warn('[ProfileScreen] toggle notifications error', e);
              }
            }}
            trackColor={{ false: C.navInactive, true: C.primary }}
            thumbColor={notifications ? C.onPrimary : C.subtle}
          />
        </View>
        <TouchableOpacity style={[styles.settingCard, { backgroundColor: C.card }]} onPress={() => navigation && navigation('analytics')}>
          <View style={[styles.settingIconWrapper, { backgroundColor: C.subtle }]}> 
            <Feather name="bar-chart-2" size={24} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.settingTitle, { color: C.text }]}>Analytics</Text>
            <Text style={[styles.settingSubtitle, { color: C.muted }]}>This week: 82% tasks done</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={C.muted} />
        </TouchableOpacity>

        {/* History option - matches Analytics style */}
        <TouchableOpacity style={[styles.settingCard, { backgroundColor: C.card }]} onPress={() => navigation && navigation('history')}>
          <View style={[styles.settingIconWrapper, { backgroundColor: C.subtle }]}> 
            <Feather name="clock" size={24} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.settingTitle, { color: C.text }]}>History</Text>
            <Text style={[styles.settingSubtitle, { color: C.muted }]}>See completed and past tasks</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={C.muted} />
        </TouchableOpacity>
      </View>
      {/* Actions */}
      <View style={styles.actionsSection}>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: C.card, borderColor: C.subtle }]} onPress={() => setLogoutVisible(true)}>
            <Ionicons name="log-out-outline" size={20} color={C.text} />
            <Text style={[styles.actionText, { color: C.text }]}>Logout</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: C.card, borderColor: C.danger }]} onPress={() => setDeleteVisible(true)}>
            <MaterialCommunityIcons name="trash-can-outline" size={20} color={C.danger} />
            <Text style={[styles.actionText, { color: C.danger }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Logout Confirm Modal */}
      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => setLogoutVisible(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: C.overlay }]}> 
          <View style={[modalStyles.card, { backgroundColor: C.card }]}> 
            <View style={modalStyles.headerRow}>
              <Ionicons name="alert-circle-outline" size={24} color={C.primary} />
              <Text style={[modalStyles.title, { color: C.text }]}>Confirm Logout</Text>
            </View>
            <Text style={[modalStyles.message, { color: C.muted }]}>Are you sure you want to logout?</Text>
            <View style={modalStyles.buttonsRow}>
              <TouchableOpacity style={[modalStyles.secondaryBtn, { borderColor: C.subtle }]} onPress={() => setLogoutVisible(false)}>
                <Text style={[modalStyles.secondaryText, { color: C.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[modalStyles.primaryBtn, { backgroundColor: C.primary }]} onPress={handleLogout}>
                <Text style={[modalStyles.primaryText, { color: C.onPrimary }]}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal visible={deleteVisible} transparent animationType="fade" onRequestClose={() => setDeleteVisible(false)}>
        <View style={[modalStyles.overlay, { backgroundColor: C.overlay }]}> 
          <View style={[modalStyles.card, { backgroundColor: C.card }]}> 
            <View style={modalStyles.headerRow}>
              <MaterialCommunityIcons name="trash-can-outline" size={24} color={C.danger} />
              <Text style={[modalStyles.title, { color: C.text }]}>Delete Account</Text>
            </View>
            <Text style={[modalStyles.message, { color: C.muted }]}>This will remove your tasks on this device. Continue?</Text>
            <View style={modalStyles.buttonsRow}>
              <TouchableOpacity style={[modalStyles.secondaryBtn, { borderColor: C.subtle }]} onPress={() => setDeleteVisible(false)}>
                <Text style={[modalStyles.secondaryText, { color: C.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[modalStyles.destructiveBtn, { backgroundColor: C.danger }]} onPress={handleDelete}>
                <Text style={[modalStyles.primaryText, { color: C.onPrimary }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
    paddingHorizontal: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  avatarWrapper: {
    width: 128,
    height: 128,
    borderRadius: 64,
    overflow: 'hidden',
    marginBottom: 12,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 64,
  },
  profileName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  nameInput: {
    width: 220,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  profileHandle: {
    fontSize: 16,
    marginBottom: 8,
  },
  settingsSection: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  settingIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 14,
  },
  actionsSection: {
    marginTop: 32,
    marginHorizontal: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    gap: 8,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '86%',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  message: {
    fontSize: 14,
    marginBottom: 16,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  destructiveBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
