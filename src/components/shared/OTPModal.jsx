import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { X } from 'lucide-react-native';

const OTPModal = ({
  visible,
  onClose,
  otp,
  setOtp,
  onVerify,
  onResend,
  isLoading,
  errorMessage,
  successMessage,
  title = "Enter OTP",
  subtitle = "We've sent a 6-digit OTP to your email/mobile",
  verifyButtonText = "VERIFY OTP",
  resendText = "Didn't receive OTP?",
  resendLinkText = "Resend",
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.otpOverlay}>
        <View style={styles.otpCard}>
          <TouchableOpacity 
            style={styles.otpCloseButton}
            onPress={onClose}
          >
            <X size={20} color="#6B7280" />
          </TouchableOpacity>

          <Text style={styles.otpTitle}>{title}</Text>
          <Text style={styles.otpSubtitle}>{subtitle}</Text>

          <TextInput
            style={styles.otpInput}
            placeholder="Enter OTP"
            placeholderTextColor="#9CA3AF"
            value={otp}
            autoFocus={true}
            blurOnSubmit={false}
            onSubmitEditing={onVerify}
            onChangeText={(text) => {
              const onlyDigits = text.replace(/[^0-9]/g, '');
              setOtp(onlyDigits);
            }}
            keyboardType="number-pad"
            maxLength={6}
          />

          <TouchableOpacity 
            style={styles.verifyOtpButton}
            onPress={onVerify}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.verifyOtpText}>{verifyButtonText}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={onResend}>
            <Text style={styles.resendOtpText}>
              {resendText} <Text style={styles.resendOtpLink}>{resendLinkText}</Text>
            </Text>
          </TouchableOpacity>

          {errorMessage ? (
            <Text style={styles.otpErrorText}>{errorMessage}</Text>
          ) : null}

          {successMessage ? (
            <Text style={styles.otpSuccessText}>{successMessage}</Text>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  otpOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  otpCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  otpCloseButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#192437',
    textAlign: 'center',
    marginBottom: 8,
  },
  otpSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  otpInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 4,
  },
  verifyOtpButton: {
    backgroundColor: '#F5A526',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyOtpText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resendOtpText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 10,
  },
  resendOtpLink: {
    color: '#F5A526',
    fontWeight: '600',
  },
  otpErrorText: {
    color: '#EF4444',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
  otpSuccessText: {
    color: '#10B981',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
});

export default OTPModal;
