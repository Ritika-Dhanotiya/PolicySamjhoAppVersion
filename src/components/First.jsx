import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const First = ({ navigation }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef(null);

  const handlePress = () => {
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
      navigation.navigate('Second');
    });
  };

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      navigation.navigate('Second');
    }, 2000);

    return () => clearTimeout(timerRef.current);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#192437" barStyle="light-content" />
      <TouchableOpacity 
        style={styles.touchableContainer} 
        onPress={handlePress} 
        activeOpacity={1}
      >
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: scaleAnim }] }]}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#192437',
  },
  touchableContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.7,     
    height: height * 0.4,   
    alignSelf: 'center',
  },
});

export default First;
