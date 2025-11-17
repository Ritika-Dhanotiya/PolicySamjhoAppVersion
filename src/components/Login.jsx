import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Image, 
  TextInput, 
  TouchableOpacity,
  
  StatusBar,
  Alert 
} from 'react-native';

import { CommonActions } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Eye, EyeOff } from 'lucide-react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_LOGIN } from '../config/api';
import { useUser } from '../context/UserContext';
import { validateEmail as validateEmailUtil, validateStrongPassword } from '../utils/validation';
const { width, height } = Dimensions.get('window');

const Login = ({ navigation, route }) => {
  const { login: userLogin } = useUser();
  const [email, setEmail] = useState(route?.params?.prefillEmail || '');
  const [emailError, setEmailError] = useState('');
  const [otpSent, setOtpSent] = useState(route?.params?.startOtp || false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [loginMode, setLoginMode] = useState('otp');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = validateEmailUtil;

  useEffect(() => {
    if (route?.params?.prefillEmail) {
      setEmail(route.params.prefillEmail);
    }
    if (route?.params?.startOtp) {
      setOtpSent(true);
    }
  }, [route]);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleEmailChange = (text) => {
    setEmail(text);
    if (emailError) setEmailError('');
    if (successMessage) setSuccessMessage('');
    if (errorMessage) setErrorMessage('');
  };

  const handleSendOTP = async () => {
    setSuccessMessage('');
    setErrorMessage('');
    let isValid = true;

    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Please enter a valid email');
      isValid = false;
    }

    if (isValid) {
      try {
        setLoading(true);
        const response = await axios.post(`${API_LOGIN}SendOtp`, { Email: email });
        console.log('Send OTP Response:', response.data);
        
        if (response.status === 200) {
          setOtpSent(true);
          setResendTimer(60);
          setSuccessMessage(response.data?.message || 'OTP successfully sent to your mail. Please Check');
          setErrorMessage('');
        } else {
          setErrorMessage(response.data?.errors || 'Failed to send OTP');
        }
      } catch (err) {
        setErrorMessage(err.response?.data?.errors || 'Network error. Try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      setOtpError('OTP is required');
      return;
    } else if (otp.length !== 6) {
      setOtpError('OTP must be 6 digits');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_LOGIN}verify-otp`, { 
        Email: email, 
        OTP: otp 
      });
      
      if (response.status === 200) {
        const token = response.data?.loginToken || response.data?.token;
        const rawUser = response.data?.user ?? (typeof response.data === 'object' ? response.data : undefined);

        const nameFromRaw = typeof rawUser === 'string' ? rawUser : (
          rawUser?.Username || rawUser?.UserName || rawUser?.FullName || rawUser?.fullName || rawUser?.name || rawUser?.Name
        );
        
        const mobileFromResponse = response.data?.mobile || response.data?.Mobile || response.data?.MobileNo;
        
        const user = typeof rawUser === 'string'
          ? {
              Id: response.data?.id || response.data?.Id,
              Email: response.data?.email || email,
              Username: nameFromRaw || rawUser || 'User',
              Mobile: mobileFromResponse || '',
            }
          : {
              Id: rawUser?.Id || rawUser?.id || rawUser?.userId || response.data?.id,
              Email: rawUser?.Email || rawUser?.email || response.data?.email || email,
              Username: nameFromRaw || 'User',
              Mobile: mobileFromResponse || rawUser?.Mobile || rawUser?.mobile || rawUser?.MobileNo || '',
              ...rawUser,
            };

        console.log('[Login] OTP verify - Final user object:', JSON.stringify(user, null, 2));

        await userLogin(token, user);
        
        setSuccessMessage(response.data?.message || 'OTP verified successfully!');
        setErrorMessage('');
        
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Check if we need to return to Locker
        const returnTo = route?.params?.returnTo;
        
        setTimeout(() => {
          if (returnTo === 'Locker') {
            // Return to Locker screen
            navigation.navigate('Locker');
          } else {
            // Default: go to Home
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              })
            );
          }
        }, 1500);
      } else {
        setOtpError(response.data?.message || 'Invalid OTP');
      }
    } catch (err) {
      setOtpError(err.response?.data?.error || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (text) => {
    setOtp(text);
    if (otpError) setOtpError('');
    if (successMessage) setSuccessMessage('');
    if (errorMessage) setErrorMessage('');
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;
    
    setOtp('');
    setOtpError('');
    
    try {
      setLoading(true);
      const response = await axios.post(`${API_LOGIN}SendOtp`, { Email: email });
      
      if (response.status === 200) {
        setResendTimer(60);
        setSuccessMessage(response.data?.message || 'New OTP has been sent to your email!');
        setErrorMessage('');
      } else {
        setErrorMessage(response.data?.errors || 'Failed to resend OTP');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.errors || 'Network error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = () => {
    navigation.navigate('SignUp');
  };

  const handleForgotPassword = () => {
    navigation.navigate('Forgot');
  };

  const handlePasswordLogin = () => {
    setLoginMode('password');
    setOtpSent(false);
    setOtp('');
    setOtpError('');
    setPassword('');
    setPasswordError('');
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleOtpLogin = () => {
    setLoginMode('otp');
    setOtpSent(false);
    setOtp('');
    setOtpError('');
    setPassword('');
    setPasswordError('');
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (passwordError) setPasswordError('');
    if (successMessage) setSuccessMessage('');
    if (errorMessage) setErrorMessage('');
  };

  const validatePassword = (password) => validateStrongPassword(password).valid;

  const handlePasswordLoginSubmit = async () => {
    setSuccessMessage('');
    setErrorMessage('');
    let isValid = true;

    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Please enter a valid email');
      isValid = false;
    }

    if (!password.trim()) {
      setPasswordError('Password is required');
      isValid = false;
    } else {
      const result = validateStrongPassword(password);
      if (!result.valid) {
        setPasswordError(result.message);
        isValid = false;
      }
    }

    if (isValid) {
      try {
        setLoading(true);
        const response = await axios.post(`${API_LOGIN}Login`, { 
          Email: email, 
          Password: password 
        });
        console.log('Password Login Response:', response.data);
        
        if (response.status === 200) {
          const token = response.data?.loginToken || response.data?.token;
          const rawUser = typeof response.data?.user === 'string' 
            ? { user: response.data.user, ...response.data }
            : (response.data?.user || response.data || {});

          const normalizedId = rawUser?.Id || rawUser?.id || rawUser?.userId || rawUser?.UserId;
          const emailValue = rawUser?.Email || rawUser?.email || email;
          const firstName = rawUser?.FirstName || rawUser?.firstName || rawUser?.GivenName || rawUser?.given_name;
          const lastName = rawUser?.LastName || rawUser?.lastName || rawUser?.FamilyName || rawUser?.family_name;
          const combinedName = [firstName, lastName].filter(Boolean).join(' ');
          const nameValue = (
            rawUser?.user || rawUser?.FullName || rawUser?.fullName || combinedName || rawUser?.name
          );
          const fallbackFromEmail = (emailValue && typeof emailValue === 'string') ? emailValue.split('@')[0] : undefined;
          
          const user = {
            Id: normalizedId,
            Email: emailValue,
            Username: nameValue || fallbackFromEmail || 'User',
            ...rawUser,
          };

          console.log('[Login] Password login - Final user object:', JSON.stringify(user, null, 2));

          await userLogin(token, user);
          
          setSuccessMessage('Login successful!');
          setErrorMessage('');
          
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          // Check if we need to return to Locker
          const returnTo = route?.params?.returnTo;
          
          setTimeout(() => {
            if (returnTo === 'Locker') {
              // Return to Locker screen
              navigation.navigate('Locker');
            } else {
              // Default: go to Home
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'Home' }],
                })
              );
            }
          }, 1500);
        } else {
          setErrorMessage(response.data?.message || 'Login failed');
        }
      } catch (err) {
        setErrorMessage(err.response?.data?.errors || 'Invalid credentials or network error');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      
      <View
        style={{
          height: Dimensions.get('window').height * 0.50,
          width: '100%',
          alignItems: 'center',
          paddingTop: 40,
          backgroundColor: '#192437',
        }}
      >
        <TouchableOpacity
          onPress={() => {
            navigation.dispatch(
              CommonActions.reset({ index: 0, routes: [{ name: 'Home' }] })
            );
          }}
          style={{ position: 'absolute', right: 16, top: 10, padding: 8 }}
        >
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Skip</Text>
        </TouchableOpacity>
        <Image 
          source={require('../assets/logo.png')} 
          style={{
            height: height * 0.20, 
            width: width * 0.60, 
            resizeMode: 'contain'
          }} 
        />
      </View>

      <View style={{
        elevation: 10,
        backgroundColor: 'white', 
        borderRadius: 15, 
        margin: 20, 
        marginTop: -150, 
        paddingVertical: 30,
        paddingHorizontal: 20
      }}>
        
        <Text style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#333',
          textAlign: 'center',
          marginBottom: 30,
        }}>
          {loginMode === 'password' ? 'Login with Password' : (otpSent ? 'Verify OTP' : 'Login with OTP')}
        </Text>

        {!otpSent && (
          <View style={{ marginBottom: 20 }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8F8F8',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: emailError ? '#FF6B6B' : '#E0E0E0',
              paddingHorizontal: 15,
            }}>
              <Mail size={20} color="#8B5CF6" style={{ marginRight: 10 }} />
              <TextInput
                placeholder="enter your email"
                placeholderTextColor="#A0A0A0"
                value={email}
                onChangeText={handleEmailChange}
                style={{
                  flex: 1,
                  paddingVertical: 15,
                  fontSize: 16,
                  color: '#333',
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {emailError ? (
              <Text style={{
                color: '#FF6B6B',
                fontSize: 12,
                marginTop: 5,
                marginLeft: 5
              }}>
                {emailError}
              </Text>
            ) : null}
          </View>
        )}

        {loginMode === 'password' && !otpSent && (
          <View style={{ 
            position: 'relative',
            marginBottom: 15
          }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8F8F8',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: passwordError ? '#FF6B6B' : '#E0E0E0',
              paddingHorizontal: 15,
            }}>
              <Text style={{ fontSize: 20, marginRight: 10 }}>🔒</Text>
              <TextInput
                placeholder="enter your password"
                placeholderTextColor="#A0A0A0"
                value={password}
                onChangeText={handlePasswordChange}
                style={{
                  flex: 1,
                  paddingVertical: 15,
                  fontSize: 16,
                  color: '#333',
                }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity 
                style={{
                  padding: 5,
                }}
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <Eye size={20} color="#666" />
                ) : (
                  <EyeOff size={20} color="#666" />
                )}
              </TouchableOpacity>
            </View>
            {passwordError ? (
              <Text style={{
                color: '#FF6B6B',
                fontSize: 12,
                marginTop: 5,
                marginLeft: 5
              }}>
                {passwordError}
              </Text>
            ) : null}
          </View>
        )}

        {loginMode === 'password' && !otpSent && (
          <TouchableOpacity 
            style={{
              alignItems: 'flex-end',
              marginBottom: 30,
            }}
            onPress={handleForgotPassword}
          >
            <Text style={{
              fontSize: 14,
              color: '#F5A526',
              fontWeight: '500',
            }}>
              Forgot Password ?
            </Text>
          </TouchableOpacity>
        )}

        {otpSent && (
          <View style={{ marginBottom: 20 }}>
            <Text style={{
              fontSize: 16,
              color: '#333',
              textAlign: 'center',
              marginBottom: 15,
            }}>
              Enter the 6-digit OTP sent to {email}
            </Text>
            <TextInput
              placeholder="Enter OTP"
              placeholderTextColor="#A0A0A0"
              value={otp}
              onChangeText={handleOtpChange}
              style={{
                backgroundColor: '#F8F8F8',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: otpError ? '#FF6B6B' : '#E0E0E0',
                paddingVertical: 15,
                paddingHorizontal: 15,
                fontSize: 18,
                color: '#333',
                textAlign: 'center',
                letterSpacing: 5,
              }}
              keyboardType="numeric"
              maxLength={6}
            />
            {otpError ? (
              <Text style={{
                color: '#FF6B6B',
                fontSize: 12,
                marginTop: 5,
                marginLeft: 5
              }}>
                {otpError}
              </Text>
            ) : null}
          </View>
        )}

        <TouchableOpacity 
          style={{
            backgroundColor: loading ? '#CCC' : '#F5A526',
            borderRadius: 8,
            paddingVertical: 16,
            alignItems: 'center',
            marginBottom: 20,
          }}
          onPress={
            loading 
              ? null 
              : (loginMode === 'password' 
                  ? handlePasswordLoginSubmit 
                  : (otpSent ? handleVerifyOTP : handleSendOTP))
          }
          disabled={loading}
        >
          <Text style={{
            fontSize: 18,
            color: 'white',
            fontWeight: 'bold',
          }}>
            {loading 
              ? 'Please wait...' 
              : (loginMode === 'password' 
                  ? 'Login' 
                  : (otpSent ? 'Verify OTP' : 'Send OTP'))
            }
          </Text>
        </TouchableOpacity>

        {otpSent && (
          <TouchableOpacity 
            style={{
              alignItems: 'center',
              marginBottom: 20,
            }}
            onPress={handleResendOTP}
            disabled={resendTimer > 0 || loading}
          >
            <Text style={{
              fontSize: 14,
              color: resendTimer > 0 ? '#999' : '#007AFF',
              fontWeight: '500',
            }}>
              {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        )}

        {!otpSent && (
          <TouchableOpacity 
            style={{
              alignItems: 'center',
              marginBottom: 20,
            }}
            onPress={loginMode === 'otp' ? handlePasswordLogin : handleOtpLogin}
          >
            <Text style={{
              fontSize: 14,
              color: '#F5A526',
              fontWeight: '500',
            }}>
              {loginMode === 'otp' 
                ? 'Prefer to login with Password?' 
                : 'Prefer to login with OTP?'
              }
            </Text>
          </TouchableOpacity>
        )}

        {successMessage && (
          <Text style={{
            color: '#4CAF50',
            fontSize: 14,
            fontWeight: '500',
            textAlign: 'center',
            marginBottom: 20,
          }}>
            {successMessage}
          </Text>
        )}

        {errorMessage && (
          <Text style={{
            color: '#F44336',
            fontSize: 14,
            fontWeight: '500',
            textAlign: 'center',
            marginBottom: 20,
          }}>
            {errorMessage}
          </Text>
        )}

        <View style={{ 
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center'
        }}>
          <Text style={{
            fontSize: 14,
            color: '#666',
          }}>
            Don't have an account? 
          </Text>
          <TouchableOpacity onPress={handleSignUp}>
            <Text style={{
              color: '#F5A526',
              fontWeight: '600',
              fontSize: 14,
              marginLeft: 5
            }}>
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1 }} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
});

export default Login;