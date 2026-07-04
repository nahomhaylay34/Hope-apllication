
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState, useCallback } from 'react';
import { LayoutAnimation, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import UndoCircle from '../../components/ui/UndoCircle';
import { createCalendarEvent } from '../../utils/calendarHelper';
import { requestPermissionsAsync, rescheduleAllNotifications } from '../../utils/expoNotificationHelper';
import { getColors } from '../theme/ThemeContext';
import AddTaskScreen from './AddTaskScreen';
import AnalyticsScreen from './AnalyticsScreen';
import BottomNavBar from './BottomNavBar';
import HistoryScreen from './HistoryScreen';
import HomeScreen from './HomeScreen';
import PlannerScreen from './PlannerScreen';
import ProfileScreen from './ProfileScreen';

export default function MainNavigator() {
  const [activeTab, setActiveTab] = useState('home');
  const [, setNavStack] = useState<string[]>(['home']);

  // Lifted tasks state so multiple screens can access/update it
  const [tasks, setTasks] = useState<any[]>([]);
  const [deletedTasks, setDeletedTasks] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Shared undo state for both Home and Planner (kept inside navigator)
  const [undoVisible, setUndoVisible] = useState(false);
  const [undoCountdown, setUndoCountdown] = useState(0);
  const [undoTask, setUndoTask] = useState<any | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const undoInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const triggerUndo = (task: any) => {
    setUndoTask(task);
    setUndoVisible(true);
    setUndoCountdown(5);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    if (undoInterval.current) clearInterval(undoInterval.current);
    undoTimer.current = setTimeout(() => {
      setUndoVisible(false);
      setUndoTask(null);
      setUndoCountdown(0);
    }, 5000);
    let count = 5;
    undoInterval.current = setInterval(() => {
      count--;
      setUndoCountdown(count);
      if (count <= 0 && undoInterval.current) clearInterval(undoInterval.current);
    }, 1000);
  };

  const handleUndo = () => {
    if (undoTask) {
      setTasks((prev: any[]) => [undoTask, ...prev]);
      // Remove from deletedTasks if it was just added there
      setDeletedTasks(prev => prev.filter(t => t.id !== undoTask.id));
    }
    setUndoVisible(false);
    setUndoTask(null);
    setUndoCountdown(0);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    if (undoInterval.current) clearInterval(undoInterval.current);
  };

  // Note: enabling LayoutAnimation via UIManager is a no-op on the New Architecture.
  // LayoutAnimation calls will still work where supported.

  // load persisted tasks
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      (async () => {
        try {
          await requestPermissionsAsync();
          const currentUser = await AsyncStorage.getItem('CURRENT_USER');
          if (!isActive) return;
          
          if (!currentUser) {
            setTasks([]);
            setIsLoaded(true);
            return;
          }
          const raw = await AsyncStorage.getItem('TASKS_' + currentUser);
          if (isActive) {
            if (raw) setTasks(JSON.parse(raw));
            else setTasks([]);
            setIsLoaded(true);
          }
        } catch {
          // ignore
        }
      })();
      return () => {
        isActive = false;
      };
    }, [])
  );

  // persist tasks on change
  useEffect(() => {
    (async () => {
      if (!isLoaded) return;
      const currentUser = await AsyncStorage.getItem('CURRENT_USER');
      if (currentUser) {
        AsyncStorage.setItem('TASKS_' + currentUser, JSON.stringify(tasks)).catch(() => {});
      }
      rescheduleAllNotifications(tasks).catch(() => {});
    })();
  }, [tasks, isLoaded]);

  const handleSaveTask = async (task: any) => {
    // Request permissions ensuring they are granted for notifications
    await requestPermissionsAsync();
    
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const todayISO = new Date().toISOString().slice(0, 10);
    // If no date, treat as today
    const taskDate = task.date || todayISO;
    if (taskDate === todayISO) {
      setTasks((prev) => [task, ...prev]);
      setActiveTab('home');
    } else {
      setTasks((prev) => [task, ...prev]);
      setActiveTab('tasks');
    }
  };

  const markTaskCompleted = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTasks((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      const nowDone = !t.done;
      return { ...t, done: nowDone, completedAt: nowDone ? new Date().toISOString() : undefined };
    }));
  };

  const markTaskInProgress = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: false, inProgress: true, completedAt: undefined } : t)));
  };

  const addPlannedTask = (task: any) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    // ensure date is in ISO yyyy-mm-dd if provided
    const normalized = { ...task, done: !!task.done };
    setTasks((prev) => [normalized, ...prev]);
  };

  let Screen;
  // simple navigation function used by screens in this app pattern
  const navigate = (route: string) => {
    setActiveTab(route);
    setNavStack((prev: string[]) => (prev[prev.length - 1] === route ? prev : [...prev, route]));
  };
  const goBack = () => {
    setNavStack((prev: string[]) => {
      if (prev.length <= 1) return prev;
      const next = prev.slice(0, -1);
      setActiveTab(next[next.length - 1]);
      return next;
    });
  };
  if (activeTab === 'home') Screen = (
    <HomeScreen
      tasks={tasks}
      onAddTask={() => setActiveTab('add')}
      onQuickAdd={(t: any) => {
        const todayISO = new Date().toISOString().slice(0, 10);
        const newTask = {
          id: String(Date.now()),
          title: t.title || 'New Task',
          time: t.time || '10:00 AM',
          done: false,
          personal: false,
          date: t.date || todayISO,
          priority: t.priority || 'Medium',
        };
        createCalendarEvent(newTask);
        setTasks((prev) => [newTask, ...prev]);
      }}
      onRestoreTask={(task: any) => {
        if (!task) return;
        setTasks((prev) => [task, ...prev]);
      }}
      onMarkCompleted={markTaskCompleted}
      onMarkInProgress={markTaskInProgress}
      onDeleteTask={(id: string) => {
        const task = tasks.find((t) => t.id === id);
        if (task) {
          triggerUndo(task);
          setDeletedTasks(prev => [task, ...prev]);
        }
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }}
    />
  );
  else if (activeTab === 'add') Screen = <AddTaskScreen onClose={() => setActiveTab('home')} onSave={handleSaveTask} />;
  else if (activeTab === 'tasks') Screen = (
    <PlannerScreen
      tasks={tasks}
      onAddPlannedTask={addPlannedTask}
      onMarkCompleted={markTaskCompleted}
      onMarkInProgress={markTaskInProgress}
      onDeleteTask={(id: string) => {
        const task = tasks.find((t) => t.id === id);
        if (task) triggerUndo(task);
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }}
      onRestoreTask={(task: any) => {
        if (!task) return;
        setTasks((prev) => [task, ...prev]);
      }}
      undoVisible={undoVisible}
      undoCountdown={undoCountdown}
      onUndo={handleUndo}
    />
  );
  else if (activeTab === 'profile') Screen = <ProfileScreen navigation={navigate} navigationBack={goBack} />;
  else if (activeTab === 'analytics') Screen = <AnalyticsScreen tasks={tasks} />;
  else if (activeTab === 'history') Screen = (
    <HistoryScreen
      tasks={tasks}
      deletedTasks={deletedTasks}
      navigation={navigate}
      onRestoreTask={(task: any) => {
        if (!task) return;
        setTasks(prev => [task, ...prev]);
        setDeletedTasks(prev => prev.filter(d => d.id !== task.id));
      }}
      onDuplicateToToday={(task: any) => {
        if (!task) return;
        const todayISO = new Date().toISOString().slice(0,10);
        const copy = { ...task, id: String(Date.now()), date: todayISO, done: false };
        setTasks(prev => [copy, ...prev]);
      }}
      onDuplicateNextDay={(task: any) => {
        if (!task) return;
        let nextDayISO;
        if (task.date) {
           const d = new Date(task.date);
           d.setDate(d.getDate() + 1);
           nextDayISO = d.toISOString().slice(0, 10);
        } else {
           // if no date, use tomorrow
           const d = new Date();
           d.setDate(d.getDate() + 1);
           nextDayISO = d.toISOString().slice(0, 10);
        }
        const copy = { ...task, id: String(Date.now()), date: nextDayISO, done: false };
        setTasks(prev => [copy, ...prev]);
      }}
      onRecreateTask={(task: any) => {
        if (!task) return;
        const copy = { ...task, id: String(Date.now()), done: false };
        setTasks(prev => [copy, ...prev]);
      }}
    />
  );

  return (
      <View style={{ flex: 1 }}>
        {Screen}
        {/* Shared UndoCircle for both screens, always rendered above nav */}
        <UndoCircle
          visible={undoVisible}
          countdown={undoCountdown}
          onUndo={handleUndo}
          color={getColors(false).primary}
          backgroundColor={getColors(false).card}
          left={24}
          bottom={88}
        />
        <BottomNavBar selectedTab={activeTab} onTabPress={setActiveTab} />
      </View>
  );
}
