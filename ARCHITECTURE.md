# Campus Navigator - React Native Architecture Guide

A scalable, well-organized React Native + Expo + TypeScript project structure for a campus navigation application.

## 📁 Project Structure

```
campusNavigator/
├── src/
│   ├── screens/              # Screen components for different app pages
│   │   ├── HomeScreen.tsx    # Main screen
│   │   ├── SearchScreen.tsx  # Location search
│   │   ├── NavigationScreen.tsx  # Route navigation
│   │   └── index.ts          # Exports
│   │
│   ├── components/           # Reusable UI components
│   │   ├── LocationCard.tsx  # Location display card
│   │   ├── LoadingSpinner.tsx # Loading indicator
│   │   └── index.ts
│   │
│   ├── services/             # Business logic and API calls
│   │   ├── LocationService.ts # Location data operations
│   │   ├── NavigationService.ts # Route calculation
│   │   ├── LocationTrackingService.ts # GPS tracking
│   │   ├── FirebaseService.ts # Database operations
│   │   └── index.ts
│   │
│   ├── models/               # TypeScript interfaces and types
│   │   ├── Location.ts       # Location types
│   │   ├── Route.ts          # Route types
│   │   ├── User.ts           # User types
│   │   └── index.ts
│   │
│   ├── utils/                # Helper functions
│   │   ├── locationUtils.ts  # Distance calculations
│   │   ├── dateUtils.ts      # Date/time formatting
│   │   ├── apiUtils.ts       # API helpers
│   │   ├── validationUtils.ts # Input validation
│   │   └── index.ts
│   │
│   ├── context/              # React Context for global state
│   │   ├── LocationContext.tsx # Location state
│   │   ├── AuthContext.tsx   # Authentication state
│   │   └── index.ts
│   │
│   ├── constants/            # App-wide constants
│   │   ├── appConstants.ts   # Configuration values
│   │   └── index.ts
│   │
│   ├── navigation/           # Navigation configuration
│   │   ├── RootNavigator.tsx # Tab and stack navigation
│   │   └── index.ts
│   │
│   └── assets/               # Static assets
│       └── images/           # App images
│
├── app/                      # Expo Router app directory (optional)
├── package.json
├── tsconfig.json
├── app.json                  # Expo config
└── README.md
```

## 🚀 Getting Started

### Installation

```bash
cd campusNavigator
npm install
```

### Additional Dependencies

```bash
npx expo install expo-camera expo-location expo-sensors
npm install @react-native-firebase/app @react-native-firebase/firestore
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack
npm install react-native-screens react-native-safe-area-context
```

### Running the App

```bash
npm start
# For iOS
npm run ios
# For Android
npm run android
```

## 📋 Folder Descriptions

### `src/screens/`
Contains full-screen components representing different pages in the app. Each screen is typically a React component that uses other components and services.

**Example Structure:**
```
HomeScreen → Uses LocationCard + LocationService + LocationContext
SearchScreen → Uses LocationCard + LocationService + Debounce utility
NavigationScreen → Uses NavigationService + Location utils
```

### `src/components/`
Reusable UI components that can be used across multiple screens. Keep components focused and small.

**Guidelines:**
- One component per file
- Use TypeScript interfaces for props
- Avoid business logic (use services)
- Include PropTypes or TypeScript types

### `src/services/`
Contains all business logic, API calls, and data operations.

**Available Services:**
- **LocationService**: CRUD operations for locations
- **NavigationService**: Route calculation and navigation
- **LocationTrackingService**: Real-time GPS tracking
- **FirebaseService**: Firestore database operations

**Pattern:**
```typescript
// Create service instance
class MyService {
  async getData() { /* ... */ }
}
export const myService = new MyService();

// Use in components
import { myService } from '../services';
const data = await myService.getData();
```

### `src/models/`
TypeScript interfaces and types defining the shape of data.

**Exported Types:**
- `Location`, `LocationCategory`, `Coordinates`
- `Route`, `RouteStep`, `TransportMode`
- `User`, `UserRole`, `UserPreferences`

### `src/utils/`
Pure utility functions for common operations.

**Available Utilities:**
- **locationUtils**: Distance calculations, bearing
- **dateUtils**: Date formatting, relative time
- **apiUtils**: API error handling, retry logic
- **validationUtils**: Input validation

### `src/context/`
React Context for managing global app state.

**Available Contexts:**
- **LocationContext**: Current location, favorites, recent routes
- **AuthContext**: User authentication state

**Usage:**
```typescript
import { useLocation } from '../context';

function MyComponent() {
  const { currentLocation, addFavorite } = useLocation();
  // ...
}
```

### `src/constants/`
App-wide constants and configuration values.

**Includes:**
- Route definitions
- Storage keys
- API endpoints
- Default values
- Transport speeds

### `src/navigation/`
Navigation configuration and setup.

Currently includes:
- Bottom tab navigation
- Stack navigation for each tab
- Screen registration

## 🔄 Common Patterns

### Fetching Data
```typescript
import { locationService } from '../services';

useEffect(() => {
  const loadData = async () => {
    try {
      const locations = await locationService.getAllLocations();
      setLocations(locations);
    } catch (error) {
      console.error('Error:', error);
    }
  };
  loadData();
}, []);
```

### Using Context
```typescript
import { useLocation } from '../context';

function MyComponent() {
  const { favorites, addFavorite } = useLocation();
  // ...
}
```

### Component Props with Types
```typescript
interface MyComponentProps {
  title: string;
  location: Location;
  onPress?: () => void;
}

const MyComponent: React.FC<MyComponentProps> = ({ title, location, onPress }) => {
  // ...
};
```

## 📦 Adding New Features

### Add a New Screen
1. Create `src/screens/NewScreen.tsx`
2. Export from `src/screens/index.ts`
3. Add to navigation in `src/navigation/RootNavigator.tsx`

### Add a New Service
1. Create `src/services/NewService.ts`
2. Implement class with async methods
3. Export instance: `export const newService = new NewService();`
4. Export from `src/services/index.ts`

### Add a New Component
1. Create `src/components/NewComponent.tsx`
2. Define TypeScript props interface
3. Export from `src/components/index.ts`
4. Use in screens

### Add a New Model
1. Create `src/models/NewModel.ts`
2. Define interfaces and enums
3. Export from `src/models/index.ts`

### Add a New Utility
1. Create `src/utils/newUtils.ts`
2. Export functions from `src/utils/index.ts`

## 🧪 TypeScript Tips

- Use interfaces for component props
- Use types for data models
- Use enums for status/category values
- Always specify return types for functions
- Leverage strict mode in `tsconfig.json`

## 📱 Responsive Design

Use React Native's `Dimensions` and `useWindowDimensions` for responsive layouts:

```typescript
import { useWindowDimensions } from 'react-native';

function MyComponent() {
  const { width, height } = useWindowDimensions();
  // Use width and height for responsive styling
}
```

## 🔐 Environment Variables

Create a `.env` file for sensitive data:

```
FIREBASE_API_KEY=your_key
API_BASE_URL=https://api.example.com
```

Install dotenv:
```bash
npm install react-native-dotenv
```

## 📚 Dependencies

- **React Native & Expo**: Core framework
- **TypeScript**: Type safety
- **@react-navigation**: Navigation
- **Firebase**: Backend services
- **expo-location**: GPS tracking
- **expo-camera**: Camera support
- **expo-sensors**: Device sensors

## 🎯 Best Practices

1. **Separation of Concerns**: Keep services, components, and screens focused
2. **Type Safety**: Use TypeScript throughout
3. **Reusability**: Create generic, reusable components
4. **Error Handling**: Always handle errors in services
5. **Performance**: Use memoization and lazy loading
6. **Testing**: Add unit tests for services and utilities
7. **Code Organization**: Keep related code together
8. **Documentation**: Comment complex logic

## 🚀 Performance Tips

- Use `React.memo()` for expensive components
- Implement lazy loading for large lists
- Use `useCallback` for event handlers
- Optimize images before adding to assets
- Use FlatList for long lists (not ScrollView)
- Debounce search inputs
- Cache API responses

## 📖 Additional Resources

- [React Native Docs](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)
- [React Navigation](https://reactnavigation.org)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Firebase React Native](https://rnfirebase.io)

---

**Happy Coding!** 🎉
