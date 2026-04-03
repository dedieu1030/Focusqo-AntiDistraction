import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { useTimerStore } from '../store/useTimerStore';
import { useThemeStore } from '../store/useThemeStore';
import { PALETTES } from '../constants/Palettes';

export function SettingsScreen({ onNavigateToRestrictedApps }: { onNavigateToRestrictedApps: () => void }) {
  const settings = useTimerStore();
  
  const { activePaletteId, palette, setPalette } = useThemeStore();

  const handleDurationChange = (key: keyof typeof settings, current: any, delta: number) => {
    if (typeof current !== 'number') return;
    const newValue = Math.max(1, Math.min(60, current + delta));
    settings.updateSettings({ [key]: newValue });
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: palette.primaryText }]}>Settings</Text>
      
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.secondaryText }]}>Durations & Cycles</Text>
        
        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Focus (min)</Text>
          <View style={styles.stepper}>
            <TouchableOpacity onPress={() => handleDurationChange('focusDurationMin', settings.focusDurationMin, -1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.stepperValue, { color: palette.primaryText }]}>{settings.focusDurationMin}</Text>
            <TouchableOpacity onPress={() => handleDurationChange('focusDurationMin', settings.focusDurationMin, 1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Short Break (min)</Text>
          <View style={styles.stepper}>
            <TouchableOpacity onPress={() => handleDurationChange('breakDurationMin', settings.breakDurationMin, -1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.stepperValue, { color: palette.primaryText }]}>{settings.breakDurationMin}</Text>
            <TouchableOpacity onPress={() => handleDurationChange('breakDurationMin', settings.breakDurationMin, 1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Long Break (min)</Text>
          <View style={styles.stepper}>
            <TouchableOpacity onPress={() => handleDurationChange('longBreakDurationMin', settings.longBreakDurationMin, -1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.stepperValue, { color: palette.primaryText }]}>{settings.longBreakDurationMin}</Text>
            <TouchableOpacity onPress={() => handleDurationChange('longBreakDurationMin', settings.longBreakDurationMin, 1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Cycles before Long Break</Text>
          <View style={styles.stepper}>
            <TouchableOpacity onPress={() => handleDurationChange('cyclesBeforeLongBreak', settings.cyclesBeforeLongBreak, -1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.stepperValue, { color: palette.primaryText }]}>{settings.cyclesBeforeLongBreak}</Text>
            <TouchableOpacity onPress={() => handleDurationChange('cyclesBeforeLongBreak', settings.cyclesBeforeLongBreak, 1)}>
              <Text style={[styles.stepperBtn, { color: palette.accentColor }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.secondaryText }]}>Preferences</Text>
        
        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Sound Notifications</Text>
          <Switch 
            value={settings.soundEnabled} 
            onValueChange={(v) => settings.updateSettings({ soundEnabled: v })}
            trackColor={{ true: palette.focusColor }}
          />
        </View>

        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Haptic Feedback</Text>
          <Switch 
            value={settings.hapticEnabled} 
            onValueChange={(v) => settings.updateSettings({ hapticEnabled: v })}
            trackColor={{ true: palette.focusColor }}
          />
        </View>

        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Timer Shape</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {(['rounded', 'circle', 'arch'] as const).map(shape => {
              let s: any = { borderRadius: 8 };
              if (shape === 'circle') s = { borderRadius: 16 };
              if (shape === 'arch') s = { borderTopLeftRadius: 16, borderTopRightRadius: 16, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 };
              
              const isActive = settings.timerShape === shape;
              
              return (
                <TouchableOpacity 
                  key={shape}
                  onPress={() => settings.updateSettings({ timerShape: shape })}
                  style={[{
                    width: 28, height: 36, 
                    backgroundColor: isActive ? palette.focusColor : palette.accentColor + '40',
                  }, s]}
                />
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.secondaryText }]}>Anti-Distraction</Text>
        
        <TouchableOpacity 
          style={styles.settingRow} 
          onPress={onNavigateToRestrictedApps}
        >
          <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Restricted Apps</Text>
          <Text style={{ color: palette.accentColor, fontSize: 16, fontWeight: '600' }}>Manage</Text>
        </TouchableOpacity>

        <View style={styles.settingRow}>
          <View style={{ flex: 1, marginRight: 16 }}>
            <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Auto focus next session</Text>
            <Text style={{ color: palette.secondaryText, fontSize: 12 }}>Bypass start button after breaks</Text>
          </View>
          <Switch 
            value={settings.autoFocus} 
            onValueChange={(v) => settings.updateSettings({ autoFocus: v })}
            trackColor={{ true: palette.focusColor }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={{ flex: 1, marginRight: 16 }}>
            <Text style={[styles.settingLabel, { color: palette.primaryText }]}>Auto lock apps</Text>
            <Text style={{ color: palette.secondaryText, fontSize: 12 }}>Enforce deep focus during timer</Text>
          </View>
          <Switch 
            value={settings.autoLockApps} 
            onValueChange={(v) => settings.updateSettings({ autoLockApps: v })}
            trackColor={{ true: palette.focusColor }}
          />
        </View>
      </View>

      <View style={[styles.section, { marginBottom: 60 }]}>
        <Text style={[styles.sectionTitle, { color: palette.secondaryText }]}>Color Palette</Text>
        <View style={styles.palettesContainer}>
          {Object.values(PALETTES).map(p => (
            <TouchableOpacity 
              key={p.id}
              style={[
                styles.paletteCard,
                { backgroundColor: p.background },
                activePaletteId === p.id && { borderColor: palette.focusColor, borderWidth: 2 }
              ]}
              onPress={() => setPalette(p.id)}
            >
              <Text style={[styles.paletteName, { color: p.primaryText }]}>{p.name}</Text>
              <View style={styles.paletteColors}>
                <View style={[styles.colorDot, { backgroundColor: p.timerBlock }]} />
                <View style={[styles.colorDot, { backgroundColor: p.focusColor }]} />
                <View style={[styles.colorDot, { backgroundColor: p.breakColor }]} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  content: {
    paddingTop: 80,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 40,
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stepperBtn: {
    fontSize: 24,
    fontWeight: '600',
    paddingHorizontal: 10,
  },
  stepperValue: {
    fontSize: 16,
    fontWeight: '600',
    width: 24,
    textAlign: 'center',
  },
  palettesContainer: {
    gap: 12,
  },
  paletteCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paletteName: {
    fontSize: 16,
    fontWeight: '500',
  },
  paletteColors: {
    flexDirection: 'row',
    gap: 8,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
});
