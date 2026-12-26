import {Stack} from 'expo-router';
import {StatusBar as ExpoStatusBar} from 'expo-status-bar';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {ThemeProvider, useTheme} from '@/shared/ThemeContext';
import {SessionProvider} from '@/shared/SessionContext';
import {IdentifyQueueProvider} from '@/ai/IdentifyQueueService';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {GradientBackground} from '@/shared/components/GradientBackground';
import {
  useFonts,
  Outfit_400Regular,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';
import {View, Text, StatusBar} from 'react-native';

// Dark status-bar icons on the light theme (they were white-on-white).
function ThemedStatusBar() {
  const {mode} = useTheme();
  return <ExpoStatusBar style={mode === 'high-contrast' ? 'light' : 'dark'} />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FDFBF7',
        }}>
        <StatusBar barStyle="dark-content" />
        <Text style={{color: '#1e293b', fontSize: 24, fontWeight: 'bold'}}>
          Ocal...
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <ThemeProvider>
        <ThemedStatusBar />
        <SessionProvider>
          <IdentifyQueueProvider>
            <SafeAreaProvider>
              <GradientBackground>
                <Stack screenOptions={{headerShown: false}}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen
                    name="settings"
                    options={{presentation: 'modal'}}
                  />
                  <Stack.Screen
                    name="detail/[id]"
                    options={{presentation: 'modal'}}
                  />
                </Stack>
              </GradientBackground>
            </SafeAreaProvider>
          </IdentifyQueueProvider>
        </SessionProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
