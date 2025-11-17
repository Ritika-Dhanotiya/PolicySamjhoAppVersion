import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Image, 
  TextInput, 
  TouchableOpacity,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, ChevronLeft } from 'lucide-react-native';
import axios from 'axios';
import { API_LOGIN } from '../config/api';
import { validateEmail as validateEmailUtil, validateStrongPassword } from '../utils/validation';

const { width, height } = Dimensions.get('window');

const SignUp = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Validation functions
  const validateEmail = validateEmailUtil;

  const validateMobile = (mobile) => {
    const mobileRegex = /^[6-9]\d{9}$/; // Indian mobile number
    return mobileRegex.test(mobile);
  };

  const validatePassword = (password) => validateStrongPassword(password).valid;

  // Handle input changes and clear errors
  const handleInputChange = (field, value) => {
    switch(field) {
      case 'firstName': setFirstName(value); break;
      case 'lastName': setLastName(value); break;
      case 'email': setEmail(value); break;
      case 'mobile': setMobile(value); break;
      case 'password': setPassword(value); break;
      case 'confirmPassword': setConfirmPassword(value); break;
    }
    
    if (errors[field]) {
      // ...prev (spread operator syntax)
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (successMessage) setSuccessMessage('');
    if (errorMessage) setErrorMessage('');
  };

  // Handle registration with API
  const handleRegister = async () => {
    const newErrors = {};

    // Validate all fields
    if (!firstName.trim()) newErrors.firstName = 'First name is required';
    if (!lastName.trim()) newErrors.lastName = 'Last name is required';
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!validateMobile(mobile)) {
      newErrors.mobile = 'Please enter a valid mobile number';
    }
    
    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else {
      const result = validateStrongPassword(password);
      if (!result.valid) {
        newErrors.password = result.message;
      }
    }
    
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        setLoading(true);
        setSuccessMessage('');
        setErrorMessage('');

        const Username = `${firstName.trim()} ${lastName.trim()}`;
        const response = await axios.post(`${API_LOGIN}signup`, {
          Username,
          Email: email,
          Password: password,
          Mobile: mobile,
          RoleName: 'User'
        });

        if (response.status === 200) {
          setSuccessMessage(response.data?.message || 'Registration successful! Redirecting to login...');
          setErrorMessage('');
          
          // Navigate to Login with prefilled email and OTP mode
          setTimeout(() => {
            navigation.replace('Login', { 
              prefillEmail: email, 
              startOtp: true 
            });
          }, 1500);
        } else {
          setErrorMessage(response.data?.errors || 'Registration failed. Please try again.');
        }
      } catch (err) {
        setErrorMessage(err.response?.data?.errors || 'Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle Google signup
  const handleGoogleSignUp = () => {
    Alert.alert('Google Sign Up', 'Google sign up functionality will be implemented here');
  };

  // Navigate back to login
  const handleBackToLogin = () => {
    navigation.goBack();
  };

  // Navigate to login
  const handleLoginNow = () => {
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Top Section with Header - 50% of screen height */}
        <View style={styles.headerSection}>
          {/* Back Arrow */}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={handleBackToLogin}
          >
            <ChevronLeft size={20} color="#F5A526" />
          </TouchableOpacity>

          {/* Header Text */}
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerText}>Hello! Register to</Text>
            <Text style={styles.headerAccentText}>Get Started</Text>
          </View>
        </View>

        {/* White Card - 50% of screen height */}
        <View style={styles.formSection}>
          <View style={styles.formCard}>
            {/* Name Fields Row */}
            <View style={styles.nameRow}>
              {/* First Name */}
              <View style={styles.nameField}>
                <TextInput
                  placeholder="First Name"
                  placeholderTextColor="#A0A0A0"
                  value={firstName}
                  onChangeText={(text) => handleInputChange('firstName', text)}
                  style={[
                    styles.textInput,
                    styles.smallInput,
                    { borderColor: errors.firstName ? '#FF6B6B' : '#E0E0E0' }
                  ]}
                  autoCapitalize="words"
                />
                {errors.firstName ? (
                  <Text style={styles.errorText}>{errors.firstName}</Text>
                ) : null}
              </View>

              {/* Last Name */}
              <View style={styles.nameField}>
                <TextInput
                  placeholder="Last Name"
                  placeholderTextColor="#A0A0A0"
                  value={lastName}
                  onChangeText={(text) => handleInputChange('lastName', text)}
                  style={[
                    styles.textInput,
                    styles.smallInput,
                    { borderColor: errors.lastName ? '#FF6B6B' : '#E0E0E0' }
                  ]}
                  autoCapitalize="words"
                />
                {errors.lastName ? (
                  <Text style={styles.errorText}>{errors.lastName}</Text>
                ) : null}
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Email"
                placeholderTextColor="#A0A0A0"
                value={email}
                onChangeText={(text) => handleInputChange('email', text)}
                style={[
                  styles.textInput,
                  { borderColor: errors.email ? '#FF6B6B' : '#E0E0E0' }
                ]}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {errors.email ? (
                <Text style={styles.errorText}>{errors.email}</Text>
              ) : null}
            </View>

            {/* Mobile Number Input */}
            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Mobile Number"
                placeholderTextColor="#A0A0A0"
                value={mobile}
                onChangeText={(text) => handleInputChange('mobile', text)}
                style={[
                  styles.textInput,
                  { borderColor: errors.mobile ? '#FF6B6B' : '#E0E0E0' }
                ]}
                keyboardType="phone-pad"
                maxLength={10}
              />
              {errors.mobile ? (
                <Text style={styles.errorText}>{errors.mobile}</Text>
              ) : null}
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <View style={styles.passwordContainer}>
                <TextInput
                  placeholder="Password"
                  placeholderTextColor="#A0A0A0"
                  value={password}
                  onChangeText={(text) => handleInputChange('password', text)}
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    { borderColor: errors.password ? '#FF6B6B' : '#E0E0E0' }
                  ]}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <Eye size={18} color="#666" />
                  ) : (
                    <EyeOff size={18} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
              {errors.password ? (
                <Text style={styles.errorText}>{errors.password}</Text>
              ) : null}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <View style={styles.passwordContainer}>
                <TextInput
                  placeholder="Confirm Password"
                  placeholderTextColor="#A0A0A0"
                  value={confirmPassword}
                  onChangeText={(text) => handleInputChange('confirmPassword', text)}
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    { borderColor: errors.confirmPassword ? '#FF6B6B' : '#E0E0E0' }
                  ]}
                  secureTextEntry={!showConfirmPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <Eye size={18} color="#666" />
                  ) : (
                    <EyeOff size={18} color="#666" />
                  )}
                </TouchableOpacity>
              </View>
              {errors.confirmPassword ? (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              ) : null}
            </View>

            {/* Register Button */}
            <TouchableOpacity 
              style={[
                styles.registerButton,
                { backgroundColor: loading ? '#CCC' : '#F5A526' }
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.registerButtonText}>
                {loading ? 'Please wait...' : 'Register'}
              </Text>
            </TouchableOpacity>

            {/* Success Message */}
            {successMessage ? (
              <Text style={styles.successText}>{successMessage}</Text>
            ) : null}

            {/* Error Message */}
            {errorMessage ? (
              <Text style={styles.errorMessage}>{errorMessage}</Text>
            ) : null}

            {/* Or text */}
            <Text style={styles.orText}>Or</Text>

            {/* Google Sign Up Button */}
            <TouchableOpacity 
              style={styles.googleButton}
              onPress={handleGoogleSignUp}
            >
              <Image 
                source={require('../assets/google.jpg')} 
                style={styles.googleIcon} 
              />
              <Text style={styles.googleButtonText}>Sign up with Google</Text>
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginLinkContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={handleLoginNow}>
                <Text style={styles.loginLinkText}>Login Now</Text>
              </TouchableOpacity>
            </View>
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
    paddingTop: 20,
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
    paddingBottom: 210,
  },
  headerText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerAccentText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: '#F5A526',
  },
  formSection: {
    height: height * 0.5,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    paddingVertical: height * 0.04,
    paddingHorizontal: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginTop: -250,
  },
  nameRow: {
    flexDirection: 'row',
    marginBottom: height * 0.015,
    gap: 10,
  },
  nameField: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: height * 0.015,
  },
  textInput: {
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    paddingVertical: height * 0.015,
    paddingHorizontal: 15,
    fontWeight: 'bold',
    fontSize: width > 375 ? 16 : 14,
    color: '#333',
    borderWidth: 1,
  },
  smallInput: {
    fontSize: width > 375 ? 14 : 13,
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: -9 }],
    padding: 5,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 11,
    marginTop: 3,
    marginLeft: 5,
  },
  registerButton: {
    backgroundColor: '#F5A526',
    borderRadius: 8,
    paddingVertical: height * 0.018,
    alignItems: 'center',
    marginBottom: height * 0.015,
    marginTop: height * 0.01,
  },
  registerButtonText: {
    fontSize: width > 375 ? 18 : 16,
    color: 'white',
    fontWeight: 'bold',
  },
  successText: {
    color: '#4CAF50',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: height * 0.01,
  },
  errorMessage: {
    color: '#F44336',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: height * 0.01,
  },
  orText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: height * 0.015,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    paddingVertical: height * 0.015,
    marginBottom: height * 0.015,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  googleIcon: {
    height: 20, 
    width: 20, 
    resizeMode: 'contain', 
    marginRight: 8
  },
  googleButtonText: {
    fontSize: width > 375 ? 16 : 14, 
    color: '#333',
    fontWeight: '500'
  },
  loginLinkContainer: { 
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center'
  },
  loginText: {
    fontSize: 13,
    color: '#666',
  },
  loginLinkText: {
    color: '#F5A526',
    fontWeight: '600',
    fontSize: 13,
  },
});

export default SignUp;