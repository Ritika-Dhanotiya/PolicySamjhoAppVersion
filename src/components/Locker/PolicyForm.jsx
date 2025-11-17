import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from "react-native";
import { pick, types, isCancel } from "@react-native-documents/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import styles from "./LockerStyles";
import { Calendar } from 'lucide-react-native';

export default function PolicyForm({
  currentStep,
  policyData,
  showWhosePolicyDropdown,
  showPolicyTypeDropdown,
  message,
  messageType,
  setPolicyData,
  setShowWhosePolicyDropdown,
  setShowPolicyTypeDropdown,
  handlePolicyNumberChange,
  handleRenewalDateChange,
  onSubmit,
  setCurrentStep,
  onViewSaved,
  UserId
}) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [localMessage, setLocalMessage] = useState("");
  const [localMessageType, setLocalMessageType] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({
    policyNumber: '',
    renewalDate: '',
    whosePolicy: '',
    policyType: '',
    document: ''
  });

  // Real-time validation functions
  const validatePolicyNumber = (text) => {
    if (!text.trim()) {
      return 'Policy number is required';
    }
    if (text.trim().length < 3) {
      return 'Policy number must be at least 3 characters';
    }
    return '';
  };

  const validateRenewalDate = (date) => {
    if (!date) {
      return 'Renewal date is required';
    }
    // Check if date is in future
    const today = new Date();
    const [day, month, year] = date.split('/').map(Number);
    const selectedDate = new Date(year, month - 1, day);
    if (selectedDate <= today) {
      return 'Renewal date must be in the future';
    }
    return '';
  };

  const validateDropdown = (value, fieldName) => {
    if (!value) {
      return `${fieldName} is required`;
    }
    return '';
  };

  const validateDocument = (doc) => {
    if (!doc) {
      return 'Policy document is required';
    }
    return '';
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const day = selectedDate.getDate().toString().padStart(2, '0');
      const month = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
      const year = selectedDate.getFullYear();
      const formattedDate = `${day}/${month}/${year}`;
      handleRenewalDateChange(formattedDate);
      
      // Real-time validation
      const error = validateRenewalDate(formattedDate);
      setErrors(prev => ({ ...prev, renewalDate: error }));
    }
  };

  const handleFilePick = async () => {
    try {
      const [file] = await pick({ type: [types.pdf, types.images] });
      console.log("Selected file:", file);
      setPolicyData((prev) => ({ ...prev, document: file }));
      
      // Real-time validation
      const error = validateDocument(file);
      setErrors(prev => ({ ...prev, document: error }));
      
      setLocalMessage("File selected successfully!");
      setLocalMessageType("success");
      setTimeout(() => {
        setLocalMessage("");
      }, 2000);
    } catch (err) {
      if (!isCancel(err)) {
        console.warn("File picker error:", err);
        setLocalMessage("Error selecting file");
        setLocalMessageType("error");
      }
    }
  };

  const handleSubmit = async () => {
    if (!UserId) {
      setLocalMessage("User ID not found. Please login again.");
      setLocalMessageType("error");
      return;
    }
    if (!policyData.whosePolicy || !policyData.policyType || !policyData.policyNumber || !policyData.renewalDate || !policyData.document) {
      setLocalMessage("Please fill all fields and upload a document.");
      setLocalMessageType("error");
      return;
    }
    try {
      setIsUploading(true);
      setLocalMessage("Uploading policy...");
      setLocalMessageType("info");
      console.log('=== Form: submitting via parent onSubmit ===');
      const result = await onSubmit();
      if (result === true) {
        setLocalMessage("Policy added successfully! ✓");
        setLocalMessageType("success");
      }
    } catch (e) {
      console.log('=== Form: onSubmit error ===', e?.message);
      setLocalMessage("An error occurred while adding the policy.");
      setLocalMessageType("error");
      try { Alert.alert('Error', e?.message || 'An error occurred while adding the policy.'); } catch (_) {}
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ScrollView style={styles.scrollContainer} keyboardShouldPersistTaps="always">
      <View style={styles.formContainer}>
        {/* Step indicator removed */}
        <View style={styles.formCardBlue}>
          <Text style={styles.formTitle}>Enter Your Policy Details</Text>

          {/* Whose Policy */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Whose Policy</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setShowWhosePolicyDropdown(!showWhosePolicyDropdown);
                setShowPolicyTypeDropdown(false);
              }}
              disabled={isUploading}
            >
              <Text style={styles.dropdownText}>{policyData.whosePolicy || 'Select'}</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
            {showWhosePolicyDropdown && (
              <View style={styles.dropdownMenu}>
                {['Self', 'Spouse', 'Child', 'Parent'].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.dropdownOption}
                    onPress={() => {
                      setPolicyData((prev) => ({ ...prev, whosePolicy: option }));
                      setShowWhosePolicyDropdown(false);
                      // Real-time validation
                      const error = validateDropdown(option, 'Whose Policy');
                      setErrors(prev => ({ ...prev, whosePolicy: error }));
                    }}
                  >
                    <Text style={styles.dropdownOptionText}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {errors.whosePolicy ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errors.whosePolicy}</Text>
              </View>
            ) : null}
          </View>

          {/* Policy Type */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Policy Type</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setShowPolicyTypeDropdown(!showPolicyTypeDropdown);
                setShowWhosePolicyDropdown(false);
              }}
              disabled={isUploading}
            >
              <Text style={styles.dropdownText}>{policyData.policyType || 'Select'}</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
            {showPolicyTypeDropdown && (
              <View style={styles.dropdownMenu}>
                {['Health Insurance','Life Insurance','Motor Insurance','Travel Insurance'].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.dropdownOption}
                    onPress={() => {
                      setPolicyData((prev) => ({ ...prev, policyType: option }));
                      setShowPolicyTypeDropdown(false);
                      // Real-time validation
                      const error = validateDropdown(option, 'Policy Type');
                      setErrors(prev => ({ ...prev, policyType: error }));
                    }}
                  >
                    <Text style={styles.dropdownOptionText}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {errors.policyType ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errors.policyType}</Text>
              </View>
            ) : null}
          </View>

          {/* Policy Number */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Policy Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter policy number"
              value={policyData.policyNumber}
              onChangeText={(text) => {
                handlePolicyNumberChange(text);
                // Real-time validation
                const error = validatePolicyNumber(text);
                setErrors(prev => ({ ...prev, policyNumber: error }));
              }}
              autoCapitalize="characters"
              editable={!isUploading}
            />
            {errors.policyNumber ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errors.policyNumber}</Text>
              </View>
            ) : null}
          </View>

          {/* Renewal Date */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Next Renewal Date</Text>
            <TouchableOpacity 
              style={styles.dropdown} 
              onPress={() => setShowDatePicker(true)}
              disabled={isUploading}
            >
              <Text style={styles.dropdownText}>{policyData.renewalDate || 'dd/mm/yyyy'}</Text>
              <Text style={styles.dropdownArrow}><Calendar /></Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker 
                value={new Date()} 
                mode="date" 
                display="default" 
                onChange={onDateChange}
                minimumDate={new Date()} 
              />
            )}
            {errors.renewalDate ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errors.renewalDate}</Text>
              </View>
            ) : null}
          </View>

          {/* Upload Document */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Upload Policy Document</Text>
            <TouchableOpacity 
              style={styles.uploadButton} 
              onPress={handleFilePick}
              disabled={isUploading}
            >
              <Text style={styles.uploadButtonText}>Choose File</Text>
              <Text style={styles.uploadFileText}>
                {policyData.document?.name || 'No file chosen'}
              </Text>
            </TouchableOpacity>
            {policyData.document && (
              <Text style={{ fontSize: 12, color: '#666', marginTop: 5 }}>
                Size: {(policyData.document.size / 1024).toFixed(2)} KB
              </Text>
            )}
            {errors.document ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errors.document}</Text>
              </View>
            ) : null}
          </View>

          {/* Messages */}
          {localMessage ? (
            <View>
              <Text
                style={{
                  textAlign: 'center',
                  color: localMessageType === 'success' ? '#4CAF50' : localMessageType === 'error' ? '#D32F2F' : '#4CAF50',
                  fontSize: 14,
                  fontWeight: '500',
                }}
              >
                {localMessage}
              </Text>
            </View>
          ) : null}

          {/* Buttons */}
          <TouchableOpacity 
            style={[styles.submitButton, isUploading && { opacity: 0.6 }]} 
            onPress={handleSubmit}
            disabled={isUploading}
          >
            <Text style={styles.submitButtonText}>
              {isUploading ? 'Uploading...' : 'Save Policy'}
            </Text>
          </TouchableOpacity>
{/* 
          <TouchableOpacity 
            style={[styles.submitButton, { backgroundColor: '#2CA2FB', marginTop: 15 }, isUploading && { opacity: 0.6 }]} 
            onPress={onViewSaved}
            disabled={isUploading}
          >
            <Text style={styles.submitButtonText}>View Saved Policies</Text>
          </TouchableOpacity> */}

        </View>

        <TouchableOpacity onPress={setCurrentStep} disabled={isUploading}>
          <Text style={styles.backText}>← Back to Info</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}