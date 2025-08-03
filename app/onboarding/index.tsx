import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cactus, MODEL_CONFIGS, type ModelProfile } from '../../cactus';
import { Ionicons } from '@expo/vector-icons';
import { ModelSelection } from '../../components/ModelSelection';

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingDots, setLoadingDots] = useState('');
  const [downloadedMB, setDownloadedMB] = useState(0);
  const [selectedModel, setSelectedModel] = useState<ModelProfile | null>(null);
  const [totalMB, setTotalMB] = useState(300);
  const [downloadStages, setDownloadStages] = useState({
    vision: false,
    language: false,
    setup: false,
  });

  useEffect(() => {
    console.log('[Onboarding] Screen mounted, current step:', currentStep);
    console.log('[Onboarding] Steps:', steps.map(s => s.title));
    return () => {
      console.log('[Onboarding] Screen unmounting');
    };
  }, []);

  // Animate loading dots
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingDots(prev => prev.length >= 3 ? '' : prev + '.');
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isLoading]);
  
  // Update total MB when model is selected and save selection
  useEffect(() => {
    if (selectedModel) {
      setTotalMB(MODEL_CONFIGS[selectedModel].totalSizeMB);
      // Save model selection immediately
      cactus.setCurrentModel(selectedModel).catch(console.error);
    }
  }, [selectedModel]);


  useEffect(() => {
    console.log('[Onboarding] Step changed to:', currentStep);
    console.log('[Onboarding] Current step data:', steps[currentStep]);
  }, [currentStep]);

  const steps = [
    {
      icon: 'leaf',
      title: 'Welcome to Plant Identifier',
      description: 'Identify plants instantly using AI technology',
      type: 'info' as const,
    },
    {
      icon: 'camera',
      title: 'Take Photos',
      description: 'Snap a photo or choose from your gallery to identify any plant',
      type: 'info' as const,
    },
    {
      icon: 'analytics',
      title: 'Get Detailed Analysis',
      description: 'Receive comprehensive information about the plant species, care tips, and more',
      type: 'info' as const,
    },
    {
      icon: 'cube',
      title: 'Choose Your AI Model',
      description: 'Select the model that best fits your needs',
      type: 'model-selection' as const,
    },
    {
      icon: 'download',
      title: 'Setting Up',
      description: 'Downloading AI models for offline plant identification.',
      type: 'download' as const,
    },
  ];

  const handleNext = async () => {
    console.log('[Onboarding] handleNext called, current step:', currentStep);
    const currentStepData = steps[currentStep];
    
    // Check if model is selected when on model selection step
    if (currentStepData.type === 'model-selection' && !selectedModel) {
      Alert.alert('Select a Model', 'Please choose an AI model to continue');
      return;
    }
    
    if (currentStep < steps.length - 1) {
      console.log('[Onboarding] Moving to next step');
      setCurrentStep(currentStep + 1);
    } else {
      console.log('[Onboarding] Last step reached, starting model initialization');
      // Start model initialization
      await initializeModels();
    }
  };

  const initializeModels = async () => {
    console.log('[Onboarding] === MODEL INITIALIZATION STARTED ===');
    setIsLoading(true);
    const startTime = Date.now();
    
    try {
      console.log('[Onboarding] Calling cactus.initialize()...');
      await cactus.initialize((progress) => {
        console.log(`[Onboarding] Progress: ${(progress * 100).toFixed(1)}%`);
        setLoadingProgress(progress);
        setDownloadedMB(Math.round(progress * totalMB));
        
        // Update download stages based on actual progress
        // Vision Model completes when both VLM and MMProj are done (60%)
        if (progress >= 0.6) {
          setDownloadStages(prev => ({ ...prev, vision: true }));
        }
        // Language Model completes at 90%
        if (progress >= 0.9) {
          setDownloadStages(prev => ({ ...prev, language: true }));
        }
        // Setup completes at 95%+
        if (progress >= 0.95) {
          setDownloadStages(prev => ({ ...prev, setup: true }));
        }
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`[Onboarding] Model initialization completed in ${duration}s`);

      console.log('[Onboarding] Marking onboarding as complete...');
      // Mark onboarding as complete
      await AsyncStorage.setItem('onboarding_complete', 'true');
      console.log('[Onboarding] Onboarding marked as complete');
      
      console.log('[Onboarding] Navigating to main app...');
      // Navigate to main app
      router.replace('/(tabs)/identify');
    } catch (error: any) {
      console.error('[Onboarding] === MODEL INITIALIZATION FAILED ===');
      console.error('[Onboarding] Error:', error);
      console.error('[Onboarding] Error message:', error.message);
      console.error('[Onboarding] Error stack:', error.stack);
      
      let friendlyMessage = 'We couldn\'t complete the setup. ';
      if (error.message?.includes('network') || error.message?.includes('internet')) {
        friendlyMessage += 'Please check your internet connection and try again.';
      } else if (error.message?.includes('space')) {
        friendlyMessage += 'Your device may be low on storage space.';
      } else {
        friendlyMessage += 'This might be a temporary issue. Please try again.';
      }
      
      Alert.alert(
        'Setup Incomplete',
        friendlyMessage,
        [
          { 
            text: 'Try Again', 
            onPress: async () => {
              setLoadingProgress(0);
              setDownloadedMB(0);
              setDownloadStages({ vision: false, language: false, setup: false });
              await cactus.cleanupModelFiles();
              initializeModels();
            },
            style: 'default'
          },
          { 
            text: 'Cancel', 
            style: 'cancel',
            onPress: () => {
              setIsLoading(false);
              setLoadingProgress(0);
              setDownloadedMB(0);
              setDownloadStages({ vision: false, language: false, setup: false });
            }
          }
        ]
      );
      // Always reset states on error
      setIsLoading(false);
      setLoadingProgress(0);
      setDownloadedMB(0);
    }
  };

  const currentStepData = steps[currentStep];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.mainContent}>
          <View style={styles.iconContainer}>
            <Ionicons 
              name={currentStepData.icon as any} 
              size={100} 
              color="#10B981" 
            />
          </View>
          
          {currentStepData.type !== 'model-selection' && (
            <>
              <Text style={styles.title}>{currentStepData.title}</Text>
              <Text style={styles.description}>{currentStepData.description}</Text>
            </>
          )}
          
          {currentStepData.type === 'model-selection' && (
            <ModelSelection
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
              disabled={isLoading}
            />
          )}

          {currentStepData.type === 'download' && isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#10B981" style={styles.spinner} />
              
              <Text style={styles.loadingText}>
                {`Downloading${loadingDots}`}
              </Text>
              
              <Text style={styles.downloadProgress}>
                {`${downloadedMB} MB / ${totalMB} MB`}
              </Text>
              
              <View style={styles.stagesContainer}>
                <View style={styles.stageItem}>
                  <Ionicons 
                    name={downloadStages.vision ? "checkmark-circle" : "ellipse-outline"} 
                    size={24} 
                    color={downloadStages.vision ? "#10B981" : "#9CA3AF"} 
                  />
                  <Text style={[styles.stageText, downloadStages.vision && styles.stageTextComplete]}>
                    Vision Model
                  </Text>
                </View>
                
                <View style={styles.stageItem}>
                  <Ionicons 
                    name={downloadStages.language ? "checkmark-circle" : "ellipse-outline"} 
                    size={24} 
                    color={downloadStages.language ? "#10B981" : "#9CA3AF"} 
                  />
                  <Text style={[styles.stageText, downloadStages.language && styles.stageTextComplete]}>
                    Language Model
                  </Text>
                </View>
                
                <View style={styles.stageItem}>
                  <Ionicons 
                    name={downloadStages.setup ? "checkmark-circle" : "ellipse-outline"} 
                    size={24} 
                    color={downloadStages.setup ? "#10B981" : "#9CA3AF"} 
                  />
                  <Text style={[styles.stageText, downloadStages.setup && styles.stageTextComplete]}>
                    Finalizing Setup
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.dotsContainer}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentStep && styles.activeDot,
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        {currentStep > 0 && !isLoading && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setCurrentStep(currentStep - 1)}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.button, isLoading && styles.disabledButton]}
          onPress={handleNext}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {currentStep === steps.length - 1 ? 'Download & Start' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 40,
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80, // Space for dots
  },
  iconContainer: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#111827',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 40,
    lineHeight: 24,
  },
  loadingContainer: {
    marginTop: 30,
    alignItems: 'center',
    width: '100%',
  },
  spinner: {
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 18,
    color: '#374151',
    marginBottom: 16,
    fontWeight: '500',
  },
  downloadProgress: {
    fontSize: 18,
    color: '#374151',
    fontWeight: '500',
    marginBottom: 4,
  },
  stagesContainer: {
    marginTop: 24,
    width: '100%',
    paddingHorizontal: 20,
  },
  stageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stageText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginLeft: 12,
    fontWeight: '500',
  },
  stageTextComplete: {
    color: '#10B981',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 20,
    paddingTop: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#10B981',
    width: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  button: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    flex: 1,
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  backButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 18,
    fontWeight: '600',
  },
});