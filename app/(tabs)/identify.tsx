/**
 * Main Plant Identifier Screen
 * 
 * This is the core screen of the application that allows users to:
 * - Take photos or select from gallery
 * - Analyze plants using on-device AI models
 * - View detailed plant information
 * - Save identification history
 * 
 * The AI processing happens entirely on-device for privacy
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { cactus, Message } from '../../cactus';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

/**
 * 🚨 CUSTOMIZE THIS INTERFACE FOR YOUR USE CASE! 🚨
 * 
 * This interface defines what information your app extracts from images.
 * Change 'PlantAnalysis' to match your domain (PetAnalysis, VehicleAnalysis, etc.)
 * 
 * Examples for different use cases:
 * 
 * For Pet Identification:
 * interface PetAnalysis {
 *   breed_name: string;
 *   species: string;
 *   size_category: string;
 *   temperament: string;
 *   care_needs: string;
 *   good_with_children: string;
 *   confidence: number;
 * }
 * 
 * For Vehicle Identification:
 * interface VehicleAnalysis {
 *   make: string;
 *   model: string;
 *   year_range: string;
 *   body_type: string;
 *   engine_specs: string;
 *   market_value: string;
 *   confidence: number;
 * }
 * 
 * For Art/Style Analysis:
 * interface ArtAnalysis {
 *   style_movement: string;
 *   period: string;
 *   technique: string;
 *   color_palette: string;
 *   subject_matter: string;
 *   similar_artists: string;
 *   confidence: number;
 * }
 */
// ⚠️ RENAME THIS INTERFACE TO MATCH YOUR DOMAIN!
interface PlantAnalysis {  // TODO: Rename to [YourDomain]Analysis
  common_name: string;      // TODO: Change these fields
  scientific_name: string;  // to match what you're
  family: string;          // identifying
  description: string;
  care_level: string;
  water_needs: string;
  sunlight_needs: string;
  growth_rate: string;
  mature_size: string;
  native_region: string;
  toxicity: string;
  confidence: number;
}

/**
 * IdentifyScreen Component
 * 
 * The main component for plant identification functionality.
 * Handles the complete flow from image selection to AI analysis.
 */
export default function IdentifyScreen() {
  const router = useRouter();
  
  // State management for the identification process
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<PlantAnalysis | null>(null);
  
  // Permission hooks for camera and photo library access
  const [cameraPermission, requestCameraPermission] = ImagePicker.useCameraPermissions();
  const [mediaLibraryPermission, requestMediaLibraryPermission] = ImagePicker.useMediaLibraryPermissions();

  React.useEffect(() => {
    console.log('[Identify] Screen mounted');
    console.log('[Identify] Initial state:', {
      selectedImage: selectedImage ? 'set' : 'null',
      isAnalyzing,
      analysis: analysis ? 'present' : 'null',
      cameraPermission: cameraPermission?.status,
      mediaLibraryPermission: mediaLibraryPermission?.status
    });
    return () => {
      console.log('[Identify] Screen unmounting');
    };
  }, []);

  /**
   * Presents image source selection dialog
   * 
   * Shows an action sheet allowing users to choose between:
   * - Taking a new photo with camera
   * - Selecting from photo library
   * - Cancelling the action
   */
  const handleSelectImage = () => {
    console.log('[Identify] handleSelectImage called');
    Alert.alert(
      'Select Image',
      'Choose from where you want to select an image',
      [
        { text: 'Camera', onPress: openCamera },
        { text: 'Gallery', onPress: openGallery },
        { text: 'Cancel', style: 'cancel', onPress: () => console.log('[Identify] Image selection cancelled') }
      ]
    );
  };

  /**
   * Opens device camera for photo capture
   * 
   * Handles:
   * - Permission requests if not granted
   * - Camera launch with optimal settings
   * - Image capture and state update
   * - Error handling for camera failures
   */
  const openCamera = async () => {
    console.log('[Identify] openCamera called');
    console.log('[Identify] Current camera permission:', cameraPermission?.status);
    
    if (!cameraPermission?.granted) {
      console.log('[Identify] Requesting camera permission...');
      const permission = await requestCameraPermission();
      console.log('[Identify] Camera permission result:', permission);
      
      if (!permission.granted) {
        console.log('[Identify] Camera permission denied');
        Alert.alert('Permission needed', 'Camera permission is required to take photos.');
        return;
      }
    }

    try {
      console.log('[Identify] Launching camera...');
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.9, // Reduced quality to avoid memory issues
        aspect: [4, 3],
      });

      console.log('[Identify] Camera result:', {
        canceled: result.canceled,
        assetsCount: result.assets?.length || 0,
        firstAssetUri: result.assets?.[0]?.uri ? 'present' : 'missing'
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        console.log('[Identify] Selected image from camera:', imageUri);
        console.log('[Identify] Image details:', {
          width: result.assets[0].width,
          height: result.assets[0].height,
          type: result.assets[0].type
        });
        setSelectedImage(imageUri);
        setAnalysis(null);
      } else {
        console.log('[Identify] Camera capture cancelled');
      }
    } catch (error) {
      console.error('[Identify] Error opening camera:', error);
      console.error('[Identify] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      Alert.alert('Error', 'Failed to open camera');
    }
  };

  /**
   * Opens photo library for image selection
   * 
   * Handles:
   * - Permission requests if not granted
   * - Photo picker launch with editing enabled
   * - Image selection and state update
   * - Error handling for picker failures
   */
  const openGallery = async () => {
    console.log('[Identify] openGallery called');
    console.log('[Identify] Current media library permission:', mediaLibraryPermission?.status);
    
    if (!mediaLibraryPermission?.granted) {
      console.log('[Identify] Requesting media library permission...');
      const permission = await requestMediaLibraryPermission();
      console.log('[Identify] Media library permission result:', permission);
      
      if (!permission.granted) {
        console.log('[Identify] Media library permission denied');
        Alert.alert('Permission needed', 'Gallery permission is required to select photos.');
        return;
      }
    }

    try {
      console.log('[Identify] Launching image library...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6, // Reduced quality to avoid memory issues
        aspect: [4, 3],
      });

      console.log('[Identify] Gallery result:', {
        canceled: result.canceled,
        assetsCount: result.assets?.length || 0,
        firstAssetUri: result.assets?.[0]?.uri ? 'present' : 'missing'
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        console.log('[Identify] Selected image from gallery:', imageUri);
        console.log('[Identify] Image details:', {
          width: result.assets[0].width,
          height: result.assets[0].height,
          type: result.assets[0].type,
          fileName: result.assets[0].fileName
        });
        setSelectedImage(imageUri);
        setAnalysis(null);
      } else {
        console.log('[Identify] Gallery selection cancelled');
      }
    } catch (error) {
      console.error('[Identify] Error opening gallery:', error);
      console.error('[Identify] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      Alert.alert('Error', 'Failed to open photo library');
    }
  };

  /**
   * Main AI analysis function
   * 
   * This is where the magic happens! The function:
   * 1. Validates that an image is selected
   * 2. Ensures AI models are loaded and ready
   * 3. Sends image to Vision-Language Model (VLM) for analysis
   * 4. Processes the response to extract structured plant data
   * 5. Saves results to local storage
   * 
   * The entire process runs on-device without internet connection
   */
  const analyzeImage = async () => {
    console.log('[Identify] === IMAGE ANALYSIS STARTED ===');
    console.log('[Identify] Selected image:', selectedImage);
    
    if (!selectedImage) {
      console.log('[Identify] No image selected, aborting analysis');
      return;
    }

    // Check if models are initialized
    console.log('[Identify] Checking if models are ready...');
    let modelsReady = cactus.isReady();
    console.log('[Identify] Models ready:', modelsReady);
    
    if (!modelsReady) {
      console.log('[Identify] Models not ready, checking if files exist...');
      const filesExist = await cactus.checkModelFiles();
      
      if (filesExist) {
        console.log('[Identify] Model files exist, attempting initialization...');
        setIsAnalyzing(true);
        try {
          await cactus.initialize((progress) => {
            console.log(`[Identify] Initialization progress: ${(progress * 100).toFixed(1)}%`);
          });
          console.log('[Identify] Models initialized successfully');
          modelsReady = true;
        } catch (error) {
          console.error('[Identify] Failed to initialize models:', error);
          console.error('[Identify] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
          Alert.alert(
            'Model Error',
            'Failed to initialize AI models. Please try again or restart the app.',
            [{ text: 'OK' }]
          );
          setIsAnalyzing(false);
          return;
        }
      } else {
        console.error('[Identify] Model files missing!');
        Alert.alert(
          'Models Not Found',
          'AI model files are missing. Please go through the setup process again.',
          [{ text: 'OK', onPress: () => router.replace('/onboarding') }]
        );
        setIsAnalyzing(false);
        return;
      }
    }

    setIsAnalyzing(true);
    const analysisStartTime = Date.now();
    
    try {
      // Debug mode - use simpler prompt if needed
      const useDebugPrompt = false; // Set to true to test with simple prompt
      const useSimplePrompt = false; // Set to true for very simple prompt
      
      /**
       * 🚨 CRITICAL CUSTOMIZATION POINT! 🚨
       * 
       * This prompt determines what your app identifies!
       * Replace the entire prompt below with your domain-specific instructions.
       * 
       * EXAMPLES:
       * 
       * For Pet Identification:
       * "Identify the breed of dog or cat in this image.
       *  BREED: [breed name]
       *  SPECIES: [Dog/Cat]
       *  DESCRIPTION: [physical characteristics]
       *  CONFIDENCE: [Certain/Likely/Possible/Unsure]"
       * 
       * For Vehicle Identification:
       * "Identify the vehicle in this image.
       *  MAKE & MODEL: [manufacturer - model name]
       *  YEAR: [estimated year or range]
       *  TYPE: [car/truck/SUV/motorcycle]
       *  FEATURES: [notable features]
       *  CONFIDENCE: [Certain/Likely/Possible/Unsure]"
       * 
       * For Art Analysis:
       * "Analyze the artwork in this image.
       *  STYLE: [art movement or style]
       *  PERIOD: [time period]
       *  TECHNIQUE: [medium and technique]
       *  SUBJECT: [what is depicted]
       *  CONFIDENCE: [Certain/Likely/Possible/Unsure]"
       */
      // ⚠️ REPLACE THIS ENTIRE PROMPT WITH YOUR DOMAIN-SPECIFIC VERSION!
      const visionPrompt = useDebugPrompt 
        ? "What plant is this? Describe what you see."
        : useSimplePrompt
        ? `Look at this image. What plant do you see?
PLANT NAME: [your answer]
DESCRIPTION: [what you observe]
CONFIDENCE: [Certain/Likely/Possible/Unsure]`
        : `IMPORTANT: Look at THIS SPECIFIC IMAGE and identify the plant you see. Do not use examples unless the plant in the image matches them.

Analyze the plant in THIS IMAGE and respond in this format:

PLANT NAME: [Common name - Scientific name]
(Format example only: "Rose - Rosa chinensis")

DESCRIPTION: [Describe what YOU SEE in THIS IMAGE]
- What color are the flowers/leaves in THIS image?
- What shape/pattern do you observe?
- What distinctive features are visible?

CONFIDENCE: [Based on THIS image]
- Certain (90%+ sure based on clear features)
- Likely (60-90% sure)
- Possible (30-60% sure)
- Unsure (less than 30% sure)

CRITICAL: Base your answer ONLY on what you see in THIS IMAGE. The examples below are just to help you understand plant features, NOT to pick from:

Feature guide (USE ONLY IF THESE FEATURES MATCH THE IMAGE):
- If you see layered petals in circles → might be Rose
- If you see hanging bell-shaped flowers → might be Fuchsia
- If you see large trumpet-shaped flowers → might be Hibiscus
- If you see small clustered round flowers → might be Geranium
- If you see thick fleshy leaves → might be Succulent

Remember: 
- Identify the ACTUAL plant in THIS image, not just pick an example
- If you see pink/red flowers, don't automatically say "Rose"
- If you see white flowers, don't automatically say "Fuchsia"
- Look at ALL features: leaves, stems, flower shape, growth pattern
- Be honest about uncertainty - use "Unsure" if you can't identify it`;

      console.log('[Identify] Sending image to VLM for analysis...');
      console.log('[Identify] Using debug prompt:', useDebugPrompt);
      console.log('[Identify] Vision prompt length:', visionPrompt.length);
      console.log('[Identify] Full vision prompt:', visionPrompt);

      // Note: Images are passed via params in cactus.analyzeImage, not in messages

      const vlmStartTime = Date.now();
      const visionResponse = await cactus.analyzeImage(selectedImage, visionPrompt);
      const vlmDuration = ((Date.now() - vlmStartTime) / 1000).toFixed(2);
      
      console.log('[Identify] VLM analysis completed in', vlmDuration, 'seconds');
      console.log('[Identify] Vision response length:', visionResponse.length);
      console.log('[Identify] === FULL VISION RESPONSE FROM VLM ===');
      console.log('[Identify] Response:', visionResponse);
      console.log('[Identify] === END VISION RESPONSE ===');
      
      // Check if response seems valid
      if (!visionResponse || visionResponse.length < 10) {
        console.error('[Identify] WARNING: Vision response seems too short or empty!');
        console.error('[Identify] Raw response:', JSON.stringify(visionResponse));
      }
      
      // Check if response contains expected botanical terms
      const botanicalTerms = ['leaf', 'plant', 'flower', 'stem', 'species', 'identification'];
      const containsBotanicalTerms = botanicalTerms.some(term => 
        visionResponse.toLowerCase().includes(term)
      );
      console.log('[Identify] Response contains botanical terms:', containsBotanicalTerms);
      
      if (!containsBotanicalTerms) {
        console.warn('[Identify] WARNING: Response may not be plant-related!');
      }

      /**
       * 🚨 CUSTOMIZE THIS JSON EXTRACTION! 🚨
       * 
       * This prompt converts the AI's response into structured JSON.
       * Update it to match your interface fields!
       * 
       * The JSON structure here MUST match your interface above.
       */
      // ⚠️ UPDATE THIS TO MATCH YOUR INTERFACE FIELDS!
      const structurePrompt = `Extract plant information from this text and create a JSON object.

Text: ${visionResponse}

Instructions:
1. Look for "PLANT NAME:" section
   - Extract common name and scientific name
   - Format: "Common Name - Scientific name"
   
2. Map confidence levels:
   - "Certain" = 0.9
   - "Likely" = 0.7
   - "Possible" = 0.5
   - "Unsure" = 0.2

3. For these specific plants, use correct information:
   - Fuchsia: family "Onagraceae", needs "Partial shade", "Moderate" water
   - Rose: family "Rosaceae", needs "Full sun", "Moderate" water
   - Hibiscus: family "Malvaceae", needs "Full sun", "High" water
   - Monstera: family "Araceae", needs "Partial shade", "Moderate" water
   - Orchid: family "Orchidaceae", needs "Partial shade", "Low" water

JSON format required:
{
  "common_name": "[extracted common name]",
  "scientific_name": "[extracted scientific name]",
  "family": "[plant family based on species]",
  "description": "[summarize the DESCRIPTION section]",
  "care_level": "Easy/Moderate/Difficult/Unknown",
  "water_needs": "Low/Moderate/High/Unknown",
  "sunlight_needs": "Full sun/Partial shade/Full shade/Unknown",
  "growth_rate": "Slow/Moderate/Fast/Unknown",
  "mature_size": "Unknown",
  "native_region": "Unknown",
  "toxicity": "Unknown",
  "confidence": [number based on CONFIDENCE section]
}

Return ONLY valid JSON.`;

      console.log('[Identify] Sending to LLM for structuring...');
      console.log('[Identify] Structure prompt length:', structurePrompt.length);

      const structureMessages: Message[] = [
        { role: 'system', content: 'You are a botanical expert. Respond only with valid JSON.' },
        { role: 'user', content: structurePrompt }
      ];

      const llmStartTime = Date.now();
      const jsonResponse = await cactus.generateResponse(structurePrompt);
      const llmDuration = ((Date.now() - llmStartTime) / 1000).toFixed(2);
      
      console.log('[Identify] LLM structuring completed in', llmDuration, 'seconds');
      console.log('[Identify] JSON response length:', jsonResponse.length);
      console.log('[Identify] === FULL LLM JSON RESPONSE ===');
      console.log('[Identify] Raw JSON:', jsonResponse);
      console.log('[Identify] === END LLM JSON RESPONSE ===');
      
      try {
        console.log('[Identify] Parsing JSON response...');
        const parsedAnalysis = JSON.parse(jsonResponse);
        
        // Ensure confidence is a valid number
        if (typeof parsedAnalysis.confidence !== 'number' || isNaN(parsedAnalysis.confidence)) {
          console.warn('[Identify] Invalid confidence value:', parsedAnalysis.confidence);
          parsedAnalysis.confidence = 0.2; // Default to low confidence
        }
        
        // Ensure confidence is between 0 and 1
        parsedAnalysis.confidence = Math.max(0, Math.min(1, parsedAnalysis.confidence));
        
        console.log('[Identify] Successfully parsed plant analysis:', {
          common_name: parsedAnalysis.common_name,
          scientific_name: parsedAnalysis.scientific_name,
          confidence: parsedAnalysis.confidence
        });
        
        setAnalysis(parsedAnalysis);
        
        // Save to storage
        console.log('[Identify] Saving analysis to storage...');
        await saveAnalysis(parsedAnalysis, selectedImage);
        
        const totalDuration = ((Date.now() - analysisStartTime) / 1000).toFixed(2);
        console.log('[Identify] === IMAGE ANALYSIS COMPLETED ===');
        console.log('[Identify] Total analysis time:', totalDuration, 'seconds');
      } catch (parseError) {
        console.error('[Identify] Failed to parse JSON:', parseError);
        console.error('[Identify] Raw JSON response:', jsonResponse);
        Alert.alert('Analysis Error', 'Failed to process plant information. Please try again.');
      }
    } catch (error) {
      console.error('[Identify] Error analyzing image:', error);
      console.error('[Identify] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      Alert.alert('Error', 'Failed to analyze the image. Please try again.');
    } finally {
      setIsAnalyzing(false);
      console.log('[Identify] Analysis state reset');
    }
  };

  /**
   * Saves analysis results to persistent storage
   * 
   * Stores:
   * - Plant identification data
   * - Associated image URI
   * - Timestamp for history tracking
   * - Unique ID for each analysis
   * 
   * Data is stored in AsyncStorage for offline access
   */
  const saveAnalysis = async (analysisData: PlantAnalysis, imageUri: string) => {
    console.log('[Identify] saveAnalysis called');
    try {
      const analyses = await AsyncStorage.getItem('plant_analyses');
      const existingAnalyses = analyses ? JSON.parse(analyses) : [];
      console.log('[Identify] Existing analyses count:', existingAnalyses.length);
      
      const newAnalysis = {
        id: Date.now().toString(),
        ...analysisData,
        imageUri,
        timestamp: new Date().toISOString(),
      };
      
      console.log('[Identify] Creating new analysis entry:', {
        id: newAnalysis.id,
        plant: newAnalysis.common_name,
        timestamp: newAnalysis.timestamp
      });
      
      existingAnalyses.unshift(newAnalysis);
      await AsyncStorage.setItem('plant_analyses', JSON.stringify(existingAnalyses));
      console.log('[Identify] Analysis saved successfully');
      console.log('[Identify] Total analyses now:', existingAnalyses.length);
    } catch (error) {
      console.error('[Identify] Error saving analysis:', error);
      console.error('[Identify] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    }
  };

  /**
   * Resets the screen for a new identification
   * 
   * Clears current image and analysis to start fresh
   */
  const handleNewIdentification = () => {
    console.log('[Identify] handleNewIdentification called');
    console.log('[Identify] Resetting state for new identification');
    setSelectedImage(null);
    setAnalysis(null);
    console.log('[Identify] State reset complete');
  };
  
  const runDiagnostics = async () => {
    console.log('[Identify] === RUNNING DIAGNOSTICS ===');
    try {
      // Check basic model state
      const isReady = cactus.isReady();
      console.log('[Identify] Cactus isReady:', isReady);
      
      const diagnostics = await cactus.getDiagnosticInfo();
      console.log('[Identify] Model diagnostics:', JSON.stringify(diagnostics, null, 2));
      
      // Test simple VLM call only if models are ready
      if (selectedImage && isReady) {
        console.log('[Identify] Testing simple VLM call...');
        try {
          const testResponse = await cactus.analyzeImage(
            selectedImage, 
            "What is in this image? Answer in one sentence."
          );
          console.log('[Identify] Simple test response:', testResponse);
        } catch (testError) {
          console.error('[Identify] Test VLM call failed:', testError);
        }
      } else if (!isReady) {
        console.log('[Identify] Skipping VLM test - models not ready');
        // Try to reinitialize if needed
        console.log('[Identify] Attempting to reinitialize models...');
        await cactus.initialize(() => {});
      }
      
      Alert.alert(
        'Diagnostics', 
        `Models Ready: ${isReady}\nCurrent Model: ${diagnostics.currentModel || 'none'}\nCheck logs for details`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('[Identify] Diagnostic error:', error);
      Alert.alert('Diagnostic Error', error instanceof Error ? error.message : 'Unknown error');
    }
    console.log('[Identify] === DIAGNOSTICS COMPLETE ===');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            {/* 🚨 CUSTOMIZE: Change these labels to match your app */}
            <Text style={styles.title}>Plant Identifier</Text>
            <Text style={styles.subtitle}>Take or select a photo to identify</Text>
          </View>
          {analysis && (
            <View style={styles.headerButtons}>
              {/* <TouchableOpacity 
                style={[styles.newButton, styles.diagnosticButton]} 
                onPress={runDiagnostics}
              >
                <Ionicons name="bug" size={20} color="#6B7280" />
              </TouchableOpacity> */}
              <TouchableOpacity 
                style={styles.newButton} 
                onPress={handleNewIdentification}
              >
                <Ionicons name="add-circle" size={24} color="#fff" />
                <Text style={styles.newButtonText}>New</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!selectedImage ? (
          <TouchableOpacity style={styles.imageSelector} onPress={handleSelectImage}>
            <Ionicons name="camera" size={60} color="#9CA3AF" />
            <Text style={styles.selectImageText}>Tap to select an image</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.imageContainer}>
            <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
            <TouchableOpacity
              style={styles.changeImageButton}
              onPress={handleSelectImage}
            >
              <Ionicons name="camera" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {selectedImage && !analysis && (
          <TouchableOpacity
            style={[styles.analyzeButton, isAnalyzing && styles.disabledButton]}
            onPress={analyzeImage}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.analyzeButtonText}>Analyzing...</Text>
              </>
            ) : (
              <>
                {/* 🚨 CUSTOMIZE: Change icon and text to match your domain */}
                <Ionicons name="leaf" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.analyzeButtonText}>Identify Plant</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {analysis && (
          <>
            <View style={styles.analysisContainer}>
              <View style={styles.analysisHeader}>
                <Text style={styles.commonName}>{analysis.common_name}</Text>
                <Text style={[
                  styles.scientificName,
                  (analysis.confidence || 0) < 0.5 && styles.lowConfidenceText
                ]}>{analysis.scientific_name}</Text>
                <Text style={styles.family}>Family: {analysis.family}</Text>
                {(analysis.confidence || 0) < 0.5 && (
                  <View style={styles.warningBadge}>
                    <Ionicons name="warning" size={16} color="#F59E0B" />
                    <Text style={styles.warningText}>Low confidence identification</Text>
                  </View>
                )}
              </View>

              <Text style={styles.description}>{analysis.description}</Text>

              <View style={styles.infoGrid}>
                {/* 🚨 CUSTOMIZE: Change these info items to match your data */}
                {/* Icons: water, sunny, paw, car, color-palette, cube, calendar, etc. */}
                <InfoItem icon="water" label="Water" value={analysis.water_needs} />
                <InfoItem icon="sunny" label="Sunlight" value={analysis.sunlight_needs} />
                <InfoItem icon="trending-up" label="Growth" value={analysis.growth_rate} />
                <InfoItem icon="resize" label="Size" value={analysis.mature_size} />
              </View>

              <View style={styles.additionalInfo}>
                {/* 🚨 CUSTOMIZE: Update these rows to show your data */}
                <InfoRow label="Care Level" value={analysis.care_level} />
                <InfoRow label="Native Region" value={analysis.native_region} />
                <InfoRow label="Toxicity" value={analysis.toxicity} />
                <InfoRow label="Confidence" value={`${((analysis.confidence || 0) * 100).toFixed(0)}%`} />
              </View>
            </View>

            <TouchableOpacity
              style={styles.newIdentificationButton}
              onPress={handleNewIdentification}
            >
              {/* 🚨 CUSTOMIZE: Update button text */}
              <Ionicons name="camera" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.newIdentificationButtonText}>Identify Another Plant</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * InfoItem Component
 * 
 * Reusable component for displaying plant characteristics
 * with icons in a grid layout
 */
const InfoItem = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
  <View style={styles.infoItem}>
    <Ionicons name={icon as any} size={24} color="#10B981" />
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

/**
 * InfoRow Component
 * 
 * Simple row component for displaying key-value pairs
 * in the additional information section
 */
const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoRowLabel}>{label}:</Text>
    <Text style={styles.infoRowValue}>{value}</Text>
  </View>
);

/**
 * Styles for the Identify Screen
 * 
 * Well-organized styles following React Native best practices.
 * Uses a clean, modern design with good contrast and spacing.
 */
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 12,
  },
  newButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    padding: 20,
  },
  imageSelector: {
    height: 300,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectImageText: {
    marginTop: 12,
    fontSize: 16,
    color: '#9CA3AF',
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  selectedImage: {
    width: '100%',
    height: 300,
    borderRadius: 12,
  },
  changeImageButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzeButton: {
    marginTop: 20,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  analyzeButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  analysisContainer: {
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  analysisHeader: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  commonName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  scientificName: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#6B7280',
    marginTop: 4,
  },
  family: {
    fontSize: 14,
    color: '#10B981',
    marginTop: 4,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#4B5563',
    marginBottom: 20,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
    marginBottom: 20,
  },
  infoItem: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    marginTop: 2,
  },
  additionalInfo: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoRowLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoRowValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  newIdentificationButton: {
    marginTop: 20,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newIdentificationButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  lowConfidenceText: {
    color: '#F59E0B',
  },
  warningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#F59E0B',
    marginLeft: 4,
    fontWeight: '500',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  diagnosticButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
  },
});