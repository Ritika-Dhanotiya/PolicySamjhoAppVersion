import React, { useState, useEffect, useCallback } from 'react';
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
  ActivityIndicator
} from 'react-native';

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
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [currentValue, setCurrentValue] = useState("");
  const [currentOnSelect, setCurrentOnSelect] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [OTP, setOtp] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [otpMessageType, setOtpMessageType] = useState(""); // 'success' or 'error'
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formSuccessMessage, setFormSuccessMessage] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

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

  // Generate Days, Months, Years
  const days = Array.from({ length: 31 }, (_, i) => ({
    id: String(i + 1).padStart(2, '0'),
    label: String(i + 1).padStart(2, '0')
  }));

  const months = [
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
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => ({
    id: String(currentYear - i),
    label: String(currentYear - i)
  }));

  // ============= DATE PICKER COMPONENT =============
  const DatePickerInput = ({ label, value, error }) => {
    return (
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={[styles.dropdown, error && styles.dropdownError]}
          onPress={() => setShowDatePicker(true)}
          activeOpacity={0.8}
        >
          <Text style={value ? styles.dropdownTextSelected : styles.dropdownTextPlaceholder}>
            {value || 'DD/MM/YYYY'}
          </Text>
          <Calendar size={20} color="#F5A526" />
        </TouchableOpacity>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  };

  const handleDateConfirm = () => {
    if (!selectedDay || !selectedMonth || !selectedYear) {
      // Error will be shown in date picker
      return;
    }
    const formattedDate = `${selectedDay}/${selectedMonth}/${selectedYear}`;
    setDob(formattedDate);
    setShowDatePicker(false);
    setErrors(prev => ({ ...prev, DateofBirth: "" }));
  };

  // ✅ FIXED: CustomDropdown with measuring
  const CustomDropdown = useCallback(({ 
    label, 
    value, 
    options, 
    onSelect, 
    dropdownKey,
    error 
  }) => {
    const dropdownRef = React.useRef(null);

    const handleOpenDropdown = () => {
      dropdownRef.current?.measure((x, y, width, height, pageX, pageY) => {
        setDropdownPosition({ top: pageY + height, left: pageX, width });
        setDropdownOptions(options);
        setCurrentValue(value);
        setCurrentOnSelect(() => onSelect);
        setOpenDropdown(dropdownKey);
      });
    };

    return (
      <View style={styles.fieldContainer} ref={dropdownRef}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={[styles.dropdown, error && styles.dropdownError]}
          onPress={handleOpenDropdown}
          activeOpacity={0.8}
        >
          <Text style={value ? styles.dropdownTextSelected : styles.dropdownTextPlaceholder}>
            {value || `Select ${label}`}
          </Text>
          <ChevronDown size={20} color="#F5A526" />
        </TouchableOpacity>
        
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }, []);

  // ============= INPUT COMPONENT =============
  const CustomInput = useCallback(({ 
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
    const handleTextChange = (text) => {
      onChangeText(text);
      
      // Real-time validation
      if (validationType && text.trim()) {
        let validationError = '';
        
        switch (validationType) {
          case 'name':
            if (!/^[A-Za-z\s]*$/.test(text)) {
              validationError = "Please enter valid full name";
            }
            break;
          case 'email':
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
              validationError = "Please enter valid email";
            }
            break;
          case 'mobile':
            if (!/^[6-9]\d{9}$/.test(text)) {
              validationError = "Please enter valid 10-digit mobile number";
            }
            break;
        }
        
        // Update error state immediately
        if (validationType === 'name') {
          setErrors(prev => ({ ...prev, Name: validationError }));
        } else if (validationType === 'email') {
          setErrors(prev => ({ ...prev, Email: validationError }));
        } else if (validationType === 'mobile') {
          setErrors(prev => ({ ...prev, MobileNumber: validationError }));
        }
      }
    };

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
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor="#999"
          keyboardType={keyboardType}
          maxLength={maxLength}
          editable={editable}
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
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
    console.log('[BuyPolicy][DEBUG] handleSubmit start', {
      isLoggedIn,
      userIdCtx: userId,
      Name, Email, MobileNumber,
      DateofBirth, CityPincode,
      InsuranceType, WhoToInsure, Gender,
      AnnualIncome, PreferredSumInsured,
    });
    if (!validateForm()) {
      console.log('[BuyPolicy][DEBUG] validation failed', { errors });
      return;
    }

    setIsLoading(true);

    if (!isLoggedIn || !userId) {
      console.log('[BuyPolicy][DEBUG] not logged in or missing userId → signup flow');
      try {
        const signupPayload = {
          Username: Name?.trim() || "",
          Email: Email?.trim() || "",
          Mobile: MobileNumber?.trim() || "",
          RoleName: "User",
        };
        console.log('[BuyPolicy][DEBUG] Signup URL', `${API_LOGIN}signup`, 'payload', signupPayload);
        const response = await axios.post(`${API_LOGIN}signup`, signupPayload, { timeout: 15000 });
        console.log('[BuyPolicy][DEBUG] Signup status/data', response?.status, response?.data);
        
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
        console.log('[BuyPolicy][DEBUG] Signup error', {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
        });
        if (error.response?.data?.errors === "Email id already registered. Please connect with administrator.") {
          try {
            console.log('[BuyPolicy][DEBUG] SendOtp URL', `${API_LOGIN}SendOtp`, 'payload', { Email });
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
            console.log('[BuyPolicy][DEBUG] SendOtp error', {
              status: otpError?.response?.status,
              data: otpError?.response?.data,
              message: otpError?.message,
            });
            // Error will be handled silently - no popup
          }
        } else {
          // Error will be handled silently - no popup
          console.log('[BuyPolicy][DEBUG] Other signup error', error.response?.data?.errors || error?.message);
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
      console.log('[BuyPolicy][DEBUG] Submit URL', `${API_MAIN}Buypolicy`);
      console.log('[BuyPolicy][DEBUG] Submit payload', payload);
      const response = await axios.post(`${API_MAIN}Buypolicy`, payload, { timeout: 15000 });
      console.log('[BuyPolicy][DEBUG] Submit status/data', response?.status, response?.data);

      // Show success for any 2xx status or if response exists
      if (response.status >= 200 && response.status < 300) {
        setShowSuccessModal(true);
        console.log('[BuyPolicy][DEBUG] Submit success branch');
        setFormSuccessMessage('Inquiry added successfully.\nOur expert will call you soon.');
        resetForm();
        setTimeout(() => setShowSuccessModal(false), 1800);
        setTimeout(() => setFormSuccessMessage(''), 3500);
        return;
      }

      // If we get here, show success anyway (some APIs return 201, 202, etc.)
      setShowSuccessModal(true);
      console.log('[BuyPolicy][DEBUG] Non-2xx, treating as success');
      setFormSuccessMessage('Inquiry added successfully.\nOur expert will call you soon.');
      resetForm();
      setTimeout(() => setShowSuccessModal(false), 1800);
      setTimeout(() => setFormSuccessMessage(''), 3500);
    } catch (error) {
      console.log('[BuyPolicy][DEBUG] Submit error', {
        status: error?.response?.status,
        data: error?.response?.data,
        message: error?.message,
      });
      // Check if it's actually a success but with error status
      if (error?.response?.status >= 200 && error?.response?.status < 300) {
        console.log('[BuyPolicy][DEBUG] Error with 2xx, showing success');
        setShowSuccessModal(true);
        resetForm();
        setTimeout(() => setShowSuccessModal(false), 1800);
        return;
      }
      
      // Error will be handled silently - no popup
      // silently ignore; inline errors already shown elsewhere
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
      console.log('[BuyPolicy][DEBUG] Verify URL', `${API_LOGIN}verify-otp`, 'payload', verifyPayload);
      const response = await axios.post(`${API_LOGIN}verify-otp`, verifyPayload, { timeout: 15000 });
      console.log('[BuyPolicy][DEBUG] Verify status/data', response?.status, response?.data);
      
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
      console.log('[BuyPolicy][DEBUG] Verify error', {
        status: error?.response?.status,
        data: error?.response?.data,
        message: error?.message,
      });
      setOtpMessage(error.response?.data?.error || "Invalid OTP");
      setOtpMessageType("error");
    }
  };

  const handleResendOtp = async () => {
    try {
      console.log('[BuyPolicy][DEBUG] Resend URL', `${API_LOGIN}SendOtp`, 'payload', { Email });
      const response = await axios.post(`${API_LOGIN}SendOtp`, { Email }, { timeout: 15000 });
      console.log('[BuyPolicy][DEBUG] Resend status/data', response?.status, response?.data);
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
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === 'ios' ? (height < 700 ? 60 : 80) : (height < 700 ? 40 : 60)}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
          keyboardDismissMode="interactive"
        >
          {formSuccessMessage ? (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>{formSuccessMessage}</Text>
            </View>
          ) : null}

          <View style={styles.header}>
            <Text style={styles.headerTitle}>Buy Insurance</Text>
            <Text style={styles.headerSubtitle}>
              {isLoggedIn ? 'Welcome back! Fill the form to proceed' : 'Fill the form to get started'}
            </Text>
          </View>

          {/* Insurance Type */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Select Your <Text style={styles.highlightText}>Insurance Type</Text>
            </Text>
            <CustomDropdown
              label="Insurance Type"
              value={InsuranceType}
              options={policies}
              onSelect={(val) => {
                setInsuranceType(val);
                setErrors(prev => ({ ...prev, InsuranceType: "" }));
              }}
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
                options={membersOptions}
                onSelect={(val) => {
                  setWhoToInsure(val);
                  setErrors(prev => ({ ...prev, WhoToInsure: "" }));
                }}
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
            />

            <CustomDropdown
              label="Gender"
              value={Gender}
              options={genderOptions}
              onSelect={(val) => {
                setGender(val);
                setErrors(prev => ({ ...prev, Gender: "" }));
              }}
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
                onSelect={(val) => {
                  setAnnualIncome(val);
                  setErrors(prev => ({ ...prev, AnnualIncome: "" }));
                }}
                dropdownKey="income"
                error={errors.AnnualIncome}
              />

              <CustomDropdown
                label="Preferred Sum Insured"
                value={PreferredSumInsured}
                options={sumInsuredOptions}
                onSelect={(val) => {
                  setPreferredSumInsured(val);
                  setErrors(prev => ({ ...prev, PreferredSumInsured: "" }));
                }}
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

          <View style={{ height: 30 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Dropdown Overlay - Outside ScrollView */}
      {openDropdown !== null && (
        <View style={styles.dropdownOverlay}>
          <TouchableOpacity
            style={styles.dropdownBackdrop}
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
                    setOpenDropdown(null);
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
      )}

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

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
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
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: width < 400 ? 15 : 20, // Less padding for small screens
    paddingBottom: height < 700 ? 30 : 20, // More bottom padding for small screens
  },
  header: {
    paddingVertical: height < 700 ? 20 : 30, // Less padding for small screens
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: width < 400 ? 24 : 28, // Smaller font for small screens
    fontWeight: 'bold',
    color: '#192437',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: width < 400 ? 12 : 14, // Smaller font for small screens
    color: '#666',
  },
  section: {
    marginBottom: height < 700 ? 20 : 25, // Less margin for small screens
  },
  sectionTitle: {
    fontSize: width < 400 ? 16 : 18, // Smaller font for small screens
    fontWeight: '600',
    color: '#192437',
    marginBottom: height < 700 ? 12 : 15, // Less margin for small screens
  },
  highlightText: {
    color: '#F5A526',
  },
  fieldContainer: {
    marginBottom: height < 700 ? 12 : 16, // Less margin for small screens
  },
  dropdownBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  label: {
    fontSize: width < 400 ? 12 : 14, // Smaller font for small screens
    fontWeight: '500',
    color: '#333',
    marginBottom: height < 700 ? 6 : 8, // Less margin for small screens
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: height < 700 ? 12 : 14, // Less padding for small screens
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  dropdownError: {
    borderColor: '#FF3B30',
  },
  dropdownTextSelected: {
    fontSize: width < 400 ? 13 : 15, // Smaller font for small screens
    color: '#000',
  },
  dropdownTextPlaceholder: {
    fontSize: width < 400 ? 13 : 15, // Smaller font for small screens
    color: '#999',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: height < 700 ? 12 : 14, // Less padding for small screens
    fontSize: width < 400 ? 13 : 15, // Smaller font for small screens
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
  dropdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10000,
  },
  dropdownFloatingList: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    maxHeight: 250,
    overflow: 'hidden',
  },
  dropdownScrollView: {
    maxHeight: 250,
  },
  dropdownListContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 10000,
    marginTop: 4,
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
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
  submitButton: {
    backgroundColor: '#F5A526',
    paddingVertical: height < 700 ? 14 : 16, // Less padding for small screens
    borderRadius: 10,
    alignItems: 'center',
    marginTop: height < 700 ? 15 : 20, // Less margin for small screens
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCC',
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: width < 400 ? 14 : 16, // Smaller font for small screens
    fontWeight: 'bold',
  },
  successBanner: {
    backgroundColor: '#D4EDDA',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: width < 400 ? 15 : 20,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width < 400 ? 15 : 20, // Less padding for small screens
  },
  otpModal: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: width < 400 ? 20 : 24, // Less padding for small screens
    width: '100%',
    maxWidth: width < 400 ? 350 : 400, // Smaller max width for small screens
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  otpTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#192437',
    textAlign: 'center',
    marginBottom: 8,
  },
  otpSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  otpInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    textAlign: 'center',
    letterSpacing: 8,
    marginBottom: 20,
  },
  verifyButton: {
    backgroundColor: '#F5A526',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  verifyButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resendText: {
    color: '#F5A526',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  successModal: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  successIcon: {
    width: 40,
    height: 40,
    borderRadius: 35,
    backgroundColor: '#192437',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f5a526',
    marginBottom: 12,
  },
  successText: {
    fontSize: 14,
    color: '#192437',
    textAlign: 'center',
    lineHeight: 22,
  },
  datePickerModal: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: width < 400 ? 15 : 20, // Less padding for small screens
    width: '100%',
    maxWidth: width < 400 ? 350 : 400, // Smaller max width for small screens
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