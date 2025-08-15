#!/bin/bash

echo "🚀 Starting deployment process..."

# Clean up previous builds
echo "🧹 Cleaning up previous builds..."
rm -rf .next
rm -rf node_modules
rm -f package-lock.json

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build the project
echo "🔨 Building the project..."
bun run build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "🚀 Ready for deployment!"
    
    # If using Vercel, you can uncomment the next line:
    # vercel --prod
    
    # If using other platforms, add your deployment command here
    echo "📋 Manual deployment steps:"
    echo "1. Push your code to your repository"
    echo "2. Deploy using your platform's dashboard or CLI"
    echo "3. Set environment variables if needed"
else
    echo "❌ Build failed!"
    exit 1
fi
