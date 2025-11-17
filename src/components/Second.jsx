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

const Second = ({ navigation }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef(null);

  const handleNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);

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
      navigation.navigate('Third');
    });
  };

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      navigation.navigate('Third');
    }, 3000);

    return () => clearTimeout(timerRef.current);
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
            source={require('../assets/page1.png')}
            style={styles.mainImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            One Platform To Understand{'\n'}
            <Text style={styles.titleHighlight}>All Insurance In India</Text>
          </Text>
          
          <Text style={styles.description}>
            Whether buying or renewing, our platform ensures you are never in the dark again
          </Text>
        </View>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <View style={styles.dotsContainer}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={[styles.dot, styles.inactiveDot]} />
          <View style={[styles.dot, styles.inactiveDot]} />
        </View>

        <TouchableOpacity style={styles.navArrow} onPress={handleNext}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <ChevronRight size={20} color="#F5A526" strokeWidth={3} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#192437' },
  header: { alignItems: 'center', paddingTop: 40, paddingBottom: 20 },
  headerLogo: { width: width * 0.7, height: height * 0.11, maxWidth: 200, maxHeight: 80, marginTop:10 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  illustrationContainer: { marginBottom: 40, alignItems: 'center' },
  mainImage: { width: width * 0.7, height: width * 0.7, maxWidth: 280, maxHeight: 280, marginBottom: 30 },
  textContainer: { alignItems: 'flex-start', width: '100%' },
  title: { fontSize: width < 375 ? 20 : 22, fontWeight: 'bold', color: '#FFFFFF', lineHeight: 28 },
  titleHighlight: { color: '#F5A526', fontSize: width < 375 ? 20 : 22, fontWeight: 'bold' },
  description: { fontSize: width < 375 ? 14 : 16, color: '#B0B0B0', marginTop: 24, lineHeight: 22 },
  bottomNavigation: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 30, paddingBottom: height > 700 ? 50 : 30 },
  dotsContainer: { flexDirection: 'row' },
  dot: { height: 8, marginRight: 8, borderRadius: 4 },
  activeDot: { backgroundColor: '#F5A526', width: 24 },
  inactiveDot: { backgroundColor: '#ffffff', width: 24 },
  navArrow: { width: 50, height: 50, backgroundColor: '#FFFFFF', borderRadius: 8, justifyContent: 'center', alignItems: 'center' }
});

export default Second;
