import React, { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get('window');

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
}) {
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
    <View style={styles.container}>
      {/* Top Section with Background */}
      <View style={styles.topSection}>
        <Text style={styles.topTitle}>Policy Locker</Text>
        <Text style={styles.topSubtitle}>
          {otpSent ? 'Verify Your Identity' : 'Secure Login'}
        </Text>
      </View>

      {/* White Card */}
      <ScrollView 
        style={styles.scrollContainer}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          {/* Title */}
          <Text style={styles.cardTitle}>
            {otpSent ? 'Verify OTP' : 'Login with OTP'}
          </Text>

          {/* Subtitle */}
          <Text style={styles.cardSubtitle}>
            {otpSent 
              ? `Enter the 6-digit code sent to ${email}` 
              : 'We will send a verification code to your email'}
          </Text>

          {/* Email Input - Only show if OTP not sent */}
          {!otpSent && (
            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <Text style={styles.icon}>✉️</Text>
                <TextInput
                  style={styles.input}
                  placeholder="enter your email"
                  placeholderTextColor="#A0A0A0"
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
          )}

          {/* OTP Input Boxes - Only show if OTP sent */}
          {otpSent && (
            <View style={styles.otpContainer}>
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
            </View>
          )}

          {/* Message Display */}
          {message ? (
            <View style={[
              styles.messageContainer, 
              (message.includes('Success') || message.includes('sent') || message.includes('successfully')) 
                ? styles.successMessage 
                : styles.errorMessage
            ]}>
              <Text style={[
                styles.messageText,
                (message.includes('Success') || message.includes('sent') || message.includes('successfully'))
                  ? styles.successText
                  : styles.errorText
              ]}>
                {message}
              </Text>
            </View>
          ) : null}

          {/* Main Action Button */}
          <TouchableOpacity
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={otpSent ? handleVerify : onSendOtp}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading 
                ? 'Please wait...' 
                : (otpSent ? 'Verify OTP' : 'Send OTP')}
            </Text>
          </TouchableOpacity>

          {/* Resend OTP Section */}
          {otpSent && (
            <View style={styles.resendContainer}>
              <Text style={styles.resendLabel}>Didn't receive code?</Text>
              <TouchableOpacity 
                onPress={onResendOtp} 
                disabled={resendTimer > 0 || loading}
              >
                <Text style={[
                  styles.resendText,
                  (resendTimer > 0 || loading) && styles.resendTextDisabled
                ]}>
                  {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Navigation Links */}
          {!otpSent && (
            <View style={styles.navigationContainer}>
              <Text style={styles.navLabel}>Other Options:</Text>
              <View style={styles.navLinksRow}>
                <TouchableOpacity onPress={() => {}}>
                  <Text style={styles.navLink}>Login with Password</Text>
                </TouchableOpacity>
                <Text style={styles.navSeparator}>•</Text>
                <TouchableOpacity onPress={() => {/* Navigate to Sign Up */}}>
                  <Text style={styles.navLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Back to Info Link */}
          <View style={styles.backContainer}>
            <TouchableOpacity onPress={setCurrentStep}>
              <Text style={styles.backText}>
                ← Back to Info
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topSection: {
    height: height * 0.25,
    width: '100%',
    backgroundColor: '#192437',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
  },
  topTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  topSubtitle: {
    fontSize: 16,
    color: '#E0E0E0',
    fontWeight: '400',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    margin: 20,
    marginTop: -60,
    paddingVertical: 30,
    paddingHorizontal: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 15,
  },
  icon: {
    fontSize: 20,
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  otpContainer: {
    marginBottom: 25,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 56,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  otpBoxFilled: {
    borderColor: '#F5A526',
    backgroundColor: '#FFF7EA',
  },
  messageContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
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
    lineHeight: 20,
    fontWeight: '500',
  },
  successText: {
    color: '#2E7D32',
  },
  errorText: {
    color: '#C62828',
  },
  primaryButton: {
    backgroundColor: '#F5A526',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#CCC',
  },
  primaryButtonText: {
    fontSize: 18,
    color: 'white',
    fontWeight: 'bold',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 5,
  },
  resendLabel: {
    fontSize: 14,
    color: '#666',
  },
  resendText: {
    fontSize: 14,
    color: '#F5A526',
    fontWeight: '600',
  },
  resendTextDisabled: {
    color: '#999',
  },
  backContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  backText: {
    fontSize: 14,
    color: '#F5A526',
    fontWeight: '600',
  },
  navigationContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  navLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  navLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  navLink: {
    fontSize: 14,
    color: '#F5A526',
    fontWeight: '600',
  },
  navSeparator: {
    fontSize: 14,
    color: '#999',
  },
});