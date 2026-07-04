import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getColors, useTheme } from '../theme/ThemeContext';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { dark } = useTheme();
  const C = getColors(dark);

  // Steps: 'verify' -> 'reset'
  const [step, setStep] = useState<'verify' | 'reset'>('verify');
  
  // Form State
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const canSubmitReset = 
    email.trim().length > 0 && 
    newPassword.trim().length > 0 && 
    confirmPassword.trim().length > 0;

  async function handleVerifyIdentity() {
    setVerifying(true);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        // Fallback or error if no hardware/enrollment
        // In a real app, we might allow email OTP here. 
        // For this offline task, we'll warn but allow proceeding if it's just a simulator or device without auth,
        // OR strictly enforce as per requirements "block access".
        // Requirement: "if authentication fails, show a clear error message and block access"
        // Requirement: "fallback device credentials such as pattern, PIN" -> authenticateAsync handles this via fallback
        
        // If literally no hardware is available (e.g. some simulators), we might be stuck.
        // But authenticateAsync usually works with PIN fallback on devices.
        if (!hasHardware) {
           Alert.alert('Not Supported', 'This device does not support biometric or secure authentication.');
           setVerifying(false);
           return;
        }
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity to reset password',
        fallbackLabel: 'Use Device Passcode',
        disableDeviceFallback: false,
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        setStep('reset');
      } else {
        Alert.alert('Authentication Failed', 'Could not verify your identity. Access denied.');
      }
    } catch {
      Alert.alert('Error', 'An error occurred during verification.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResetPassword() {
    if (!canSubmitReset) return;

    if (newPassword !== confirmPassword) {
      Alert.alert('Password Mismatch', 'The new passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Weak Password', 'Password should be at least 6 characters long.');
      return;
    }

    setLoading(true);
    const normalizedEmail = email.trim().toLowerCase();
    try {
      // 1. Verify email exists
      const storedEmail = await AsyncStorage.getItem('USER_EMAIL_' + normalizedEmail);
      
      if (!storedEmail) {
        Alert.alert('User Not Found', 'No account found with this email address.');
        setLoading(false);
        return;
      }

      // 2. Update password securely
      await AsyncStorage.setItem('USER_PASSWORD_' + normalizedEmail, newPassword);
      
      // 3. Success & Redirect
      Alert.alert('Success', 'Your password has been reset successfully. Please log in with your new password.', [
        { text: 'OK', onPress: () => router.replace('/login') }
      ]);
    } catch {
      Alert.alert('Error', 'An error occurred while resetting the password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: C.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">
            
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={C.text} />
            </TouchableOpacity>

            <View style={styles.container}>
              <Text style={[styles.title, { color: C.text }]}>
                {step === 'verify' ? 'Identity Verification' : 'Reset Password'}
              </Text>
              
              <Text style={[styles.instruction, { color: C.muted }]}>
                {step === 'verify' 
                  ? 'To ensure account security, please verify your identity using your device credentials before resetting your password.'
                  : 'Enter your registered email and a new password. The password will be updated locally on this device.'}
              </Text>

              {step === 'verify' ? (
                <View style={styles.verifyContainer}>
                  <View style={[styles.iconContainer, { backgroundColor: C.subtle }]}>
                    <Ionicons name="shield-checkmark-outline" size={64} color={C.primary} />
                  </View>
                  
                  <TouchableOpacity 
                    style={[styles.primaryBtn, { backgroundColor: C.primary }]} 
                    onPress={handleVerifyIdentity}
                    disabled={verifying}
                  >
                    {verifying ? (
                      <ActivityIndicator color={C.onPrimary} />
                    ) : (
                      <Text style={[styles.primaryBtnText, { color: C.onPrimary }]}>Verify Identity</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.form}>
                  {/* Email Input */}
                  <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: C.text }]}>Email Address</Text>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      placeholder="Enter your registered email"
                      placeholderTextColor={C.muted} // Corrected from C.subtle which might be too light/bg color
                      style={[styles.input, { backgroundColor: C.subtle, color: C.text }]}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!loading}
                    />
                  </View>

                  {/* New Password Input */}
                  <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: C.text }]}>New Password</Text>
                    <TextInput
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="Enter new password (min 6 chars)"
                      placeholderTextColor={C.muted}
                      style={[styles.input, { backgroundColor: C.subtle, color: C.text }]}
                      secureTextEntry
                      autoCapitalize="none"
                      editable={!loading}
                    />
                  </View>

                  {/* Confirm Password Input */}
                  <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: C.text }]}>Confirm New Password</Text>
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Confirm new password"
                      placeholderTextColor={C.muted}
                      style={[styles.input, { backgroundColor: C.subtle, color: C.text }]}
                      secureTextEntry
                      autoCapitalize="none"
                      editable={!loading}
                    />
                  </View>

                  <TouchableOpacity 
                    disabled={!canSubmitReset || loading} 
                    onPress={handleResetPassword} 
                    style={[
                      styles.primaryBtn, 
                      { backgroundColor: (!canSubmitReset || loading) ? C.muted : C.primary, marginTop: 20 }
                    ]}
                  >
                    {loading ? (
                      <ActivityIndicator color={C.onPrimary} />
                    ) : (
                      <Text style={[styles.primaryBtnText, { color: C.onPrimary }]}>Reset Password</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    width: '100%',
    alignSelf: 'center',
    maxWidth: 400,
  },
  backButton: {
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  instruction: {
    fontSize: 16,
    marginBottom: 32,
    lineHeight: 24,
  },
  verifyContainer: {
    alignItems: 'center',
    gap: 32,
    marginTop: 20,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'transparent', 
  },
  primaryBtn: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
