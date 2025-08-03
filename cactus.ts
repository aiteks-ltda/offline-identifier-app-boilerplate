/**
 * Cactus AI Model Manager
 * 
 * This file manages the AI models used for plant identification.
 * It handles:
 * - Model downloads from HuggingFace
 * - Model initialization and memory management
 * - Image analysis using Vision-Language Models (VLM)
 * - Text processing using Large Language Models (LLM)
 * 
 * All processing happens on-device for complete privacy
 */

import { CactusVLM, CactusLM } from 'cactus-react-native';
import type { CactusOAICompatibleMessage } from 'cactus-react-native';
import RNFS from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Re-export message type for convenience
export type Message = CactusOAICompatibleMessage;

// Model profile options - can be extended with more models
export type ModelProfile = 'heavy' | 'light';

/**
 * Model Configuration Interface
 * 
 * Defines all necessary information for downloading and using AI models.
 * Add new models by extending MODEL_CONFIGS below.
 */
export interface ModelConfig {
  id: ModelProfile;
  name: string;
  description: string;
  sizeInfo: string;
  totalSizeMB: number;
  vlmUrl: string;        // Vision-Language Model URL
  mmprojUrl: string;     // Multi-modal projection file URL
  vlmFileName: string;
  mmprojFileName: string;
}

/**
 * Available AI Models
 * 
 * Configure different models here based on your needs:
 * - 'light': Fast, efficient model suitable for most devices (~300MB)
 * - 'heavy': More accurate but requires more resources (~3.5GB)
 * 
 * To add new models:
 * 1. Add a new ModelProfile type
 * 2. Add configuration here with HuggingFace URLs
 * 3. Test on target devices
 */
const MODEL_CONFIGS: Record<ModelProfile, ModelConfig> = {
  heavy: {
    id: 'heavy',
    name: 'Best accuracy but heavy',
    description: 'Most accurate results with advanced vision capabilities',
    sizeInfo: '~3.5 GB',
    totalSizeMB: 3500,
    vlmUrl: 'https://huggingface.co/Cactus-Compute/Gemma3-4B-Instruct-GGUF/resolve/main/gemma-3-4b-it-Q4_K_M.gguf',
    mmprojUrl: 'https://huggingface.co/Cactus-Compute/Gemma3-4B-Instruct-GGUF/resolve/main/mmproj-model-f16.gguf',
    vlmFileName: 'gemma-3-4b-it-Q4_K_M.gguf',
    mmprojFileName: 'mmproj-model-f16.gguf',
  },
  light: {
    id: 'light',
    name: 'Good accuracy and light',
    description: 'Fast and efficient with good results',
    sizeInfo: '~300 MB',
    totalSizeMB: 300,
    vlmUrl: 'https://huggingface.co/Cactus-Compute/SmolVLM2-500m-Instruct-GGUF/resolve/main/SmolVLM2-500M-Video-Instruct-Q8_0.gguf',
    mmprojUrl: 'https://huggingface.co/Cactus-Compute/SmolVLM2-500m-Instruct-GGUF/resolve/main/mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf',
    vlmFileName: 'SmolVLM2-500M-Video-Instruct-Q8_0.gguf',
    mmprojFileName: 'mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf',
  },
};

// LLM for text processing and JSON extraction
const llmUrl = 'https://huggingface.co/Qwen/Qwen2-1.5B-Instruct-GGUF/resolve/main/qwen2-1_5b-instruct-q8_0.gguf';

// Stop tokens to prevent models from generating endlessly
const stopWords = ['<|end_of_text|>', '<|endoftext|>', '</s>', '<end_of_utterance>', '<|im_end|>'];

/**
 * CactusManager Class
 * 
 * Singleton manager for AI model operations.
 * Handles the complete lifecycle of AI models from download to inference.
 */
class CactusManager {
  private vlm: CactusVLM | null = null;          // Vision-Language Model instance
  private llm: CactusLM | null = null;           // Language Model instance
  private isInitialized = false;                 // Track initialization state
  private currentModel: ModelProfile | null = null;  // Currently loaded model

  /**
   * Downloads model files with progress tracking
   * 
   * @param url - The download URL (usually from HuggingFace)
   * @param fileName - Local filename to save as
   * @param onProgress - Callback for progress updates (0-1)
   * @returns Path to downloaded file
   * 
   * Files are cached to avoid re-downloading
   */
  async downloadFile(url: string, fileName: string, onProgress: (progress: number) => void): Promise<string> {
    const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
    console.log(`[Cactus] Download check for ${fileName}`);
    console.log(`[Cactus] Target path: ${filePath}`);

    if (await RNFS.exists(filePath)) {
      const stat = await RNFS.stat(filePath);
      console.log(`[Cactus] File already exists: ${fileName}`);
      console.log(`[Cactus] File size: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`[Cactus] File modified: ${new Date(stat.mtime * 1000).toISOString()}`);
      return filePath;
    }

    console.log(`[Cactus] Starting download: ${fileName}`);
    console.log(`[Cactus] Download URL: ${url}`);
    onProgress(0);

    const downloadOptions = {
      fromUrl: url,
      toFile: filePath,
      progress: (res: any) => {
        const progress = res.bytesWritten / res.contentLength;
        const mbWritten = (res.bytesWritten / 1024 / 1024).toFixed(2);
        const mbTotal = (res.contentLength / 1024 / 1024).toFixed(2);
        console.log(`[Cactus] Download progress ${fileName}: ${mbWritten}MB / ${mbTotal}MB (${(progress * 100).toFixed(1)}%)`);
        onProgress(progress);
      },
      progressInterval: 500, // Update every 500ms for smooth progress
      background: true,
      discretionary: true,
    };

    console.log(`[Cactus] Starting RNFS download with options:`, JSON.stringify(downloadOptions, null, 2));
    const { promise } = RNFS.downloadFile(downloadOptions);

    const result = await promise;
    console.log(`[Cactus] Download result for ${fileName}:`, JSON.stringify(result));
    
    if (result.statusCode === 200) {
      const stat = await RNFS.stat(filePath);
      console.log(`[Cactus] Download complete: ${fileName}`);
      console.log(`[Cactus] Final file size: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`[Cactus] File saved at: ${filePath}`);
      return filePath;
    } else {
      console.error(`[Cactus] Download failed for ${fileName}`);
      console.error(`[Cactus] Status code: ${result.statusCode}`);
      console.error(`[Cactus] Result:`, result);
      throw new Error(`Failed to download ${fileName} - Status: ${result.statusCode}`);
    }
  }

  async getCurrentModel(): Promise<ModelProfile> {
    try {
      const stored = await AsyncStorage.getItem('selected_model');
      return (stored as ModelProfile) || 'light';
    } catch {
      return 'light';
    }
  }

  async setCurrentModel(model: ModelProfile): Promise<void> {
    await AsyncStorage.setItem('selected_model', model);
    this.currentModel = model;
  }

  async cleanupModelFiles(specificModel?: ModelProfile): Promise<void> {
    console.log('[Cactus] Cleaning up model files...');
    let files: string[] = [];
    
    if (specificModel) {
      const config = MODEL_CONFIGS[specificModel];
      files = [config.vlmFileName, config.mmprojFileName];
    } else {
      // Clean all model files
      files = [
        ...Object.values(MODEL_CONFIGS).flatMap(config => [
          config.vlmFileName,
          config.mmprojFileName
        ]),
        'qwen2-1_5b-instruct-q8_0.gguf'
      ];
    }
    
    for (const file of files) {
      const filePath = `${RNFS.DocumentDirectoryPath}/${file}`;
      try {
        if (await RNFS.exists(filePath)) {
          await RNFS.unlink(filePath);
          console.log(`[Cactus] Deleted: ${file}`);
        }
      } catch (error) {
        console.error(`[Cactus] Error deleting ${file}:`, error);
      }
    }
  }

  /**
   * Initializes AI models for use
   * 
   * This is the main initialization function that:
   * 1. Downloads model files if needed
   * 2. Loads models into memory
   * 3. Runs a quick test to ensure they work
   * 
   * @param onProgress - Progress callback (0-1)
   * @throws Error if initialization fails
   */
  async initialize(onProgress: (progress: number) => void): Promise<void> {
    console.log('[Cactus] === INITIALIZATION STARTED ===');
    console.log('[Cactus] Current state:', {
      isInitialized: this.isInitialized,
      vlm: this.vlm ? 'loaded' : 'null',
      llm: this.llm ? 'loaded' : 'null'
    });
    
    if (this.isInitialized) {
      console.log('[Cactus] Already initialized, skipping...');
      return;
    }

    try {
      // Get selected model
      const selectedModel = await this.getCurrentModel();
      const modelConfig = MODEL_CONFIGS[selectedModel];
      this.currentModel = selectedModel;
      
      console.log('[Cactus] Using model:', modelConfig.name);
      console.log('[Cactus] Starting model downloads...');
      
      // Download all models with correct progress ranges
      const [vlmPath, mmprojPath, llmPath] = await Promise.all([
        this.downloadFile(modelConfig.vlmUrl, modelConfig.vlmFileName, (p) => onProgress(p * 0.4)),
        this.downloadFile(modelConfig.mmprojUrl, modelConfig.mmprojFileName, (p) => onProgress(0.4 + p * 0.2)),
        this.downloadFile(llmUrl, 'qwen2-1_5b-instruct-q8_0.gguf', (p) => onProgress(0.6 + p * 0.3)),
      ]);

      console.log('[Cactus] Downloads complete, starting VLM initialization...');
      console.log('[Cactus] VLM model path:', vlmPath);
      console.log('[Cactus] MMProj path:', mmprojPath);
      onProgress(0.95);

      // Use smaller context for light model to avoid memory issues
      const isLightModel = selectedModel === 'light';
      const vlmConfig = {
        model: vlmPath,
        mmproj: mmprojPath,
        n_ctx: isLightModel ? 1024 : 2048, // Smaller context for light model
        n_batch: isLightModel ? 16 : 32, // Smaller batch for light model
        n_gpu_layers: 99,
        n_threads: 4,
      };
      console.log('[Cactus] VLM config:', JSON.stringify(vlmConfig, null, 2));

      console.log('[Cactus] Calling CactusVLM.init()...');
      const { vlm, error: vlmError } = await CactusVLM.init(vlmConfig);
      console.log('[Cactus] VLM init result:', { vlm: vlm ? 'object' : 'null', error: vlmError });

      if (vlmError) {
        console.error('[Cactus] VLM initialization error:', vlmError);
        throw new Error('Error initializing VLM: ' + vlmError);
      }

      if (!vlm) {
        console.error('[Cactus] VLM is null after initialization');
        throw new Error('VLM initialization returned null');
      }

      console.log('[Cactus] VLM initialized successfully');
      this.vlm = vlm;

      console.log('[Cactus] VLM ready, starting LLM initialization...');
      console.log('[Cactus] LLM model path:', llmPath);
      onProgress(0.98);

      const llmConfig = {
        model: llmPath,
        n_ctx: isLightModel ? 1024 : 2048, // Smaller context for light model
        n_batch: isLightModel ? 16 : 32, // Smaller batch for light model
        n_threads: 4,
        n_gpu_layers: 99,
      };
      console.log('[Cactus] LLM config:', JSON.stringify(llmConfig, null, 2));

      console.log('[Cactus] Calling CactusLM.init()...');
      const { lm: llm, error: llmError } = await CactusLM.init(llmConfig);
      console.log('[Cactus] LLM init result:', { llm: llm ? 'object' : 'null', error: llmError });

      if (llmError) {
        console.error('[Cactus] LLM initialization error:', llmError);
        throw new Error('Error initializing LLM: ' + llmError);
      }

      if (!llm) {
        console.error('[Cactus] LLM is null after initialization');
        throw new Error('LLM initialization returned null');
      }

      console.log('[Cactus] LLM initialized successfully');
      this.llm = llm;
      
      // Test models quickly to ensure they work
      console.log('[Cactus] Testing models...');
      try {
        // Quick LLM test
        const testLLM = await this.llm.completion(
          [{ role: 'user', content: 'Say "OK"' }],
          { n_predict: 10, temperature: 0.1 }
        );
        console.log('[Cactus] LLM test response:', testLLM.text || 'no response');
        
        // Mark as initialized only if test passes
        if (testLLM.text) {
          this.isInitialized = true;
          console.log('[Cactus] Model tests passed!');
        } else {
          throw new Error('LLM test failed - no response');
        }
      } catch (testError) {
        console.error('[Cactus] Model test failed:', testError);
        throw new Error('Model initialization test failed');
      }
      
      console.log('[Cactus] === INITIALIZATION COMPLETE ===');
      console.log('[Cactus] Final state:', {
        isInitialized: this.isInitialized,
        vlm: this.vlm ? 'loaded' : 'null',
        llm: this.llm ? 'loaded' : 'null'
      });
      onProgress(1);
    } catch (error) {
      console.error('[Cactus] === INITIALIZATION FAILED ===');
      console.error('[Cactus] Error:', error);
      console.error('[Cactus] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      this.isInitialized = false;
      this.vlm = null;
      this.llm = null;
      
      // If initialization fails, offer to clean up and retry
      if (error instanceof Error && (error.message.includes('Error initializing') || error.message.includes('returned null'))) {
        console.log('[Cactus] Model files may be corrupted, cleaning up...');
        await this.cleanupModelFiles();
      }
      
      throw error;
    }
  }

  /**
   * Analyzes an image using the Vision-Language Model
   * 
   * @param imagePath - Path to the image file
   * @param prompt - The instruction/question about the image
   * @returns AI's text response about the image
   * 
   * This is the core function for plant identification.
   * The prompt should guide the model to identify and describe the plant.
   */
  async analyzeImage(imagePath: string, prompt: string): Promise<string> {
    console.log('[Cactus] === VLM ANALYZE IMAGE DEBUG START ===');
    console.log('[Cactus] Image path:', imagePath);
    console.log('[Cactus] Prompt length:', prompt.length);
    console.log('[Cactus] Prompt preview:', prompt.substring(0, 100) + '...');
    
    if (!this.vlm) {
      console.error('[Cactus] VLM not initialized!');
      throw new Error('VLM not initialized');
    }
    
    console.log('[Cactus] VLM is initialized:', this.vlm ? 'yes' : 'no');

    // Verify image exists and clean up path
    let cleanImagePath = imagePath;
    try {
      // Remove file:// prefix if present
      if (imagePath.startsWith('file://')) {
        cleanImagePath = imagePath.replace('file://', '');
        console.log('[Cactus] Cleaned image path:', cleanImagePath);
      }
      
      const imageExists = await RNFS.exists(cleanImagePath);
      console.log('[Cactus] Image exists:', imageExists);
      if (imageExists) {
        const stat = await RNFS.stat(cleanImagePath);
        console.log('[Cactus] Image stats:', {
          size: stat.size,
          isFile: stat.isFile(),
          path: stat.path,
          mtime: new Date(stat.mtime * 1000).toISOString()
        });
      } else {
        console.error('[Cactus] Image does not exist at path:', cleanImagePath);
      }
    } catch (err) {
      console.error('[Cactus] Error checking image:', err);
    }

    const messages: Message[] = [
      {
        role: 'user',
        content: prompt,
        // Remove images from here - they go in params!
      }
    ];
    
    console.log('[Cactus] Messages object:', JSON.stringify(messages, null, 2));

    const params = {
      images: [cleanImagePath], // Use cleaned path without file:// prefix
      n_predict: 256, // Keep lower to avoid memory issues
      stop: stopWords,
      temperature: 0.5, // Lower temperature for more focused responses
      top_p: 0.95, // Slightly higher for better coherence
      penalty_repeat: 1.1, // Slightly higher to avoid repetition
    };
    
    console.log('[Cactus] VLM params:', JSON.stringify(params, null, 2));

    console.log('[Cactus] Calling VLM.completion()...');
    const startTime = Date.now();
    
    try {
      console.log('[Cactus] About to call VLM completion with params:', JSON.stringify(params, null, 2));
      const result = await this.vlm.completion(messages, params);
      const duration = Date.now() - startTime;
      
      console.log('[Cactus] VLM completion took:', duration, 'ms');
      console.log('[Cactus] VLM result object:', {
        hasText: !!result.text,
        textLength: result.text?.length || 0,
        hasError: !!result.error,
        error: result.error,
        allKeys: Object.keys(result)
      });
      
      if (result.text) {
        console.log('[Cactus] === FULL VLM RESPONSE TEXT ===');
        console.log(result.text);
        console.log('[Cactus] === END VLM RESPONSE TEXT ===');
      }
      
      if (result.error) {
        console.error('[Cactus] VLM returned error:', result.error);
        throw new Error(`VLM completion error: ${result.error}`);
      }
      
      console.log('[Cactus] === VLM ANALYZE IMAGE DEBUG END ===');
      return result.text || '';
    } catch (error) {
      console.error('[Cactus] VLM completion exception:', error);
      console.error('[Cactus] Error message:', error instanceof Error ? error.message : String(error));
      console.error('[Cactus] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      // Try to provide more context about the error
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('memory') || errorMessage.includes('alloc')) {
        throw new Error('Out of memory. Try closing other apps or using a smaller image.');
      } else if (errorMessage.includes('image') || errorMessage.includes('file')) {
        throw new Error('Could not process image. Make sure the image file is valid.');
      } else if (errorMessage.includes('model')) {
        throw new Error('Model error. The VLM may need to be reinitialized.');
      }
      
      throw error;
    }
  }

  /**
   * Generates text using the Language Model
   * 
   * @param prompt - The text prompt
   * @returns AI's text response
   * 
   * Used for structured data extraction and JSON formatting
   * after the VLM has analyzed the image.
   */
  async generateResponse(prompt: string): Promise<string> {
    if (!this.llm) {
      throw new Error('LLM not initialized');
    }

    const messages: CactusOAICompatibleMessage[] = [
      {
        role: 'user',
        content: prompt,
      }
    ];

    const params = {
      n_predict: 512,
      stop: stopWords,
      temperature: 0.3, // Lower temperature for more deterministic JSON
      top_p: 0.95,
      penalty_repeat: 1.1,
    };

    const result = await this.llm.completion(messages, params);
    
    if (result.error) {
      throw new Error(`LLM completion error: ${result.error}`);
    }

    return result.text || '';
  }

  async checkModelFiles(): Promise<boolean> {
    console.log('[Cactus] Checking model files...');
    try {
      const selectedModel = await this.getCurrentModel();
      const modelConfig = MODEL_CONFIGS[selectedModel];
      
      const vlmPath = `${RNFS.DocumentDirectoryPath}/${modelConfig.vlmFileName}`;
      const mmprojPath = `${RNFS.DocumentDirectoryPath}/${modelConfig.mmprojFileName}`;
      const llmPath = `${RNFS.DocumentDirectoryPath}/qwen2-1_5b-instruct-q8_0.gguf`;
      
      const [vlmExists, mmprojExists, llmExists] = await Promise.all([
        RNFS.exists(vlmPath),
        RNFS.exists(mmprojPath),
        RNFS.exists(llmPath)
      ]);
      
      console.log('[Cactus] Model files check:', {
        vlm: vlmExists ? 'exists' : 'missing',
        mmproj: mmprojExists ? 'exists' : 'missing',
        llm: llmExists ? 'exists' : 'missing'
      });
      
      const allExist = vlmExists && mmprojExists && llmExists;
      console.log('[Cactus] All model files exist:', allExist);
      return allExist;
    } catch (error) {
      console.error('[Cactus] Error checking model files:', error);
      return false;
    }
  }

  clearConversation(): void {
    this.vlm?.rewind();
    this.llm?.rewind();
  }

  /**
   * Checks if models are ready for use
   * 
   * @returns true if all models are loaded and initialized
   */
  isReady(): boolean {
    return this.isInitialized && this.vlm !== null && this.llm !== null;
  }
  
  async getDiagnosticInfo(): Promise<any> {
    const diagnostics: any = {
      isInitialized: this.isInitialized,
      currentModel: this.currentModel,
      vlmReady: this.vlm !== null,
      llmReady: this.llm !== null,
      modelConfig: this.getModelConfig(),
      files: {}
    };
    
    if (this.currentModel) {
      const config = MODEL_CONFIGS[this.currentModel];
      const vlmPath = `${RNFS.DocumentDirectoryPath}/${config.vlmFileName}`;
      const mmprojPath = `${RNFS.DocumentDirectoryPath}/${config.mmprojFileName}`;
      const llmPath = `${RNFS.DocumentDirectoryPath}/qwen2-1_5b-instruct-q8_0.gguf`;
      
      try {
        if (await RNFS.exists(vlmPath)) {
          const stat = await RNFS.stat(vlmPath);
          diagnostics.files.vlm = {
            exists: true,
            size: stat.size,
            sizeMB: (stat.size / 1024 / 1024).toFixed(2),
            path: vlmPath
          };
        }
        
        if (await RNFS.exists(mmprojPath)) {
          const stat = await RNFS.stat(mmprojPath);
          diagnostics.files.mmproj = {
            exists: true,
            size: stat.size,
            sizeMB: (stat.size / 1024 / 1024).toFixed(2),
            path: mmprojPath
          };
        }
        
        if (await RNFS.exists(llmPath)) {
          const stat = await RNFS.stat(llmPath);
          diagnostics.files.llm = {
            exists: true,
            size: stat.size,
            sizeMB: (stat.size / 1024 / 1024).toFixed(2),
            path: llmPath
          };
        }
      } catch (error) {
        diagnostics.fileError = error instanceof Error ? error.message : String(error);
      }
    }
    
    return diagnostics;
  }

  async needsInitialization(): Promise<boolean> {
    if (this.isInitialized && this.vlm && this.llm) {
      return false;
    }
    
    const filesExist = await this.checkModelFiles();
    return !filesExist;
  }
  
  async switchModel(newModel: ModelProfile, onProgress?: (progress: number, status: string) => void): Promise<void> {
    console.log('[Cactus] Switching model to:', newModel);
    
    if (this.currentModel === newModel && this.isInitialized) {
      console.log('[Cactus] Already using this model');
      return;
    }
    
    try {
      // Release current models
      if (this.vlm) {
        await this.vlm.release();
        this.vlm = null;
      }
      if (this.llm) {
        await this.llm.release();
        this.llm = null;
      }
      this.isInitialized = false;
      
      // Update status
      onProgress?.(0, 'Cleaning up old model files...');
      
      // Clean up old model files
      if (this.currentModel && this.currentModel !== newModel) {
        await this.cleanupModelFiles(this.currentModel);
      }
      
      // Set new model
      await this.setCurrentModel(newModel);
      
      // Download and initialize new model
      onProgress?.(0.1, 'Downloading new model...');
      await this.initialize((progress) => {
        onProgress?.(progress, 'Downloading...');
      });
      
      onProgress?.(1, 'Model switch complete!');
    } catch (error) {
      console.error('[Cactus] Error switching model:', error);
      throw error;
    }
  }
  
  getModelConfig(): ModelConfig | null {
    return this.currentModel ? MODEL_CONFIGS[this.currentModel] : null;
  }
  
  getTotalModelSize(): number {
    const config = this.getModelConfig();
    return config ? config.totalSizeMB : 0;
  }
}

// Export singleton instance for use throughout the app
export const cactus = new CactusManager();

// Export types and configs for external use
export { MODEL_CONFIGS, type ModelProfile, type ModelConfig };