import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { ChevronDown, ChevronUp, X, Check, Calendar } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { API_LOGIN } from '../config/api';
import { API_MAIN } from '../config/api';
import Header from './Header';
import BottomNavigation from './BottomNavigation';
import { useUser } from '../context/UserContext';
import OTPModal from './shared/OTPModal';

const { height, width } = Dimensions.get('window');

// ============= DATA OPTIONS =============
const policies = [
  { id: "Life Insurance", label: "Life Insurance" },
  { id: "Health Insurance", label: "Health Insurance" },
  { id: "Home Insurance", label: "Home Insurance" },
  { id: "Two Wheeler Insurance", label: "Two Wheeler Insurance" },
  { id: "Motor Insurance", label: "Motor Insurance" },
  { id: "Cyber Insurance", label: "Cyber Insurance" },
  { id: "Shopkeeper Insurance", label: "Shopkeeper Insurance" },
  { id: "Personal Accidental Insurance", label: "Personal Accidental Insurance" },
  { id: "Critical Insurance", label: "Critical Insurance" },
  { id: "Insurance with Investment", label: "Insurance with Investment" },
];

const membersOptions = ["Self", "Spouse", "Father", "Mother", "Son", "Daughter"];

const genderOptions = [
  { id: "Male", label: "Male" },
  { id: "Female", label: "Female" },
  { id: "Other", label: "Other" },
];

const incomeOptions = [
  { id: "Below ₹5 Lakh", label: "Below ₹5 Lakh" },
  { id: "₹5 Lakh - ₹10 Lakh", label: "₹5 Lakh - ₹10 Lakh" },
  { id: "₹10 Lakh - ₹20 Lakh", label: "₹10 Lakh - ₹20 Lakh" },
  { id: "Above ₹20 Lakh", label: "Above ₹20 Lakh" },
];

const sumInsuredOptions = [
  { id: "₹1 Cr", label: "₹1 Cr" },
  { id: "₹5 Cr", label: "₹5 Cr" },
  { id: "₹10 Cr", label: "₹10 Cr" },
  { id: "₹10 Cr & Above", label: "₹10 Cr & Above" },
];

// Video data (YouTube video IDs)
const videos = [
  { id: '1', videoId: 'UAV6ro7z8RI' },
  { id: '2', videoId: 'C48tdsnZF_Y' },
  { id: '3', videoId: '83FAagPvYG0' },
  { id: '4', videoId: '4OKFpur0MwU' },
];

// Insurance plans data
const insurancePlans = [
  {
    id: '1',
    title: 'ABSLI Cancer Shield Plan',
    sumInsured: 'Minimum - 10 Lakhs, Maximum - 50 Lakhs',
    features: 'Covers all stages of Cancer, Option to choose or increasing cover',
    network: '5000+ Hospitals',
    premium: 'Regular pay'
  },
  {
    id: '2',
    title: 'HDFC Life Cancer Care Plan',
    sumInsured: 'Minimum - 5 Lakhs, Maximum - 25 Lakhs',
    features: 'Early stage cancer coverage, Lump sum payout',
    network: '4500+ Hospitals',
    premium: 'Single pay'
  },
  {
    id: '3',
    title: 'ICICI Prudential Critical Illness',
    sumInsured: 'Minimum - 3 Lakhs, Maximum - 1 Crore',
    features: 'Covers 15+ critical illnesses, Cashless treatment',
    network: '6000+ Hospitals',
    premium: 'Flexible pay'
  },
];

// ============= REUSABLE COMPONENTS =============
const CustomDropdown = ({ 
  label, 
  value, 
  options, 
  onSelect, 
  dropdownKey,
  error 
}) => {
  const dropdownRef = React.useRef(null);

  return (
    <View style={styles.fieldContainer} ref={dropdownRef} collapsable={false}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dropdown, error && styles.dropdownError]}
        onPress={() => {
          dropdownRef.current?.measure((x, y, width, height, pageX, pageY) => {
            if (onSelect && dropdownKey) {
              onSelect({ 
                top: pageY + height, 
                left: pageX, 
                width,
                options,
                value,
                dropdownKey
              });
            }
          });
        }}
        activeOpacity={0.8}
      >
        <Text style={value ? styles.dropdownTextSelected : styles.dropdownTextPlaceholder}>
          {value || `Select ${label}`}
        </Text>
        <ChevronDown size={20} color="#F5A526" />
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const CustomInput = ({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  error,
  keyboardType = "default",
  maxLength,
  editable = true,
  validationType = null
}) => {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input, 
          error && styles.inputError,
          !editable && styles.inputDisabled
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        keyboardType={keyboardType}
        maxLength={maxLength}
        editable={editable}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const DatePickerInput = ({ label, value, error, onPress }) => {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dropdown, error && styles.dropdownError]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={value ? styles.dropdownTextSelected : styles.dropdownTextPlaceholder}>
          {value || 'DD/MM/YYYY'}
        </Text>
        <Calendar size={20} color="#F5A526" />
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

// ============= MAIN COMPONENT =============
const BuyPolicyScreen = ({ navigation }) => {
  const { userId, userEmail, userMobile, user, isLoggedIn } = useUser();

  // Form States
  const [InsuranceType, setInsuranceType] = useState("");
  const [WhoToInsure, setWhoToInsure] = useState("");
  const [Gender, setGender] = useState("");
  const [AnnualIncome, setAnnualIncome] = useState("");
  const [PreferredSumInsured, setPreferredSumInsured] = useState("");
  const [Name, setName] = useState("");
  const [DateofBirth, setDob] = useState("");
  const [Email, setEmail] = useState("");
  const [CityPincode, setCityPincode] = useState("");
  const [MobileNumber, setMobileNumber] = useState("");

  // UI States
  const [showFormModal, setShowFormModal] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [currentValue, setCurrentValue] = useState("");
  const [currentOnSelect, setCurrentOnSelect] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [OTP, setOtp] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [otpMessageType, setOtpMessageType] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formSuccessMessage, setFormSuccessMessage] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

  // Carousel States
  const videoScrollRef = useRef(null);
  const plansScrollRef = useRef(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [currentPlanIndex, setCurrentPlanIndex] = useState(0);

  // Modal Animation
  const slideAnim = useRef(new Animated.Value(height)).current;

  // Error States
  const [errors, setErrors] = useState({});

  // Pre-fill user data if logged in
  useEffect(() => {
    if (isLoggedIn && user) {
      if (user?.Username) setName(user.Username);
      if (userEmail) setEmail(userEmail);
      if (userMobile) setMobileNumber(userMobile);
    }
  }, [isLoggedIn, user, userEmail, userMobile]);

  // Auto-scroll for plans
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPlanIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % insurancePlans.length;
        if (plansScrollRef.current) {
          try {
            plansScrollRef.current.scrollToIndex({
              index: nextIndex,
              animated: true,
              viewPosition: 0,
            });
          } catch (error) {
            plansScrollRef.current.scrollToOffset({
              offset: nextIndex * width,
              animated: true,
            });
          }
        }
        return nextIndex;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Modal animation
  useEffect(() => {
    if (showFormModal) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [showFormModal]);

  // Generate Days, Months, Years
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => ({
    id: String(i + 1).padStart(2, '0'),
    label: String(i + 1).padStart(2, '0')
  })), []);

  const months = useMemo(() => [
    { id: '01', label: 'January' },
    { id: '02', label: 'February' },
    { id: '03', label: 'March' },
    { id: '04', label: 'April' },
    { id: '05', label: 'May' },
    { id: '06', label: 'June' },
    { id: '07', label: 'July' },
    { id: '08', label: 'August' },
    { id: '09', label: 'September' },
    { id: '10', label: 'October' },
    { id: '11', label: 'November' },
    { id: '12', label: 'December' }
  ], []);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 100 }, (_, i) => ({
      id: String(currentYear - i),
      label: String(currentYear - i)
    }));
  }, []);

  // ============= VIDEO CAROUSEL =============
  const renderVideoItem = ({ item, index }) => (
    <View style={styles.videoCard}>
      <YoutubePlayer
        height={220}
        videoId={item.videoId}
        play={false}
        onError={(e) => console.log('YouTube Player Error:', e)}
      />
    </View>
  );

  // ============= PLANS CAROUSEL =============
  const renderPlanItem = ({ item }) => (
    <View style={styles.planCard}>
      <Text style={styles.planTitle}>{item.title}</Text>
      <View style={styles.planDetail}>
        <Text style={styles.planLabel}>Sum Insured:</Text>
        <Text style={styles.planValue}>{item.sumInsured}</Text>
      </View>
      <View style={styles.planDetail}>
        <Text style={styles.planLabel}>Features:</Text>
        <Text style={styles.planValue}>{item.features}</Text>
      </View>
      <View style={styles.planDetail}>
        <Text style={styles.planLabel}>Network:</Text>
        <Text style={styles.planValue}>{item.network}</Text>
      </View>
      <View style={styles.planDetail}>
        <Text style={styles.planLabel}>Premium:</Text>
        <Text style={styles.planValue}>{item.premium}</Text>
      </View>
      <TouchableOpacity style={styles.viewPlanButton}>
        <Text style={styles.viewPlanButtonText}>VIEW PLAN</Text>
      </TouchableOpacity>
    </View>
  );

  const handleDateConfirm = () => {
    if (!selectedDay || !selectedMonth || !selectedYear) {
      return;
    }
    const formattedDate = `${selectedDay}/${selectedMonth}/${selectedYear}`;
    setDob(formattedDate);
    setShowDatePicker(false);
    setErrors(prev => ({ ...prev, DateofBirth: "" }));
  };

  // Dropdown handler
  const handleOpenDropdown = useCallback((position) => {
    setDropdownPosition(position);
    setDropdownOptions(position.options);
    setCurrentValue(position.value);
    setOpenDropdown(position.dropdownKey);
    
    // Store the onSelect function
    setCurrentOnSelect(() => (value) => {
      // Handle different dropdown types
      switch(position.dropdownKey) {
        case 'insurance':
          setInsuranceType(value);
          setErrors(prev => ({ ...prev, InsuranceType: "" }));
          break;
        case 'members':
          setWhoToInsure(value);
          setErrors(prev => ({ ...prev, WhoToInsure: "" }));
          break;
        case 'gender':
          setGender(value);
          setErrors(prev => ({ ...prev, Gender: "" }));
          break;
        case 'income':
          setAnnualIncome(value);
          setErrors(prev => ({ ...prev, AnnualIncome: "" }));
          break;
        case 'sumInsured':
          setPreferredSumInsured(value);
          setErrors(prev => ({ ...prev, PreferredSumInsured: "" }));
          break;
      }
      setOpenDropdown(null);
    });
  }, []);

  // ============= VALIDATION FUNCTIONS =============
  const validateForm = () => {
    let isValid = true;
    let newErrors = {};

    if (!Name.trim()) {
      newErrors.Name = "Name is required";
      isValid = false;
    } else if (!/^[A-Za-z\s]*$/.test(Name)) {
      newErrors.Name = "Please enter valid name";
      isValid = false;
    }

    if (!Email.trim()) {
      newErrors.Email = "Email is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(Email)) {
      newErrors.Email = "Please enter valid email";
      isValid = false;
    }

    if (!MobileNumber.trim()) {
      newErrors.MobileNumber = "Mobile number is required";
      isValid = false;
    } else if (!/^[6-9]\d{9}$/.test(MobileNumber)) {
      newErrors.MobileNumber = "Please enter valid 10-digit mobile number";
      isValid = false;
    }

    if (!DateofBirth) {
      newErrors.DateofBirth = "Date of Birth is required";
      isValid = false;
    }

    if (!CityPincode.trim()) {
      newErrors.CityPincode = "City/PIN Code is required";
      isValid = false;
    } else if (CityPincode.trim().length < 2) {
      newErrors.CityPincode = "Please enter a valid city name or PIN code";
      isValid = false;
    }

    if (!InsuranceType) {
      newErrors.InsuranceType = "Insurance Type is required";
      isValid = false;
    }

    if (InsuranceType === "Life Insurance" && !WhoToInsure) {
      newErrors.WhoToInsure = "This field is required";
      isValid = false;
    }

    if (!Gender) {
      newErrors.Gender = "Gender is required";
      isValid = false;
    }

    if (["Life Insurance", "Critical Insurance", "Personal Accidental Insurance"].includes(InsuranceType)) {
      if (!AnnualIncome) {
        newErrors.AnnualIncome = "Annual Income is required";
        isValid = false;
      }
      if (!PreferredSumInsured) {
        newErrors.PreferredSumInsured = "Sum Insured is required";
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  // ============= API FUNCTIONS =============
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    if (!isLoggedIn || !userId) {
      try {
        const signupPayload = {
          Username: Name?.trim() || "",
          Email: Email?.trim() || "",
          Mobile: MobileNumber?.trim() || "",
          RoleName: "User",
        };
        const response = await axios.post(`${API_LOGIN}signup`, signupPayload, { timeout: 15000 });
        
        if (response.status === 200) {
          setOtp("");
          setShowOtpPopup(true);
          setOtpMessage("OTP sent to your email");
          setOtpMessageType("success");
          setTimeout(() => {
            setOtpMessage("");
            setOtpMessageType("");
          }, 2000);
        }
      } catch (error) {
        if (error.response?.data?.errors === "Email id already registered. Please connect with administrator.") {
          try {
            const otpResponse = await axios.post(`${API_LOGIN}SendOtp`, { Email }, { timeout: 15000 });
            if (otpResponse.status === 200) {
              setOtp("");
              setShowOtpPopup(true);
              setOtpMessage("OTP sent to your email");
              setOtpMessageType("success");
              setTimeout(() => {
                setOtpMessage("");
                setOtpMessageType("");
              }, 2000);
            }
          } catch (otpError) {
            // Silent error
          }
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }

    await submitPolicy(userId);
  };
   
  const submitPolicy = async (userIdToSubmit) => {
    try {
      const [day, month, year] = DateofBirth.split('/');
      const formattedDOB = `${year}-${month}-${day}`;
      const payload = {
        Name: Name?.trim() || "",
        DateofBirth: formattedDOB,
        Email: Email?.trim() || "",
        CityPincode: CityPincode?.trim() || "",
        MobileNumber: MobileNumber?.trim() || "",
        InsuranceType: InsuranceType || "",
        WhoToInsure: WhoToInsure || "",
        Gender: Gender || "",
        AnnualIncome: AnnualIncome || "",
        PreferredSumInsured: PreferredSumInsured || "",
        Status: "New",
        InquiryType: "Buy Policy Inquiry",
        UserId: userIdToSubmit
      };
      const response = await axios.post(`${API_MAIN}Buypolicy`, payload, { timeout: 15000 });

      if (response.status >= 200 && response.status < 300) {
        setShowSuccessModal(true);
        setFormSuccessMessage('Inquiry added successfully.\nOur expert will call you soon.');
        resetForm();
        setShowFormModal(false);
        setTimeout(() => setShowSuccessModal(false), 1800);
        setTimeout(() => setFormSuccessMessage(''), 3500);
        return;
      }

      setShowSuccessModal(true);
      setFormSuccessMessage('Inquiry added successfully.\nOur expert will call you soon.');
      resetForm();
      setShowFormModal(false);
      setTimeout(() => setShowSuccessModal(false), 1800);
      setTimeout(() => setFormSuccessMessage(''), 3500);
    } catch (error) {
      if (error?.response?.status >= 200 && error?.response?.status < 300) {
        setShowSuccessModal(true);
        resetForm();
        setShowFormModal(false);
        setTimeout(() => setShowSuccessModal(false), 1800);
        return;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!OTP || OTP.length !== 6) {
      setOtpMessage("Please enter 6-digit OTP");
      setOtpMessageType("error");
      return;
    }

    try {
      const verifyPayload = {
        Email,
        OTP
      };
      const response = await axios.post(`${API_LOGIN}verify-otp`, verifyPayload, { timeout: 15000 });
      
      if (response.status === 200) {
        const newUserId = response.data.id;
        setOtpMessage("OTP verified successfully");
        setOtpMessageType("success");
        setTimeout(() => {
          setShowOtpPopup(false);
          setOtp("");
          setOtpMessage("");
          setOtpMessageType("");
        }, 1500);
        await submitPolicy(newUserId);
      }
    } catch (error) {
      setOtpMessage(error.response?.data?.error || "Invalid OTP");
      setOtpMessageType("error");
    }
  };

  const handleResendOtp = async () => {
    try {
      const response = await axios.post(`${API_LOGIN}SendOtp`, { Email }, { timeout: 15000 });
      if (response.status === 200) {
        setOtpMessage("OTP resent successfully");
        setOtpMessageType("success");
        setOtp("");
        setTimeout(() => {
          setOtpMessage("");
          setOtpMessageType("");
        }, 2000);
      }
    } catch (error) {
      setOtpMessage("Failed to resend OTP");
      setOtpMessageType("error");
    }
  };

  const resetForm = () => {
    if (!isLoggedIn) {
      setName("");
      setEmail("");
      setMobileNumber("");
    }
    
    setDob("");
    setCityPincode("");
    setInsuranceType("");
    setWhoToInsure("");
    setGender("");
    setAnnualIncome("");
    setPreferredSumInsured("");
    setErrors({});
  };

  // ============= RENDER =============
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      <Header />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {formSuccessMessage ? (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerText}>{formSuccessMessage}</Text>
          </View>
        ) : null}

        {/* Video Carousel Section */}
        <View style={styles.carouselSection}>
          <Text style={styles.sectionHeading}>
            Explore Our <Text style={styles.highlightText}>Product Range</Text>
          </Text>
          <FlatList
            ref={videoScrollRef}
            data={videos}
            renderItem={renderVideoItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={width}
            decelerationRate="fast"
            snapToAlignment="start"
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setCurrentVideoIndex(index);
            }}
            contentContainerStyle={styles.videoCarouselContainer}
          />
          <View style={styles.pagination}>
            {videos.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  currentVideoIndex === index && styles.paginationDotActive
                ]}
              />
            ))}
          </View>
        </View>

        {/* Plans Carousel Section */}
        <View style={styles.carouselSection}>
          <Text style={styles.sectionHeading}>
            Plans from <Text style={styles.highlightText}>Top Insurers</Text>
          </Text>
          <FlatList
            ref={plansScrollRef}
            data={insurancePlans}
            renderItem={renderPlanItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={width}
            decelerationRate="fast"
            snapToAlignment="center"
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setCurrentPlanIndex(index);
            }}
            contentContainerStyle={styles.plansCarouselContainer}
            onScrollToIndexFailed={(info) => {
              const wait = new Promise(resolve => setTimeout(resolve, 500));
              wait.then(() => {
                plansScrollRef.current?.scrollToIndex({ 
                  index: info.index, 
                  animated: true 
                });
              });
            }}
          />
          <View style={styles.pagination}>
            {insurancePlans.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  currentPlanIndex === index && styles.paginationDotActive
                ]}
              />
            ))}
          </View>
        </View>

        {/* Open Form Button */}
        <TouchableOpacity
          style={styles.openFormButton}
          onPress={() => setShowFormModal(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.openFormButtonText}>Get a Quote</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Form Modal */}
      <Modal
        visible={showFormModal}
        transparent
        animationType="none"
        onRequestClose={() => setShowFormModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowFormModal(false)}
          />
          <Animated.View 
            style={[
              styles.formModalContainer,
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <View style={styles.formModalHeader}>
              <Text style={styles.formModalTitle}>Buy Insurance</Text>
              <TouchableOpacity onPress={() => setShowFormModal(false)}>
                <X size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.keyboardView}
            >
              <ScrollView 
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.formScrollContent}
                nestedScrollEnabled={true}
              >
                {/* Insurance Type */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Select Your <Text style={styles.highlightText}>Insurance Type</Text>
                  </Text>
                  <CustomDropdown
                    label="Insurance Type"
                    value={InsuranceType}
                    options={policies}
                    onSelect={handleOpenDropdown}
                    dropdownKey="insurance"
                    error={errors.InsuranceType}
                  />
                </View>

                {/* Who to Insure */}
                {InsuranceType === "Life Insurance" && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Who Do You <Text style={styles.highlightText}>Want to Insure?</Text>
                    </Text>
                    <CustomDropdown
                      label="Select Member"
                      value={WhoToInsure}
                      options={membersOptions.map(m => ({ id: m, label: m }))}
                      onSelect={handleOpenDropdown}
                      dropdownKey="members"
                      error={errors.WhoToInsure}
                    />
                  </View>
                )}

                {/* Basic Details */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Fill Your <Text style={styles.highlightText}>Basic Details</Text>
                  </Text>

                  <CustomInput
                    label="Full Name"
                    value={Name}
                    onChangeText={(val) => {
                      setName(val);
                      setErrors(prev => ({ ...prev, Name: "" }));
                    }}
                    placeholder="Enter your full name"
                    error={errors.Name}
                    editable={!isLoggedIn}
                    validationType="name"
                  />

                  <DatePickerInput
                    label="Date of Birth"
                    value={DateofBirth}
                    error={errors.DateofBirth}
                    onPress={() => setShowDatePicker(true)}
                  />

                  <CustomDropdown
                    label="Gender"
                    value={Gender}
                    options={genderOptions}
                    onSelect={handleOpenDropdown}
                    dropdownKey="gender"
                    error={errors.Gender}
                  />

                  <CustomInput
                    label="City / PIN Code"
                    value={CityPincode}
                    onChangeText={(val) => {
                      setCityPincode(val);
                      setErrors(prev => ({ ...prev, CityPincode: "" }));
                    }}
                    placeholder="Enter your city / PIN code"
                    error={errors.CityPincode}
                  />

                  <CustomInput
                    label="Mobile Number"
                    value={MobileNumber}
                    onChangeText={(val) => {
                      setMobileNumber(val);
                      setErrors(prev => ({ ...prev, MobileNumber: "" }));
                    }}
                    placeholder="Enter your mobile number"
                    keyboardType="phone-pad"
                    maxLength={10}
                    error={errors.MobileNumber}
                    editable={!isLoggedIn}
                    validationType="mobile"
                  />

                  <CustomInput
                    label="Email Address"
                    value={Email}
                    onChangeText={(val) => {
                      setEmail(val);
                      setErrors(prev => ({ ...prev, Email: "" }));
                    }}
                    placeholder="Enter your email address"
                    keyboardType="email-address"
                    error={errors.Email}
                    editable={!isLoggedIn}
                    validationType="email"
                  />
                </View>

                {/* Financial Details */}
                {["Life Insurance", "Critical Insurance", "Personal Accidental Insurance"].includes(InsuranceType) && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Financial & <Text style={styles.highlightText}>Coverage Details</Text>
                    </Text>

                    <CustomDropdown
                      label="Annual Family Income"
                      value={AnnualIncome}
                      options={incomeOptions}
                      onSelect={handleOpenDropdown}
                      dropdownKey="income"
                      error={errors.AnnualIncome}
                    />

                    <CustomDropdown
                      label="Preferred Sum Insured"
                      value={PreferredSumInsured}
                      options={sumInsuredOptions}
                      onSelect={handleOpenDropdown}
                      dropdownKey="sumInsured"
                      error={errors.PreferredSumInsured}
                    />
                  </View>
                )}

                {/* Submit Button */}
                <TouchableOpacity
                  style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
                  onPress={handleSubmit}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {isLoggedIn ? 'Submit Policy Request' : 'Submit & Verify'}
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={{ height: 40 }} />
              </ScrollView>
            </KeyboardAvoidingView>
          </Animated.View>
        </View>
      </Modal>

      {/* Dropdown Modal - FIXED z-index issue */}
      <Modal
        visible={openDropdown !== null}
        transparent
        animationType="none"
        onRequestClose={() => setOpenDropdown(null)}
      >
        <View style={styles.dropdownModalOverlay}>
          <TouchableOpacity
            style={styles.dropdownModalBackdrop}
            activeOpacity={1}
            onPress={() => setOpenDropdown(null)}
          />
          <View style={[
            styles.dropdownFloatingList,
            {
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }
          ]}>
            <ScrollView 
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              style={styles.dropdownScrollView}
              nestedScrollEnabled={true}
            >
              {dropdownOptions.map((item, index) => (
                <TouchableOpacity
                  key={String(item.id || item || index)}
                  style={[
                    styles.option,
                    currentValue === (item.id || item) && styles.optionSelected,
                    index === dropdownOptions.length - 1 && { borderBottomWidth: 0 }
                  ]}
                  onPress={() => {
                    if (currentOnSelect) {
                      currentOnSelect(item.id || item);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.optionText,
                    currentValue === (item.id || item) && styles.optionTextSelected
                  ]}>
                    {item.label || item}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* OTP Modal */}
      <OTPModal
        visible={showOtpPopup}
        onClose={() => {
          setShowOtpPopup(false);
          setOtpMessage("");
          setOtpMessageType("");
        }}
        otp={OTP}
        setOtp={setOtp}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        isLoading={isLoading}
        errorMessage={otpMessageType === 'error' ? otpMessage : ''}
        successMessage={otpMessageType === 'success' ? otpMessage : ''}
        title="Enter OTP"
        subtitle="We've sent a 6-digit OTP to your email"
        verifyButtonText="Verify OTP"
        resendText="Didn't receive OTP?"
        resendLinkText="Resend"
      />

      {/* Success Modal - FIXED centering */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.successModalOverlay}>
          <View style={styles.successModal}>
            <View style={styles.successIcon}>
              <Check size={40} color="#FFF" />
            </View>
            <Text style={styles.successTitle}>Success!</Text>
            <Text style={styles.successText}>
              Inquiry added successfully.{'\n'}Our expert will call you soon.
            </Text>
          </View>
        </View>
      </Modal>

      {/* Date Picker Modal */}
      <Modal visible={showDatePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.datePickerModal}>
            <View style={styles.datePickerHeader}>
              <Text style={styles.datePickerTitle}>Select Date of Birth</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <X size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.datePickerContent}>
              {/* Day Picker */}
              <View style={styles.dateColumn}>
                <Text style={styles.dateColumnLabel}>Day</Text>
                <ScrollView style={styles.dateScrollView} showsVerticalScrollIndicator={false}>
                  {days.map((day) => (
                    <TouchableOpacity
                      key={day.id}
                      style={[
                        styles.dateOption,
                        selectedDay === day.id && styles.dateOptionSelected
                      ]}
                      onPress={() => setSelectedDay(day.id)}
                    >
                      <Text style={[
                        styles.dateOptionText,
                        selectedDay === day.id && styles.dateOptionTextSelected
                      ]}>
                        {day.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Month Picker */}
              <View style={styles.dateColumn}>
                <Text style={styles.dateColumnLabel}>Month</Text>
                <ScrollView style={styles.dateScrollView} showsVerticalScrollIndicator={false}>
                  {months.map((month) => (
                    <TouchableOpacity
                      key={month.id}
                      style={[
                        styles.dateOption,
                        selectedMonth === month.id && styles.dateOptionSelected
                      ]}
                      onPress={() => setSelectedMonth(month.id)}
                    >
                      <Text style={[
                        styles.dateOptionText,
                        selectedMonth === month.id && styles.dateOptionTextSelected
                      ]}>
                        {month.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Year Picker */}
              <View style={styles.dateColumn}>
                <Text style={styles.dateColumnLabel}>Year</Text>
                <ScrollView style={styles.dateScrollView} showsVerticalScrollIndicator={false}>
                  {years.map((year) => (
                    <TouchableOpacity
                      key={year.id}
                      style={[
                        styles.dateOption,
                        selectedYear === year.id && styles.dateOptionSelected
                      ]}
                      onPress={() => setSelectedYear(year.id)}
                    >
                      <Text style={[
                        styles.dateOptionText,
                        selectedYear === year.id && styles.dateOptionTextSelected
                      ]}>
                        {year.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <TouchableOpacity
              style={styles.dateConfirmButton}
              onPress={handleDateConfirm}
            >
              <Text style={styles.dateConfirmButtonText}>Confirm Date</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <BottomNavigation />
    </SafeAreaView>
  );
};

// ============= STYLES =============
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  successBanner: {
    backgroundColor: '#D4EDDA',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 20,
    marginTop: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#28A745',
  },
  successBannerText: {
    color: '#155724',
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
    fontWeight: '500',
  },
  
  // Carousel Sections
  carouselSection: {
    paddingVertical: 25,
  },
  sectionHeading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#192437',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  highlightText: {
    color: '#F5A526',
  },
  
  // Video Carousel
  videoCarouselContainer: {
    paddingLeft: 0,
  },
  videoCard: {
    width: width,
    paddingHorizontal: 20,
  },
  
  // Plan Carousel
  plansCarouselContainer: {
    paddingLeft: 0,
  },
  planCard: {
    width: width - 40,
    marginHorizontal: 20,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F5A526',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#192437',
    marginBottom: 15,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 10,
  },
  planDetail: {
    marginBottom: 12,
  },
  planLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F5A526',
    marginBottom: 4,
  },
  planValue: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  viewPlanButton: {
    backgroundColor: '#F5A526',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  viewPlanButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Pagination
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DDD',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#F5A526',
    width: 24,
  },
  
  // Open Form Button
  openFormButton: {
    backgroundColor: '#F5A526',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  openFormButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Form Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  formModalContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: height * 0.85,
    maxHeight: height * 0.85,
  },
  formModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  formModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#192437',
  },
  keyboardView: {
    flex: 1,
  },
  formScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  
  // Form Sections
  section: {
    marginBottom: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#192437',
    marginBottom: 15,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  dropdownError: {
    borderColor: '#FF3B30',
  },
  dropdownTextSelected: {
    fontSize: 15,
    color: '#000',
  },
  dropdownTextPlaceholder: {
    fontSize: 15,
    color: '#999',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    color: '#000',
    backgroundColor: '#FFF',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  inputDisabled: {
    backgroundColor: '#F5F5F5',
    color: '#666',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 4,
  },
  
  // Dropdown Modal - FIXED
  dropdownModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dropdownModalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dropdownFloatingList: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
    maxHeight: 250,
    overflow: 'hidden',
  },
  dropdownScrollView: {
    maxHeight: 250,
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
    backgroundColor: '#FFFFFF',
  },
  optionSelected: {
    backgroundColor: '#FFF8E7',
  },
  optionText: {
    fontSize: 15,
    color: '#333',
  },
  optionTextSelected: {
    color: '#F5A526',
    fontWeight: '600',
  },
  
  // Submit Button
  submitButton: {
    backgroundColor: '#F5A526',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#F5A526',
    opacity: 0.5
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Success Modal - FIXED centering
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModal: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginHorizontal: 20,
    width: width - 40,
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
    fontWeight: 'bold',
    color: '#F5A526',
    marginBottom: 12,
  },
  successText: {
    fontSize: 14,
    color: '#192437',
    textAlign: 'center',
    lineHeight: 22,
  },
  
  // Date Picker Modal
  datePickerModal: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    maxHeight: height * 0.7,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  datePickerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#192437',
  },
  datePickerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 300,
  },
  dateColumn: {
    flex: 1,
    marginHorizontal: 4,
  },
  dateColumnLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#192437',
    textAlign: 'center',
    marginBottom: 10,
  },
  dateScrollView: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  dateOption: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dateOptionSelected: {
    backgroundColor: '#FFF8E7',
  },
  dateOptionText: {
    fontSize: 14,
    color: '#333',
  },
  dateOptionTextSelected: {
    color: '#F5A526',
    fontWeight: '600',
  },
  dateConfirmButton: {
    backgroundColor: '#F5A526',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  dateConfirmButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default BuyPolicyScreen;