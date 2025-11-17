import React, { useState, useCallback, useEffect } from "react";
import { KeyboardAvoidingView, Platform, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import styles from "./LockerStyles";
import Header from "../Header";
import InfoScreen from "./InfoScreen";
import PolicyForm from "./PolicyForm";
import SavedScreen from "./SavedScreen";
import { useUser } from "../../context/UserContext";
import BottomNavigation from "../BottomNavigation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { API_LOGIN, API_MAIN, API_DASHBOARD } from "../../config/api";

export default function LockerScreen() {
  const navigation = useNavigation();
  const { user, isLoggedIn, login: appLogin } = useUser();
  const [currentStep, setCurrentStep] = useState('info');
  const [lockerLoggedIn, setLockerLoggedIn] = useState(false);
  const [policyData, setPolicyData] = useState({
    whosePolicy: 'Self',
    policyType: 'Health Insurance',
    policyNumber: '',
    renewalDate: '',
    document: null,
  });
  const [showWhosePolicyDropdown, setShowWhosePolicyDropdown] = useState(false);
  const [showPolicyTypeDropdown, setShowPolicyTypeDropdown] = useState(false);
  const [message, setMessage] = useState('');
  const [savedPolicies, setSavedPolicies] = useState([]);
  const [lockerUserId, setLockerUserId] = useState(null);
  const STORAGE_KEY = "@policy_locker_data";

  const handlePolicyNumberChange = useCallback((text) => {
    setPolicyData(prev => ({...prev, policyNumber: text}));
  }, []);
  
  const handleRenewalDateChange = useCallback((text) => {
    setPolicyData(prev => ({...prev, renewalDate: text}));
  }, []);

  // Load saved data and check if user already logged in
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setSavedPolicies(JSON.parse(stored));
        }
        const storedLockerUserId = await AsyncStorage.getItem('@locker_user_id');
        if (storedLockerUserId) {
          setLockerUserId(storedLockerUserId);
          setLockerLoggedIn(true);
        }
      } catch (_) {}
    })();
  }, []);

  // If user is logged in app-level, sync locker
  useEffect(() => {
    if (isLoggedIn && user?.Id) {
      setLockerUserId(String(user.Id));
      setLockerLoggedIn(true);
      
      // Save to AsyncStorage
      AsyncStorage.setItem('@locker_user_id', String(user.Id));
    }
  }, [isLoggedIn, user]);

  // Check if returning from Login screen - navigate to form
  useFocusEffect(
    useCallback(() => {
      const checkLoginAndNavigate = async () => {
        if (isLoggedIn && lockerLoggedIn) {
          // User just logged in, go to form screen
          const returnedFromLogin = await AsyncStorage.getItem('@returned_from_login');
          if (returnedFromLogin === 'true') {
            await AsyncStorage.removeItem('@returned_from_login');
            setCurrentStep('saved'); // Changed from 'form' to 'saved' to show saved policies first
          }
        }
      };
      checkLoginAndNavigate();
    }, [isLoggedIn, lockerLoggedIn])
  );

  const handleLockerLogout = () => {
    setLockerLoggedIn(false);
    setCurrentStep('info');
    setMessage('');
    setLockerUserId(null);
    AsyncStorage.removeItem('@locker_user_id');
  };

  const goToInfo = () => {
    setCurrentStep('info');
  };

  const handleContinueFromInfo = async () => {
    if (isLoggedIn) {
      // Already logged in, go to saved policies
      setCurrentStep('saved');
    } else {
      // Mark that we're going to login from locker
      await AsyncStorage.setItem('@returned_from_login', 'true');
      
      // Not logged in, navigate to Login screen
      navigation.navigate('Login', {
        prefillEmail: user?.email || '',
        returnTo: 'Locker', // Return back after login
      });
    }
  };

  const handleDeletePolicy = async (id) => {
    try {
      await axios.delete(`${API_MAIN}${id}`);
      const updated = savedPolicies.filter(p => p.id !== id);
      setSavedPolicies(updated);
      try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch (_) {}
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to delete document');
    }
  };

  const mapServerDocsToPolicies = (docs) => {
    const formatDisplayDate = (value) => {
      if (!value) return '';
      if (typeof value === 'string' && value.includes('-')) {
        const parts = value.split('-');
        if (parts.length === 3) {
          const [year, month, day] = parts;
          return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
        }
      }
      return value;
    };
    const colorMap = {
      'Life Insurance': '#2CA2FB',
      'Vehicle Insurance': '#FF5733',
      'Car Insurance': '#FF5733',
      'Home Insurance': '#28A745',
      'Health Insurance': '#FFC107',
    };
    return (docs || []).map((doc) => {
      const fileName = (doc.policyDocument || '').split('\\').pop();
      const link = `${API_DASHBOARD}Document/${fileName}`;
      return {
        id: doc.id,
        policyType: doc.policyType,
        whosePolicy: doc.whosePolicy || 'Self',
        policyNumber: doc.policyNumber,
        renewalDate: formatDisplayDate(doc.nextRenewalDate || doc.renewalDate || ''),
        color: colorMap[doc.policyType] || '#ccc',
        document: link ? { uri: link } : null,
      };
    });
  };

  const fetchDocuments = async (userId) => {
    if (!userId) return;
    try {
      const response = await axios.get(`${API_MAIN}GetAllDocument/${userId}`);
      if (response.status === 200) {
        const mapped = mapServerDocsToPolicies(response.data);
        setSavedPolicies(mapped);
        try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mapped)); } catch (_) {}
      }
    } catch (err) {
      setSavedPolicies([]);
    }
  };

  useEffect(() => {
    if (lockerLoggedIn && lockerUserId) {
      fetchDocuments(lockerUserId);
    }
  }, [lockerLoggedIn, lockerUserId]);

  const handleSavePolicy = async () => {
    if (!(policyData.policyNumber && policyData.renewalDate && policyData.whosePolicy && policyData.policyType)) {
      setMessage('❌ Please fill all required fields');
      throw new Error('validation');
    }
    if (!lockerUserId) {
      setMessage('Please complete login first');
      throw new Error('auth');
    }

    try {
      setMessage('');
      console.log('=== Locker: Start AddNewPolicy ===');
      const formData = new FormData();
      const dateParts = (policyData.renewalDate || '').split('/');
      const apiDate = (dateParts.length === 3)
        ? `${dateParts[2]}-${dateParts[1].padStart(2, '0')}-${dateParts[0].padStart(2, '0')}`
        : policyData.renewalDate;
      formData.append('WhosePolicy', policyData.whosePolicy);
      formData.append('PolicyType', policyData.policyType);
      formData.append('PolicyNumber', policyData.policyNumber);
      formData.append('NextRenewalDate', apiDate);
      formData.append('UserId', lockerUserId);
      
      if (policyData.document?.uri) {
        const uri = policyData.document.uri;
        const name = policyData.document.name || uri.split('/').pop() || 'document.pdf';
        const type = policyData.document.type || (name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream');
        formData.append('PolicyDocument', { uri, name, type });
      }

      const response = await axios.post(`${API_MAIN}AddNewPolicy`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
        },
        timeout: 60000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });
      
      if (response.status === 200) {
        setMessage(response.data?.message || '✅ Policy details saved successfully!');
        await fetchDocuments(lockerUserId);
        setTimeout(() => {
          setCurrentStep('saved');
          setMessage('');
          setPolicyData({
            whosePolicy: 'Self',
            policyType: 'Health Insurance',
            policyNumber: '',
            renewalDate: '',
            document: null,
          });
        }, 800);
        return true;
      } else {
        const msg = response.data?.message || 'Failed to save policy';
        setMessage(msg);
        throw new Error('submit');
      }
    } catch (err) {
      console.log('=== Locker: Error during AddNewPolicy ===');
      const apiErrors = err?.response?.data?.errors;
      let firstValidationMsg = '';
      if (apiErrors && typeof apiErrors === 'object') {
        const firstKey = Object.keys(apiErrors)[0];
        const firstVal = apiErrors[firstKey];
        if (Array.isArray(firstVal) && firstVal.length > 0) {
          firstValidationMsg = String(firstVal[0]);
        }
      }
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error || firstValidationMsg;
      const msg = apiMsg || (err?.message === 'validation' ? '❌ Please fill all required fields' : err?.message === 'auth' ? 'Please complete login first' : 'An error occurred while adding the policy');
      setMessage(msg);
      try { Alert.alert('Policy Save Error', msg); } catch (_) {}
      throw err;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {currentStep === 'info' && (
          <InfoScreen
            isAppLoggedIn={isLoggedIn}
            onContinue={handleContinueFromInfo}
          />
        )}
        
        {currentStep === 'form' && (
          <PolicyForm
            currentStep={currentStep}
            policyData={policyData}
            showWhosePolicyDropdown={showWhosePolicyDropdown}
            showPolicyTypeDropdown={showPolicyTypeDropdown}
            message={message}
            setPolicyData={setPolicyData}
            setShowWhosePolicyDropdown={setShowWhosePolicyDropdown}
            setShowPolicyTypeDropdown={setShowPolicyTypeDropdown}
            handlePolicyNumberChange={handlePolicyNumberChange}
            handleRenewalDateChange={handleRenewalDateChange}
            onSubmit={handleSavePolicy}
            setCurrentStep={goToInfo}
            onViewSaved={() => setCurrentStep(lockerLoggedIn ? 'saved' : 'info')}
            UserId={lockerUserId}
          />
        )}
        
        {currentStep === 'saved' && (
          <SavedScreen
            currentStep={currentStep}
            savedPolicies={savedPolicies}
            onDelete={handleDeletePolicy}
            setCurrentStep={setCurrentStep}
            onAddNew={() => setCurrentStep('form')}
          />
        )}
      </KeyboardAvoidingView>

      <BottomNavigation />
    </SafeAreaView>
  );
}