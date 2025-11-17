import React from 'react';
import {Text , View ,StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavigation from './BottomNavigation';
import Header from '../components/Header';
const Categories= () => {
    return(
        <SafeAreaView style={styles.container}>
            <Header />
            <View style={styles. textContainer}>
                <Text style={styles.heading}>Categories</Text>
            </View>
            <BottomNavigation />
        </SafeAreaView>
        
    )
}
const styles = StyleSheet.create(
    {
        container:{
            flex:1,
             justifyContent:'space-between',
        },
        textContainer:{
            flex:1,
            justifyContent:'center',
            alignItems:'center'

        },
        heading:{
            fontSize:30,
            fontWeight:'bold',
            color:'#F5A526',
        }
    }
)
export default Categories;