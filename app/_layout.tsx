import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cactus } from '../cactus';
import ModelInitializer from './components/ModelInitializer';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isCheckingInit, setIsCheckingInit] = useState(true);
  const [needsModelInit, setNeedsModelInit] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    console.log('[Layout] === ROOT LAYOUT MOUNTED ===');
    console.log('[Layout] Color scheme:', colorScheme);
    checkInitialization();
    return () => {
      console.log('[Layout] === ROOT LAYOUT UNMOUNTING ===');
    };
  }, []);

  const checkInitialization = async () => {
    console.log('[Layout] Starting initialization check...');
    const startTime = Date.now();
    
    try {
      // Check onboarding status
      console.log('[Layout] Checking onboarding status...');
      const onboardingComplete = await AsyncStorage.getItem('onboarding_complete');
      console.log('[Layout] Onboarding complete:', onboardingComplete);
      setHasCompletedOnboarding(onboardingComplete === 'true');

      // If onboarding is complete, check if models need initialization
      if (onboardingComplete === 'true') {
        console.log('[Layout] Onboarding complete, checking model initialization...');
        const needsInit = await cactus.needsInitialization();
        console.log('[Layout] Models need initialization:', needsInit);
        setNeedsModelInit(needsInit);
      } else {
        console.log('[Layout] Onboarding not complete, skipping model check');
      }
    } catch (error) {
      console.error('[Layout] Error checking initialization:', error);
      console.error('[Layout] Error stack:', error.stack);
    } finally {
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`[Layout] Initialization check completed in ${duration}s`);
      setIsCheckingInit(false);
      console.log('[Layout] Hiding splash screen...');
      SplashScreen.hideAsync();
    }
  };

  const handleModelInitComplete = async () => {
    console.log('[Layout] handleModelInitComplete called');
    setNeedsModelInit(false);
    // Ensure models are marked as initialized
    console.log('[Layout] Marking models as initialized in AsyncStorage...');
    await AsyncStorage.setItem('models_initialized', 'true');
    console.log('[Layout] Model initialization complete');
  };

  const handleModelInitCancel = async () => {
    console.log('[Layout] handleModelInitCancel called');
    console.log('[Layout] User cancelled model initialization, resetting onboarding...');
    // If user cancels, reset onboarding so they go through it again
    await AsyncStorage.removeItem('onboarding_complete');
    setHasCompletedOnboarding(false);
    setNeedsModelInit(false);
    console.log('[Layout] Onboarding reset, user will need to go through it again');
  };

  if (isCheckingInit) {
    console.log('[Layout] Still checking initialization, keeping splash screen...');
    return null; // Keep splash screen visible
  }

  // Show model initializer if needed
  if (hasCompletedOnboarding && needsModelInit) {
    console.log('[Layout] Showing model initializer...');
    return (
      <ModelInitializer 
        onComplete={handleModelInitComplete}
        onCancel={handleModelInitCancel}
      />
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
      </Stack>
    </ThemeProvider>
  );
}
