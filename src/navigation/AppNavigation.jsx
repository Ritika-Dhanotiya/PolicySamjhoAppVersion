import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import { useUser } from '../context/UserContext';
import First from '../components/First';
import Second from '../components/Second';
import Third from '../components/Third';
import Fourth from '../components/Fourth';
import Login from '../components/Login';
import SignUp from '../components/SignUp';
import Forgot from '../components/Forgot';
import OTPScreen from '../components/OTPScreen';
import NewPasswordScreen from '../components/NewPasswordScreen';
import PasswordChangeScreen from '../components/PasswordChangeScreen';
import Home from '../components/Home';
import BottomNavigation from '../components/BottomNavigation';
import Play from '../components/Play';
import Locker from '../components/Locker/LockerScreen';
import Categories from '../components/Categories';
import Service from '../components/Services';
import ServiceDetails from '../components/ServiceDetails';
import BuyPolicyScreen from '../components/BuyPolicyScreen';

const Stack = createStackNavigator();

const AppNavigation = () => {
  // global container context api sa data 
  const { isLoggedIn, isLoading } = useUser();

  // Show loading spinner while checking login status
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#192437' }}>
        <ActivityIndicator size="large" color="#F5A526" />
      </View>
    );
  }
  // if user logged in :-- Home is entry point
  // else first.jsx  is entry point

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={isLoggedIn ? "Home" : "First"} 
        screenOptions={{ headerShown: false }}
      >
        {isLoggedIn ? (
          <>
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="BottomNavigation" component={BottomNavigation} />
            <Stack.Screen name="Locker" component={Locker} />
            <Stack.Screen name="Play" component={Play} />
            <Stack.Screen name="Categories" component={Categories} />
            <Stack.Screen name="Service" component={Service} />
            <Stack.Screen name="ServiceDetail" component={ServiceDetails} />
            <Stack.Screen name = "BuyPolicies" component={BuyPolicyScreen} />
          </>
        ) : (
          <>
            {/* Onboarding + Auth */}
            <Stack.Screen name="First" component={First} />
            <Stack.Screen name="Second" component={Second} />
            <Stack.Screen name="Third" component={Third} />
            <Stack.Screen name="Fourth" component={Fourth} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="SignUp" component={SignUp} />
            <Stack.Screen name="Forgot" component={Forgot} />
            <Stack.Screen name="OTPScreen" component={OTPScreen} />
            <Stack.Screen name="NewPasswordScreen" component={NewPasswordScreen} />
            <Stack.Screen name="PasswordChangeScreen" component={PasswordChangeScreen} />
            {/* Guest-accessible app screens */}
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="BottomNavigation" component={BottomNavigation} />
            <Stack.Screen name="Locker" component={Locker} />
            <Stack.Screen name="Play" component={Play} />
            <Stack.Screen name="Categories" component={Categories} />
            <Stack.Screen name="Service" component={Service} />
            <Stack.Screen name="ServiceDetail" component={ServiceDetails} />
            <Stack.Screen name = "BuyPolicies" component={BuyPolicyScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigation;