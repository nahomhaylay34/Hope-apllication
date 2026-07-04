import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { getColors, useTheme } from '../theme/ThemeContext';

const categories = ['Work', 'Study', 'Personal', 'Fitness', 'Other'];
const priorities = ['Low', 'Medium', 'High'];

type NewTask = {
  id: string;
  title: string;
  description?: string;
  date?: string;
  time?: string;
  category?: string;
  priority?: string;
};

export default function AddTaskScreen({
  onClose,
  onSave,
}: {
  onClose?: () => void;
  onSave?: (t: NewTask) => void;
}) {
  const { dark } = useTheme();
  const C = getColors(dark);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const todayISO = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState('10:00 AM');
  const [category, setCategory] = useState(categories[0]);
  const [priority, setPriority] = useState('Medium');

  const handleSave = () => {
    if (!title.trim()) return;
    const newTask: NewTask = {
      id: String(Date.now()),
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      category,
      priority,
    };
    if (onSave) onSave(newTask);
    if (onClose) onClose();
  };

  const placeholderColor = dark ? C.text : C.muted;

  return (
    <KeyboardAvoidingView
      style={[styles.overlay, { backgroundColor: C.overlay }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <View style={[styles.sheet, { backgroundColor: C.card }]}> 
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.dragIndicatorRow}>
            <View style={[styles.dragIndicator, { backgroundColor: (C.muted as string) + '33' }]} />
          </View>

          <Text style={[styles.title, { color: C.text }]}>Add New Task</Text>

          <TextInput
            style={[styles.input, { backgroundColor: C.subtle, color: C.text }]}
            placeholder="What do you need to do?"
            placeholderTextColor={placeholderColor}
            value={title}
            onChangeText={setTitle}
          />

          <TextInput
            style={[styles.input, { backgroundColor: C.subtle, color: C.text, height: 100 }]}
            placeholder="Description (optional)"
            placeholderTextColor={placeholderColor}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.row}>
            <View style={[styles.iconInputContainer, { marginRight: 8 }]}> 
              <Ionicons name="calendar" size={20} color={C.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.iconInput, { backgroundColor: C.subtle, color: C.text }]}
                placeholder="Date (yyyy-mm-dd)"
                placeholderTextColor={placeholderColor}
                value={date}
                onChangeText={setDate}
              />
            </View>

            <View style={styles.iconInputContainer}> 
              <Ionicons name="time" size={20} color={C.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.iconInput, { backgroundColor: C.subtle, color: C.text }]}
                placeholder="Time"
                placeholderTextColor={placeholderColor}
                value={time}
                onChangeText={setTime}
              />
            </View>
          </View>

          <TextInput
            style={[styles.input, { backgroundColor: C.subtle, color: C.text }]}
            value={category}
            onChangeText={setCategory}
            placeholder="Category"
            placeholderTextColor={placeholderColor}
          />

          <Text style={[styles.priorityLabel, { color: C.text }]}>Priority</Text>
          <View style={styles.priorityRow}>
            {priorities.map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityButton,
                  priority === p && { borderColor: (C.priority as any)[p], backgroundColor: (C.priority as any)[p] + '22' },
                ]}
                onPress={() => setPriority(p)}
              >
                <Text style={[
                  styles.priorityText, 
                  { color: priority === p ? (C.priority as any)[p] : C.text },
                  priority === p && { fontWeight: '700' }
                ]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={[styles.saveButton, { backgroundColor: C.primary }]} onPress={handleSave}>
            <Text style={[styles.saveButtonText, { color: C.onPrimary }]}>Save Task</Text>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    paddingTop: 0,
    width: '100%',
  },
  container: {
    padding: 24,
    paddingBottom: 40,
    paddingTop: 32,
  },
  dragIndicatorRow: {
    alignItems: 'center',
    marginBottom: 8,
  },
  dragIndicator: {
    width: 40,
    height: 6,
    borderRadius: 3,
    opacity: 0.2,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  iconInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingLeft: 8,
  },
  inputIcon: {
    marginRight: 8,
  },
  iconInput: {
    flex: 1,
    fontSize: 16,
    padding: 8,
  },
  priorityLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  priorityButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#27272A',
    padding: 12,
    alignItems: 'center',
  },
  priorityText: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    marginTop: 8,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
