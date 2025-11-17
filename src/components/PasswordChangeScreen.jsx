import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TouchableOpacity,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const PasswordChangeScreen = ({ navigation }) => {

  // Handle back to login
  const handleBackToLogin = () => {
    navigation.navigate('Login'); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      
      {/* Top Section with Header - 50% of screen height */}
      <View style={styles.headerSection}>
        {/* Success Icon with Circles */}
        <View style={styles.iconContainer}>
          <View style={styles.outerCircle}>
            <View style={styles.middleCircle}>
              <View style={styles.innerCircle}>
                <Check size={32} color="white" strokeWidth={3} />
              </View>
            </View>
          </View>
        </View>

        {/* Success Text */}
        <View style={styles.textContainer}>
          <Text style={styles.headerText}>
            Password <Text style={styles.headerAccentText}>Changed!</Text>
          </Text>
          
          <Text style={styles.subText}>
            Your password has been changed{'\n'}
            successfully.
          </Text>
        </View>
      </View>

      {/* White Card - 50% of screen height */}
      <View style={styles.formSection}>
        <View style={styles.formCard}>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={handleBackToLogin}
          >
            <Text style={styles.loginButtonText}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerSection: {
    backgroundColor: '#192437',
    height: height * 0.5, // 50% of screen height
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: height * 0.06,
  },
  outerCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
  },
  headerText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
  },
  headerAccentText: {
    fontSize: width > 375 ? 28 : 24,
    fontWeight: 'bold',
    color: '#F5A526',
  },
  subText: {
    fontSize: width > 375 ? 16 : 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: width > 375 ? 24 : 20,
    textAlign: 'center',
  },
  formSection: {
    height: height * 0.5, // 50% of screen height
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'white',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    paddingVertical: height * 0.05,
    paddingHorizontal: 30,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginTop: -300,
  },
  loginButton: {
    backgroundColor: '#F5A526',
    borderRadius: 8,
    paddingVertical: height * 0.03,
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: width > 375 ? 18 : 16,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default PasswordChangeScreen;