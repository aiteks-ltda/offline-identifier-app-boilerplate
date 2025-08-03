# 🤖 AI Vision Identifier - React Native Boilerplate

**A production-ready React Native boilerplate for building ANY AI-powered identification app using on-device Vision-Language Models.**

## 🌿 Includes Complete Plant Identifier Example App

This boilerplate comes with a **fully functional plant identification app** as an example, demonstrating all features and best practices. The plant identifier is just the starting point - you can easily customize it to identify:

- 🐕 Pets & Animals
- 🚗 Vehicles 
- 🎨 Art & Paintings
- 🍔 Food & Dishes
- 🏛️ Architecture
- 💎 Jewelry & Gemstones
- 🦋 Insects & Bugs
- **Or literally ANYTHING you can photograph!**

All processing happens on-device for complete privacy. No internet or API keys required after initial model download.

## 🚀 Features

- **On-Device AI Processing**: Complete privacy with local Vision-Language and Text models
- **Multi-Purpose Framework**: Plant identifier example included - customize for ANY identification need
- **Dual Model Support**: Choose between light (300MB) or heavy (3.5GB) models
- **Vision + Text AI**: VLM for image analysis, LLM for structured data extraction
- **Beautiful UI**: Clean, modern interface with smooth animations
- **Cross-Platform**: Works on both iOS and Android
- **Offline First**: Once models are downloaded, works completely offline
- **TypeScript**: Full type safety throughout the codebase
- **Expo SDK 52**: Latest Expo features and optimizations
- **Highly Customizable**: Designed from the ground up to be adapted for any use case

## 📱 Screenshots

<div align="center">
  <img src="screenshots/home.png" width="250" />
  <img src="screenshots/camera.png" width="250" />
  <img src="screenshots/result.png" width="250" />
</div>

## 🎯 Use Cases

This boilerplate can be easily adapted for:
- 🌺 Plant/Flower Identification
- 🐕 Pet Breed Recognition
- 🦅 Bird Species Identification
- 🏛️ Architecture Style Analysis
- 🎨 Art Style Recognition
- 🪨 Rock/Mineral Classification
- 🦋 Insect Identification
- 🚗 Vehicle Model Recognition
- And many more...

## 📋 Requirements

- Node.js 18+
- Yarn or npm
- Expo CLI (`npm install -g expo-cli`)
- For iOS: Xcode 14+ and CocoaPods
- For Android: Android Studio with SDK 24+
- At least 2GB free storage for models

## ⚠️ IMPORTANT: Required Configuration Changes

Before running the app, you MUST update the following configurations in `app.json`:

### Required Changes in app.json:

```json
{
  "expo": {
    "name": "Your App Name",              // ← Change this
    "slug": "your-app-slug",              // ← Change this (URL-safe)
    "scheme": "yourappscheme",            // ← Change this (no spaces)
    "owner": "your-expo-username",        // ← Change this
    "ios": {
      "bundleIdentifier": "com.yourcompany.yourapp", // ← Change this
      "appleTeamId": "YOUR_TEAM_ID"      // ← Remove or update this
    },
    "android": {
      "package": "com.yourcompany.yourapp"  // ← Change this
    },
    "extra": {
      "eas": {
        "projectId": "your-project-id"    // ← Remove or update this
      }
    }
  }
}
```

### What Each Field Means:

- **name**: Your app's display name (shown on device)
- **slug**: URL-safe version of your app name
- **scheme**: Used for deep linking (e.g., `yourapp://`)
- **owner**: Your Expo account username (required for EAS builds)
- **bundleIdentifier**: iOS app ID (must be unique)
- **package**: Android app ID (must be unique)
- **appleTeamId**: Your Apple Developer Team ID (remove if you don't have one yet)
- **projectId**: EAS project ID (remove this line, will be auto-generated)

### Example Configuration:

```json
{
  "expo": {
    "name": "Pet Breed Identifier",
    "slug": "pet-breed-identifier",
    "scheme": "petidentifier",
    "owner": "johndoe",
    "ios": {
      "bundleIdentifier": "com.johndoe.petidentifier"
    },
    "android": {
      "package": "com.johndoe.petidentifier"
    }
  }
}
```

## 🛠️ Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-plant-identifier-boilerplate

# Install dependencies
yarn install
# or
npm install
```

### 2. Configure Your App

**IMPORTANT**: Update `app.json` with your configuration (see Required Configuration Changes above)

### 3. Run the App

```bash
# Start Expo development server
npx expo start

# Run on iOS
yarn ios
# or
npx expo run:ios

# Run on Android
yarn android
# or
npx expo run:android
```

### 4. First Launch

On first launch, the app will:
1. Guide users through onboarding
2. Let them choose between light or heavy AI models
3. Download the selected models (one-time download)
4. Initialize the AI system

## 🏗️ Project Structure

```
├── app/                      # Expo Router screens
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── identify.tsx     # Main identification screen
│   │   ├── gallery.tsx      # History gallery
│   │   └── settings.tsx     # App settings
│   ├── onboarding/          # Onboarding flow
│   └── _layout.tsx          # Root layout
├── assets/                   # Images and icons
├── components/              # Reusable components
├── cactus.ts               # AI model manager
├── app.json                # Expo configuration
└── package.json            # Dependencies
```

## 🎨 Customization Guide

> **🌱 Important:** This boilerplate includes a complete plant identifier as an example. All the plant-specific code is marked with 🚨 CUSTOMIZE comments to help you adapt it for your use case!

### 1. Branding

After updating the required fields in `app.json`, also customize:

```json
{
  "expo": {
    "icon": "./assets/images/icon.png",
    "splash": {
      "image": "./assets/images/splash-icon.png",
      "backgroundColor": "#10B981"  // Your brand color
    },
    "plugins": [
      [
        "expo-image-picker",
        {
          "photosPermission": "Your custom permission text",
          "cameraPermission": "Your custom camera permission text"
        }
      ]
    ]
  }
}
```

### 2. Modify AI Analysis

Edit the `PlantAnalysis` interface in `app/(tabs)/identify.tsx`:
```typescript
interface PlantAnalysis {
  common_name: string;
  scientific_name: string;
  // Add your custom fields here
  custom_field: string;
}
```

### 3. Customize AI Prompts

In `app/(tabs)/identify.tsx`, modify the vision prompt:
```typescript
const visionPrompt = `Your custom prompt here...`;
```

### 4. Add New Models

In `cactus.ts`, add new model configurations:
```typescript
const MODEL_CONFIGS = {
  custom: {
    id: 'custom',
    name: 'Custom Model',
    vlmUrl: 'your-model-url',
    // ... other config
  }
};
```

## 🤖 AI Models

The app uses two types of AI models:

1. **Vision-Language Model (VLM)**: Analyzes images and generates descriptions
2. **Language Model (LLM)**: Structures the output into clean JSON

### Available Models

| Model | Size | Accuracy | Speed | Best For |
|-------|------|----------|-------|----------|
| Light | ~300MB | Good | Fast | Most devices |
| Heavy | ~3.5GB | Excellent | Slower | High-end devices |

### Adding Custom Models

1. Find GGUF format models on HuggingFace
2. Add configuration to `MODEL_CONFIGS` in `cactus.ts`
3. Test on target devices

## 📝 API Reference

### CactusManager

The main AI manager exposed as `cactus`:

```typescript
// Check if models are ready
cactus.isReady(): boolean

// Initialize models
await cactus.initialize(onProgress: (progress) => void)

// Analyze an image
await cactus.analyzeImage(imagePath: string, prompt: string): Promise<string>

// Generate structured response
await cactus.generateResponse(prompt: string): Promise<string>

// Switch models
await cactus.switchModel(profile: 'light' | 'heavy')
```

## 🔧 Configuration

### Permissions (app.json)

```json
{
  "expo": {
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "Allow app to access your camera."
        }
      ],
      [
        "expo-media-library",
        {
          "photosPermission": "Allow app to access your photos."
        }
      ]
    ]
  }
}
```

### Model Memory Settings

In `cactus.ts`, adjust context sizes:
```typescript
const vlmConfig = {
  n_ctx: 1024,    // Context window size
  n_batch: 16,    // Batch size
  n_threads: 4,   // CPU threads
  n_gpu_layers: 99 // GPU acceleration
};
```

## 🚀 Building for Production

### iOS

```bash
# Build for App Store
eas build --platform ios --profile production

# Build for TestFlight
eas build --platform ios --profile preview
```

### Android

```bash
# Build APK
eas build --platform android --profile preview

# Build AAB for Play Store
eas build --platform android --profile production
```

### Configuration (eas.json)

Create `eas.json` if it doesn't exist:

```json
{
  "cli": {
    "version": ">= 5.2.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "distribution": "store"
    }
  },
  "submit": {
    "production": {}
  }
}
```

Note: The bundle identifiers in eas.json will be automatically taken from app.json.

## 🐛 Troubleshooting

### Out of Memory Errors
- Use the light model instead of heavy
- Reduce image quality in camera settings
- Close other apps

### Model Download Fails
- Check internet connection
- Ensure sufficient storage space
- Try downloading one model at a time

### App Crashes on Launch
- Clear app data and cache
- Reinstall the app
- Check device compatibility

## 📄 License

This boilerplate is provided for commercial use. You are free to:
- Modify and rebrand for your own apps
- Use in commercial projects
- Distribute on app stores

Please maintain attribution to the original Cactus library.

## 🤝 Support

For questions or issues:
- Check the [Cactus Documentation](https://github.com/cactus-compute/cactus)
- Review the example code comments
- Test on physical devices for best performance

## 🎉 Ready to Build!

You now have everything needed to create your own AI-powered identification app. Happy coding!

---

Built with ❤️ using [Cactus React Native](https://github.com/cactus-compute/cactus) and Expo

## 🎆 What Makes This Special?

Unlike cloud-based AI apps, this boilerplate:
- **Runs 100% offline** after model download
- **Protects user privacy** - no data leaves the device
- **No API costs** - use as much as you want
- **Works anywhere** - no internet required
- **Highly customizable** - adapt for any visual identification need

Perfect for developers who want to create AI-powered apps without the complexity and costs of cloud services!

## 📚 Documentation

- **[CUSTOMIZATION_GUIDE.md](CUSTOMIZATION_GUIDE.md)** - Step-by-step guide to customize for your use case
- **[EXAMPLE_PROMPTS.md](EXAMPLE_PROMPTS.md)** - Ready-to-use AI prompts for 8+ domains
- **[MARKETING_GUIDE.md](MARKETING_GUIDE.md)** - Complete guide to market and sell this boilerplate
- **[BOILERPLATE_SUMMARY.md](BOILERPLATE_SUMMARY.md)** - Quick overview of what's included