import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import ProgressRing from '../../components/ui/ProgressRing';
import { getColors, useTheme } from '../theme/ThemeContext';

type Task = { id: string; title: string; time?: string; done?: boolean; personal?: boolean; inProgress?: boolean; date?: string; priority?: string };
// priority colors come from theme palette

export default function HomeScreen({
  onAddTask,
  tasks,
  onQuickAdd,
  onRestoreTask,
  onMarkCompleted,
  onMarkInProgress,
  onDeleteTask,
}: {
  onAddTask?: () => void;
  tasks?: Task[];
  onQuickAdd?: (t: Partial<Task>) => void;
  onRestoreTask?: (t: Task) => void;
  onMarkCompleted?: (id: string) => void;
  onMarkInProgress?: (id: string) => void;
  onDeleteTask?: (id: string) => void;
}) {
  const { dark } = useTheme();
  const C = getColors(dark);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  // Undo logic is now handled by MainNavigator and passed as props
  const [userName, setUserName] = useState<string>('Ethan');

  useEffect(() => {
    (async () => {
      const currentUser = await AsyncStorage.getItem('CURRENT_USER');
      if (currentUser) {
        const name = await AsyncStorage.getItem('USER_NAME_' + currentUser);
        if (name) setUserName(name);
      }
    })();
  }, []);

  const localTasks = tasks || [];

  // Automatic date (Day, Month Date)
  const todayLabel = useMemo(() => {
    try {
      const now = new Date();
      return now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    } catch {
      return 'Today';
    }
  }, []);

  // show only today's tasks
  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const visibleTasks = localTasks.filter((t) => t.date === todayISO);

  const total = visibleTasks.length;
  const completed = visibleTasks.filter((t) => t.done).length;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}> 
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.greeting, { color: C.text }]} numberOfLines={2} ellipsizeMode="tail">Hello, {userName}</Text>
            <Text style={[styles.date, { color: C.muted }]}>{todayLabel}</Text>
          </View>
          <View style={{ justifyContent: 'center', alignItems: 'center', marginLeft: 12 }}>
            <View style={styles.progressContainer}>
              <ProgressRing
                size={120}
                strokeWidth={10}
                progress={total > 0 ? completed / total : 0}
                color={C.primary}
                backgroundColor={C.subtle}
              />
              <View style={styles.progressCircleFg} pointerEvents="none">
                <Text style={[styles.progressText, { color: C.text }]}>{completed}/{total}</Text>
                <Text style={[styles.progressLabel, { color: C.muted }]}>Tasks</Text>
              </View>
            </View>
          </View>
        </View>
        {/* Tasks */}
        <View style={{ marginTop: 32 }}>
          {visibleTasks.map((task) => (
            <Swipeable
              key={task.id}
              renderRightActions={() => (
                <View style={[styles.swipeDelete, { backgroundColor: C.danger }]}>
                  <Ionicons name="trash" size={24} color={C.onPrimary} />
                </View>
              )}
              onSwipeableOpen={() => {
                onDeleteTask && onDeleteTask(task.id);
              }}
            >
            <TouchableOpacity
              style={[
                styles.taskCard,
                task.done && styles.taskCardDone,
                { borderWidth: 2, borderColor: task.priority ? (C.priority as any)[task.priority] : 'transparent', backgroundColor: C.card },
              ]}
              onPress={() => setSelectedTask(task)}
            >
              <View style={styles.taskRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.taskTitle, task.done && styles.taskTitleDone, { color: C.text }]} numberOfLines={2} ellipsizeMode="tail">{task.title}</Text>
                  <Text style={[styles.taskTime, { color: C.muted }]}>{task.time}</Text>
                </View>
                <View style={{ justifyContent: 'center', alignItems: 'center', marginLeft: 12 }}>
                  <TouchableOpacity
                    style={[styles.checkCircle,
                      task.done ? { backgroundColor: C.primary, borderColor: C.primary } : { borderColor: C.primary },
                    ]}
                    onPress={() => onMarkCompleted && onMarkCompleted(task.id)}
                  >
                    { task.done && (
                      <Ionicons name="checkmark" size={16} color={C.onPrimary} />
                    ) }
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
            </Swipeable>
          ))}
        </View>
      </ScrollView>

      {/* Action Modal */}
      <Modal visible={!!selectedTask} transparent animationType="fade" onRequestClose={() => setSelectedTask(null)}>
        <View style={[modalStyles.overlay, { backgroundColor: C.overlay }]}>
          <View style={[modalStyles.sheet, { backgroundColor: C.card }]}>
            <View style={modalStyles.headerRow}>
              <Text style={[modalStyles.sheetTitle, { color: C.text }]}>Task actions</Text>
            </View>
            <Text style={[modalStyles.sheetSubtitle, { color: C.muted }]}>{selectedTask?.title}</Text>
            <View style={modalStyles.buttonsCol}>
              <TouchableOpacity
                style={[modalStyles.primaryBtn, { backgroundColor: C.primary }]}
                onPress={() => {
                  if (selectedTask && onMarkCompleted) onMarkCompleted(selectedTask.id);
                  setSelectedTask(null);
                }}
              >
                <Text style={[modalStyles.primaryText, { color: C.onPrimary }]}>Mark as Completed</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.secondaryBtn, { borderColor: C.subtle }]}
                onPress={() => {
                  if (selectedTask && onMarkInProgress) onMarkInProgress(selectedTask.id);
                  setSelectedTask(null);
                }}
              >
                <Text style={[modalStyles.secondaryText, { color: C.text }]}>Mark as In Progress</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.destructiveBtn, { backgroundColor: C.danger }]}
                onPress={() => {
                  if (selectedTask && onDeleteTask) {
                    onDeleteTask(selectedTask.id);
                  }
                  setSelectedTask(null);
                }}
              >
                <Text style={[modalStyles.primaryText, { color: C.onPrimary }]}>Delete Task</Text>
              </TouchableOpacity>
              <TouchableOpacity style={modalStyles.cancel} onPress={() => setSelectedTask(null)}>
                <Text style={[modalStyles.cancelText, { color: C.muted }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating Action Button with long press for quick add */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: C.primary }]}
        activeOpacity={0.8}
        onPress={onAddTask}
        onLongPress={() => onQuickAdd && onQuickAdd({ title: 'Quick Task', time: 'Today', priority: 'Low' as any })}
      >
        <Ionicons name="add" size={32} color={C.onPrimary} />
      </TouchableOpacity>

      {/* Undo Circle handled by MainNavigator */}
    </View>
  );
}

// color constants moved to theme

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor handled via theme
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    // color applied inline from theme
    fontFamily: 'Poppins',
  },
  date: {
    // color applied inline from theme
    fontSize: 16,
    marginTop: 4,
  },
  progressContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCircleBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 10,
    // borderColor set inline via ProgressRing/background
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCircleFg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 28,
    fontWeight: 'bold',
    // color applied inline
    fontFamily: 'Poppins',
  },
  progressLabel: {
    // color applied inline
    fontSize: 16,
    marginTop: 2,
  },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  toastText: {
    fontSize: 14,
    fontWeight: '500',
  },
  toastAction: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 12,
  },
  undoCircle: {
    position: 'absolute',
    left: 16,
    bottom: 100,
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  undoText: {
    fontSize: 20,
    fontWeight: '700',
  },
  taskCard: {
    // backgroundColor applied inline
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  taskCardDone: {
    opacity: 0.7,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    // borderColor set inline from theme
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleDone: {
    // backgroundColor set inline from theme when done
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    // color applied inline
    fontFamily: 'Poppins',
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    // color applied inline
    opacity: 0.7,
  },
  taskTime: {
    // color applied inline
    fontSize: 14,
    marginTop: 2,
  },
  swipeDelete: {
    width: 64,
    alignSelf: 'stretch',
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 88, // lifted so it's not hidden by bottom nav
    width: 64,
    height: 64,
    borderRadius: 32,
  // backgroundColor applied inline from theme
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  sheetSubtitle: {
    marginBottom: 12,
  },
  buttonsCol: {
    gap: 10,
  },
  primaryBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  destructiveBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cancel: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
  },
});
