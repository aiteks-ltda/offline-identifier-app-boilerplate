# 📝 Example AI Prompts for Different Domains

This file contains ready-to-use AI prompts for various identification use cases. Simply copy and paste the relevant prompts into your `identify.tsx` file.

## 🐕 Pet/Animal Identification

### Vision Prompt
```typescript
const visionPrompt = `Analyze this image and identify the animal/pet.

ANIMAL TYPE: [Dog/Cat/Bird/Reptile/etc]
BREED/SPECIES: [Specific breed or species name]

PHYSICAL CHARACTERISTICS:
- Size (small/medium/large)
- Coat/fur color and pattern
- Distinctive features (ears, tail, markings)
- Body shape and proportions

CONFIDENCE: [Certain/Likely/Possible/Unsure]

Base your identification on:
- Breed-specific features
- Body proportions
- Coat patterns and colors
- Facial structure
- Overall appearance`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract pet information and create JSON:

{
  "breed_name": "[breed or species name]",
  "animal_type": "[dog/cat/bird/etc]",
  "size_category": "[toy/small/medium/large/giant]",
  "coat_type": "[short/long/curly/etc]",
  "color_pattern": "[colors and patterns]",
  "temperament": "[friendly/energetic/calm/etc]",
  "care_level": "[low/moderate/high]",
  "exercise_needs": "[low/moderate/high/very high]",
  "good_with_children": "[yes/no/supervised]",
  "lifespan": "[X-Y years]",
  "origin": "[country/region]",
  "confidence": [0.0-1.0]
}`;
```

## 🚗 Vehicle Identification

### Vision Prompt
```typescript
const visionPrompt = `Identify the vehicle in this image.

MAKE & MODEL: [Manufacturer - Model name]
YEAR RANGE: [Estimated year or range like "2018-2022"]
BODY TYPE: [Sedan/SUV/Truck/Coupe/Convertible/etc]

IDENTIFYING FEATURES:
- Front grille design and badge
- Headlight and taillight shape
- Body lines and proportions
- Wheel design
- Any distinctive trim or badges

COLOR: [Visible color]
CONDITION: [If relevant]

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract vehicle information and create JSON:

{
  "make": "[manufacturer]",
  "model": "[model name]",
  "year_range": "[YYYY-YYYY]",
  "body_type": "[sedan/suv/truck/etc]",
  "color": "[observed color]",
  "engine_type": "[gas/hybrid/electric/diesel]",
  "drivetrain": "[FWD/RWD/AWD/4WD]",
  "segment": "[economy/midsize/luxury/sport]",
  "country_origin": "[manufacturing country]",
  "estimated_mpg": "[city/highway]",
  "market_segment": "[entry/mainstream/premium/luxury]",
  "confidence": [0.0-1.0]
}`;
```

## 🎨 Art/Painting Analysis

### Vision Prompt
```typescript
const visionPrompt = `Analyze this artwork/painting.

STYLE/MOVEMENT: [Impressionism/Abstract/Realism/etc]
PERIOD: [Renaissance/Modern/Contemporary/etc]
MEDIUM: [Oil/Watercolor/Acrylic/Digital/etc]

VISUAL ANALYSIS:
- Color palette (warm/cool/monochrome/vibrant)
- Brushwork (visible/smooth/impasto/detailed)
- Composition (centered/rule of thirds/dynamic)
- Subject matter (landscape/portrait/still life/abstract)
- Mood/atmosphere

TECHNIQUE NOTES:
- Light and shadow treatment
- Perspective and depth
- Texture and detail level

SIMILAR TO: [Artists with comparable style]

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract artwork information and create JSON:

{
  "style_movement": "[art movement/style]",
  "period": "[time period]",
  "medium": "[painting medium]",
  "technique": "[technical approach]",
  "color_palette": "[dominant colors/mood]",
  "subject_matter": "[what is depicted]",
  "composition_type": "[composition style]",
  "mood": "[emotional quality]",
  "similar_artists": "[comparable artists]",
  "skill_level": "[amateur/student/professional/master]",
  "estimated_era": "[when it might be from]",
  "confidence": [0.0-1.0]
}`;
```

## 🍔 Food/Dish Identification

### Vision Prompt
```typescript
const visionPrompt = `Identify this food/dish in the image.

DISH NAME: [Name of the dish]
CUISINE TYPE: [Italian/Chinese/Mexican/American/etc]

VISIBLE COMPONENTS:
- Main ingredients you can see
- Cooking method (grilled/fried/baked/raw)
- Garnishes and accompaniments
- Presentation style

PORTION SIZE: [Individual/sharing/family]
MEAL TYPE: [Breakfast/lunch/dinner/snack/dessert]

DIETARY INDICATORS:
- Appears vegetarian/vegan/contains meat
- Visible allergens (nuts/dairy/etc)

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract food information and create JSON:

{
  "dish_name": "[name of dish]",
  "cuisine_type": "[cuisine origin]",
  "meal_type": "[breakfast/lunch/dinner/etc]",
  "main_ingredients": "[primary ingredients]",
  "cooking_method": "[how it's prepared]",
  "flavor_profile": "[sweet/savory/spicy/etc]",
  "dietary_info": "[vegetarian/vegan/gluten-free/etc]",
  "allergens": "[common allergens present]",
  "estimated_calories": "[calorie range]",
  "serving_size": "[portions]",
  "difficulty": "[easy/medium/hard to make]",
  "confidence": [0.0-1.0]
}`;
```

## 🏛️ Architecture/Building Identification

### Vision Prompt
```typescript
const visionPrompt = `Analyze this building/architecture.

ARCHITECTURAL STYLE: [Gothic/Modern/Art Deco/etc]
BUILDING TYPE: [Residential/Commercial/Religious/etc]
PERIOD: [Estimated era or century]

DISTINCTIVE FEATURES:
- Facade design and materials
- Window and door styles
- Roof type and design
- Decorative elements
- Structural characteristics

MATERIALS: [Visible construction materials]
CONDITION: [If relevant]

CULTURAL INFLUENCE: [Western/Eastern/Mixed/etc]

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract architectural information and create JSON:

{
  "style": "[architectural style]",
  "building_type": "[type of building]",
  "period": "[estimated time period]",
  "primary_material": "[main construction material]",
  "distinctive_features": "[notable elements]",
  "cultural_influence": "[cultural/regional style]",
  "structural_system": "[construction type]",
  "purpose": "[residential/commercial/religious/etc]",
  "preservation_status": "[original/restored/modified]",
  "architectural_elements": "[columns/arches/etc]",
  "regional_style": "[local architectural tradition]",
  "confidence": [0.0-1.0]
}`;
```

## 🦋 Insect/Bug Identification

### Vision Prompt
```typescript
const visionPrompt = `Identify this insect/arthropod in the image.

INSECT TYPE: [Butterfly/Beetle/Bee/Spider/etc]
SPECIES: [Common and scientific name if possible]

PHYSICAL FEATURES:
- Body segments visible
- Wing pattern and color (if wings present)
- Leg count and arrangement
- Antennae type
- Size estimate
- Coloration and markings

BEHAVIOR/POSITION:
- Resting/flying/feeding
- On what surface/plant

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract insect information and create JSON:

{
  "common_name": "[common name]",
  "scientific_name": "[genus species if known]",
  "insect_order": "[Lepidoptera/Coleoptera/etc]",
  "family": "[taxonomic family]",
  "size_category": "[tiny/small/medium/large]",
  "color_pattern": "[colors and markings]",
  "habitat": "[where it's typically found]",
  "diet": "[what it eats]",
  "role": "[pollinator/predator/decomposer/pest]",
  "active_season": "[when it's active]",
  "geographic_range": "[where it lives]",
  "confidence": [0.0-1.0]
}`;
```

## 💎 Gemstone/Jewelry Identification

### Vision Prompt
```typescript
const visionPrompt = `Analyze this gemstone or jewelry piece.

STONE TYPE: [Diamond/Ruby/Emerald/etc or "Unknown"]
JEWELRY TYPE: [Ring/Necklace/Earring/Loose stone/etc]

VISUAL PROPERTIES:
- Color and color saturation
- Clarity (transparent/translucent/opaque)
- Luster (how it reflects light)
- Cut style (if applicable)
- Estimated size

SETTING/METAL: [If in jewelry]
- Metal color (yellow/white/rose)
- Setting style
- Design era indicators

CONFIDENCE: [Certain/Likely/Possible/Unsure]`;
```

### Structure Prompt
```typescript
const structurePrompt = `Extract gemstone/jewelry information and create JSON:

{
  "stone_type": "[gemstone name]",
  "jewelry_type": "[type of jewelry]",
  "color": "[primary color]",
  "clarity_appearance": "[transparent/translucent/opaque]",
  "cut_style": "[brilliant/emerald/cabochon/etc]",
  "metal_type": "[gold/silver/platinum/etc]",
  "setting_style": "[prong/bezel/channel/etc]",
  "era_style": "[vintage/modern/antique/etc]",
  "quality_indicators": "[high/medium/low]",
  "treatment_likelihood": "[natural/possibly treated]",
  "care_instructions": "[cleaning and care tips]",
  "confidence": [0.0-1.0]
}`;
```

## 📚 Tips for Creating Your Own Prompts

1. **Be Specific**: Tell the AI exactly what to look for
2. **Use Structure**: Organize prompts with clear sections
3. **Include Examples**: Give examples of possible values
4. **Set Boundaries**: Tell the AI what NOT to identify as
5. **Request Confidence**: Always ask for confidence levels
6. **Match Your Interface**: Ensure JSON fields match your TypeScript interface
7. **Test Iteratively**: Try different prompts and refine based on results

## 🔧 Customization Process

1. Choose your domain from above or create your own
2. Copy the vision prompt to replace the one in `identify.tsx`
3. Copy the structure prompt to replace the JSON extraction prompt
4. Update your TypeScript interface to match the JSON fields
5. Update UI labels and icons to match your domain
6. Test with various images from your domain
7. Refine prompts based on results

Remember: The quality of identification depends heavily on your prompts. Spend time crafting them for best results!