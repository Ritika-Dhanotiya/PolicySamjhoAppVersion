import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Modal,
  ActivityIndicator,
} from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from "../context/UserContext";
import { API_DASHBOARD } from "../config/api";
console.log('🔥🔥🔥 ServiceConsultationForm FILE LOADED 🔥🔥🔥');
const today = new Date();
today.setHours(0, 0, 0, 0);

const ServiceConsultationForm = ({ serviceType, policyType }) => {
  const { user, isLoggedIn } = useUser();

  const [isDisabled, setIsDisabled] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Date/Time Picker States
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());

  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    MobileNo: "",
    Date: "",
    Time: "",
    OTP: "",
  });

  const [errors, setErrors] = useState({
    Name: "",
    Email: "",
    MobileNo: "",
    Date: "",
    Time: "",
  });

  // Load user data
  useEffect(() => {
    if (isLoggedIn && user) {
      console.log('[ServiceConsultationForm] user data after login →', user);
      
      const userName = user?.Username || user?.UserName || user?.FullName || user?.fullName || user?.name || user?.Name || "";
      const userEmail = user?.Email || user?.email || "";
      const userMobile = user?.Mobile || user?.mobile || user?.MobileNo || user?.phone || "";
      
      console.log('[ServiceConsultationForm] Extracted mobile:', userMobile);
      
      setFormData(prev => ({
        ...prev,
        Name: userName,
        Email: userEmail,
        MobileNo: userMobile,
      }));
    }
  }, [isLoggedIn, user]);

  // Auto-hide success modal
  useEffect(() => {
    if (showSuccessModal) {
      const timer = setTimeout(() => {
        setShowSuccessModal(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessModal]);

  // Handle Date Change - COMPLETELY REWRITTEN
  const onDateChange = (event, date) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔥 DATE PICKER TRIGGERED 🔥');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Event:', event);
    console.log('Date:', date);
    console.log('Platform:', Platform.OS);
    
    // Android - close immediately
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    // User cancelled
    if (event?.type === 'dismissed') {
      console.log('❌ Picker dismissed');
      setShowDatePicker(false);
      return;
    }
    
    // Process selected date
    if (date && date instanceof Date && !isNaN(date.getTime())) {
      console.log('✅ Valid date received:', date.toString());
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formatted = `${year}-${month}-${day}`;
      
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      
      console.log('📅 Selected:', formatted);
      console.log('📅 Today:', todayStr);
      console.log('🎯 Is Today?:', formatted === todayStr);
      
      setSelectedDate(date);
      setFormData(prev => ({ ...prev, Date: formatted }));
      setErrors(prev => ({ ...prev, Date: "" }));
      
      if (Platform.OS === 'ios') {
        setShowDatePicker(false);
      }
      
      console.log('✅ Date updated successfully!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } else {
      console.log('❌ Invalid date object');
    }
  };

  // Handle Time Change
  const onTimeChange = (event, time) => {
    console.log('=== TIME PICKER EVENT ===');
    console.log('Event type:', event?.type);
    console.log('Time received:', time);
    
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    
    if (event?.type === 'dismissed') {
      setShowTimePicker(false);
      console.log('Time picker dismissed');
      return;
    }
    
    if (time && time instanceof Date && !isNaN(time)) {
      setSelectedTime(time);
      const hours = time.getHours().toString().padStart(2, '0');
      const minutes = time.getMinutes().toString().padStart(2, '0');
      const formattedTime = `${hours}:${minutes}`;
      
      console.log('[ServiceConsultationForm] Time formatted:', formattedTime);
      
      setFormData(prev => ({ ...prev, Time: formattedTime }));
      setErrors(prev => ({ ...prev, Time: "" }));
      
      if (Platform.OS === 'ios') {
        setShowTimePicker(false);
      }
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Real-time validation
    if (field === "Name") {
      if (value === "") {
        setErrors((prev) => ({ ...prev, Name: "Name is required" }));
      } else if (!/^[a-zA-Z\s]+$/.test(value)) {
        setErrors((prev) => ({ ...prev, Name: "Please enter valid full name" }));
      } else {
        setErrors((prev) => ({ ...prev, Name: "" }));
      }
    }

    if (field === "MobileNo") {
      if (value === "") {
        setErrors((prev) => ({ ...prev, MobileNo: "Mobile number is required" }));
      } else if (!/^[6-9]\d{0,9}$/.test(value)) {
        setErrors((prev) => ({ ...prev, MobileNo: "Please enter valid mobile number" }));
      } else if (value.length < 10) {
        setErrors((prev) => ({ ...prev, MobileNo: "Mobile number must be 10 digits" }));
      } else {
        setErrors((prev) => ({ ...prev, MobileNo: "" }));
      }
    }

    if (field === "Email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (value === "") {
        setErrors((prev) => ({ ...prev, Email: "Email is required" }));
      } else if (!emailRegex.test(value)) {
        setErrors((prev) => ({ ...prev, Email: "Please enter a valid email address" }));
      } else {
        setErrors((prev) => ({ ...prev, Email: "" }));
      }
    }
  };

  const validateForm = () => {
    let hasError = false;
    const newErrors = { Name: "", Email: "", MobileNo: "", Date: "", Time: "" };

    if (!formData.Name.trim()) {
      newErrors.Name = "Name is required";
      hasError = true;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.Name)) {
      newErrors.Name = "Please enter valid full name";
      hasError = true;
    }

    if (!formData.Email.trim()) {
      newErrors.Email = "Email is required";
      hasError = true;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.Email)) {
        newErrors.Email = "Please enter a valid email address";
        hasError = true;
      }
    }

    if (!formData.MobileNo.trim()) {
      newErrors.MobileNo = "Mobile number is required";
      hasError = true;
    } else {
      const mobileRegex = /^[6-9]\d{9}$/;
      if (!mobileRegex.test(formData.MobileNo)) {
        newErrors.MobileNo = "Please enter valid mobile number";
        hasError = true;
      }
    }

    if (!formData.Date) {
      newErrors.Date = "Date is required";
      hasError = true;
    }

    if (!formData.Time) {
      newErrors.Time = "Time is required";
      hasError = true;
    }

    setErrors(newErrors);
    return !hasError;
  };

  const validateDateTime = () => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 VALIDATION CHECK');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (!formData.Date) {
      console.log('❌ No date');
      setErrors(prev => ({ ...prev, Date: "Preference date is required" }));
      return false;
    }
    if (!formData.Time) {
      console.log('❌ No time');
      setErrors(prev => ({ ...prev, Time: "Preference time is required" }));
      return false;
    }

    console.log('Date:', formData.Date);
    console.log('Time:', formData.Time);

    const now = new Date();
    const [year, month, day] = formData.Date.split('-').map(Number);
    const [hours, minutes] = formData.Time.split(':').map(Number);

    const selectedDateTime = new Date(year, month - 1, day, hours, minutes, 0);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const selectedDateStart = new Date(year, month - 1, day, 0, 0, 0, 0);

    console.log('Selected DateTime:', selectedDateTime.toString());
    console.log('Today Start:', todayStart.toString());
    console.log('Is past date?:', selectedDateStart < todayStart);

    // Check past date
    if (selectedDateStart < todayStart) {
      console.log('❌ Past date');
      setErrors(prev => ({ ...prev, Date: "You cannot select a past date" }));
      return false;
    }

    // If today, check 30 min ahead
    if (selectedDateStart.getTime() === todayStart.getTime()) {
      const minAllowed = new Date(now.getTime() + 30 * 60000);
      console.log('Min allowed:', minAllowed.toString());
      
      if (selectedDateTime < minAllowed) {
        console.log('❌ Time not 30 min ahead');
        setErrors(prev => ({ 
          ...prev, 
          Time: "For today's date, time must be at least 30 minutes ahead" 
        }));
        return false;
      }
    }

    console.log('✅ Validation passed');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    setErrors(prev => ({ ...prev, Date: "", Time: "" }));
    return true;
  };

  const handleSubmit = async () => {
    console.log('[ServiceConsultationForm] handleSubmit -> formData:', formData);
    if (!validateForm()) return;
    if (!validateDateTime()) return;

    setIsDisabled(true);
    setErrorMessage("");

    const inquiryData = new FormData();
    inquiryData.append("Name", formData.Name);
    inquiryData.append("Email", formData.Email);
    inquiryData.append("PreferredDate", formData.Date);
    inquiryData.append("PreferredTime", formData.Time);
    inquiryData.append("MobileNo", formData.MobileNo);
    inquiryData.append("Status", "New");
    inquiryData.append("UserId", user?.UserId || user?.Id || user?.id || user?.userId || user?.UserID || "");
    inquiryData.append("InquiryType", serviceType || "Insurance Inquiries");
    inquiryData.append("PolicyType", policyType || "General");
    inquiryData.append("IsLoggedIn", String(isLoggedIn));
    inquiryData.append("Otp", formData.OTP);

    try {
      const token = await AsyncStorage.getItem('token');
      const headers = {
        "Content-Type": "multipart/form-data",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      
      console.log('[ServiceConsultationForm] Submitting with date:', formData.Date, 'time:', formData.Time);
      
      const response = await axios.post(`${API_DASHBOARD}AddNewInquiries`, inquiryData, { headers });

      if (response.status === 200) {
        setShowSuccessModal(true);
        setFormData({
          Name: "",
          Email: "",
          MobileNo: "",
          Date: "",
          Time: "",
          OTP: "",
        });
        setShowOtpModal(false);
        setErrors({ Name: "", Email: "", MobileNo: "", Date: "", Time: "" });
      } else if (response.status === 202) {
        setShowOtpModal(true);
        setSuccessMessage(response.data.message);
        setTimeout(() => setSuccessMessage(""), 2000);
      } else {
        setErrorMessage(response.data?.message || "Something went wrong");
        setTimeout(() => setErrorMessage(""), 3000);
      }
    } catch (error) {
      console.error('[ServiceConsultationForm] Submit error:', error);
      setErrorMessage("Something went wrong. Please try again.");
      setTimeout(() => setErrorMessage(""), 3000);
    } finally {
      setIsDisabled(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!formData.OTP || formData.OTP.length !== 6) {
      setErrorMessage("Please enter valid 6-digit OTP");
      setTimeout(() => setErrorMessage(""), 3000);
      return;
    }
    handleSubmit();
  };

  const handleResendOTP = () => {
    setFormData((prev) => ({ ...prev, OTP: "" }));
    handleSubmit();
  };

  return (

    <View style={styles.container}>
      <View style={styles.formCard}>
      
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Get a Free</Text>
          <Text style={styles.headerSubtitle}>
            {policyType || "Insurance"} Consultation
          </Text>
        </View>

        {/* Full Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={[styles.input, isLoggedIn && styles.inputDisabled]}
            placeholder="Enter your full name"
            placeholderTextColor="#999"
            value={formData.Name}
            onChangeText={(text) => handleInputChange("Name", text)}
            editable={!isLoggedIn}
          />
          {errors.Name ? <Text style={styles.errorText}>{errors.Name}</Text> : null}
        </View>

        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={[styles.input, isLoggedIn && styles.inputDisabled]}
            placeholder="Enter your email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.Email}
            onChangeText={(text) => handleInputChange("Email", text)}
            editable={!isLoggedIn}
          />
          {errors.Email ? <Text style={styles.errorText}>{errors.Email}</Text> : null}
        </View>

        {/* Mobile */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mobile No.</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your mobile number"
            placeholderTextColor="#999"
            keyboardType="number-pad"
            maxLength={10}
            value={formData.MobileNo}
            onChangeText={(text) => {
              const numericText = text.replace(/[^0-9]/g, '');
              handleInputChange("MobileNo", numericText);
            }}
            editable={true}
          />
          {errors.MobileNo ? <Text style={styles.errorText}>{errors.MobileNo}</Text> : null}
        </View>

        {/* Date Picker */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Select Preference Date</Text>
          <TouchableOpacity
            style={styles.input}
            activeOpacity={0.7}
            onPress={() => {
              console.log('🔴🔴🔴 DATE BUTTON CLICKED 🔴🔴🔴');
              console.log('Current date:', formData.Date);
              setShowDatePicker(true);
              console.log('showDatePicker set to TRUE');
            }}
          >
            <Text style={formData.Date ? styles.selectedText : styles.placeholderText}>
              {formData.Date || "Select Date"}
            </Text>
          </TouchableOpacity>
          {errors.Date ? <Text style={styles.errorText}>{errors.Date}</Text> : null}
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={today}
            onChange={onDateChange}
          />
        )}

        {/* Time Picker */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Select Preference Time</Text>
          <TouchableOpacity
            style={styles.input}
            activeOpacity={0.7}
            onPress={() => {
              console.log('🔴🔴🔴 TIME BUTTON CLICKED 🔴🔴🔴');
              setShowTimePicker(true);
            }}
          >
            <Text style={formData.Time ? styles.selectedText : styles.placeholderText}>
              {formData.Time || "Select Time"}
            </Text>
          </TouchableOpacity>
          {errors.Time ? <Text style={styles.errorText}>{errors.Time}</Text> : null}
        </View>

        {showTimePicker && (
          <DateTimePicker
            value={selectedTime}
            mode="time"
            is24Hour={true}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeChange}
          />
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isDisabled && styles.submitButtonDisabled]}
          activeOpacity={0.8}
          onPress={handleSubmit}
          disabled={isDisabled}
        >
          {isDisabled ? (
            <ActivityIndicator color="#192437" />
          ) : (
            <Text style={styles.submitButtonText}>SUBMIT</Text>
          )}
        </TouchableOpacity>

        {errorMessage ? <Text style={styles.errorMessage}>{errorMessage}</Text> : null}
      </View>

      {/* OTP Modal */}
      <Modal visible={showOtpModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.otpModal}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowOtpModal(false)}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>

            <Text style={styles.otpHeading}>Enter OTP</Text>

            <TextInput
              style={styles.otpInput}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={6}
              value={formData.OTP}
              onChangeText={(text) => handleInputChange("OTP", text)}
            />

            <TouchableOpacity style={styles.verifyButton} onPress={handleVerifyOTP}>
              <Text style={styles.verifyButtonText}>Verify OTP</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleResendOTP}>
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>

            {successMessage ? (
              <Text style={styles.successText}>{successMessage}</Text>
            ) : null}
            
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>

            <View style={styles.successIcon}>
              <Text style={styles.checkMark}>✓</Text>
            </View>

            <Text style={styles.successTitle}>Success!</Text>
            <Text style={styles.successMessage}>
              Inquiry added successfully{"\n"}Our expert will call you soon.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    marginBottom: 20,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#192437",
  },
  headerSubtitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#F5A526",
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#192437",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#192437",
    borderWidth: 1,
    borderColor: "#ddd",
    justifyContent: "center",
  },
  inputDisabled: {
    backgroundColor: "#e0e0e0",
  },
  placeholderText: {
    color: "#999",
    fontSize: 16,
  },
  selectedText: {
    color: "#192437",
    fontSize: 16,
  },
  errorText: {
    color: "#FF5252",
    fontSize: 12,
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: "#F5A526",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#192437",
    fontSize: 18,
    fontWeight: "800",
  },
  errorMessage: {
    color: "#FF5252",
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  otpModal: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 30,
    width: "85%",
    alignItems: "center",
  },
  successModal: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 30,
    width: "85%",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 15,
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 32,
    color: "#666",
    fontWeight: "300",
  },
  otpHeading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#192437",
    marginBottom: 20,
  },
  otpInput: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 20,
    width: "100%",
    textAlign: "center",
    letterSpacing: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 20,
  },
  verifyButton: {
    backgroundColor: "#F5A526",
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginBottom: 15,
  },
  verifyButtonText: {
    color: "#192437",
    fontSize: 16,
    fontWeight: "700",
  },
  resendText: {
    color: "#F5A526",
    fontSize: 14,
    fontWeight: "600",
  },
  successText: {
    color: "#4CAF50",
    marginTop: 10,
    fontSize: 14,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  checkMark: {
    fontSize: 48,
    color: "#fff",
    fontWeight: "700",
  },
  successTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#192437",
    marginBottom: 10,
  },
  successMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
});

export default ServiceConsultationForm;