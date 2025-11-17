import React, { useState, useRef } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  Dimensions,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  StatusBar
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "../context/UserContext";
import HeaderBar from "../components/Header";
import Footer from '../components/BottomNavigation';
import { useNavigation, useRoute } from "@react-navigation/native";
import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  Bike,
  Mail, 
  Phone, 
  Check,
  Heart,
  Users,
  Home,
  Car,
  Shield,
  Store,
  Activity,
  TrendingUp,
  Umbrella
} from "lucide-react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_DASHBOARD } from '../config/api.js';
import OTPModal from './shared/OTPModal';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const cardColors = [
  { bg: '#FFFFFF', border: '#E5E7EB' },
];

const CARD_HEIGHT = 135;

// Icon component mapping
const getIconComponent = (iconName) => {
  const icons = {
    Heart,
    Users,
    Home,
    Bike,
    Car,
    Shield,
    Store,
    Activity,
    TrendingUp,
    Umbrella,
  };
  return icons[iconName] || Heart;
};

export default function Services() {
  const { user, isLoggedIn } = useUser();
  const navigation = useNavigation();
  const route = useRoute();
  
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    date: '',
    time: '',
    service: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpMessageType, setOtpMessageType] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const mobileInputRef = useRef(null);

  const services = [
    { 
      id: '1',
      title: "Health Insurance", 
      description: "Comprehensive medical coverage for you and your family",
      image: require('../assets/img1.jpg'),
      iconName: "Heart"
    },
    { 
      id: '2',
      title: "Life Insurance", 
      description: "Secure your family's future with life protection",
      image: require('../assets/img2.jpg'),
      iconName: "Users"
    },
    { 
      id: '3',
      title: "Home Insurance", 
      description: "Protect your home and valuable possessions",
      image: require('../assets/img2.jpg'),
      iconName: "Home"
    },
    { 
      id: '4',
      title: "Two Wheeler Insurance", 
      description: "Complete protection for your bike and scooter",
      image: require('../assets/img3.jpg'),
      iconName: "Bike"
    },
    { 
      id: '5',
      title: "Car Insurance", 
      description: "Comprehensive auto coverage for your vehicle",
      image: require('../assets/img2.jpg'),
      iconName: "Car"
    },
    { 
      id: '6',
      title: "Cyber Insurance", 
      description: "Protection against digital threats and cyber attacks",
      image: require('../assets/img2.jpg'),
      iconName: "Shield"
    },
    { 
      id: '7',
      title: "Shopkeeper Insurance", 
      description: "Complete protection for your retail business",
      image: require('../assets/img2.jpg'),
      iconName: "Store"
    },
    { 
      id: '8',
      title: "Critical Insurance", 
      description: "Financial support during critical health conditions",
      image: require('../assets/img2.jpg'),
      iconName: "Activity"
    },
    { 
      id: '9',
      title: "Insurance with Investment", 
      description: "Grow your wealth with insurance-linked investments",
      image: require('../assets/img2.jpg'),
      iconName: "TrendingUp"
    },
    { 
      id: '10',
      title: "Personal Accidental", 
      description: "Protection against accidental injuries and disabilities",
      image: require('../assets/img2.jpg'),
      iconName: "Umbrella"
    }
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      newErrors.name = 'Please enter a valid name';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = 'Please enter a valid 10-digit mobile number';
    }
    
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    
    if (!formData.time) {
      newErrors.time = 'Time is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDateTime = () => {
    if (!formData.date) {
      setErrors(prev => ({ ...prev, date: "Preference date is required" }));
      return false;
    }
    if (!formData.time) {
      setErrors(prev => ({ ...prev, time: "Preference time is required" }));
      return false;
    }

    const now = new Date();
    const [year, month, day] = formData.date.split('-').map(Number);
    const [hours, minutes] = formData.time.split(':').map(Number);

    const selectedDateTime = new Date(year, month - 1, day, hours, minutes, 0);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const selectedDateStart = new Date(year, month - 1, day, 0, 0, 0, 0);

    if (selectedDateStart < todayStart) {
      setErrors(prev => ({ ...prev, date: "You cannot select a past date" }));
      return false;
    }

    if (selectedDateStart.getTime() === todayStart.getTime()) {
      const minAllowed = new Date(now.getTime() + 30 * 60000);
      if (selectedDateTime < minAllowed) {
        setErrors(prev => ({ 
          ...prev, 
          time: "For today's date, time must be at least 30 minutes ahead" 
        }));
        return false;
      }
    }

    setErrors(prev => ({ ...prev, date: "", time: "" }));
    return true;
  };

  const handleServiceSelect = (service) => {
    navigation.navigate('ServiceDetail', { title: service.title });
  };

  const openConsultationForService = (service) => {
    setSelectedService(service);
    const prefilledMobile = isLoggedIn 
      ? (
          user?.Mobile || user?.mobile || user?.phone || user?.Phone || 
          user?.phoneNumber || user?.mobileNumber || user?.MobileNo || user?.mobileNo || ''
        )
      : '';
    
    setFormData(prev => ({
      ...prev,
      service: service.title,
      name: isLoggedIn ? (user?.Username || user?.UserName || user?.FullName || user?.fullName || user?.name || user?.Name || '') : '',
      email: isLoggedIn ? (user?.Email || user?.email || '') : '',
      mobile: typeof prefilledMobile === 'number' ? String(prefilledMobile) : (prefilledMobile || '')
    }));
    setShowConsultationModal(true);
    
    setTimeout(() => {
      try { if (isLoggedIn) mobileInputRef.current?.focus(); } catch(_) {}
    }, 350);
  };

  React.useEffect(() => {
    const openTitle = route?.params?.openService;
    if (openTitle) {
      const svc = services.find(s => s.title === openTitle);
      if (svc) {
        openConsultationForService(svc);
      }
    }
  }, [route?.params?.openService]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (value.trim()) {
      let validationError = '';
      
      switch (field) {
        case 'name':
          if (!/^[A-Za-z\s]*$/.test(value)) {
            validationError = "Please enter valid full name";
          }
          break;
        case 'email':
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            validationError = "Please enter valid email";
          }
          break;
        case 'mobile':
          if (!/^[6-9]\d{9}$/.test(value)) {
            validationError = "Please enter valid 10-digit mobile number";
          }
          break;
      }
      
      setErrors(prev => ({ ...prev, [field]: validationError }));
    } else {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const selectedDateNormalized = new Date(selectedDate);
      selectedDateNormalized.setHours(0, 0, 0, 0);
      
      if (selectedDateNormalized < today) {
        setErrors(prev => ({ ...prev, date: 'Cannot select past date' }));
        return;
      }
      
      const formattedDate = selectedDate.toISOString().split('T')[0];
      handleInputChange('date', formattedDate);
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const timeString = selectedTime.toTimeString().slice(0, 5);
      handleInputChange('time', timeString);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    if (!validateDateTime()) {
      return;
    }
    
    setLoading(true);
    setOtpMessage('');
    setOtpMessageType('');
    
    try {
      const inquiryData = new FormData();
      inquiryData.append("Name", formData.name);
      inquiryData.append("Email", formData.email);
      inquiryData.append("PreferredDate", formData.date);
      inquiryData.append("PreferredTime", formData.time);
      inquiryData.append("MobileNo", formData.mobile);
      inquiryData.append("Status", "New");
      
      const normalizedUserId = isLoggedIn
        ? (user?.UserId || user?.Id || user?.id || user?.userId || user?.UserID || user?.ID)
        : undefined;
      const hasUserId = normalizedUserId != null && normalizedUserId !== '' && String(normalizedUserId) !== '0';
      
      inquiryData.append("UserId", hasUserId ? String(normalizedUserId) : '');
      inquiryData.append("InquiryType", "Insurance Inquiries");
      inquiryData.append("PolicyType", formData.service);
      inquiryData.append("IsLoggedIn", String(isLoggedIn && hasUserId));
      
      if (showOtpModal && otp && otp.trim().length === 6) {
        inquiryData.append("Otp", otp.trim());
      }

      const token = await AsyncStorage.getItem('token');
      const headers = {
        "Content-Type": "multipart/form-data",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const response = await axios.post(`${API_DASHBOARD}AddNewInquiries`, inquiryData, { headers, timeout: 15000 });

      if (response.status === 200) {
        if (showOtpModal) {
          setShowOtpModal(false);
          setOtp('');
        }
        setShowConsultationModal(false);
        setShowSuccessModal(true);
        resetForm();
        
        setTimeout(() => {
          setShowSuccessModal(false);
        }, 5000);
      } else if (response.status === 202) {
        setShowOtpModal(true);
        setOtpMessage(response.data?.message || 'OTP sent to your email/mobile');
        setOtpMessageType('success');
        setTimeout(() => {
          setOtpMessage('');
          setOtpMessageType('');
        }, 2000);
      } else {
        setOtpMessage(response.data?.message || 'Something went wrong');
        setOtpMessageType('error');
      }
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      
      if (status === 400) {
        const errorMsg = data?.message || '';
        if (errorMsg.toLowerCase().includes('otp')) {
          setOtpMessage('Please enter a valid 6-digit OTP');
          setOtpMessageType('error');
        } else {
          setOtpMessage(errorMsg || 'Invalid request. Please check all fields.');
          setOtpMessageType('error');
        }
      } else {
        setOtpMessage(data?.message || 'Something went wrong. Please try again.');
        setOtpMessageType('error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setOtpMessage('Please enter a valid 6-digit OTP');
      setOtpMessageType('error');
      return;
    }

    setOtpMessage('');
    setOtpMessageType('');
    
    await handleSubmit();
  };

  const handleResendOtp = async () => {
    setOtp('');
    setOtpMessage('');
    setOtpMessageType('');
    
    setShowOtpModal(false);
    
    setTimeout(() => {
      handleSubmit();
    }, 100);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      mobile: '',
      date: '',
      time: '',
      service: ''
    });
    setErrors({});
    setOtp('');
    setOtpMessage('');
    setOtpMessageType('');
  };

  const renderCard = ({ item, index }) => {
    const colorIndex = index % cardColors.length;
    const cardColor = cardColors[colorIndex];
    const IconComponent = getIconComponent(item.iconName);

    return (
      <View style={styles.cardWrapper}>
        <TouchableOpacity 
          activeOpacity={0.85}
          style={styles.touchableCard}
          onPress={() => handleServiceSelect(item)}
        >
          <View style={[
            styles.card,
            { 
              backgroundColor: cardColor.bg,
              borderColor: cardColor.border 
            }
          ]}>
            <View style={styles.accentStrip} />
            
            <View style={styles.cardLeft}>
              <View style={styles.titleRow}>
                <View style={styles.iconCircle}>
                  <IconComponent size={22} color="#F5A526" strokeWidth={2} />
                </View>
                <View style={styles.titleContainer}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
              </View>
              
              {item.description ? (
                <Text numberOfLines={2} style={styles.cardSubtitle}>
                  {item.description}
                </Text>
              ) : null}

              <View style={styles.quoteButton}>
                <Text style={styles.quoteButtonText}>Get Free Quote</Text>
              </View>
            </View>
            
            <View style={styles.cardRight}>
              <Image
                source={item.image}
                style={styles.cardImage}
                resizeMode="contain"
              />
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      <View style={styles.bgOverlay} />
      <HeaderBar title="Our Services"/>

      <FlatList
        data={services}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={5}
        getItemLayout={(data, index) => ({
          length: CARD_HEIGHT + 16,
          offset: (CARD_HEIGHT + 16) * index,
          index,
        })}
        style={{marginTop:20}}
      />

      <Modal
        visible={showConsultationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowConsultationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainerNoScroll}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <Text style={styles.modalTitleSm}>Get Free Consultation</Text>
                <Text style={styles.modalSubtitleSm}>{selectedService?.title}</Text>
              </View>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowConsultationModal(false)}
              >
                <X size={24} color="#e71e0fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.formContainerTight}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabelSm}>Full Name</Text>
                <View style={styles.inputWrapperTight}>
                  <User size={20} color="#6B7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInputSm}
                    placeholder="Enter your full name"
                    placeholderTextColor="#9CA3AF"
                    value={formData.name}
                    onChangeText={(text) => handleInputChange('name', text)}
                    editable={!isLoggedIn}
                  />
                </View>
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabelSm}>Email Address</Text>
                <View style={styles.inputWrapperTight}>
                  <Mail size={20} color="#6B7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInputSm}
                    placeholder="Enter your email"
                    placeholderTextColor="#9CA3AF"
                    value={formData.email}
                    onChangeText={(text) => handleInputChange('email', text)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isLoggedIn}
                  />
                </View>
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabelSm}>Mobile Number</Text>
                <View style={styles.inputWrapperTight}>
                  <Phone size={20} color="#6B7280" style={styles.inputIcon} />
                  <TextInput
                    ref={mobileInputRef}
                    style={styles.textInputSm}
                    placeholder="Enter your mobile number"
                    placeholderTextColor="#9CA3AF"
                    value={formData.mobile}
                    onChangeText={(text) => handleInputChange('mobile', text)}
                    keyboardType="phone-pad"
                    maxLength={10}
                    editable={true}
                  />
                </View>
                {errors.mobile && <Text style={styles.errorText}>{errors.mobile}</Text>}
              </View>

              <View style={styles.dateTimeRowTight}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.inputLabelSm}>Preferred Date</Text>
                  <TouchableOpacity 
                    style={styles.inputWrapperTight}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Calendar size={20} color="#6B7280" style={styles.inputIcon} />
                    <Text style={[styles.textInputSm, !formData.date && styles.placeholderText]}>
                      {formData.date || 'Select date'}
                    </Text>
                  </TouchableOpacity>
                  {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
                </View>

                <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.inputLabelSm}>Preferred Time</Text>
                  <TouchableOpacity 
                    style={styles.inputWrapperTight}
                    onPress={() => setShowTimePicker(true)}
                  >
                    <Clock size={20} color="#6B7280" style={styles.inputIcon} />
                    <Text style={[styles.textInputSm, !formData.time && styles.placeholderText]}>
                      {formData.time || 'Select time'}
                    </Text>
                  </TouchableOpacity>
                  {errors.time && <Text style={styles.errorText}>{errors.time}</Text>}
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.submitButtonTight, loading && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={loading}
              >
                <Text style={styles.submitButtonTextSm}>
                  {loading ? 'Submitting...' : 'Submit Request'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <OTPModal
        visible={showOtpModal}
        onClose={() => {
          setShowOtpModal(false);
          setOtpMessage('');
          setOtpMessageType('');
        }}
        otp={otp}
        setOtp={setOtp}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        isLoading={loading}
        errorMessage={otpMessageType === 'error' ? otpMessage : ''}
        successMessage={otpMessageType === 'success' ? otpMessage : ''}
        title="Verify OTP"
        subtitle="Enter the 6-digit OTP sent to your mobile number"
        verifyButtonText="Verify OTP"
        resendText="Didn't receive OTP?"
        resendLinkText="Resend"
      />

      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.successModalOverlay}>
          <View style={styles.successModal}>
            <View style={styles.successIcon}>
              <Check size={40} color="#FFF" />
            </View>
            <Text style={styles.successTitle}>Success!</Text>
            <Text style={styles.successMessage}>
              Inquiry added successfully.{'\n'}Our expert will call you soon.
            </Text>
          </View>
        </View>
      </Modal>

      {showDatePicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={new Date()}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}

      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#F9FAFB" 
  },
  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent'
  },
  
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  
  cardWrapper: { 
    marginBottom: 14,
  },
  
  touchableCard: {
    position: 'relative',
  },
  
  card: {
    borderRadius: 16,
    borderWidth: 1,
    height: CARD_HEIGHT,
    overflow: "hidden",
    flexDirection: "row",
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  
  accentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#F5A526',
    zIndex: 10,
  },
  
  cardLeft: {
    flex: 2.3,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  titleContainer: {
    flex: 1,
  },
  
  cardTitle: {
    color: "#1F2937",
    fontSize: 14.5,
    fontWeight: "700",
    letterSpacing: 0.2,
    lineHeight: 18,
  },
  
  cardSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 8,
  },
  
  quoteButton: {
    backgroundColor: '#F5A526',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  
  quoteButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  
  cardRight: {
    flex: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  
  cardImage: {
    marginRight:10,
    borderRadius:10,
    width: '90%',
    height: '80%',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  
  modalContainerNoScroll: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '82%',
    justifyContent: 'flex-start',
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  
  modalTitleContainer: {
    flex: 1,
  },
  
  modalTitleSm: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  
  modalSubtitleSm: {
    fontSize: 13,
    color: '#F5A526',
    fontWeight: '600',
  },
  
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  formContainerTight: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  
  inputGroup: {
    marginBottom: 20,
  },
  
  inputLabelSm: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  
  inputWrapperTight: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  
  inputIcon: {
    marginRight: 8,
  },
  
  textInputSm: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 0,
  },
  
  placeholderText: {
    color: '#9CA3AF',
  },
  
  dateTimeRowTight: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  
  submitButtonTight: {
    backgroundColor: '#F5A526',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  
  submitButtonDisabled: {
    backgroundColor: '#F5A526',
     opacity: 0.8,               
  shadowOpacity: 0,
  elevation: 0,
  },
  
  submitButtonTextSm: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  
  successModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  
  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#192437',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5A526',
    marginBottom: 12,
  },
  
  successMessage: {
    fontSize: 14,
    color: '#192437',
    textAlign: 'center',
    lineHeight: 22,
  },
});