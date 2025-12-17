# Dr.vita - 영양제 라벨 분석기

## Overview
Dr.vita는 OCR 기술을 활용하여 영양제 라벨을 분석하는 모바일 앱입니다. 사용자가 영양성분표 사진을 촬영하거나 업로드하면 나이와 성별에 맞춘 맞춤형 영양 분석을 제공합니다.

## Current State
- **Status**: MVP Complete
- **Last Updated**: December 2024
- **Platform**: Expo (React Native) with Express backend

## Project Architecture

### Frontend (client/)
- **Framework**: Expo SDK 54 with React Native
- **Navigation**: React Navigation 7 with bottom tab navigation
- **State Management**: In-memory store (client/lib/store.ts)
- **API Client**: TanStack React Query

### Backend (server/)
- **Framework**: Express.js with TypeScript
- **AI Integration**: OpenAI GPT-4o Vision via Replit AI Integrations
- **Port**: 5000

### Key Features
1. **Camera Scanning**: Use device camera to capture supplement labels
2. **Gallery Upload**: Select existing photos from device
3. **OCR Analysis**: AI-powered text extraction from labels
4. **Nutritional Analysis**: Compare intake against RDA/UL standards
5. **Personalization**: Age and gender-based recommendations
6. **History**: Track past scans (in-memory for prototype)

## Screen Structure
- **Scan Tab** (center): Camera view with capture/upload functionality
- **History Tab** (left): List of past scan results
- **Profile Tab** (right): User demographics and settings
- **Processing Screen**: Modal showing analysis progress
- **Results Screen**: Detailed nutritional breakdown

## File Structure
```
client/
  screens/
    ScanScreen.tsx      - Camera/upload interface
    HistoryScreen.tsx   - Scan history list
    ProfileScreen.tsx   - User profile form
    ProcessingScreen.tsx - Analysis loading modal
    ResultsScreen.tsx   - Nutrient breakdown view
  lib/
    store.ts           - In-memory data store & RDA data
    query-client.ts    - API client setup
  navigation/
    MainTabNavigator.tsx
    ScanStackNavigator.tsx
    HistoryStackNavigator.tsx
    ProfileStackNavigator.tsx
    RootStackNavigator.tsx
  constants/
    theme.ts           - Design system tokens
  components/
    (reusable UI components)

server/
  routes.ts            - API endpoints (OCR analysis)
  index.ts             - Express server setup
```

## API Endpoints
- `POST /api/analyze`: Analyze supplement label image
  - Request: `{ image: string (base64) }`
  - Response: `{ productName, servingSize, servingsPerContainer, nutrients[] }`

## Design System
- **Primary Color**: #4A90E2 (Calm blue)
- **Success/Adequate**: #5CB85C (Green)
- **Warning/Deficient**: #F0AD4E (Amber)
- **Danger/Excessive**: #D9534F (Red)
- **Typography**: System fonts with healthcare-appropriate sizing
- **Icons**: Feather icons from @expo/vector-icons

## User Preferences
- Personalized RDA calculations based on age and gender
- Clean, healthcare-themed visual design
- Medical disclaimer on all results

## Running the App
- Development: `npm run all:dev`
- The Expo app runs on port 8081
- The Express server runs on port 5000
- Scan QR code with Expo Go to test on mobile device

## Notes
- This is a prototype with in-memory storage
- Medical disclaimer is required on all results screens
- OCR accuracy is "usable for beta" - not 100% perfect
- AI analysis uses Replit AI Integrations (billed to credits)
