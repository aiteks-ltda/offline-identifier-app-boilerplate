import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { cactus, MODEL_CONFIGS, type ModelProfile } from '../../cactus';
import { ModelSelection } from '../../components/ModelSelection';

export default function SettingsScreen() {
  const router = useRouter();
  const [highQualityMode, setHighQualityMode] = useState(true);
  const [saveOriginalImages, setSaveOriginalImages] = useState(true);
  const [autoIdentify, setAutoIdentify] = useState(false);
  const [currentModel, setCurrentModel] = useState<ModelProfile>('light');
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [selectedNewModel, setSelectedNewModel] = useState<ModelProfile | null>(null);
  const [isSwitchingModel, setIsSwitchingModel] = useState(false);
  const [switchProgress, setSwitchProgress] = useState(0);
  const [switchStatus, setSwitchStatus] = useState('');

  useEffect(() => {
    loadSettings();
    loadCurrentModel();
  }, []);
  
  const loadCurrentModel = async () => {
    const model = await cactus.getCurrentModel();
    setCurrentModel(model);
  };

  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('app_settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        setHighQualityMode(parsed.highQualityMode ?? true);
        setSaveOriginalImages(parsed.saveOriginalImages ?? true);
        setAutoIdentify(parsed.autoIdentify ?? false);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (key: string, value: boolean) => {
    try {
      const settings = await AsyncStorage.getItem('app_settings');
      const current = settings ? JSON.parse(settings) : {};
      current[key] = value;
      await AsyncStorage.setItem('app_settings', JSON.stringify(current));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all saved plant analyses and reset the app. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'plant_analyses',
                'app_settings',
                'onboarding_complete',
              ]);
              Alert.alert('Success', 'All data has been cleared. The app will restart.', [
                { text: 'OK', onPress: () => router.replace('/') }
              ]);
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  const handleResetOnboarding = () => {
    Alert.alert(
      'Reset Onboarding',
      'This will show the onboarding screens again on next app launch.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('onboarding_complete');
              Alert.alert('Success', 'Onboarding has been reset.', [
                { text: 'OK', onPress: () => router.replace('/') }
              ]);
            } catch (error) {
              console.error('Error resetting onboarding:', error);
            }
          },
        },
      ]
    );
  };
  
  const handleChangeModel = () => {
    setSelectedNewModel(currentModel);
    setShowModelSelector(true);
  };
  
  const handleConfirmModelChange = async () => {
    if (!selectedNewModel || selectedNewModel === currentModel) {
      setShowModelSelector(false);
      return;
    }
    
    Alert.alert(
      'Change AI Model',
      `This will download the new model (${MODEL_CONFIGS[selectedNewModel].sizeInfo}). The current model will be removed. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change Model',
          onPress: async () => {
            setShowModelSelector(false);
            setIsSwitchingModel(true);
            setSwitchProgress(0);
            setSwitchStatus('Preparing...');
            
            try {
              await cactus.switchModel(selectedNewModel, (progress, status) => {
                setSwitchProgress(progress);
                setSwitchStatus(status);
              });
              
              setCurrentModel(selectedNewModel);
              Alert.alert('Success', 'AI model changed successfully!');
            } catch (error) {
              console.error('Error switching model:', error);
              Alert.alert('Error', 'Failed to change model. Please try again.');
            } finally {
              setIsSwitchingModel(false);
            }
          },
        },
      ]
    );
  };

  const SettingRow = ({ 
    icon, 
    title, 
    subtitle, 
    value, 
    onValueChange 
  }: { 
    icon: string; 
    title: string; 
    subtitle: string; 
    value?: boolean; 
    onValueChange?: (value: boolean) => void;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon as any} size={24} color="#10B981" />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        </View>
      </View>
      {onValueChange && (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#D1D5DB', true: '#10B981' }}
          thumbColor="#fff"
        />
      )}
    </View>
  );

  const ActionRow = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    destructive = false 
  }: { 
    icon: string; 
    title: string; 
    subtitle: string; 
    onPress: () => void;
    destructive?: boolean;
  }) => (
    <TouchableOpacity style={styles.actionRow} onPress={onPress}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon as any} size={24} color={destructive ? '#EF4444' : '#10B981'} />
      </View>
      <View style={styles.settingText}>
        <Text style={[styles.settingTitle, destructive && styles.destructiveText]}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Image Settings</Text>
          
          <SettingRow
            icon="image"
            title="High Quality Mode"
            subtitle="Use higher quality for better accuracy"
            value={highQualityMode}
            onValueChange={(value) => {
              setHighQualityMode(value);
              saveSettings('highQualityMode', value);
            }}
          />
          
          <SettingRow
            icon="save"
            title="Save Original Images"
            subtitle="Keep original photos in analyses"
            value={saveOriginalImages}
            onValueChange={(value) => {
              setSaveOriginalImages(value);
              saveSettings('saveOriginalImages', value);
            }}
          />
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Model</Text>
          
          <ActionRow
            icon="cube"
            title={MODEL_CONFIGS[currentModel].name}
            subtitle={`Currently using • ${MODEL_CONFIGS[currentModel].sizeInfo}`}
            onPress={handleChangeModel}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Analysis Settings</Text>
          
          <SettingRow
            icon="flash"
            title="Auto-Identify"
            subtitle="Automatically analyze after taking photo"
            value={autoIdentify}
            onValueChange={(value) => {
              setAutoIdentify(value);
              saveSettings('autoIdentify', value);
            }}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <ActionRow
            icon="refresh"
            title="Reset Onboarding"
            subtitle="Show introduction screens again"
            onPress={handleResetOnboarding}
          />
          
          <ActionRow
            icon="trash"
            title="Clear All Data"
            subtitle="Delete all analyses and settings"
            onPress={handleClearData}
            destructive
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <View style={styles.aboutInfo}>
            <Text style={styles.aboutText}>Plant Identifier v1.0.0</Text>
          </View>
        </View>
      </ScrollView>
      
      {/* Model Selection Modal */}
      <Modal
        visible={showModelSelector}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModelSelector(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change AI Model</Text>
              <TouchableOpacity onPress={() => setShowModelSelector(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <ModelSelection
              selectedModel={selectedNewModel}
              onSelectModel={setSelectedNewModel}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModelSelector(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirmModelChange}
                disabled={!selectedNewModel || selectedNewModel === currentModel}
              >
                <Text style={styles.confirmButtonText}>Change Model</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Model Switch Progress Modal */}
      <Modal
        visible={isSwitchingModel}
        animationType="fade"
        transparent={true}
      >
        <View style={styles.progressModalContainer}>
          <View style={styles.progressModalContent}>
            <ActivityIndicator size="large" color="#10B981" style={styles.progressSpinner} />
            <Text style={styles.progressTitle}>Switching Model</Text>
            <Text style={styles.progressStatus}>{switchStatus}</Text>
            <Text style={styles.progressPercentage}>{`${Math.round(switchProgress * 100)}%`}</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  destructiveText: {
    color: '#EF4444',
  },
  aboutInfo: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  aboutText: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 4,
  },
  aboutSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  confirmButton: {
    backgroundColor: '#10B981',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  progressModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
  },
  progressSpinner: {
    marginBottom: 20,
  },
  progressTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  progressStatus: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
    textAlign: 'center',
  },
  progressPercentage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
});