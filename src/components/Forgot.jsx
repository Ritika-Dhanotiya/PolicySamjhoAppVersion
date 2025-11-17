import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TextInput, 
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import axios from 'axios';
import { API_LOGIN } from '../config/api';

const { width, height } = Dimensions.get('window');

const Forgot = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleEmailChange = (value) => {
    setEmail(value);
    setEmailError('');
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleSendCode = async () => {
    setSuccessMessage('');
    setErrorMessage('');
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email');
      return;
    }

    try {
      setLoading(true);
      console.log('Testing API:', `${API_LOGIN}forgot-password`);

      const response = await axios.post(`${API_LOGIN}forgot-password`, { Email: email });
      if (response.status === 200) {
        setSuccessMessage(response.data?.message || 'OTP has been sent to your email');
        setTimeout(() => {
          navigation.navigate('OTPScreen', { email });
          setSuccessMessage('');
        }, 1000);
      } else {
        setErrorMessage(response.data?.error || 'Something went wrong. Please try again.');
      }
    } 
      catch (err) {
  console.log('Error Response:', err.response?.data);
  console.log('Error Message:', err.message);
  setErrorMessage(err.response?.data?.error || 'Server error. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => navigation.goBack();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ChevronLeft size={20} color="#F5A526" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerText}>
              Forgot <Text style={styles.headerAccentText}>Password?</Text>
            </Text>
            <Text style={styles.headerSubText}>
              Don't worry! Please enter the email address linked with your account.
            </Text>
          </View>
        </View>

        {/* Form Card */}
        <View style={styles.formSection}>
          <View style={styles.formCard}>
            {/* Email Input */}
            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Enter your email"
                placeholderTextColor="#A0A0A0"
                value={email}
                onChangeText={handleEmailChange}
                style={[
                  styles.textInput,
                  { borderColor: emailError ? '#FF6B6B' : '#E0E0E0' }
                ]}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
            </View>

            {/* Send Code Button */}
            <TouchableOpacity
              style={styles.sendCodeButton}
              onPress={handleSendCode}
              disabled={loading}
            >
              <Text style={styles.sendCodeButtonText}>
                {loading ? 'Please wait...' : 'Send Code'}
              </Text>
            </TouchableOpacity>

            {/* Success & Error messages - button ke neeche */}
            {successMessage ? (
              <Text style={styles.successText}>{successMessage}</Text>
            ) : null}
            {errorMessage ? (
              <Text style={styles.errorTextTop}>{errorMessage}</Text>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerSection: {
    backgroundColor: '#192437',
    height: height * 0.5,
    paddingHorizontal: 20,
    paddingTop: 30,
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    paddingBottom: 180,
  },
  headerText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 15,
  },
  headerAccentText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: '#F5A526',
    marginBottom: 20,
  },
  headerSubText: {
    fontSize: width > 375 ? 16 : 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: width > 375 ? 24 : 20,
  },
  formSection: {
    height: height * 0.5,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    paddingVertical: height * 0.06,
    paddingHorizontal: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginTop: -330,
  },
  inputContainer: {
    marginBottom: height * 0.04,
  },
  textInput: {
    backgroundColor: '#F8F8F8',
    fontWeight: 'bold',
    borderRadius: 8,
    paddingVertical: height * 0.02,
    paddingHorizontal: 15,
    fontSize: width > 375 ? 16 : 14,
    color: '#333',
    borderWidth: 1,
  },
  sendCodeButton: {
    backgroundColor: '#F5A526',
    borderRadius: 8,
    paddingVertical: height * 0.02,
    alignItems: 'center',
    marginBottom: 10,
  },
  sendCodeButtonText: {
    fontSize: width > 375 ? 18 : 16,
    color: 'white',
    fontWeight: 'bold',
  },
  successText: {
    color: '#28a745',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },
  errorTextTop: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
});

export default Forgot;
