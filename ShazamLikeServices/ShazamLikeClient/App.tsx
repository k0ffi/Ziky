// App.tsx
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MusicProfil from './pages/MusicProfil';
import RecordPage from './pages/RecordPage';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Record">
        <Stack.Screen name="Record" component={RecordPage} />
        <Stack.Screen name="MusicProfile" component={MusicProfil} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
