#!/bin/bash

# AI Vision Identifier Boilerplate Setup Script
# This script helps you quickly set up your custom identification app

echo "🤖 AI Vision Identifier Setup"
echo "============================"
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if yarn or npm is installed
if command -v yarn &> /dev/null; then
    PKG_MANAGER="yarn"
elif command -v npm &> /dev/null; then
    PKG_MANAGER="npm"
else
    echo "❌ Neither yarn nor npm found. Please install one of them."
    exit 1
fi

echo "✅ Using $PKG_MANAGER as package manager"
echo ""

# Prompt for app customization
echo "Let's customize your app!"
echo ""

read -p "What type of identifier app are you building? (e.g., Pet, Vehicle, Art, Food): " APP_TYPE
read -p "What is your app name? (e.g., Pet Breed Identifier): " APP_NAME
read -p "What is your Expo username? (required for builds): " EXPO_USERNAME
read -p "What is your company identifier? (e.g., com.yourcompany): " COMPANY_ID

# Create safe slug from app name
APP_SLUG=$(echo "$APP_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd '[:alnum:]-')
SCHEME=$(echo "$APP_SLUG" | tr '-' '')

echo ""
echo "📝 Configuration Summary:"
echo "  App Type: $APP_TYPE"
echo "  App Name: $APP_NAME"
echo "  App Slug: $APP_SLUG"
echo "  Scheme: $SCHEME"
echo "  Bundle ID: $COMPANY_ID.$APP_SLUG"
echo ""

read -p "Continue with these settings? (y/n): " CONFIRM
if [ "$CONFIRM" != "y" ]; then
    echo "Setup cancelled."
    exit 0
fi

# Update app.json
echo "📱 Updating app.json..."
if [ "$(uname)" == "Darwin" ]; then
    # macOS
    sed -i '' "s/YOUR_APP_NAME/$APP_NAME/g" app.json
    sed -i '' "s/your-app-slug/$APP_SLUG/g" app.json
    sed -i '' "s/yourappscheme/$SCHEME/g" app.json
    sed -i '' "s/your-expo-username/$EXPO_USERNAME/g" app.json
    sed -i '' "s/com.yourcompany.yourapp/$COMPANY_ID.$APP_SLUG/g" app.json
else
    # Linux
    sed -i "s/YOUR_APP_NAME/$APP_NAME/g" app.json
    sed -i "s/your-app-slug/$APP_SLUG/g" app.json
    sed -i "s/yourappscheme/$SCHEME/g" app.json
    sed -i "s/your-expo-username/$EXPO_USERNAME/g" app.json
    sed -i "s/com.yourcompany.yourapp/$COMPANY_ID.$APP_SLUG/g" app.json
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
$PKG_MANAGER install

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎯 Next Steps:"
echo "1. Update the interface in app/(tabs)/identify.tsx for $APP_TYPE identification"
echo "2. Customize the AI prompts for $APP_TYPE (look for 🚨 CUSTOMIZE comments)"
echo "3. Replace icons in assets/images/"
echo "4. Run 'npx expo start' to test your app"
echo ""
echo "📚 See CUSTOMIZATION_GUIDE.md for detailed examples!"
echo ""
echo "Happy coding! 🚀"