import React from 'react';
import {Text , View , Image , StatusBar  , StyleSheet, Dimensions , TouchableOpacity} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
const {width,height} = Dimensions.get('window');
import {Search , Bell} from 'lucide-react-native';

const Header = () => {
    return(
            <SafeAreaView style={styles.container}>
              <StatusBar backgroundColor="white" barStyle="dark-content" />
        
              {/* Fixed Header */}
              <View style={styles.header}>
                <Image
                  source={require('../assets/policySamjhoBlackLogo.png')}
                  style={styles.logo}
                />
                <View style={styles.iconContainer}>
                  <TouchableOpacity style={styles.iconButton}>
                    <Search size={24} color="black" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconButton}>
                    <Bell size={24} color="black" />
                  </TouchableOpacity>
                </View>
              </View>
              </SafeAreaView>

        
        
    )
}

const styles = StyleSheet.create({
  container: { backgroundColor: 'white' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: height < 700 ? height * 0.06 : height * 0.06, 
    paddingHorizontal: width < 400 ? 15 : 20, 
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  logo: { 
    height: height < 700 ? height * 0.06 : height * 0.08, 
    width: width < 400 ? width * 0.3 : width * 0.35, 
    resizeMode: 'contain' 
  },
  iconContainer: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { 
    marginLeft: width < 400 ? 10 : 15, 
    padding: width < 400 ? 3 : 5 
  },
});
export default Header;