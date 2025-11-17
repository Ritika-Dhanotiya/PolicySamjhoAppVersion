import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import styles from "./LockerStyles";

export default function InfoScreen({ isAppLoggedIn, onContinue }) {
  return (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.infoContainer}>
        <Text style={styles.title}>Why Policy Locker?</Text>

        <View style={styles.benefitItem}>
          <Text style={styles.benefitTitle}>🔒 Secure Storage</Text>
          <Text style={styles.benefitText}>
            Keep all your insurance policies safe and secure in one place
          </Text>
        </View>

        <View style={styles.benefitItem}>
          <Text style={styles.benefitTitle}>📱 Easy Access</Text>
          <Text style={styles.benefitText}>
            Access your policies anytime, anywhere with just a few taps
          </Text>
        </View>

        <View style={styles.benefitItem}>
          <Text style={styles.benefitTitle}>🔔 Renewal Reminders</Text>
          <Text style={styles.benefitText}>
            Never miss a renewal date with automatic notifications
          </Text>
        </View>

        <View style={styles.benefitItem}>
          <Text style={styles.benefitTitle}>📄 Digital Copies</Text>
          <Text style={styles.benefitText}>
            Upload and store digital copies of your policy documents
          </Text>
        </View>

        {!isAppLoggedIn ? (
          <TouchableOpacity
            style={styles.nextButton}
            onPress={onContinue}
          >
            <Text style={styles.nextButtonText}>Continue to Login</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <TouchableOpacity style={styles.nextButton} onPress={onContinue}>
              <Text style={styles.nextButtonText}>My Locker</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

