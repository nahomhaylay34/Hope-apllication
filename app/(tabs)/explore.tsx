import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
export default function ExploreScreen() {
  const router = useRouter();
  const [task, setTask] = useState('');

  const addTask = () => {
    if (task.trim().length === 0) return;
    console.log('New Task:', task); // Later you can connect this to AsyncStorage or DB
    setTask('');
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add a New Task</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter task name"
        value={task}
        onChangeText={setTask}
      />

      <TouchableOpacity style={styles.button} onPress={addTask}>
        <Text style={styles.buttonText}>Save Task</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>⬅ Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: { color: 'white', fontSize: 18 },
  backText: { marginTop: 20, color: '#007AFF', fontSize: 16 },
});
