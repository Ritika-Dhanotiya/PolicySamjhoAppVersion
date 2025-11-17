import React from 'react';
import AppNavigation from './src/navigation/AppNavigation';
import { UserProvider } from './src/context/UserContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const App = () => {
  return (
    <SafeAreaProvider>
    <UserProvider>
      <AppNavigation />
    </UserProvider>
    </SafeAreaProvider>
  );
};

export default App;