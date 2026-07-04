
import { useRouter } from 'expo-router';
import { Image, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getColors, useTheme } from '../theme/ThemeContext';

export default function WelcomePage() {
  const router = useRouter();
  const { dark } = useTheme();
  const C = getColors(dark);

  // Navigation handlers
  const goToLogin = () => router.push('/login');
  const goToSignup = () => router.push('/signup' as any);

  // Colors and styles for light/dark theme
  const background = dark ? '#121121' : '#f6f6f8';
  const cardBg = dark ? '#181826' : '#f6f6f8';
  const textMain = dark ? '#fff' : '#222';
  const textMuted = dark ? '#b3b3c6' : '#6b7280';
  const buttonPrimary = C.primary;
  const buttonPrimaryText = C.onPrimary;
  const buttonGhostBg = dark ? 'rgba(82,71,235,0.2)' : 'rgba(82,71,235,0.1)';
  const buttonGhostText = C.primary;

  return (
  <SafeAreaView style={[styles.root, { backgroundColor: background }]}> 
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <View style={styles.flexGrow}>
        <View style={styles.centered}>
          <View style={[styles.imageCard, { backgroundColor: cardBg }]}> 
            <Image
              source={require('../../assets/images/landingpage.jpg')}
              style={styles.image}
              accessibilityLabel="Landing illustration"
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.title, { color: textMain }]}>Achieve Your Goals, Every Day.</Text>
          <Text style={[styles.subtitle, { color: textMuted }]}>Your Daily To-Do Transformed into Success.</Text>
        </View>
        {/* Move actions/buttons higher, just below subtitle */}
  <View style={[styles.actions, { marginTop: 8, marginBottom: 8 }]}> 
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary, { backgroundColor: buttonPrimary }]}
            onPress={goToSignup}
            accessibilityRole="button"
            accessibilityLabel="Create an account"
          >
            <Text style={[styles.buttonText, { color: buttonPrimaryText }]}>Create an Account</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.buttonGhost, { backgroundColor: buttonGhostBg }]}
            onPress={goToLogin}
            accessibilityRole="button"
            accessibilityLabel="Log in"
          >
            <Text style={[styles.buttonText, { color: buttonGhostText }]}>Log In</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.footRow}>
          <Text style={[styles.foot, { color: textMuted }]}>By continuing, you agree to our <Text style={styles.link}>Terms of Service</Text> and <Text style={styles.link}>Privacy Policy</Text>.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flexGrow: { flexGrow: 1, flexDirection: 'column', justifyContent: 'center' },
  centered: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingTop: 32 },
  imageCard: { width: '100%', maxWidth: 320, height: 192, marginBottom: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  image: { width: '100%', height: '100%', borderRadius: 24 },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 8, fontFamily: 'Poppins' },
  subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 24 },
  actions: { paddingHorizontal: 16, paddingBottom: 16 },
  button: { width: '100%', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 12, justifyContent: 'center' },
  buttonPrimary: {},
  buttonGhost: {},
  buttonText: { fontSize: 16, fontWeight: '700' },
  orRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  hr: { flex: 1, borderBottomWidth: 1, marginHorizontal: 10 },
  orText: { fontSize: 12 },
  buttonAlt: { flexDirection: 'row', borderWidth: 1, marginBottom: 12 },
  buttonAltText: { fontSize: 15, fontWeight: '700', marginLeft: 8 },
  iconRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  iconSvg: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  footRow: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 },
  foot: { fontSize: 12, textAlign: 'center' },
  link: { textDecorationLine: 'underline' },
});
