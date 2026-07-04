import { Redirect } from 'expo-router';

export default function IndexRedirect() {
  // Use the Redirect component so navigation happens declaratively
  // after the Router has mounted, avoiding "navigate before mount" errors.
  return <Redirect href="/welcome" />;
}
