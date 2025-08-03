# 🎨 Customization Guide for AI Vision Identifier

This guide will help you transform this general-purpose AI identification boilerplate into your own specialized app. Whether you want to identify pets, vehicles, art, food, or anything else - this guide has you covered!

## Table of Contents

1. [Quick Customization Checklist](#quick-customization-checklist)
2. [Rebranding Your App](#rebranding-your-app)
3. [Changing the Identification Domain](#changing-the-identification-domain)
4. [Customizing AI Prompts](#customizing-ai-prompts)
5. [Modifying the Data Structure](#modifying-the-data-structure)
6. [UI Customization](#ui-customization)
7. [Adding New Features](#adding-new-features)
8. [Advanced Customizations](#advanced-customizations)

## 🚀 Quick Start - Choose Your Domain

First, decide what your app will identify:
- 🐕 **Pets/Animals** - breeds, species, characteristics
- 🚗 **Vehicles** - makes, models, years
- 🎨 **Art/Paintings** - styles, periods, artists
- 🍽️ **Food/Dishes** - cuisines, ingredients, calories
- 🏛️ **Architecture** - styles, periods, materials
- 👚 **Fashion** - clothing types, brands, styles
- 🦋 **Insects/Bugs** - species, habitats
- 🪨 **Rocks/Minerals** - types, properties
- 🎮 **Toys/Games** - types, brands, age groups
- **Or anything else you can photograph!**

## Quick Customization Checklist

- [ ] Choose your identification domain
- [ ] Update app name and bundle ID in `app.json`
- [ ] Replace app icons in `assets/images/`
- [ ] **CRITICAL: Rename and modify the `PlantAnalysis` interface**
- [ ] **CRITICAL: Rewrite AI prompts for your domain**
- [ ] Update UI labels and text throughout
- [ ] Customize colors to match your brand
- [ ] Update storage keys and function names
- [ ] Test with sample images from your domain

## Rebranding Your App

### 1. Update App Configuration

Edit `app.json`:

```json
{
  "expo": {
    "name": "Pet Breed Identifier",  // Your app name
    "slug": "pet-breed-identifier",   // URL-safe name
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "petidentifier",        // Deep linking scheme
    "userInterfaceStyle": "automatic",
    "owner": "your-expo-username",    // Your Expo account
    "description": "Identify dog and cat breeds using AI",
    "primaryColor": "#3B82F6"         // Your brand color
  }
}
```

### 2. Replace App Icons

Required icon files:
- `assets/images/icon.png` (1024x1024px)
- `assets/images/adaptive-icon.png` (1024x1024px)
- `assets/images/splash-icon.png` (512x512px centered)

### 3. Update Bundle Identifiers

For production builds, update `eas.json`:

```json
{
  "build": {
    "production": {
      "ios": {
        "bundleIdentifier": "com.yourcompany.petidentifier"
      },
      "android": {
        "package": "com.yourcompany.petidentifier"
      }
    }
  }
}
```

## 🎯 Step-by-Step Domain Conversion

### Example 1: Converting to Pet Breed Identifier 🐶🐱

#### 1. Update the Data Interface

In `app/(tabs)/identify.tsx`:

```typescript
interface PetAnalysis {
  breed_name: string;
  breed_group: string;
  origin_country: string;
  description: string;
  temperament: string;
  size_category: string;
  exercise_needs: string;
  grooming_needs: string;
  life_expectancy: string;
  good_with_children: string;
  good_with_pets: string;
  confidence: number;
}
```

#### 2. Update Vision Prompt

```typescript
const visionPrompt = `Analyze this image and identify the pet breed.

Respond in this format:

BREED: [Breed name]
TYPE: [Dog/Cat/Other]

DESCRIPTION: [Describe what you see]
- What color/pattern is the fur?
- What distinctive features are visible?
- What is the approximate size?

CONFIDENCE: [Certain/Likely/Possible/Unsure]

Feature guide:
- Long ears and curly fur → might be Poodle or Cocker Spaniel
- Flat face and wrinkled skin → might be Pug or Bulldog
- Blue eyes and pointed ears → might be Siamese or Husky
- Striped pattern → might be Tabby cat

Be specific about THIS pet in the image.`;
```

#### 3. Update Structure Prompt

```typescript
const structurePrompt = `Extract pet information and create JSON:

{
  "breed_name": "[breed name]",
  "breed_group": "[working/toy/herding/etc or cat type]",
  "origin_country": "[country of origin]",
  "description": "[from DESCRIPTION section]",
  "temperament": "[friendly/energetic/calm/etc]",
  "size_category": "[small/medium/large/giant]",
  "exercise_needs": "[low/moderate/high]",
  "grooming_needs": "[low/moderate/high]",
  "life_expectancy": "[X-Y years]",
  "good_with_children": "[yes/no/supervised]",
  "good_with_pets": "[yes/no/supervised]",
  "confidence": [0.0-1.0 based on CONFIDENCE]
}`;
```

#### 4. Update UI Labels

```typescript
<Text style={styles.title}>Pet Breed Identifier</Text>
<Text style={styles.subtitle}>Take a photo to identify the breed</Text>

// Update info items
<InfoItem icon="paw" label="Size" value={analysis.size_category} />
<InfoItem icon="heart" label="Temperament" value={analysis.temperament} />
```

## Customizing AI Prompts

### Prompt Engineering Tips

1. **Be Specific**: Tell the AI exactly what format you want
2. **Provide Examples**: Show the AI what good output looks like
3. **Set Boundaries**: Tell it what NOT to do
4. **Guide Focus**: Direct attention to relevant features

### Example Prompts for Different Domains

#### Car Model Identifier
```typescript
const visionPrompt = `Identify the car in this image.

MAKE & MODEL: [Brand - Model name]
YEAR RANGE: [Estimated year range]
BODY TYPE: [Sedan/SUV/Truck/etc]

IDENTIFYING FEATURES:
- Grille shape and badge
- Headlight design
- Body lines and proportions

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

#### Art Style Analyzer
```typescript
const visionPrompt = `Analyze the art style in this image.

STYLE: [Art movement/style]
PERIOD: [Time period]
TECHNIQUES: [Visible techniques]

CHARACTERISTICS:
- Color palette
- Brush strokes or medium
- Composition style
- Subject matter

SIMILAR ARTISTS: [If applicable]`;
```

## Modifying the Data Structure

### 1. Define Your Interface

```typescript
// Example for furniture identification
interface FurnitureAnalysis {
  item_type: string;
  style_period: string;
  material: string;
  color: string;
  condition: string;
  estimated_age: string;
  manufacturer: string;
  estimated_value: string;
  care_instructions: string;
  historical_context: string;
  confidence: number;
}
```

### 2. Update Display Components

```typescript
// Customize the info grid
<View style={styles.infoGrid}>
  <InfoItem icon="cube" label="Style" value={analysis.style_period} />
  <InfoItem icon="color-palette" label="Material" value={analysis.material} />
  <InfoItem icon="calendar" label="Era" value={analysis.estimated_age} />
  <InfoItem icon="pricetag" label="Value" value={analysis.estimated_value} />
</View>
```

### 3. Add Custom Sections

```typescript
// Add a new section for special information
{analysis.historical_context && (
  <View style={styles.historySection}>
    <Text style={styles.sectionTitle}>Historical Context</Text>
    <Text style={styles.sectionText}>{analysis.historical_context}</Text>
  </View>
)}
```

## UI Customization

### 1. Color Theme

Create a theme file `theme.ts`:

```typescript
export const theme = {
  primary: '#3B82F6',      // Blue
  secondary: '#10B981',    // Green
  accent: '#F59E0B',       // Amber
  background: '#F9FAFB',
  surface: '#FFFFFF',
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    inverse: '#FFFFFF'
  },
  status: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444'
  }
};
```

### 2. Custom Fonts

Add fonts to `assets/fonts/` and load them:

```typescript
// In app/_layout.tsx
import * as Font from 'expo-font';

const [fontsLoaded] = Font.useFonts({
  'Brand-Regular': require('../assets/fonts/Brand-Regular.ttf'),
  'Brand-Bold': require('../assets/fonts/Brand-Bold.ttf'),
});
```

### 3. Animation Enhancements

```typescript
import Animated, { 
  useAnimatedStyle, 
  withSpring 
} from 'react-native-reanimated';

// Animated result appearance
const animatedStyle = useAnimatedStyle(() => {
  return {
    opacity: withSpring(analysis ? 1 : 0),
    transform: [
      { scale: withSpring(analysis ? 1 : 0.9) }
    ]
  };
});
```

## Adding New Features

### 1. Comparison Mode

Add ability to compare multiple items:

```typescript
interface Comparison {
  items: Analysis[];
  differences: string[];
  similarities: string[];
}

const compareItems = (items: Analysis[]): Comparison => {
  // Implementation
};
```

### 2. Export Functionality

```typescript
const exportAnalysis = async () => {
  const data = {
    analysis,
    timestamp: new Date().toISOString(),
    image: selectedImage
  };
  
  // Save to file or share
  await Share.share({
    message: JSON.stringify(data, null, 2),
    title: 'Analysis Export'
  });
};
```

### 3. Favorites System

```typescript
const addToFavorites = async (analysis: Analysis) => {
  const favorites = await AsyncStorage.getItem('favorites');
  const list = favorites ? JSON.parse(favorites) : [];
  list.push({ ...analysis, id: Date.now() });
  await AsyncStorage.setItem('favorites', JSON.stringify(list));
};
```

### Example 2: Converting to Vehicle Identifier 🚗

#### 1. Update the Interface

```typescript
interface VehicleAnalysis {
  make: string;
  model: string;
  year_range: string;
  body_type: string;
  color: string;
  engine_type: string;
  estimated_value: string;
  fuel_efficiency: string;
  safety_rating: string;
  common_issues: string;
  confidence: number;
}
```

#### 2. Update Vision Prompt

```typescript
const visionPrompt = `Analyze this vehicle image and identify it.

MAKE & MODEL: [Manufacturer - Model name]
YEAR: [Estimated year or range like "2018-2022"]
BODY TYPE: [Sedan/SUV/Truck/Coupe/etc]

VISIBLE FEATURES:
- Body color and finish
- Wheel design
- Grille and headlight style
- Any distinctive badges or trim

CONFIDENCE: [Certain/Likely/Possible/Unsure]

Focus on identifying features like:
- Headlight and taillight shapes
- Grille design and manufacturer badges
- Body proportions and lines
- Wheel designs
- Any unique styling elements`;
```

### Example 3: Converting to Art Style Analyzer 🎨

#### 1. Update the Interface

```typescript
interface ArtAnalysis {
  style_movement: string;
  period: string;
  technique: string;
  medium: string;
  color_palette: string;
  subject_matter: string;
  mood: string;
  similar_artists: string;
  estimated_value_range: string;
  historical_significance: string;
  confidence: number;
}
```

#### 2. Update Vision Prompt

```typescript
const visionPrompt = `Analyze this artwork/painting and identify its style.

STYLE/MOVEMENT: [Impressionism/Cubism/Abstract/etc]
PERIOD: [Time period or era]
TECHNIQUE: [Brushwork, composition style]

VISUAL ANALYSIS:
- Color palette (warm/cool/monochrome)
- Brushstrokes (visible/smooth/impasto)
- Composition (balanced/dynamic/minimal)
- Subject matter (landscape/portrait/abstract)

SIMILAR TO: [Artists with similar style]

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Example 4: Converting to Food Identifier 🍔

#### 1. Update the Interface

```typescript
interface FoodAnalysis {
  dish_name: string;
  cuisine_type: string;
  main_ingredients: string;
  cooking_method: string;
  dietary_info: string;
  allergens: string;
  estimated_calories: string;
  nutritional_highlights: string;
  serving_suggestions: string;
  difficulty_to_make: string;
  confidence: number;
}
```

#### 2. Update Vision Prompt

```typescript
const visionPrompt = `Analyze this food image and identify the dish.

DISH NAME: [Name of the dish]
CUISINE: [Italian/Chinese/Mexican/etc]

VISIBLE INGREDIENTS:
- List main ingredients you can see
- Identify cooking method (grilled/fried/baked)
- Note garnishes and presentation

DIETARY INFO:
- Vegetarian/Vegan/Contains meat
- Potential allergens visible

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

## 📝 Complete Conversion Example: Rock/Mineral Identifier

Here's a complete example showing all the changes needed:

### 1. Update identify.tsx Interface

```typescript
// Replace PlantAnalysis with:
interface MineralAnalysis {
  mineral_name: string;
  mineral_group: string;
  chemical_composition: string;
  crystal_system: string;
  hardness_mohs: string;
  color: string;
  luster: string;
  streak: string;
  common_uses: string;
  formation_process: string;
  value_rarity: string;
  confidence: number;
}
```

### 2. Update Vision Prompt

```typescript
const visionPrompt = `Analyze this rock or mineral specimen.

MINERAL NAME: [Common and scientific name]
GROUP: [Silicate/Carbonate/Oxide/etc]

PHYSICAL PROPERTIES:
- Color and color variations
- Luster (metallic/vitreous/dull)
- Crystal shape if visible
- Texture (smooth/rough/crystalline)
- Any visible layers or patterns

FORMATION CLUES:
- Igneous/Sedimentary/Metamorphic indicators
- Crystal size and arrangement

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### 3. Update Structure Prompt

```typescript
const structurePrompt = `Extract mineral information and create JSON:

{
  "mineral_name": "[name]",
  "mineral_group": "[group classification]",
  "chemical_composition": "[formula if known]",
  "crystal_system": "[cubic/hexagonal/etc]",
  "hardness_mohs": "[1-10 scale]",
  "color": "[observed colors]",
  "luster": "[type of luster]",
  "streak": "[streak color]",
  "common_uses": "[industrial/jewelry/etc]",
  "formation_process": "[how it forms]",
  "value_rarity": "[common/uncommon/rare]",
  "confidence": [0.0-1.0]
}`;
```

### 4. Update UI Labels

```typescript
// In identify.tsx
<Text style={styles.title}>Mineral Identifier</Text>
<Text style={styles.subtitle}>Take a photo to identify rocks and minerals</Text>

// Update info display
<InfoItem icon="cube" label="Hardness" value={analysis.hardness_mohs} />
<InfoItem icon="color-palette" label="Color" value={analysis.color} />
<InfoItem icon="flash" label="Luster" value={analysis.luster} />
<InfoItem icon="layers" label="System" value={analysis.crystal_system} />
```

### 5. Update Storage Keys

```typescript
// In identify.tsx
const stored = await AsyncStorage.getItem('mineral_analyses');

// In gallery.tsx
const stored = await AsyncStorage.getItem('mineral_analyses');
```

### 6. Update app.json

```json
{
  "expo": {
    "name": "Rock & Mineral Identifier",
    "slug": "mineral-identifier",
    "scheme": "mineralid",
    "plugins": [
      [
        "expo-image-picker",
        {
          "photosPermission": "Allow access to photos to identify rocks and minerals.",
          "cameraPermission": "Allow camera access to photograph specimens."
        }
      ]
    ]
  }
}
```

## Advanced Customizations

### 1. Multiple Model Support

```typescript
// Add specialized models for different categories
const SPECIALIZED_MODELS = {
  dogs: {
    vlmUrl: 'dog-specific-model-url',
    prompt: 'dog-specific-prompt'
  },
  cats: {
    vlmUrl: 'cat-specific-model-url',
    prompt: 'cat-specific-prompt'
  }
};
```

### 2. Offline Database

```typescript
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabase('analyses.db');

// Create tables
db.transaction(tx => {
  tx.executeSql(
    'CREATE TABLE IF NOT EXISTS analyses (
      id INTEGER PRIMARY KEY,
      data TEXT,
      image_uri TEXT,
      created_at TEXT
    )'
  );
});
```

### 3. Cloud Sync

```typescript
const syncToCloud = async (analysis: Analysis) => {
  // Use your preferred backend
  const response = await fetch('https://api.yourapp.com/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify(analysis)
  });
};
```

### 4. Custom AI Models

To use your own fine-tuned models:

1. Train models in GGUF format
2. Upload to a CDN or HuggingFace
3. Update model configurations:

```typescript
const CUSTOM_MODEL = {
  id: 'custom',
  name: 'My Custom Model',
  vlmUrl: 'https://your-cdn.com/custom-model.gguf',
  mmprojUrl: 'https://your-cdn.com/custom-mmproj.gguf',
  // Custom parameters
  n_ctx: 2048,
  temperature: 0.7
};
```

## Testing Your Customizations

1. **Test on Real Devices**: Simulators don't show real performance
2. **Test Offline**: Ensure the app works without internet
3. **Test Edge Cases**: Blurry images, unusual angles, etc.
4. **Memory Testing**: Use different model sizes
5. **Cross-Platform**: Test on both iOS and Android

## Publishing Your Custom App

1. Update all metadata in app stores
2. Create unique screenshots
3. Write compelling descriptions
4. Choose appropriate categories
5. Set up analytics and crash reporting

Remember: The AI's accuracy depends on the quality of your prompts and the selected model. Iterate and test to achieve the best results for your specific use case.