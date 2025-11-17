import React, { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from "react-native";
import { Mail, Lock, ArrowLeft } from "lucide-react-native";
import { useNavigation } from '@react-navigation/native'; // ✅ Import hook

export default function OTPScreen({
  currentStep,
  otpSent,
  message,
  loading,
  resendTimer,
  email,
  onChangeEmail,
  onSendOtp,
  onVerifyOtp,
  onResendOtp,
  setCurrentStep,
  navigation: navigationProp, // Rename to avoid conflict
  onNavigateToLogin,
  onNavigateToSignUp,
}) {
  const navigationHook = useNavigation(); // ✅ Get navigation from hook
  const navigation = navigationProp || navigationHook; // ✅ Use prop first, fallback to hook
  
  const inputRefs = useRef([]);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  useEffect(() => {
    if (otpSent) {
      inputRefs.current[0]?.focus();
    }
  }, [otpSent]);

  const handleOtpChange = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value.replace(/\D/g, '').slice(0, 1);
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const code = otp.join('');
    onVerifyOtp && onVerifyOtp(code);
  };

  return (
    <ScrollView 
      style={styles.scrollContainer} 
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="interactive"
      contentContainerStyle={styles.scrollContent}
      removeClippedSubviews={false}
    >
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.iconContainer}>
            {otpSent ? (
              <Lock size={40} color="#F5A526" />
            ) : (
              <Mail size={40} color="#F5A526" />
            )}
          </View>
          <Text style={styles.title}>Locker Login</Text>
          <Text style={styles.subtitle}>
            {otpSent 
              ? 'Enter the 6-digit code sent to your email' 
              : 'We will send a verification code to your email'}
          </Text>
        </View>

        {/* Auth Card */}
        <View style={styles.authCard}>
          {/* Email Input - Show only when OTP not sent */}
          {!otpSent && (
            <>
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputContainer}>
                  <Mail size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor="#999"
                    value={email}
                    onChangeText={onChangeEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="username"
                    returnKeyType="send"
                    onSubmitEditing={onSendOtp}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={onSendOtp}
                disabled={loading}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? 'Sending...' : 'Send OTP'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* Message Display */}
          {message ? (
            <View style={[
              styles.messageContainer, 
              message.includes('Success') || message.includes('sent') 
                ? styles.successMessage 
                : styles.errorMessage
            ]}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          ) : null}

          {/* OTP Input Section - Show only when OTP sent */}
          {otpSent && (
            <>
              <Text style={styles.otpInfo}>Enter 6-digit verification code</Text>
              <View style={styles.otpRow}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => inputRefs.current[index] = ref}
                    style={[styles.otpBox, digit && styles.otpBoxFilled]}
                    value={digit}
                    onChangeText={(v) => handleOtpChange(v, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="numeric"
                    maxLength={1}
                    textAlign="center"
                    selectTextOnFocus={true}
                    autoComplete="one-time-code"
                    importantForAutofill="no"
                    underlineColorAndroid="transparent"
                    disableFullscreenUI={true}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={handleVerify}
                disabled={loading}
              >
                <Text style={styles.primaryButtonText}>
                  {loading ? 'Verifying...' : 'Verify & Login'}
                </Text>
              </TouchableOpacity>

              {/* Resend OTP Section */}
              <View style={styles.resendContainer}>
                <Text style={styles.resendLabel}>Didn't receive code?</Text>
                <TouchableOpacity 
                  onPress={onResendOtp} 
                  disabled={resendTimer > 0 || loading}
                  style={styles.resendButton}
                >
                  <Text style={[
                    styles.resendText,
                    (resendTimer > 0 || loading) && styles.resendTextDisabled
                  ]}>
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Navigation Links - Show only when OTP not sent */}
          {!otpSent && (
            <View style={styles.navigationLinks}>
              {/* Login with Password Link */}
              <View style={styles.linkRow}>
                <Text style={styles.linkText}>Already have an account? </Text>
                <TouchableOpacity 
                  onPress={() => {
                    console.log('=== Login Button Clicked ===');
                    console.log('navigation object:', navigation);
                    console.log('navigation type:', typeof navigation);
                    console.log('onNavigateToLogin:', onNavigateToLogin);
                    console.log('navigation?.navigate:', navigation?.navigate);
                    
                    if (onNavigateToLogin) {
                      console.log('✅ Using onNavigateToLogin callback');
                      onNavigateToLogin();
                    } else if (navigation?.navigate) {
                      console.log('✅ Using navigation.navigate');
                      navigation.navigate('Login');
                    } else {
                      console.log('❌ No navigation method available!');
                      console.log('Available navigation keys:', navigation ? Object.keys(navigation) : 'navigation is null/undefined');
                    }
                  }}
                >
                  <Text style={styles.linkButton}>Login with Password</Text>
                </TouchableOpacity>
              </View>

              {/* Sign Up Link */}
              <View style={styles.linkRow}>
                <Text style={styles.linkText}>Don't have an account? </Text>
                <TouchableOpacity 
                  onPress={() => {
                    console.log('=== SignUp Button Clicked ===');
                    console.log('navigation object:', navigation);
                    console.log('navigation type:', typeof navigation);
                    console.log('onNavigateToSignUp:', onNavigateToSignUp);
                    console.log('navigation?.navigate:', navigation?.navigate);
                    
                    if (onNavigateToSignUp) {
                      console.log('✅ Using onNavigateToSignUp callback');
                      onNavigateToSignUp();
                    } else if (navigation?.navigate) {
                      console.log('✅ Using navigation.navigate');
                      navigation.navigate('SignUp');
                    } else {
                      console.log('❌ No navigation method available!');
                      console.log('Available navigation keys:', navigation ? Object.keys(navigation) : 'navigation is null/undefined');
                    }
                  }}
                >
                  <Text style={styles.linkButton}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Back Button */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={setCurrentStep}
        >
          <ArrowLeft size={20} color="#F5A526" />
          <Text style={styles.backText}>Back to Info</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 80,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  authCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inputWrapper: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1a1a1a',
  },
  primaryButton: {
    backgroundColor: '#F5A526',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  messageContainer: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    marginTop: 16,
  },
  successMessage: {
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  errorMessage: {
    backgroundColor: '#FFEBEE',
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  messageText: {
    fontSize: 14,
    color: '#1a1a1a',
    lineHeight: 20,
  },
  otpInfo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 20,
    textAlign: 'center',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 56,
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  otpBoxFilled: {
    borderColor: '#F5A526',
    backgroundColor: '#E3F2FD',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 6,
  },
  resendLabel: {
    fontSize: 14,
    color: '#666',
  },
  resendButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  resendText: {
    fontSize: 14,
    color: '#F5A526',
    fontWeight: '600',
  },
  resendTextDisabled: {
    color: '#999',
  },
  navigationLinks: {
    marginTop: 20,
    gap: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    fontSize: 14,
    color: '#666',
  },
  linkButton: {
    fontSize: 14,
    color: '#F5A526',
    fontWeight: '600',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    paddingVertical: 12,
    gap: 8,
  },
  backText: {
    fontSize: 15,
    color: '#F5A526',
    fontWeight: '600',
  },
});