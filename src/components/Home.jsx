import React, { useState, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  StatusBar,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useUser } from '../context/UserContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Bell, X, Check } from 'lucide-react-native';
import BottomNavigation from '../components/BottomNavigation';
import Header from '../components/Header';
import DateTimePicker from '@react-native-community/datetimepicker';
import { pick, types, isCancel } from '@react-native-documents/picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_DASHBOARD } from '../config/api';
import VideoCarousel from '../components/VideoCarousel';

const { height, width } = Dimensions.get('window');

const Home = ({ navigation }) => {
  const { user, logout, isLoggedIn, userId, userEmail, userMobile, userToken } = useUser();

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [currentKnowledgeIndex, setCurrentKnowledgeIndex] = useState(0);
  
  // User name derivation
  const userName = isLoggedIn 
  ? (
      user?.user || user?.Username || user?.UserName || user?.FullName || user?.fullName || user?.name || user?.Name ||
      ((user?.Email || user?.email || '').split('@')[0]) || 'User'
    )
  : 'Guest';
 const userEmailValue = isLoggedIn ? (user?.Email || user?.email || userEmail) : undefined;
  const userMobileValue = isLoggedIn 
  ? (user?.Mobile || user?.mobile || user?.MobileNo || user?.phone || userMobile) 
  : undefined;

  // Lead form modal state
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [inquiryType, setInquiryType] = useState('');
  const [leadFullName, setLeadFullName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadMobile, setLeadMobile] = useState('');
  const [leadDate, setLeadDate] = useState('');
  const [leadTime, setLeadTime] = useState('');
  const [leadFile, setLeadFile] = useState(null);
  const [claimIssue, setClaimIssue] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [webinarDetails, setWebinarDetails] = useState(null);
  const [isWebinarNull, setIsWebinarNull] = useState(false);

  // OTP state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');

  // Loading and messages
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  // Validation errors
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [dateError, setDateError] = useState('');
  const [timeError, setTimeError] = useState('');

  // Get upcoming webinar - wrapped in useCallback
  const getUpcomingWebinar = useCallback(async () => {
    try {
      const response = await axios.get(`${API_DASHBOARD}GetActiveWebinar`);
      if (response.status === 200) {
        const upcomingWebinar = response.data;
        if (upcomingWebinar) {
          setWebinarDetails(upcomingWebinar);
          setIsWebinarNull(false);
          setLeadDate(upcomingWebinar.webinarDate || '');
          setLeadTime(upcomingWebinar.webinarTime || '');
        } else {
          setIsWebinarNull(true);
          setWebinarDetails(null);
        }
      } else {
        setIsWebinarNull(true);
        setWebinarDetails(null);
      }
    } catch (error) {
      setIsWebinarNull(true);
      setWebinarDetails(null);
    }
  }, []);

  // Open lead modal
  const openLeadModal = useCallback((type) => {
    setInquiryType(type);
    
    if (isLoggedIn) {
      setLeadFullName(userName || '');
      setLeadEmail(userEmailValue || '');
      setLeadMobile(userMobileValue || '');
    } else {
      setLeadFullName('');
      setLeadEmail('');
      setLeadMobile('');
    }
    
    setLeadDate('');
    setLeadTime('');
    setLeadFile(null);
    setClaimIssue('');
    setErrorMessage('');
    setSuccessMessage('');
    setNameError('');
    setEmailError('');
    setMobileError('');
    setDateError('');
    setTimeError('');
    
    if (type === 'Webinars Inquiry') {
      getUpcomingWebinar();
    } else {
      setIsWebinarNull(false);
      setWebinarDetails(null);
    }
    
    setShowLeadModal(true);
  }, [isLoggedIn, userName, userEmailValue, userMobileValue, getUpcomingWebinar]);

  // Close lead modal
  const closeLeadModal = useCallback(() => {
    setShowLeadModal(false);
    setShowOtpModal(false);
    setOtp('');
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(false);
  }, []);

  // Handle file pick
  const handlePickFile = useCallback(async () => {
    try {
      const [file] = await pick({ 
        type: [types.pdf, types.images],
        copyTo: 'cachesDirectory'
      });
      
      if (file.size > 5 * 1024 * 1024) {
        Alert.alert('Error', 'File size should not exceed 5 MB');
        return;
      }
      
      setLeadFile(file);
    } catch (err) {
      if (!isCancel(err)) {
        console.warn('Lead file pick error', err);
      }
    }
  }, []);

  // Date picker handler
  const onChangeDate = useCallback((event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const d = selectedDate;
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      setLeadDate(`${yyyy}-${mm}-${dd}`);
      setDateError('');
    }
  }, []);

  // Time picker handler
  const onChangeTime = useCallback((event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const t = selectedTime;
      const hh = String(t.getHours()).padStart(2, '0');
      const mm = String(t.getMinutes()).padStart(2, '0');
      setLeadTime(`${hh}:${mm}`);
      setTimeError('');
    }
  }, []);

  // Validation functions
  const validateName = useCallback((name) => {
    if (!name || name.trim() === '') {
      return 'Full name is required';
    }
    if (!/^[A-Za-z\s]*$/.test(name)) {
      return 'Please enter valid full name';
    }
    return '';
  }, []);

  const validateEmail = useCallback((email) => {
    if (!email || email.trim() === '') {
      return 'Email is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }
    return '';
  }, []);

  const validateMobile = useCallback((mobile) => {
    if (!mobile || mobile.trim() === '') {
      return 'Mobile number is required';
    }
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      return 'Please enter a valid 10-digit mobile number';
    }
    return '';
  }, []);

  const validateDate = useCallback((date) => {
    if (!date) {
      return 'Preference date is required';
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      return 'You cannot select a past date';
    }
    return '';
  }, []);

  const validateTime = useCallback((time, date) => {
    if (!time) {
      return 'Preference time is required';
    }
    
    const today = new Date();
    const selectedDate = new Date(date);
    
    if (selectedDate.toDateString() === today.toDateString()) {
      const [hours, minutes] = time.split(':').map(Number);
      const meetingDateTime = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        hours,
        minutes,
        0
      );
      
      const nowPlus30Min = new Date(today.getTime() + 30 * 60000);
      if (meetingDateTime <= nowPlus30Min) {
        return "For today's date, time must be at least 30 minutes ahead";
      }
    }
    return '';
  }, []);

  // Handle form submission
  const handleSubmitLead = useCallback(async () => {
    const nameErr = validateName(leadFullName);
    const emailErr = validateEmail(leadEmail);
    const mobileErr = validateMobile(leadMobile);
    const dateErr = validateDate(leadDate);
    const timeErr = validateTime(leadTime, leadDate);

    setNameError(nameErr);
    setEmailError(emailErr);
    setMobileError(mobileErr);
    setDateError(dateErr);
    setTimeError(timeErr);

    if (inquiryType === 'Claim Inquiry' && !claimIssue.trim()) {
      setErrorMessage('Please describe your claim issue');
      return;
    }

    if (nameErr || emailErr || mobileErr || dateErr || timeErr) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.append('Name', (leadFullName || '').trim());
      formData.append('Email', (leadEmail || '').trim());
      formData.append('MobileNo', (leadMobile || '').trim());
      formData.append('PreferredDate', (leadDate || '').trim());
      formData.append('PreferredTime', (leadTime || '').trim());
      formData.append('InquiryType', (inquiryType || 'Insurance Inquiries'));
      formData.append('PolicyType', 'General');
      formData.append('Status', 'New');
      formData.append('IsLoggedIn', String(isLoggedIn));
      
      if (isLoggedIn) {
        const normalizedUserId = user?.UserId || user?.Id || user?.id || user?.userId || userId;
        if (normalizedUserId) {
          formData.append('UserId', String(normalizedUserId));
        }
      }
      
      if (claimIssue) {
        formData.append('YourClaimIssue', claimIssue.trim());
      }
      
      if (inquiryType === 'Webinars Inquiry' && webinarDetails) {
        formData.append('WebinarId', webinarDetails.id || '');
        formData.append('WebinarTopic', webinarDetails.webinarTopic || '');
        formData.append('AdditionalDetails', webinarDetails.additionalDetails || '');
      }
      
      if (leadFile && leadFile.uri) {
        formData.append('InquriyDocument', {
          uri: leadFile.uri,
          type: leadFile.type || 'application/octet-stream',
          name: leadFile.name,
        });
      }

      if (showOtpModal && otp && otp.trim().length === 6) {
        formData.append('Otp', otp.trim());
      }

      const storedToken = userToken || (await AsyncStorage.getItem('token')) || undefined;

      const response = await axios.post(`${API_DASHBOARD}AddNewInquiries`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(storedToken ? { 'Authorization': `Bearer ${storedToken}` } : {}),
        },
        timeout: 2500,
      });

      if (response.status === 200) {
        if (showOtpModal) {
          setShowOtpModal(false);
          setOtp('');
        }
        setShowLeadModal(false);
        setIsSubmitting(false);
        
        setTimeout(() => {
          setShowSuccessAlert(true);
          setTimeout(() => {
            setShowSuccessAlert(false);
          }, 5000);
        }, 300);
      } else if (response.status === 202) {
        setShowOtpModal(true);
        setSuccessMessage(response.data.message || 'OTP sent to your email/mobile');
        setIsSubmitting(false);
      } else {
        setErrorMessage(response.data.message || 'Something went wrong');
        setIsSubmitting(false);
      }
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      
      if (status === 400) {
        const errorMsg = data?.message || '';
        if (errorMsg.toLowerCase().includes('otp')) {
          setErrorMessage('Please enter a valid 6-digit OTP');
        } else {
          setErrorMessage(errorMsg || 'Invalid request. Please check all fields.');
        }
      } else if (status === 500) {
        setErrorMessage('Server error. Please try again later.');
      } else {
        setErrorMessage(data?.message || error.message || 'Failed to submit. Please try again.');
      }
      setIsSubmitting(false);
    }
  }, [leadFullName, leadEmail, leadMobile, leadDate, leadTime, inquiryType, claimIssue, 
      validateName, validateEmail, validateMobile, validateDate, validateTime, 
      isLoggedIn, user, userId, webinarDetails, leadFile, showOtpModal, otp, userToken]);

  // Handle OTP verification
  const handleVerifyOtp = useCallback(async () => {
    if (!otp || otp.trim().length !== 6) {
      setErrorMessage('Please enter a valid 6-digit OTP');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    await handleSubmitLead();
  }, [otp, handleSubmitLead]);

  // Handle resend OTP
  const handleResendOtp = useCallback(() => {
    setOtp('');
    setErrorMessage('');
    setSuccessMessage('');
    setShowOtpModal(false);
    setTimeout(() => {
      handleSubmitLead();
    }, 100);
  }, [handleSubmitLead]);

  // Handle profile dropdown
  const handleProfilePress = useCallback(() => {
    setShowProfileDropdown(!showProfileDropdown);
  }, [showProfileDropdown]);

  // Handle logout
  const handleLogout = useCallback(() => {
    setShowProfileDropdown(false);
    logout();
  }, [logout]);

  // Handle banner scroll
  const handleBannerScroll = useCallback((event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const bannerWidth = width < 400 ? width * 0.85 + 8 : width * 0.87 + 10;
    const index = Math.round(contentOffsetX / bannerWidth);
    setCurrentBannerIndex(index);
  }, []);

  // Handle knowledge scroll
  const handleKnowledgeScroll = useCallback((event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const knowledgeWidth = width < 400 ? width * 0.82 + 12 : width * 0.86 + 15;
    const index = Math.round(contentOffsetX / knowledgeWidth);
    setCurrentKnowledgeIndex(index);
  }, []);

  const poster = [
    {
      image: require('../assets/Banner1.png'),
      buttonColor: '#ffffff', 
      textColor:'#BB3238',
      inquiryType: 'Policy Review',
    },
    {
      image: require('../assets/Banner11.png'),
      buttonColor: '#ffffff', 
      textColor:'#FB9742',
      inquiryType: 'Claim Inquiry',
    },
    {
      image: require('../assets/Banner2.png'),
      buttonColor: '#ffffff', 
      textColor:'#41AAFF',
      inquiryType: 'Webinars Inquiry',
    }
  ];

  const categories = [
    { id: 1, name: 'Term Life\nInsurance', image: require('../assets/c1.png') },
    { id: 2, name: 'Health\nInsurance', image: require('../assets/c2.png') },
    { id: 3, name: 'Family\nInsurance', image: require('../assets/c3.png') },
    { id: 4, name: 'Car\nInsurance', image: require('../assets/c4.png') },
    { id: 5, name: 'Investment\nPlans', image: require('../assets/c5.png') },
    { id: 6, name: 'Two Wheeler\nInsurance', image: require('../assets/c6.png') },
    { id: 7, name: 'Travel\nInsurance', image: require('../assets/c7.png') },
    { id: 8, name: 'Employee\nPlans', image: require('../assets/c8.png') },
  ];

  const knowledgeCards = [
    {
      id: 1,
      title: 'Global Standing',
      text: 'India ranks fourth globally in life insurance and fifteenth in non-life insurance business as of 2019, although this is a snapshot in time.',
      topImage: require('../assets/22.png'),
      background: require('../assets/blue.png'),
    },
    {
      id: 2,
      title: 'Insurance for All by 2047',
      text: 'There\'s a significant national goal to increase insurance penetration and achieve "insurance for all" in India by the year 2047.',
      topImage: require('../assets/222.png'),
      background: require('../assets/pink.png'),
    },
    {
      id: 3,
      title: 'Cashless Hospitalization',
      text: 'Many health plans allow policyholders to receive treatment at network hospitals without needing to pay upfront.',
      topImage: require('../assets/2222.png'),
      background: require('../assets/grey.png'),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <View style={styles.welcomeContent}>
            <View style={styles.welcomeLeft}>
              <Text style={styles.helloText}>Hello, Welcome</Text>
              <Text style={styles.nameText}>{userName}</Text>
            </View>
            <TouchableOpacity style={styles.profileRight} onPress={handleProfilePress}>
              <Image
                source={require('../assets/person.jpg')}
                style={styles.profileImage}
              />
            </TouchableOpacity>
          </View>

          {/* Heading */}
          <View style={styles.headingSection}>
            <Text style={styles.mainHeading}>Understand Your Insurance</Text>
          </View>
        </View>

        {/* Videos Strip Section */}
        <VideoCarousel />
        
        {/* Banner Cards Section */}
        <View style={styles.bannerSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled={false}
            snapToInterval={width < 400 ? width * 0.85 + 8 : width * 0.87 + 10}
            snapToAlignment="start"
            decelerationRate="fast"
            onScroll={handleBannerScroll}
            scrollEventThrottle={16}
            style={styles.bannerContainer}
          >
            {poster.map((item, index) => (
              <View key={index} style={styles.bannerCard}>
                <Image source={item.image} style={styles.bannerImage} />
                
                <TouchableOpacity 
                  style={[styles.clickHereButton, { backgroundColor: item.buttonColor }]}
                  onPress={() => openLeadModal(item.inquiryType)}
                >
                  <Text style={[styles.clickHereText, { color: item.textColor }]}>Click Here</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
          
          <View style={styles.dotsContainer}>
            {poster.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.dot, 
                  index === currentBannerIndex ? styles.activeDot : styles.inactiveDot
                ]} 
              />
            ))}
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.categoriesSection}>
          <Text style={styles.categoriesTitle}>Categories</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => (
              <TouchableOpacity key={category.id} style={styles.categoryCard}>
                <Image source={category.image} style={styles.categoryImage} />
                <Text style={styles.categoryText}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>View all plans</Text>
          </TouchableOpacity>
        </View>

        {/* Did You Know Section */}
        <View style={styles.didYouKnowSection}>
          <Text style={styles.didYouKnowTitle}>Did you Know?</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled={false}
            snapToInterval={width < 400 ? width * 0.82 + 12 : width * 0.86 + 15}
            snapToAlignment="start"
            decelerationRate="fast"
            onScroll={handleKnowledgeScroll}
            scrollEventThrottle={16}
            style={styles.knowledgeContainer}
          >
            {knowledgeCards.map((card) => (
              <View key={card.id} style={styles.knowledgeCard}>
                <View style={styles.knowledgeImageContainer}>
                  <Image
                    source={card.background}
                    style={styles.knowledgeBackground}
                  />
                  <Image
                    source={card.topImage}
                    style={styles.knowledgeTopImage}
                  />
                </View>
                
                <View style={styles.knowledgeContent}>
                  <Text style={styles.knowledgeTitle}>{card.title}</Text>
                  <Text style={styles.knowledgeText}>{card.text}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          
          <View style={styles.dotsContainer}>
            {knowledgeCards.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.dot, 
                  index === currentKnowledgeIndex ? styles.activeDot : styles.inactiveDot
                ]} 
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <BottomNavigation />

      {/* Lead Modal */}
      <Modal
        visible={showLeadModal}
        transparent
        animationType="slide"
        onRequestClose={closeLeadModal}
      >
        <View style={styles.leadOverlay}>
          <View style={styles.leadCard}>
            <View style={styles.leadHeader}>
              <View style={styles.leadHeaderLeft}>
                <Text style={styles.leadHeaderTitle}>
                  {inquiryType === 'Policy Review' ? 'Understand Your Policy More' : 
                   inquiryType === 'Claim Inquiry' ? 'Complimentary Complete Claim Assistance' : 
                   'Quickly Register For Webinar'}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={closeLeadModal}
              >
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.leadForm} showsVerticalScrollIndicator={false}>
              {inquiryType === 'Webinars Inquiry' && isWebinarNull ? (
                <View style={styles.inputGroup}>
                  <View style={styles.noWebinarContainer}>
                    <Text style={styles.noWebinarTitle}>No Webinar Available</Text>
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.leadLabel}>Full Name</Text>
                    <TextInput
                      style={[styles.leadInput, isLoggedIn && styles.readOnlyInput]}
                      placeholder="Enter your full name"
                      placeholderTextColor="#9CA3AF"
                      value={leadFullName}
                      onChangeText={(text) => {
                        setLeadFullName(text);
                        if (text.trim()) {
                          const error = validateName(text);
                          setNameError(error);
                        } else {
                          setNameError('');
                        }
                      }}
                      editable={!isLoggedIn}
                    />
                    {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
                  </View>

                  {/* Email */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.leadLabel}>Email ID</Text>
                    <TextInput
                      style={[styles.leadInput, isLoggedIn && styles.readOnlyInput]}
                      placeholder="Enter your email"
                      placeholderTextColor="#9CA3AF"
                      value={leadEmail}
                      onChangeText={(text) => {
                        setLeadEmail(text);
                        if (text.trim()) {
                          const error = validateEmail(text);
                          setEmailError(error);
                        } else {
                          setEmailError('');
                        }
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!isLoggedIn}
                    />
                    {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
                  </View>

                  {/* Mobile */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.leadLabel}>Mobile Number</Text>
                    <TextInput
                      style={styles.leadInput}
                      placeholder="Enter your mobile number"
                      placeholderTextColor="#9CA3AF"
                      value={leadMobile}
                      onChangeText={(text) => {
                        setLeadMobile(text);
                        if (text.trim()) {
                          const error = validateMobile(text);
                          setMobileError(error);
                        } else {
                          setMobileError('');
                        }
                      }}
                      keyboardType="phone-pad"
                      maxLength={10}
                      editable={true}
                    />
                    {mobileError ? <Text style={styles.errorText}>{mobileError}</Text> : null}
                  </View>

                  {/* Date & Time Row */}
                  <View style={styles.rowInputs}>
                    <View style={styles.halfInput}>
                      <Text style={styles.leadLabel}>
                        {inquiryType === 'Webinars Inquiry' ? 'Webinar Date' : 'Preference Date'}
                      </Text>
                      <TouchableOpacity 
                        style={[styles.leadInput, inquiryType === 'Webinars Inquiry' && styles.readOnlyInput]} 
                        onPress={inquiryType === 'Webinars Inquiry' ? null : () => setShowDatePicker(true)}
                      >
                        <Text style={leadDate ? styles.inputValue : styles.inputPlaceholder}>
                          {leadDate || (inquiryType === 'Webinars Inquiry' ? webinarDetails?.webinarDate || 'Not available' : 'Select date')}
                        </Text>
                      </TouchableOpacity>
                      {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}
                    </View>

                    <View style={styles.halfInput}>
                      <Text style={styles.leadLabel}>
                        {inquiryType === 'Webinars Inquiry' ? 'Webinar Time' : 'Preference Time'}
                      </Text>
                      <TouchableOpacity 
                        style={[styles.leadInput, inquiryType === 'Webinars Inquiry' && styles.readOnlyInput]} 
                        onPress={inquiryType === 'Webinars Inquiry' ? null : () => setShowTimePicker(true)}
                      >
                        <Text style={leadTime ? styles.inputValue : styles.inputPlaceholder}>
                          {leadTime || (inquiryType === 'Webinars Inquiry' ? webinarDetails?.webinarTime || 'Not available' : 'Select time')}
                        </Text>
                      </TouchableOpacity>
                      {timeError ? <Text style={styles.errorText}>{timeError}</Text> : null}
                    </View>
                  </View>

                  {/* File Upload - Not for Webinar */}
                  {inquiryType !== 'Webinars Inquiry' && (
                    <View style={styles.inputGroup}>
                      <Text style={styles.leadLabel}>Upload Policy Documents (Optional)</Text>
                      <TouchableOpacity 
                        style={styles.fileInput} 
                        onPress={handlePickFile}
                      >
                        <Text 
                          style={leadFile ? styles.inputValue : styles.inputPlaceholder}
                          numberOfLines={1}
                        >
                          {leadFile?.name || 'Choose file (PDF or Image)'}
                        </Text>
                        <View style={styles.uploadIcon}>
                          <Text style={styles.uploadIconText}>📎</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Claim Issue - Only for Claim Inquiry */}
                  {inquiryType === 'Claim Inquiry' && (
                    <View style={styles.inputGroup}>
                      <Text style={styles.leadLabel}>Your Claim Issue</Text>
                      <TextInput
                        style={[styles.leadInput, styles.textArea]}
                        placeholder="Describe your claim issue"
                        placeholderTextColor="#9CA3AF"
                        value={claimIssue}
                        onChangeText={setClaimIssue}
                        multiline
                        numberOfLines={3}
                      />
                    </View>
                  )}

                  {/* Webinar Details */}
                  {inquiryType === 'Webinars Inquiry' && webinarDetails && (
                    <>
                      <View style={styles.inputGroup}>
                        <Text style={styles.leadLabel}>Webinar Topic</Text>
                        <TextInput
                          style={[styles.leadInput, styles.readOnlyInput]}
                          value={webinarDetails.webinarTopic || ''}
                          editable={false}
                        />
                      </View>
                      <View style={styles.inputGroup}>
                        <Text style={styles.leadLabel}>Additional Details</Text>
                        <TextInput
                          style={[styles.leadInput, styles.textArea, styles.readOnlyInput]}
                          value={webinarDetails.additionalDetails || ''}
                          multiline
                          numberOfLines={3}
                          editable={false}
                        />
                      </View>
                    </>
                  )}
                </>
              )}

              {errorMessage ? (
                <Text style={styles.errorMessage}>{errorMessage}</Text>
              ) : null}

              {successMessage ? (
                <Text style={styles.successMessage}>{successMessage}</Text>
              ) : null}

              {showDatePicker && (
                <DateTimePicker 
                  value={new Date()} 
                  mode="date" 
                  display="default" 
                  onChange={onChangeDate}
                  minimumDate={new Date()}
                />
              )}

              {showTimePicker && (
                <DateTimePicker 
                  value={new Date()} 
                  mode="time" 
                  display="default" 
                  onChange={onChangeTime} 
                />
              )}
            </ScrollView>

            {!(inquiryType === 'Webinars Inquiry' && isWebinarNull) && (
              <TouchableOpacity 
                style={[styles.leadSubmit, isSubmitting && styles.leadSubmitDisabled]} 
                onPress={handleSubmitLead}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>SUBMIT REQUEST</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* OTP Modal */}
      <Modal
        visible={showOtpModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowOtpModal(false)}
      >
        <View style={styles.otpOverlay}>
          <View style={styles.otpCard}>
            <TouchableOpacity 
              style={styles.otpCloseButton}
              onPress={() => setShowOtpModal(false)}
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>

            <Text style={styles.otpTitle}>Enter OTP</Text>
            <Text style={styles.otpSubtitle}>
              We've sent a 6-digit OTP to your email/mobile
            </Text>

            <TextInput
              style={styles.otpInput}
              placeholder="Enter OTP"
              placeholderTextColor="#9CA3AF"
              value={otp}
              onChangeText={(text) => {
                setOtp(text);
                if (text.length > 0 && text.length !== 6) {
                  setErrorMessage('Please enter 6-digit OTP');
                } else if (text.length === 6) {
                  setErrorMessage('');
                } else {
                  setErrorMessage('');
                }
              }}
              keyboardType="number-pad"
              maxLength={6}
            />

            <TouchableOpacity 
              style={styles.verifyOtpButton}
              onPress={handleVerifyOtp}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.verifyOtpText}>VERIFY OTP</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleResendOtp}>
              <Text style={styles.resendOtpText}>
                Didn't receive OTP? <Text style={styles.resendOtpLink}>Resend</Text>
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

      {/* Success Alert */}
      {showSuccessAlert && (
        <View style={styles.successAlertOverlay}>
          <View style={styles.successAlertCard}>
            <View style={styles.successIconContainer}>
              <Check size={40} color="white" />
            </View>
            <Text style={styles.successAlertTitle}>Success!</Text>
            <Text style={styles.successAlertText}>
              Inquiry submitted successfully.{'\n'}
              Our expert will call you soon.
            </Text>
          </View>
        </View>
      )}

      {/* Profile Dropdown */}
      {showProfileDropdown && (
        <View style={styles.dropdownOverlay}>
          <TouchableOpacity 
            style={styles.dropdownBackdrop}
            activeOpacity={1}
            onPress={() => setShowProfileDropdown(false)}
          />
          <View style={styles.dropdownContainer}>
            {isLoggedIn ? (
              <>
                <View style={styles.userEmailContainer}>
                  <Text style={styles.userEmailText}>{userName}</Text>
                </View>
                <View style={styles.dropdownDivider} />
                <TouchableOpacity 
                  style={styles.logoutButton}
                  onPress={handleLogout}
                >
                  <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity 
                style={styles.logoutButton}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.logoutButtonText}>Login</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  welcomeSection: { 
    paddingHorizontal: width < 400 ? 15 : 20,
    paddingTop: height < 700 ? 10 : 15,
    paddingBottom: height < 700 ? 5 : 10,
  },
  welcomeContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height < 700 ? 10 : 15,
  },
  welcomeLeft: { flex: 1 },
  helloText: { 
    fontSize: width * 0.04, 
    color: '#888', 
    marginBottom: 5 
  },
  nameText: { 
    fontSize: width * 0.055, 
    color: 'black', 
    fontWeight: 'bold' 
  },
  profileRight: {
    width: width < 400 ? width * 0.12 : width * 0.15,
    height: width < 400 ? width * 0.12 : width * 0.15,
    borderRadius: width < 400 ? width * 0.06 : width * 0.075,
    borderWidth: 2,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  profileImage: { 
    width: '100%', 
    height: '100%', 
    resizeMode: 'cover' 
  },
  headingSection: { 
    marginTop: 0,
    marginBottom: height < 700 ? 5 : 10,
  },
  mainHeading: { 
    fontSize: width * 0.06, 
    fontWeight: 'bold', 
    color: 'black' 
  },
  bannerSection: { 
    marginBottom: height < 700 ? 15 : 20,
    marginTop: height < 700 ? 10 : 15,
    paddingHorizontal: width < 400 ? 8 : 10
  },
  bannerContainer: { 
    height: height * 0.25, 
    marginBottom: 15 
  },
  bannerCard: {
    width: width < 400 ? width * 0.85 : width * 0.87,
    marginRight: width < 400 ? 8 : 10,
    borderRadius: width < 400 ? 8 : 10,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  clickHereButton: {
    position: 'absolute',
    bottom: width < 400 ? 12 : 15,
    left: width < 400 ? 12 : 15,
    paddingHorizontal: width < 400 ? 12 : 15,
    paddingVertical: width < 400 ? 6 : 8,
    borderRadius: width < 400 ? 8 : 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  clickHereText: {
    color: 'white',
    fontSize: width * 0.035,
    fontWeight: 'bold',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: { backgroundColor: '#F5A526' },
  inactiveDot: { backgroundColor: '#ddd' },
  categoriesSection: { 
    paddingHorizontal: width < 400 ? 15 : 20,
    marginBottom: height < 700 ? 15 : 20
  },
  categoriesTitle: {
    fontSize: width < 400 ? width * 0.045 : width * 0.05,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: height < 700 ? 15 : 20,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: height < 700 ? 15 : 20,
  },
  categoryCard: {
    width: width < 400 ? (width - 50) / 4 : (width - 60) / 4,
    alignItems: 'center',
    marginBottom: height < 700 ? 15 : 20,
  },
  categoryImage: {
    width: width < 400 ? width * 0.1 : width * 0.12,
    height: width < 400 ? width * 0.1 : width * 0.12,
    marginBottom: width < 400 ? 6 : 8,
    resizeMode: 'contain',
  },
  categoryText: {
    fontSize: width < 400 ? width * 0.025 : width * 0.028,
    color: 'black',
    textAlign: 'center',
    lineHeight: width < 400 ? width * 0.03 : width * 0.035,
  },
  viewAllButton: {
    borderWidth: 1,
    borderColor: '#F5A526',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'center',
  },
  viewAllText: {
    color: '#F5A526',
    fontSize: width * 0.035,
    fontWeight: '500',
  },
  didYouKnowSection: { 
    paddingHorizontal: width < 400 ? 15 : 20,
    marginBottom: height < 700 ? 15 : 20
  },
  didYouKnowTitle: {
    fontSize: width < 400 ? width * 0.045 : width * 0.05,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: height < 700 ? 15 : 20,
  },
  knowledgeContainer: {
    paddingLeft: 0,
  },
  knowledgeCard: {
    width: width < 400 ? width * 0.82 : width * 0.86,
    backgroundColor: '#ffffff',
    borderRadius: width < 400 ? 10 : 12,
    marginRight: width < 400 ? 12 : 15,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  knowledgeImageContainer: {
    width: width < 400 ? width * 0.22 : width * 0.25,
    height: width < 400 ? width * 0.22 : width * 0.25,
    top: width < 400 ? 12 : 15,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  knowledgeBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  knowledgeTopImage: {
    position: 'absolute',
    width: width < 400 ? width * 0.13 : width * 0.15,
    height: width < 400 ? width * 0.13 : width * 0.15,
    resizeMode: 'contain',
    top: '50%',
    left: '50%',
    transform: [
      { translateX: -(width < 400 ? width * 0.13 : width * 0.15) / 2 },
      { translateY: -(width < 400 ? width * 0.13 : width * 0.15) / 2 }
    ],
  },
  knowledgeContent: {
    flex: 1,
    padding: width < 400 ? 12 : 15,
    justifyContent: 'center',
  },
  knowledgeTitle: {
    fontSize: width < 400 ? width * 0.038 : width * 0.042,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: width < 400 ? 6 : 8,
  },
  knowledgeText: {
    fontSize: width < 400 ? width * 0.028 : width * 0.032,
    color: '#555',
    lineHeight: width < 400 ? width * 0.04 : width * 0.045,
  },
  dropdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  dropdownBackdrop: {
    flex: 1,
  },
  dropdownContainer: {
    position: 'absolute',
    top: 120,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userEmailContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userEmailText: {
    color: '#333',
    fontSize: 13,
    fontWeight: '500',
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 4,
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#F5A526',
    fontSize: 14,
    fontWeight: '500',
  },
  leadOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  leadCard: {
    width: '100%',
    maxHeight: height * 0.85,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 18,
    paddingBottom: 22,
    paddingHorizontal: 18,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  leadHeaderLeft: { flex: 1 },
  leadHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 26,
  },
  closeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 18,
  },
  leadForm: {
    marginBottom: 14,
    maxHeight: height * 0.55,
  },
  inputGroup: { marginBottom: 12 },
  leadLabel: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 6,
    fontWeight: '600',
  },
  leadInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    backgroundColor: '#F8FAFC',
    fontSize: 14,
    color: '#111827',
  },
  readOnlyInput: {
    backgroundColor: '#F3F4F6',
    color: '#6B7280',
  },
  inputValue: {
    color: '#111827',
    fontSize: 14,
  },
  inputPlaceholder: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfInput: { flex: 1 },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 11,
  },
  fileInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  uploadIcon: {
    width: 28,
    height: 28,
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadIconText: { fontSize: 14 },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
  },
  errorMessage: {
    color: '#EF4444',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
  },
  successMessage: {
    color: '#10B981',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
    backgroundColor: '#D1FAE5',
    padding: 10,
    borderRadius: 8,
  },
  noWebinarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    paddingHorizontal: 30,
    marginTop: 10,
  },
  noWebinarTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 12,
    textAlign: 'center',
  },
  leadSubmit: {
    backgroundColor: '#F5A526',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  leadSubmitDisabled: {
    backgroundColor: '#FCD34D',
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  otpOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  otpCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  otpCloseButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
  },
  otpTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    marginTop: 12,
  },
  otpSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  otpInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    textAlign: 'center',
    letterSpacing: 8,
    marginBottom: 20,
    backgroundColor: '#F8FAFC',
  },
  verifyOtpButton: {
    width: '100%',
    backgroundColor: '#F5A526',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  verifyOtpText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resendOtpText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
  resendOtpLink: {
    color: '#F5A526',
    fontWeight: '600',
  },
  otpErrorText: {
    color: '#EF4444',
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center',
  },
  otpSuccessText: {
    color: '#10B981',
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center',
  },
  successAlertOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  successAlertCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginHorizontal: 40,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  successIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 35,
    backgroundColor: '#192437',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successAlertTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5A526',
    marginBottom: 12,
  },
  successAlertText: {
    fontSize: 14,
    color: '#192437',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default Home;