import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getColors, useTheme } from '../theme/ThemeContext';

type Task = any;

export default function HistoryScreen({
  tasks = [],
  deletedTasks = [],
  navigation,
  onRestoreTask = (_: Task) => {},
  onDuplicateToToday = (_: Task) => {},
  onDuplicateNextDay = (_: Task) => {},
  onRecreateTask = (_: Task) => {},
}: {
  tasks?: Task[];
  deletedTasks?: Task[];
  navigation?: (route: string) => void;
  onRestoreTask?: (task: Task) => void;
  onDuplicateToToday?: (task: Task) => void;
  onDuplicateNextDay?: (task: Task) => void;
  onRecreateTask?: (task: Task) => void;
}) {
  const { dark } = useTheme();
  const C = getColors(dark);
  const [filter, setFilter] = useState<'All'|'Completed'|'Missed'|'Deleted'|'High'>('All');
  const [q, setQ] = useState('');

  const todayISO = new Date().toISOString().slice(0,10);

  const completedCount = tasks.filter(t => t.done).length;
  const missedCount = tasks.filter(t => !t.done && t.date && t.date < todayISO).length;
  const completionRate = Math.round((completedCount / Math.max(1, tasks.length)) * 100);

  // compute simple streak: consecutive previous days (including today) with at least one completed task
  const streak = useMemo(() => {
    const datesWithDone = new Set(tasks.filter(t=>t.done && t.completedAt).map(t => (new Date(t.completedAt).toISOString().slice(0,10))));
    let streakCount = 0;
    let d = new Date();
    for (let i=0; i<365; i++) {
      const iso = d.toISOString().slice(0,10);
      if (datesWithDone.has(iso)) streakCount++; else break;
      d.setDate(d.getDate()-1);
    }
    return streakCount;
  }, [tasks]);

  const mergedAll = useMemo(() => {
    // show deleted tasks only when filter===Deleted
    if (filter === 'Deleted') return deletedTasks;
    let base = tasks.slice();
    if (filter === 'Completed') base = base.filter(t=>t.done);
    else if (filter === 'Missed') base = base.filter(t=>!t.done && t.date && t.date < todayISO);
    else if (filter === 'High') base = base.filter(t=>t.priority && t.priority.toLowerCase() === 'high');
    if (q) base = base.filter(t => (t.title||'').toLowerCase().includes(q.toLowerCase()) || (t.description||'').toLowerCase().includes(q.toLowerCase()));
    // sort by date desc then time
    base.sort((a,b)=> {
      const da = a.date || '';
      const db = b.date || '';
      if (da === db) return (b.completedAt ? 1 : 0) - (a.completedAt ? 1 : 0);
      return db.localeCompare(da);
    });
    return base;
  }, [tasks, deletedTasks, filter, q, todayISO]);

  const renderCard = (item: Task) => {
    return (
      <View key={item.id} style={[styles.taskCard, { backgroundColor: C.card }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={[styles.statusBubble, { borderColor: item.done ? C.primary : (item.date && item.date < todayISO ? C.danger : C.muted) }]}>
            <Feather name={item.done ? 'check-circle' : (item.date && item.date < todayISO ? 'x-circle' : 'clock')} size={20} color={item.done ? C.primary : (item.date && item.date < todayISO ? C.danger : C.muted)} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.taskTitle, { color: C.text }]}>{item.title}</Text>
            <Text style={[styles.taskSubtitle, { color: C.muted }]}>{item.done ? `Completed at ${item.time || ''}` : (item.date ? `${item.date}${item.time ? ' • ' + item.time : ''}` : '')}</Text>
          </View>
        </View>

        {/* expanded area */}
        {item.description ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[styles.label, { color: C.muted }]}>DESCRIPTION</Text>
            <Text style={[{ color: C.text, marginTop: 6 }]}>{item.description}</Text>
          </View>
        ) : null}

        {filter === 'Deleted' ? (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <TouchableOpacity style={[styles.pill, { backgroundColor: C.subtle }]} onPress={() => onRestoreTask(item)}>
              <Text style={{ color: C.text }}>Restore</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <TouchableOpacity style={[styles.pill, { backgroundColor: C.subtle }]} onPress={() => onDuplicateToToday(item)}>
              <Text style={{ color: C.text }}>Duplicate Today</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pill, { backgroundColor: C.subtle }]} onPress={() => onDuplicateNextDay(item)}>
              <Text style={{ color: C.text }}>Duplicate Next Day</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.background }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <TouchableOpacity onPress={() => navigation && navigation('profile')}>
            <Feather name="arrow-left" size={20} color={C.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: C.text }]}>Task History</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={{ marginBottom: 12 }}>
          <View style={[styles.searchBox, { backgroundColor: C.card }]}> 
            <Feather name="search" size={18} color={C.muted} />
            <TextInput placeholder="Search tasks..." placeholderTextColor={C.muted} value={q} onChangeText={setQ} style={{ marginLeft: 8, flex: 1, color: C.text }} />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ paddingHorizontal: 4 }}>
          {['All','Completed','Missed','Deleted'].map((f) => (
            <TouchableOpacity key={f} onPress={() => setFilter(f as any)} style={[styles.filterBtn, { backgroundColor: filter === f ? C.primary : C.card, marginRight: 8 }]}> 
              <Text style={{ color: filter === f ? C.onPrimary : C.text }}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}>
        <View style={{ marginBottom: 12 }}>
          <View style={[styles.statsRow, { backgroundColor: C.card }]}> 
            <View style={styles.statsCol}><Text style={[styles.statsLabel, { color: C.muted }]}>Completed</Text><Text style={[styles.statsValue, { color: C.text }]}>{completedCount}</Text></View>
            <View style={styles.statsCol}><Text style={[styles.statsLabel, { color: C.muted }]}>Missed</Text><Text style={[styles.statsValue, { color: C.text }]}>{missedCount}</Text></View>
            <View style={styles.statsCol}><Text style={[styles.statsLabel, { color: C.muted }]}>Completion</Text><Text style={[styles.statsValue, { color: C.text }]}>{completionRate}%</Text></View>
            <View style={styles.statsCol}><Text style={[styles.statsLabel, { color: C.muted }]}>Streak</Text><Text style={[styles.statsValue, { color: C.text }]}>{streak} days</Text></View>
          </View>
        </View>

        <View>
          {mergedAll.length === 0 ? (
            <Text style={{ color: C.muted, marginTop: 24 }}>No results.</Text>
          ) : (
            mergedAll.map((t: Task) => renderCard(t))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', flex: 1 },
  searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderRadius: 999, height: 44 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderRadius: 12 },
  statsCol: { flex: 1, alignItems: 'flex-start' },
  statsLabel: { fontSize: 12, fontWeight: '600' },
  statsValue: { fontSize: 18, fontWeight: '700', marginTop: 6 },
  taskCard: { borderRadius: 12, padding: 12, marginBottom: 12 },
  statusBubble: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12, borderWidth: 1 },
  taskTitle: { fontSize: 16, fontWeight: '700' },
  taskSubtitle: { fontSize: 13, marginTop: 2 },
  label: { fontSize: 12, fontWeight: '700', opacity: 0.8 },
  pill: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, marginRight: 8 },
});
