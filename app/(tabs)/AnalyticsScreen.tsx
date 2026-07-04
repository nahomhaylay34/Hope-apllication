import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProgressRing from '../../components/ui/ProgressRing';
import { getColors, useTheme } from '../theme/ThemeContext';

const TABS = ['Today', 'Week', 'Month', 'All Time'];

export default function AnalyticsScreen({ tasks = [] }: { tasks?: any[] }) {
  const { dark } = useTheme();
  const C = getColors(dark);
  const [tab, setTab] = useState('Today');

  // Filter tasks based on selected time period
  const filteredTasks = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (tab) {
      case 'Today':
        return tasks.filter((task: any) => {
          const taskDate = new Date(task.date);
          return taskDate >= today;
        });
      case 'Week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        return tasks.filter((task: any) => {
          const taskDate = new Date(task.date);
          return taskDate >= weekStart;
        });
      case 'Month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return tasks.filter((task: any) => {
          const taskDate = new Date(task.date);
          return taskDate >= monthStart;
        });
      case 'All Time':
        return tasks;
      default:
        return tasks;
    }
  }, [tab, tasks]);

  // Calculate analytics data
  const analytics = useMemo(() => {
    const total = filteredTasks.length;
    const completed = filteredTasks.filter((task: any) => task.done).length;
    const completionRate = total > 0 ? completed / total : 0;
    
    // Calculate average completion time (Real Data)
    // We compare completedAt with task creation time (from ID)
    const completedWithTime = filteredTasks.filter((task: any) => task.done && task.completedAt);
    let avgCompletionTime = 0;
    if (completedWithTime.length > 0) {
      const totalDurationDays = completedWithTime.reduce((sum: number, task: any) => {
        const createdTime = parseInt(task.id);
        // Fallback: if id is not a timestamp (legacy), use task.date or current time? 
        // Assuming all IDs are timestamps as per current app logic.
        const startTime = isNaN(createdTime) ? new Date(task.date || new Date()).getTime() : createdTime;
        const endTime = new Date(task.completedAt).getTime();
        const diffMs = endTime - startTime;
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        // We only care about positive duration (if completed before creation?? shouldn't happen)
        return sum + Math.max(0, diffDays);
      }, 0);
      avgCompletionTime = totalDurationDays / completedWithTime.length;
    }
    
    // Category breakdown
    const categories = filteredTasks.reduce<Record<string, number>>((acc, task: any) => {
      const cat = task.category || 'Other';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
    
    // Priority breakdown
    const priorities = filteredTasks.reduce<Record<string, number>>((acc, task: any) => {
      const prio = task.priority || 'Medium';
      acc[prio] = (acc[prio] || 0) + 1;
      return acc;
    }, {});
    
    // Productivity streak (Real Data: Consecutive days with 100% completion)
    // 1. Group ALL tasks by date (Streak is global, so we use `tasks` prop, not filteredTasks)
    const tasksByDate: Record<string, any[]> = {};
    tasks.forEach((t: any) => {
      if (!t.date) return;
      if (!tasksByDate[t.date]) tasksByDate[t.date] = [];
      tasksByDate[t.date].push(t);
    });

    // Helper to check if a date is "perfect" (all tasks done, and at least 1 task exists)
    const isPerfect = (dateStr: string) => {
      const dayTasks = tasksByDate[dateStr];
      if (!dayTasks || dayTasks.length === 0) return false;
      return dayTasks.every((t: any) => t.done);
    };

    let calculatedStreak = 0;
    const todayISO = new Date().toISOString().slice(0, 10);
    
    // Check consecutive days backwards from yesterday
    let d = new Date();
    d.setDate(d.getDate() - 1); // Start yesterday
    
    // Limit loop to avoid infinite issues, e.g. 365 days
    for (let i = 0; i < 365; i++) {
      const dateStr = d.toISOString().slice(0, 10);
      if (isPerfect(dateStr)) {
        calculatedStreak++;
        d.setDate(d.getDate() - 1);
      } else {
        // Break streak
        break;
      }
    }
    
    // If today is perfect, add it to the streak
    if (isPerfect(todayISO)) {
      calculatedStreak++;
    }
    
    return {
      total,
      completed,
      completionRate,
      avgCompletionTime,
      categories,
      priorities,
      streak: calculatedStreak
    };
  }, [filteredTasks, tab, tasks]);

  // Helper functions
  const getCategoryColor = (category: string, colors: any) => {
    const categoryColors: Record<string, string> = {
      'Work': colors.primary,
      'Personal': '#10b981',
      'Study': '#f59e0b',
      'Fitness': '#ef4444',
      'Other': colors.muted
    };
    return categoryColors[category] || colors.muted;
  };

  const getMostProductiveDay = (categories: Record<string, number>) => {
    const entries = Object.entries(categories);
    if (entries.length === 0) return 'None';
    return entries.reduce((a, b) => a[1] > b[1] ? a : b)[0];
  };

  const getBestCategory = (categories: Record<string, number>) => {
    const entries = Object.entries(categories);
    if (entries.length === 0) return 'None';
    return entries.reduce((a, b) => a[1] > b[1] ? a : b)[0];
  };

  return (
    <ScrollView style={{ backgroundColor: C.background }} contentContainerStyle={{ padding: 0, flexGrow: 1 }}>
      <View style={[styles.header, { backgroundColor: C.background }]}> 
        <View style={styles.headerRow}>
          <View style={{ width: 40 }} />
          <Text style={[styles.headerTitle, { color: C.text }]}>Your Analytics</Text>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="share-outline" size={24} color={C.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.tabRow}>
          {TABS.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tabButton, {
                backgroundColor: tab === t ? C.primary : (dark ? '#232325' : '#e5e7eb'),
              }]}
              onPress={() => setTab(t)}
            >
              <Text style={{
                color: tab === t ? C.onPrimary : (dark ? C.text : '#222'),
                fontWeight: '600',
                fontSize: 15,
              }}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.cardList}>
        {/* Main Completion Summary */}
        <View style={[styles.card, { backgroundColor: C.card }]}> 
          <Text style={[styles.cardTitle, { color: C.text }]}>Completion Summary</Text>
          <View style={styles.ringContainer}>
            <ProgressRing size={160} strokeWidth={14} progress={analytics.completionRate} color={C.primary} backgroundColor={C.subtle} />
            <View style={styles.ringCenter}>
              <Text style={[styles.percentText, { color: C.text }]}>{Math.round(analytics.completionRate * 100)}%</Text>
            </View>
          </View>
          <Text style={[styles.cardSubtitle, { color: C.muted }]}>{analytics.completed} of {analytics.total} tasks completed</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: C.card }]}>
            <Ionicons name="time-outline" size={24} color={C.primary} />
            <Text style={[styles.statValue, { color: C.text }]}>{analytics.avgCompletionTime.toFixed(1)}</Text>
            <Text style={[styles.statLabel, { color: C.muted }]}>Avg Days</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: C.card }]}>
            <Ionicons name="flame-outline" size={24} color={C.primary} />
            <Text style={[styles.statValue, { color: C.text }]}>{analytics.streak}</Text>
            <Text style={[styles.statLabel, { color: C.muted }]}>Day Streak</Text>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Text style={[styles.cardTitle, { color: C.text }]}>Tasks by Category</Text>
          <View style={styles.categoryList}>
            {Object.entries(analytics.categories).map(([category, count]) => (
              <View key={category} style={styles.categoryItem}>
                <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(category, C) }]} />
                <Text style={[styles.categoryName, { color: C.text }]}>{category}</Text>
                <Text style={[styles.categoryCount, { color: C.muted }]}>{count}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Priority Breakdown */}
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Text style={[styles.cardTitle, { color: C.text }]}>Priority Distribution</Text>
          <View style={styles.priorityList}>
            {Object.entries(analytics.priorities).map(([priority, count]) => (
              <View key={priority} style={styles.priorityItem}>
                <View style={[styles.priorityIndicator, { backgroundColor: (C.priority as any)[priority] }]} />
                <Text style={[styles.priorityName, { color: C.text }]}>{priority}</Text>
                <View style={styles.priorityBar}>
                  <View 
                    style={[
                      styles.priorityBarFill, 
                      { 
                        backgroundColor: (C.priority as any)[priority],
                        width: `${(count / analytics.total) * 100}%`
                      }
                    ]} 
                  />
                </View>
                <Text style={[styles.priorityCount, { color: C.muted }]}>{count}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Productivity Insights */}
        <View style={[styles.card, { backgroundColor: C.card }]}>
          <Text style={[styles.cardTitle, { color: C.text }]}>Productivity Insights</Text>
          <View style={styles.insightsList}>
            <View style={styles.insightItem}>
              <Ionicons name="trending-up-outline" size={20} color={C.primary} />
              <Text style={[styles.insightText, { color: C.text }]}>
                {analytics.completionRate > 0.7 ? 'Great job! You\'re on fire!' : 
                 analytics.completionRate > 0.5 ? 'Good progress, keep it up!' : 
                 'Room for improvement - you got this!'}
              </Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="calendar-outline" size={20} color={C.primary} />
              <Text style={[styles.insightText, { color: C.text }]}>
                Most productive day: {getMostProductiveDay(analytics.categories)}
              </Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="trophy-outline" size={20} color={C.primary} />
              <Text style={[styles.insightText, { color: C.text }]}>
                Best category: {getBestCategory(analytics.categories)}
              </Text>
            </View>
          </View>
        </View>
      </View>
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 24,
    paddingBottom: 8,
    paddingHorizontal: 0,
    borderBottomWidth: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
  },
  headerIcon: {
    width: 40,
    alignItems: 'flex-end',
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  tabButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 999,
    marginHorizontal: 4,
  },
  cardList: {
    padding: 16,
    gap: 20,
  },
  card: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  ringCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontSize: 32,
    fontWeight: '700',
  },
  cardSubtitle: {
    textAlign: 'center',
    fontSize: 15,
    marginTop: 4,
    fontWeight: '500',
  },
  // New styles for enhanced analytics
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  categoryList: {
    gap: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  categoryName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  categoryCount: {
    fontSize: 16,
    fontWeight: '600',
  },
  priorityList: {
    gap: 12,
  },
  priorityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  priorityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  priorityName: {
    width: 60,
    fontSize: 14,
    fontWeight: '500',
  },
  priorityBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginRight: 12,
    overflow: 'hidden',
  },
  priorityBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  priorityCount: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 20,
    textAlign: 'right',
  },
  insightsList: {
    gap: 16,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
  },
});