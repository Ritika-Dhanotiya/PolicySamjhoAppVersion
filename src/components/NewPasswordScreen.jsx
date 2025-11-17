import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TextInput, 
  TouchableOpacity,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Eye, EyeOff } from 'lucide-react-native';
import axios from 'axios';
import {API_LOGIN} from '../config/api';
import { validateStrongPassword } from '../utils/validation';

const { width, height } = Dimensions.get('window');

const NewPasswordScreen = ({ navigation, route }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Get Id from route params (passed from OTP verification screen)
  const { Id } = route.params || {};

  // Navigate back
  const handleGoBack = () => {
    navigation.goBack();
  };

  // Validate password
  const validatePassword = (password) => {
    const result = validateStrongPassword(password);
    if (!result.valid) {
      setErrors(prev => ({ ...prev, newPassword: result.message }));
      return false;
    }
    return true;
  };

  // Validate passwords
  const validatePasswords = () => {
    const newErrors = {};
    
    if (!newPassword) {
      newErrors.newPassword = 'Password is required';
      return newErrors;
    } else if (!validatePassword(newPassword)) {
      return { newPassword: errors.newPassword };
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'New password and confirm password do not match';
    }
    
    return newErrors;
  };

  // Handle reset password with API call
  const handleResetPassword = async () => {
    const validationErrors = validatePasswords();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Check if Id exists
    if (!Id) {
      Alert.alert('Error', 'Invalid session. Please try again.');
      navigation.navigate('Forgot');
      return;
    }
    
    // Clear errors
    setErrors({});
    setLoading(true);
    
    try {
      const response = await axios.post(API_LOGIN + 'reset-password', {
        Id: Id,
        NewPassword: newPassword
      });
      
      if (response.status === 200) {
        setLoading(false);
        Alert.alert(
          'Success', 
          response.data.message || 'Password successfully reset!',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('PasswordChangeScreen'),
              
            }
          ]
        );
      }
    } catch (error) {
      setLoading(false);
      const errorMessage = error.response?.data?.Error || 'Failed to reset password. Please try again.';
      Alert.alert('Error', errorMessage);
      setErrors({ general: errorMessage });
    }
  };

  // Clear error when user starts typing
  const handlePasswordChange = (value, field) => {
    if (field === 'new') {
      setNewPassword(value);
      if (errors.newPassword) {
        setErrors(prev => ({ ...prev, newPassword: '' }));
      }
    } else {
      setConfirmPassword(value);
      if (errors.confirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: '' }));
      }
    }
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
            onPress={handleGoBack}
          >
            <ChevronLeft size={20} color="#F5A526" />
          </TouchableOpacity>

          {/* Header Text */}
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerText}>Create new <Text style={styles.headerAccentText}>password</Text></Text>
            
            <Text style={styles.headerSubText}>
              Your new password must be unique from those{'\n'}
              previously used.
            </Text>
          </View>
        </View>

        {/* White Card - 50% of screen height */}
        <View style={styles.formSection}>
          <View style={styles.formCard}>
            {/* New Password Input */}
            <View style={styles.inputContainer}>
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    { 
                      borderColor: errors.newPassword ? '#FF6B6B' : (newPassword ? '#307423ff' : '#E0E0E0'),
                      backgroundColor: newPassword ? 'rgba(245, 165, 38, 0.1)' : '#F8F8F8'
                    }
                  ]}
                  placeholder="Create new password"
                  placeholderTextColor="#999"
                  value={newPassword}
                  onChangeText={(value) => handlePasswordChange(value, 'new')}
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff size={20} color="#999" />
                  ) : (
                    <Eye size={20} color="#999" />
                  )}
                </TouchableOpacity>
              </View>
              {errors.newPassword ? (
                <Text style={styles.errorText}>{errors.newPassword}</Text>
              ) : null}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={[
                    styles.textInput,
                    styles.passwordInput,
                    { 
                      borderColor: errors.confirmPassword ? '#FF6B6B' : (confirmPassword ? '#307423ff' : '#E0E0E0'),
                      backgroundColor: confirmPassword ? 'rgba(245, 165, 38, 0.1)' : '#F8F8F8'
                    }
                  ]}
                  placeholder="Confirm new password"
                  placeholderTextColor="#999"
                  value={confirmPassword}
                  onChangeText={(value) => handlePasswordChange(value, 'confirm')}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#999" />
                  ) : (
                    <Eye size={20} color="#999" />
                  )}
                </TouchableOpacity>
              </View>
              {errors.confirmPassword ? (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              ) : null}
            </View>

            {/* Reset Password Button */}
            <TouchableOpacity 
              style={[styles.resetButton, loading && styles.resetButtonDisabled]}
              onPress={handleResetPassword}
              disabled={loading}
            >
              <Text style={styles.resetButtonText}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </Text>
            </TouchableOpacity>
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
    height: height * 0.5, // 50% of screen height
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
    paddingBottom: 150,
  },
  headerText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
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
    height: height * 0.5, // 50% of screen height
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
    marginTop: -300,
  },
  inputContainer: {
    marginBottom: height * 0.025,
  },
  passwordInputWrapper: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 45, // Space for eye icon
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  textInput: {
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: height * 0.018,
    fontSize: width > 375 ? 16 : 14,
    color: '#333',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
  resetButton: {
    backgroundColor: '#F5A526',
    borderRadius: 8,
    paddingVertical: height * 0.02,
    alignItems: 'center',
    marginTop: height * 0.04,
  },
  resetButtonDisabled: {
    backgroundColor: '#D3D3D3',
  },
  resetButtonText: {
    fontSize: width > 375 ? 18 : 16,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default NewPasswordScreen;