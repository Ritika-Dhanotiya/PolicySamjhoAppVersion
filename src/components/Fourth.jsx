import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  Image,
  StyleSheet, 
  TouchableOpacity, 
  StatusBar,
  Dimensions,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const Fourth = ({ navigation }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef(null);

  const handleNext = () => {
    // Cancel auto navigation if pressed
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Scale animation feedback
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.navigate('Login');
    });
  };

  // Auto navigation after 3 seconds
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      navigation.navigate('Login');
    }, 3000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      
      {/* Header Logo */}
      <View style={styles.header}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.headerLogo}
          resizeMode="stretch"
        />
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.illustrationContainer}>
          <Image
            source={require('../assets/thirdPage.png')}
            style={styles.mainImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            Research, Compare, and {'\n'}
            <Text style={styles.titleHighlight}>Make Confident Choices</Text>
          </Text>
          
          <Text style={styles.description}>
            Your go-to platform for all things insurance in India. Whether it's buying or renewing, we provide the clarity you need to make smart decisions
          </Text>
        </View>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        {/* Navigation Dots */}
        <View style={styles.dotsContainer}>
          <View style={[styles.dot, styles.inactiveDot]} />
          <View style={[styles.dot, styles.inactiveDot]} />
          <View style={[styles.dot, styles.activeDot]} />
        </View>

        {/* Navigation Arrow Button */}
        <TouchableOpacity activeOpacity={0.8} onPress={handleNext}>
          <Animated.View style={[styles.navArrow, { transform: [{ scale: scaleAnim }] }]}>
            <ChevronRight size={22} color="#F5A526" strokeWidth={3} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#192437',
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerLogo: {
    width: width * 0.7,
    height: height * 0.11,
    maxWidth: 200,
    maxHeight: 80,
    marginTop: 10,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  illustrationContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  mainImage: {
    width: width * 0.7,
    height: width * 0.7,
    maxWidth: 280,
    maxHeight: 280,
    marginBottom: 30,
  },
  textContainer: {
    alignItems: 'flex-start',
    width: '100%',
  },
  title: {
    fontSize: width < 375 ? 20 : 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'left',
    lineHeight: width < 375 ? 26 : 28,
  },
  titleHighlight: {
    color: '#F5A526',
    fontSize: width < 375 ? 20 : 22,
    fontWeight: 'bold',
  },
  description: {
    fontSize: width < 375 ? 14 : 16,
    color: '#B0B0B0',
    textAlign: 'left',
    marginTop: 20,
    lineHeight: width < 375 ? 20 : 22,
  },
  bottomNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    paddingBottom: height > 700 ? 50 : 30,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: 8,
    width: 24,
    borderRadius: 4,
    marginRight: 8,
  },
  activeDot: {
    backgroundColor: '#F5A526',
  },
  inactiveDot: {
    backgroundColor: '#ffffff',
    opacity: 0.5,
  },
  navArrow: {
    width: 50,
    height: 50,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default Fourth;
