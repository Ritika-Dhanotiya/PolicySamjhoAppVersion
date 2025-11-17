import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [userMobile, setUserMobile] = useState(null);
  const [userToken, setUserToken] = useState(null);

  // Load user data from AsyncStorage on app start
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');
      
      console.log('[UserContext] Loading from storage:', { token: !!token, userData });
      
      if (token && userData) {
        let parsed;
        try { 
          parsed = JSON.parse(userData); 
        } catch (_) { 
          parsed = userData; 
        }
        
        // Normalize: if stored as a plain string (e.g., name), wrap into an object
        if (typeof parsed === 'string') {
          parsed = { Username: parsed };
        } else {
          // Ensure consistent field names for both login methods
          parsed = {
            ...parsed,
            Username: parsed?.user || parsed?.Username || parsed?.UserName || parsed?.FullName || parsed?.fullName || parsed?.name || parsed?.Name,
            Email: parsed?.email || parsed?.Email,
            Mobile: parsed?.mobile || parsed?.Mobile || parsed?.MobileNo || parsed?.mobileNo || parsed?.phone,
            // Also preserve original fields for debugging
            originalUser: parsed?.user,
            originalEmail: parsed?.email,
            originalMobile: parsed?.mobile,
          };
        }
        
        console.log('[UserContext] Parsed user data:', parsed);
        
        // Extract and set all user fields
        setUser(parsed);
        setUserToken(token);
        setUserId(parsed?.UserId || parsed?.userId || parsed?.ID || parsed?.id || null);
        setUserEmail(parsed?.Email || parsed?.email || null);
        setUserMobile(parsed?.Mobile || parsed?.mobile || parsed?.MobileNo || parsed?.mobileNo || parsed?.phone || null);
        setIsLoggedIn(true);
        
        console.log('[UserContext] Extracted mobile:', parsed?.Mobile || parsed?.mobile || parsed?.MobileNo || parsed?.mobileNo || parsed?.phone);
      } else {
        console.log('[UserContext] No user data found in storage');
      }
    } catch (error) {
      console.log('[UserContext] Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Login function
  const login = async (token, userData) => {
    try {
      let normalized;
      if (typeof userData === 'string') {
        normalized = { Username: userData };
      } else {
        // Handle both password login (user field) and OTP login (Username/UserName)
        normalized = {
          ...userData,
          // If user field exists (password login), use it as Username
          Username: userData?.user || userData?.Username || userData?.UserName || userData?.FullName || userData?.fullName || userData?.name || userData?.Name,
          // Ensure Email field is properly set (handle both cases)
          Email: userData?.email || userData?.Email,
          // Ensure Mobile field is properly set (handle both cases)
          Mobile: userData?.mobile || userData?.Mobile || userData?.MobileNo || userData?.mobileNo || userData?.phone,
          // Also preserve original fields for debugging
          originalUser: userData?.user,
          originalEmail: userData?.email,
          originalMobile: userData?.mobile,
        };
      }
      
      console.log('[UserContext] Login called with:');
      console.log('  - Original userData:', JSON.stringify(userData, null, 2));
      console.log('  - Normalized userData:', JSON.stringify(normalized, null, 2));
      console.log('  - Token exists:', !!token);
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(normalized));
      
      // Set all user fields
      setUser(normalized);
      setUserToken(token);
      setUserId(normalized?.UserId || normalized?.userId || normalized?.ID || normalized?.id || null);
      setUserEmail(normalized?.Email || normalized?.email || null);
      setUserMobile(normalized?.Mobile || normalized?.mobile || normalized?.MobileNo || normalized?.mobileNo || normalized?.phone || null);
      setIsLoggedIn(true);
      
      console.log('[UserContext] Login successful. Mobile:', normalized?.Mobile || normalized?.mobile || normalized?.MobileNo || normalized?.mobileNo || normalized?.phone);
    } catch (error) {
      console.log('[UserContext] Error saving user data:', error);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      setUser(null);
      setUserToken(null);
      setUserId(null);
      setUserEmail(null);
      setUserMobile(null);
      setIsLoggedIn(false);
      
      console.log('[UserContext] Logout successful');
    } catch (error) {
      console.log('[UserContext] Error during logout:', error);
    }
  };

  return (
    <UserContext.Provider 
      value={{ 
        user, 
        isLoggedIn, 
        isLoading, 
        userId,
        userEmail,
        userMobile,
        userToken,
        login, 
        logout, 
        loadUserData 
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Custom hook for userContext
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};