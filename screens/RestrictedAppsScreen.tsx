import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Switch } from 'react-native';
import { useTimerStore } from '../store/useTimerStore';
import { useThemeStore } from '../store/useThemeStore';
import { ChevronLeft, Plus, X as CloseIcon } from 'lucide-react-native';

const POPULAR_APPS = ['Instagram', 'TikTok', 'Reddit', 'X', 'YouTube', 'Safari', 'Facebook', 'Snapchat', 'WhatsApp', 'Netflix'];

export function RestrictedAppsScreen({ onBack }: { onBack: () => void }) {
  const { restrictedApps, toggleRestrictedApp } = useTimerStore();
  const { palette } = useThemeStore();
  const [newAppName, setNewAppName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Combine popular apps with custom apps from restrictedApps
  const allAppOptions = Array.from(new Set([...POPULAR_APPS, ...restrictedApps]));

  const handleAddApp = () => {
    if (newAppName.trim()) {
      if (!restrictedApps.includes(newAppName.trim())) {
        toggleRestrictedApp(newAppName.trim());
      }
      setNewAppName('');
      setIsAdding(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={28} color={palette.primaryText} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: palette.primaryText }]}>Restricted Apps</Text>
        <View style={{ width: 28 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.description, { color: palette.secondaryText }]}>
          Selected apps will be restricted during your focus sessions to help you stay productive.
        </Text>

        <View style={styles.listContainer}>
          {allAppOptions.map((app) => (
            <View key={app} style={[styles.appRow, { borderBottomColor: palette.secondaryText + '20' }]}>
              <Text style={[styles.appName, { color: palette.primaryText }]}>{app}</Text>
              <Switch
                value={restrictedApps.includes(app)}
                onValueChange={() => toggleRestrictedApp(app)}
                trackColor={{ true: palette.focusColor, false: palette.secondaryText + '40' }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>

        {!isAdding ? (
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: palette.timerBlock }]}
            onPress={() => setIsAdding(true)}
          >
            <Plus size={20} color={palette.timerText} />
            <Text style={[styles.addButtonText, { color: palette.timerText }]}>Add App</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.inputContainer, { backgroundColor: palette.timerBlock }]}>
            <TextInput
              style={[styles.input, { color: palette.timerText }]}
              placeholder="App Name"
              placeholderTextColor={palette.secondaryText}
              value={newAppName}
              onChangeText={setNewAppName}
              autoFocus
            />
            <View style={styles.inputActions}>
              <TouchableOpacity onPress={() => setIsAdding(false)}>
                <CloseIcon size={20} color={palette.secondaryText} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddApp} disabled={!newAppName.trim()}>
                <Plus size={24} color={newAppName.trim() ? palette.focusColor : palette.secondaryText} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 32,
    textAlign: 'center',
  },
  listContainer: {
    marginBottom: 24,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  appName: {
    fontSize: 17,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 10,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    marginTop: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  inputActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  }
});
