import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Modal, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { cactus } from '../../cactus';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ModelInitializerProps {
  onComplete: () => void;
  onCancel?: () => void;
}

export default function ModelInitializer({ onComplete, onCancel }: ModelInitializerProps) {
  const [showWarning, setShowWarning] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [currentFileSize, setCurrentFileSize] = useState('');
  const [downloadedSize, setDownloadedSize] = useState('');
  const [downloadSpeed, setDownloadSpeed] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [lastUpdateTime, setLastUpdateTime] = useState<number | null>(null);
  const [lastProgress, setLastProgress] = useState(0);
  const [activityDots, setActivityDots] = useState('');
  
  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  // Start animations when downloading
  useEffect(() => {
    if (isDownloading) {
      // Pulse animation for the icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Shimmer animation for progress bar
      Animated.loop(
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();
      
      // Rotating animation for activity indicator
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        })
      ).start();
      
      // Activity dots animation
      const dotsInterval = setInterval(() => {
        setActivityDots(prev => {
          if (prev === '...') return '';
          return prev + '.';
        });
      }, 500);
      
      return () => clearInterval(dotsInterval);
    }
  }, [isDownloading]);

  const handleProceed = async () => {
    setShowWarning(false);
    setIsDownloading(true);
    setStartTime(Date.now());

    try {
      await cactus.initialize((progress) => {
        setDownloadProgress(progress);
        
        // Update download speed calculation
        const now = Date.now();
        if (lastUpdateTime && progress > lastProgress) {
          const timeDiff = (now - lastUpdateTime) / 1000; // seconds
          const progressDiff = progress - lastProgress;
          const totalSize = 1024; // ~1GB in MB
          const sizeDiff = totalSize * progressDiff;
          const speed = sizeDiff / timeDiff;
          setDownloadSpeed(`${speed.toFixed(1)} MB/s`);
        }
        setLastUpdateTime(now);
        setLastProgress(progress);
        
        // Detailed file information based on progress ranges
        if (progress === 0) {
          setCurrentFile('Connecting to server');
          setCurrentFileSize('');
          setDownloadedSize('');
        } else if (progress < 0.4) {
          setCurrentFile('Vision Model (SmolVLM2)');
          setCurrentFileSize('~500 MB');
          setDownloadedSize(`${(500 * (progress / 0.4)).toFixed(0)} MB`);
        } else if (progress < 0.6) {
          setCurrentFile('Vision Projector Module');
          setCurrentFileSize('~100 MB');
          const fileProgress = (progress - 0.4) / 0.2;
          setDownloadedSize(`${(100 * fileProgress).toFixed(0)} MB`);
        } else if (progress < 0.9) {
          setCurrentFile('Language Model (Qwen2)');
          setCurrentFileSize('~400 MB');
          const fileProgress = (progress - 0.6) / 0.3;
          setDownloadedSize(`${(400 * fileProgress).toFixed(0)} MB`);
        } else {
          setCurrentFile('Initializing Models');
          setCurrentFileSize('');
          setDownloadedSize('');
        }
      });

      // Mark models as initialized
      await AsyncStorage.setItem('models_initialized', 'true');
      onComplete();
    } catch (error: any) {
      console.error('Failed to initialize models:', error);
      const errorMessage = error.message || 'Failed to download AI models. Please check your internet connection and try again.';
      
      Alert.alert(
        'Download Failed',
        errorMessage,
        [
          { text: 'Retry', onPress: handleProceed },
          { text: 'Cancel', style: 'cancel', onPress: onCancel }
        ]
      );
      setIsDownloading(false);
      setDownloadProgress(0);
      setCurrentFile('');
      setCurrentFileSize('');
      setDownloadedSize('');
      setDownloadSpeed('');
    }
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getEstimatedTime = (): string => {
    if (!startTime || downloadProgress === 0) return 'Calculating...';
    
    const elapsedMs = Date.now() - startTime;
    const elapsedSeconds = elapsedMs / 1000;
    const totalEstimatedSeconds = elapsedSeconds / downloadProgress;
    const remainingSeconds = totalEstimatedSeconds - elapsedSeconds;
    
    return formatTime(Math.max(0, remainingSeconds));
  };

  if (showWarning) {
    return (
      <Modal
        visible={true}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.warningContainer}>
            <Ionicons name="download-outline" size={60} color="#10B981" />
            
            <Text style={styles.warningTitle}>AI Models Required</Text>
            <Text style={styles.warningText}>
              To identify plants offline, we need to download AI models to your device.
            </Text>

            <View style={styles.infoBox}>
              <View style={styles.infoRow}>
                <Ionicons name="cube-outline" size={20} color="#6B7280" />
                <Text style={styles.infoText}>Total size: ~1 GB</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={20} color="#6B7280" />
                <Text style={styles.infoText}>Time: 5-15 minutes (varies by connection)</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="wifi-outline" size={20} color="#6B7280" />
                <Text style={styles.infoText}>Wi-Fi recommended</Text>
              </View>
            </View>

            <View style={styles.warningBox}>
              <Ionicons name="information-circle" size={20} color="#F59E0B" />
              <Text style={styles.warningBoxText}>
                Download may appear slow at times but is working. Please be patient.
              </Text>
            </View>
            
            <Text style={styles.noteText}>
              Models are downloaded once and work offline afterwards.
            </Text>

            <View style={styles.buttonRow}>
              {onCancel && (
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={onCancel}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.button, styles.proceedButton]}
                onPress={handleProceed}
              >
                <Text style={styles.proceedButtonText}>Download Models</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  if (isDownloading) {
    const rotateInterpolate = rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });
    
    const shimmerTranslate = shimmerAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [-200, 200],
    });
    
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.downloadingContainer}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Ionicons name="leaf" size={80} color="#10B981" />
          </Animated.View>
          
          <Text style={styles.downloadingTitle}>Downloading AI Models</Text>
          <Text style={styles.downloadingSubtitle}>This may take several minutes</Text>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[styles.progressFill, { width: `${downloadProgress * 100}%` }]} 
              />
              {/* Shimmer effect */}
              <Animated.View 
                style={[
                  styles.shimmer,
                  {
                    transform: [{ translateX: shimmerTranslate }],
                    width: `${downloadProgress * 100}%`,
                  }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {(downloadProgress * 100).toFixed(0)}%
            </Text>
          </View>

          <View style={styles.downloadDetails}>
            <View style={styles.fileInfo}>
              <Text style={styles.currentFileText}>
                {currentFile}{activityDots}
              </Text>
              <Text style={styles.fileSizeText}>
                {downloadedSize && currentFileSize ? `${downloadedSize} / ${currentFileSize}` : 'Preparing download...'}
              </Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="speedometer-outline" size={16} color="#6B7280" />
                <Text style={styles.statText}>{downloadSpeed || 'Calculating...'}</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="time-outline" size={16} color="#6B7280" />
                <Text style={styles.statText}>{getEstimatedTime()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.helpTextContainer}>
            <Text style={styles.helpText}>
              Downloading AI models for offline plant identification
            </Text>
            <Text style={styles.helpSubtext}>
              Please keep the app open and maintain a stable internet connection
            </Text>
          </View>

          {/* Animated dots to show activity */}
          <View style={styles.activityContainer}>
            <View style={styles.dotContainer}>
              <Animated.View 
                style={[
                  styles.dot,
                  {
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.1],
                      outputRange: [0.3, 1],
                    }),
                  }
                ]} 
              />
              <Animated.View 
                style={[
                  styles.dot,
                  styles.dotMiddle,
                  {
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.1],
                      outputRange: [0.6, 0.3],
                    }),
                  }
                ]} 
              />
              <Animated.View 
                style={[
                  styles.dot,
                  {
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.1],
                      outputRange: [1, 0.6],
                    }),
                  }
                ]} 
              />
            </View>
            
            {/* Rotating indicator */}
            <Animated.View
              style={{
                transform: [{ rotate: rotateInterpolate }],
              }}
            >
              <Ionicons name="sync-outline" size={24} color="#10B981" />
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  warningContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  warningTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  infoBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 8,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningBoxText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
  noteText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  proceedButton: {
    backgroundColor: '#10B981',
  },
  proceedButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  downloadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  downloadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 24,
    marginBottom: 8,
  },
  downloadingSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 40,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  currentFileText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
  },
  fileSizeText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  downloadDetails: {
    width: '100%',
    marginTop: 20,
  },
  fileInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
    marginBottom: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: '#6B7280',
  },
  helpTextContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  helpText: {
    fontSize: 15,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 4,
  },
  helpSubtext: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  spinner: {
    marginTop: 8,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    opacity: 0.5,
  },
  activityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
  },
  dotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  dotMiddle: {
    marginHorizontal: 4,
  },
});