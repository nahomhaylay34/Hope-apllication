import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function LoginScreen() {
  const router = useRouter();
  const { dark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const canSubmit = email.trim().length > 0 && password.trim().length > 0;

  const handleLogin = async () => {
    if (!canSubmit) return;
    try {
      const storedEmail = await AsyncStorage.getItem('USER_EMAIL_' + email);
      const storedPassword = await AsyncStorage.getItem('USER_PASSWORD_' + email);
      if (storedEmail === email && storedPassword === password) {
        await AsyncStorage.setItem('CURRENT_USER', email);
        router.replace('/(tabs)');
      } else {
        Alert.alert('Login Failed', 'Invalid email or password.');
      }
    } catch {
      Alert.alert('Error', 'An error occurred during login.');
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: dark ? '#0f172a' : '#f6f6f8' }]}> 
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">
            <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
            <View style={styles.container}>
        <Text style={[styles.title, { color: dark ? '#ffffff' : '#000000' }]}>Welcome Back!</Text>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#b3b3c6"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1, borderTopRightRadius: 0, borderBottomRightRadius: 0, borderRightWidth: 0 }]}
                placeholder="Enter your password"
                placeholderTextColor="#b3b3c6"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                textContentType="password"
              />
              <TouchableOpacity
                style={styles.visibilityBtn}
                onPress={() => setShowPassword((v) => !v)}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Text style={{ color: '#b3b3c6', fontSize: 20 }}>
                  {showPassword ? '\u{1F441}' : '\u{1F576}'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.forgotRow} onPress={() => router.push('/forgot-password' as any)}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
          <Text style={styles.loginBtnText}>Log In</Text>
        </TouchableOpacity>
        <Text style={styles.signupRow}>
          Don&apos;t have an account?{' '}
          <Text style={styles.signupLink} onPress={() => router.push('/signup' as any)}>
            Sign Up
          </Text>
        </Text>
      </View>
            </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, backgroundColor: '#f6f6f8' },
  title: { color: '#222', fontSize: 28, fontWeight: '700', textAlign: 'center', fontFamily: 'Poppins', marginBottom: 32 },
  form: { width: '100%', maxWidth: 360 },
  inputGroup: { marginBottom: 16 },
  label: { color: '#222', fontSize: 16, fontWeight: '500', marginBottom: 8, fontFamily: 'Inter' },
  input: {
    backgroundColor: '#fff',
    borderColor: '#e5e7eb',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 16,
    color: '#222',
    fontFamily: 'Inter',
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  visibilityBtn: { paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center', borderTopRightRadius: 12, borderBottomRightRadius: 12, height: 56, backgroundColor: '#fff', borderLeftWidth: 1, borderLeftColor: '#e5e7eb' },
  forgotRow: { alignSelf: 'flex-end', marginTop: 4, marginBottom: 24 },
  forgotText: { color: '#6b7280', fontSize: 14, textDecorationLine: 'underline' },
  loginBtn: { backgroundColor: '#5247eb', borderRadius: 12, height: 48, alignItems: 'center', justifyContent: 'center', width: '100%', maxWidth: 360, marginBottom: 24 },
  loginBtnText: { color: '#fff', fontSize: 18, fontWeight: '700', fontFamily: 'Inter' },
  signupRow: { color: '#6b7280', fontSize: 14, textAlign: 'center' },
  signupLink: { color: '#5247eb', fontWeight: '700', textDecorationLine: 'underline' },
});