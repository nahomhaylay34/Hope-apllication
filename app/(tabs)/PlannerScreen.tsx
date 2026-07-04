import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { getColors, useTheme } from '../theme/ThemeContext';

// generate a forward date range starting from today (today is first item)
function generateDateRange(daysForward = 90) {
  const today = new Date();
  const list = [];
  for (let i = 0; i < daysForward; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    list.push({
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      date: d.toISOString().slice(0, 10),
    });
  }
  return list;
}

export default function PlannerScreen({
  tasks = [],
  onAddPlannedTask,
  onMarkCompleted,
  onDeleteTask,
}: any) {
  const { dark } = useTheme();
  const C = getColors(dark);
  const todayISO = new Date().toISOString().slice(0, 10);

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [dateRange, setDateRange] = useState(() => generateDateRange(90));
  const daysRowRef = useRef<any>(null);
  const DAY_ITEM_WIDTH = 88; // approx width of each day button, used for scrolling
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [tasksState, setTasksState] = useState(tasks);
  // Undo logic is now handled by MainNavigator and passed as props

  const filteredTasks = tasksState.filter((t: any) => t.date === selectedDate);
    // FAB style now uses StyleSheet for type safety

  const handleAddTask = () => {
    if (!title.trim()) return;
    const newTask = {
      id: Date.now().toString(),
      title,
      subtitle: time ? `At ${time}` : '',
      done: false,
      primary: priority === 'High',
      date,
      priority,
    };
  setTasksState((prev: any[]) => [...prev, newTask]);
    setModalVisible(false);
    setTitle('');
    setTime('');
    setPriority('Medium');
    if (onAddPlannedTask) onAddPlannedTask(newTask);
  };

  // Auto-scroll to selected date whenever it changes
  useEffect(() => {
    const idx = dateRange.findIndex((d) => d.date === selectedDate);
    if (idx >= 0 && daysRowRef.current) {
      // scroll so the selected date is centered-ish
      const x = Math.max(0, idx * DAY_ITEM_WIDTH - DAY_ITEM_WIDTH * 2);
      daysRowRef.current?.scrollTo({ x, animated: true as any } as any);
    }
  }, [selectedDate, dateRange]);

  // Expand date range if user selects or enters a date beyond current range
  useEffect(() => {
    const exists = dateRange.some((d) => d.date === selectedDate);
    if (!exists) {
      // compute days between today and selectedDate
      const start = new Date(dateRange[0].date);
      const end = new Date(selectedDate);
      const diffDays = Math.max(0, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const newRange = generateDateRange(diffDays + 30); // extend a bit past the selected date
      setDateRange(newRange);
    }
  }, [selectedDate, dateRange]);

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: C.background }]}>
    <Text style={[styles.headerTitle, { color: C.text }]}>Planner</Text>
      </View>

      {/* Weekdays Row */}
  <ScrollView ref={daysRowRef} horizontal showsHorizontalScrollIndicator={false} style={styles.daysRow}>
        {dateRange.map((day: any, idx: number) => {
          const active = selectedDate === day.date;
          return (
            <TouchableOpacity
              key={idx}
              style={[styles.dayButton, active ? { backgroundColor: C.primary } : { backgroundColor: C.card }]}
              activeOpacity={0.8}
              onPress={() => setSelectedDate(day.date)}
            >
              <View style={{ alignItems: 'center' }}>
                <Text
                  style={[styles.dayLabel, { color: active ? C.onPrimary : C.text, fontWeight: active ? '700' : '600' }]}
                >
                  {day.label}
                </Text>
                <Text
                  style={[styles.dayDate, { color: active ? C.onPrimary : C.muted, fontWeight: active ? '700' : '600' }]}
                >
                  {day.date.slice(8, 10)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Task List */}
      <ScrollView style={styles.tasksList} contentContainerStyle={{ paddingBottom: 80 }}>
        {filteredTasks.map((task: any) => (
          <Swipeable
            key={task.id}
            renderRightActions={() => (
              <View style={[styles.swipeDelete, { backgroundColor: C.danger }]}>
                <Ionicons name="trash" size={22} color={C.onPrimary} />
              </View>
            )}
            onSwipeableOpen={() => {
              setTasksState((prev: any[]) => prev.filter((t: any) => t.id !== task.id));
              if (onDeleteTask) onDeleteTask(task.id);
            }}
          >
            <View style={[styles.taskCard, { backgroundColor: C.card, borderColor: (C.priority as any)[task.priority] ?? 'transparent', borderWidth: task.priority ? 1 : 0 }]}>
              <View style={[styles.taskRow, { flexShrink: 1 }] }>
                <View style={[styles.taskDot, { backgroundColor: task.primary ? C.primary : C.muted, opacity: task.done ? 0.45 : 1 }]} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <TouchableOpacity onPress={() => { /* open detail if needed */ }}>
                    <Text
                      style={[styles.taskTitle, { color: C.text, textDecorationLine: task.done ? 'line-through' : 'none', flexWrap: 'wrap' }]}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {task.title}
                    </Text>
                    <Text style={[styles.taskSubtitle, { color: C.muted }]}>{task.subtitle}</Text>
                  </TouchableOpacity>
                </View>
                <View style={{ justifyContent: 'center', alignItems: 'center', marginLeft: 12 }}>
                  <TouchableOpacity
                    style={[
                      styles.taskCheck,
                      task.done
                        ? { backgroundColor: C.primary, borderColor: C.primary }
                        : { borderColor: task.primary ? C.primary : C.muted },
                    ]}
                    onPress={() => {
                      setTasksState((prev: any[]) => prev.map((t: any) => (t.id === task.id ? { ...t, done: !t.done } : t)));
                      if (onMarkCompleted) onMarkCompleted(task.id);
                    }}
                  >
                    {task.done && <Ionicons name="checkmark" size={16} color={C.onPrimary} />}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Swipeable>
        ))}
      </ScrollView>

      {/* Undo Circle handled by MainNavigator */}

      {/* Add Task Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={modalStyles.overlay}
        >
          <View style={[modalStyles.sheet, { backgroundColor: C.card }]}>
            <Text style={[modalStyles.sheetTitle, { color: C.text }]}>Add Planned Task</Text>

            <TextInput
              style={[modalStyles.input, { backgroundColor: C.subtle, color: C.text }]}
              placeholder="Title"
              placeholderTextColor={C.muted}
              value={title}
              onChangeText={setTitle}
              />

            <TextInput
              style={[modalStyles.input, { backgroundColor: C.subtle, color: C.text }]}
              placeholder="Date (yyyy-mm-dd)"
              placeholderTextColor={C.muted}
              value={date}
              onChangeText={setDate}
            />

            <TextInput
              style={[modalStyles.input, { backgroundColor: C.subtle, color: C.text }]}
              placeholder="Time (e.g. 10:00 AM)"
              placeholderTextColor={C.muted}
              value={time}
              onChangeText={setTime}
            />

            <Text style={[modalStyles.sheetTitle, { marginTop: 8, color: C.text }]}>Priority</Text>

            {/* Replace gap by margins on children */}
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              {['Low', 'Medium', 'High'].map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPriority(p as any)}
                  style={[
                    modalStyles.priorityBtn,
                    { marginRight: 8 },
                    priority === p ? { borderColor: (C.priority as any)[p] } : { borderColor: C.subtle },
                  ]}
                >
                  <Text style={{ color: C.text }}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={[modalStyles.saveButton, { backgroundColor: C.primary }]} onPress={handleAddTask}>
              <Text style={[modalStyles.saveButtonText, { color: C.onPrimary }]}>Add Task</Text>
            </TouchableOpacity>

            <TouchableOpacity style={{ alignItems: 'center', marginTop: 10 }} onPress={() => setModalVisible(false)}>
              <Text style={[modalStyles.cancelText, { color: C.muted }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    {/* Floating Action Button for adding a task */}
    <TouchableOpacity
      style={[styles.fab, { backgroundColor: C.primary }]}
      activeOpacity={0.8}
      onPress={() => setModalVisible(true)}
    >
      <Ionicons name="add" size={32} color={C.onPrimary} />
    </TouchableOpacity>
  </View>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  saveButton: {
    marginTop: 12,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  cancelText: {
    fontSize: 15,
  },
  priorityBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  // Undo circle styles
  undoCircleContainer: {
    position: 'absolute',
    left: 24,
    bottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 100,
    elevation: 10,
    padding: 0,
    borderRadius: 32,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    backgroundColor: '#fff',
  },
  undoCircleButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  undoCircleText: {
    fontSize: 18,
    fontWeight: '700',
    backgroundColor: 'transparent',
    paddingRight: 8,
  },
});

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 88, // lifted so it's not hidden by bottom nav
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
  },
  daysRow: {
    flexGrow: 0,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    marginRight: 8,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  dayDate: {
    fontSize: 12,
  },
  tasksList: {
    flex: 1,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  taskCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
    marginTop: 2,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  taskSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  taskCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  swipeDelete: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 64,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  undoCircleContainer: {
    position: 'absolute',
    left: 24,
    bottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 100,
    elevation: 10,
    padding: 0,
    borderRadius: 32,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    backgroundColor: '#fff',
  },
  undoCircleButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  undoCircleText: {
    fontSize: 18,
    fontWeight: '700',
    backgroundColor: 'transparent',
    paddingRight: 8,
  },
});
