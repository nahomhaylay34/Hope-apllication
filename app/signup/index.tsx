import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getColors, useTheme } from '../theme/ThemeContext';

export default function SignupScreen() {
  const router = useRouter();
  const { dark } = useTheme();
  const C = getColors(dark);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agree, setAgree] = useState(false);

  const canSubmit = agree && name.trim().length > 0 && email.trim().length > 0 && password.trim().length > 0;

  async function onCreateAccount() {
    if (!canSubmit) return;
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const existing = await AsyncStorage.getItem('USER_EMAIL_' + normalizedEmail);
      if (existing) {
        Alert.alert('Account Exists', 'An account with this email already exists.');
        return;
      }
      // Save user data
      await AsyncStorage.setItem('USER_EMAIL_' + normalizedEmail, normalizedEmail);
      await AsyncStorage.setItem('USER_PASSWORD_' + normalizedEmail, password);
      await AsyncStorage.setItem('USER_NAME_' + normalizedEmail, name);
      await AsyncStorage.setItem('TASKS_' + normalizedEmail, JSON.stringify([]));
      await AsyncStorage.setItem('CURRENT_USER', normalizedEmail);
      // redirect to main tabs after create
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Error', 'Failed to create account.');
    }
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: C.background }]}> 
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">
            <View style={styles.container}>
              <Text style={[styles.title, { color: C.text }]}>Create Your Account</Text>

              <View style={styles.form}>
          <Text style={[styles.label, { color: C.text }]}>Full Name</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Enter your full name" placeholderTextColor={C.subtle} style={[styles.input, { backgroundColor: C.subtle }]} />

          <Text style={[styles.label, { color: C.text }]}>Email Address</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="Enter your email" placeholderTextColor={C.subtle} style={[styles.input, { backgroundColor: C.subtle }]} keyboardType="email-address" autoCapitalize="none" />

          <Text style={[styles.label, { color: C.text }]}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} placeholder="Enter your password" placeholderTextColor={C.subtle} style={[styles.input, { backgroundColor: C.subtle }]} secureTextEntry autoCapitalize="none" />

          <View style={styles.checkboxRow}>
            <TouchableOpacity onPress={() => setAgree((s) => !s)} style={[styles.checkbox, agree && { borderColor: C.primary, backgroundColor: agree ? C.primary : 'transparent' }]} />
            <Text style={[styles.checkboxLabel, { color: C.text }]}>I agree to the <Text style={{ color: C.primary }}>Terms & Privacy Policy</Text></Text>
          </View>

          <TouchableOpacity disabled={!canSubmit} onPress={onCreateAccount} style={[styles.submit, { backgroundColor: canSubmit ? C.primary : C.subtle }]}> 
            <Text style={[styles.submitText, { color: canSubmit ? C.onPrimary : C.muted }]}>Agree and Create Account</Text>
          </TouchableOpacity>

          <View style={styles.bottomRow}>
            <Text style={{ color: C.muted }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/login' as any)}>
              <Text style={{ color: C.primary, fontWeight: '700' }}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
            </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '700', textAlign: 'center', marginBottom: 24, fontFamily: 'Poppins' },
  form: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  label: { fontSize: 16, marginBottom: 8, fontWeight: '500' },
  input: { height: 56, borderRadius: 12, paddingHorizontal: 16, marginBottom: 16, fontSize: 16 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderRadius: 20, borderWidth: 1, borderColor: '#cbd5e1', marginRight: 12 },
  checkboxLabel: { fontSize: 14 },
  submit: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  submitText: { fontSize: 16, fontWeight: '700' },
  bottomRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, alignItems: 'center' },
});
