import React, { useEffect, useState } from 'react';
import './global.css';
import { View, StyleSheet, SafeAreaView, AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { TimerScreen } from './screens/TimerScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { RestrictedAppsScreen } from './screens/RestrictedAppsScreen';
import { TodayRhythm } from './components/Rhythm/TodayRhythm';
import { BottomNav, ScreenName } from './components/Navigation/BottomNav';
import { GuardrailOverlay } from './components/Timer/GuardrailOverlay';
import { useThemeStore } from './store/useThemeStore';
import { useTimerStore } from './store/useTimerStore';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName | 'restricted_apps'>('timer');
  const [showGuardrail, setShowGuardrail] = useState(false);
  const { palette, loadPalette } = useThemeStore();
  const { 
    mode, timerState, autoLockApps, distractionSecondsToday, 
    updateStats, loadState, tick, syncBackgroundTime, resetTimer 
  } = useTimerStore();
  
  const appStateRef = React.useRef(AppState.currentState);
  const backgroundTimeRef = React.useRef<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const init = async () => {
      await loadPalette();
      await loadState();
      setIsLoaded(true);
    };
    init();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    
    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoaded, tick]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appStateRef.current.match(/active/) && nextAppState.match(/inactive|background/)) {
        // App went to background
        backgroundTimeRef.current = Date.now();
      }

      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        // App came to foreground
        syncBackgroundTime();
        
        if (mode === 'focus' && timerState === 'running' && autoLockApps) {
          setShowGuardrail(true);
          
          if (backgroundTimeRef.current) {
            const diff = Math.round((Date.now() - backgroundTimeRef.current) / 1000);
            if (diff > 5) { // Only count if away for more than 5s
              updateStats({ distractionSecondsToday: distractionSecondsToday + diff });
            }
          }
        } else if (timerState !== 'running') {
          // Smart Notification logic (Functionality 6)
          // If app opened and no focus session is active, show a rare reminder
          const now = Date.now();
          const { lastFocusReminderTimestamp, updateSettings } = useTimerStore.getState();
          const twoHoursInMs = 2 * 60 * 60 * 1000;
          
          if (!lastFocusReminderTimestamp || (now - lastFocusReminderTimestamp) > twoHoursInMs) {
            Notifications.scheduleNotificationAsync({
              content: {
                title: "Ready to focus? 🎯",
                body: "You planned to focus today. Start a session now.",
                data: { action: 'start_focus' },
              },
              trigger: null, // show immediately
            });
            updateSettings({ lastFocusReminderTimestamp: now });
          }
        }
      }
      
      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [syncBackgroundTime, mode, timerState, autoLockApps, distractionSecondsToday, updateStats]);

  if (!isLoaded) return null; // Or a loading spinner

  return (
    <View style={styles.container}>
      <StatusBar style={palette.id === 'midnight' ? 'light' : 'dark'} />
      
      {/* The main white/light card that stacks above */}
      <View style={styles.cardContainer}>
        {currentScreen === 'timer' && <TimerScreen />}
        {currentScreen === 'insights' && <InsightsScreen />}
        {currentScreen === 'settings' && <SettingsScreen onNavigateToRestrictedApps={() => setCurrentScreen('restricted_apps')} />}
        {currentScreen === 'restricted_apps' && <RestrictedAppsScreen onBack={() => setCurrentScreen('settings')} />}
      </View>

      <GuardrailOverlay 
        isVisible={showGuardrail} 
        onContinue={() => setShowGuardrail(false)}
        onEndSession={() => {
          setShowGuardrail(false);
          resetTimer();
        }}
      />
      
      {/* The dark bottom section that stays fixed */}
      <SafeAreaView style={[styles.bottomSection, { backgroundColor: '#111111' }]}>
        <TodayRhythm />
        <View style={styles.spacer} />
        <BottomNav 
          currentScreen={currentScreen === 'restricted_apps' ? 'settings' : currentScreen} 
          onNavigate={setCurrentScreen} 
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111', 
  },
  cardContainer: {
    flex: 1,
    zIndex: 10,
  },
  bottomSection: {
    zIndex: 1,
  },
  spacer: {
    height: 16,
  }
});
