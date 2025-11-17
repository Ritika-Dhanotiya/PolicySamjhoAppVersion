// BottomNavigation.js
import React, { useEffect, useRef } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  Animated,
  StyleSheet,
  Platform,
  Text,
  Dimensions,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Wallet, PlayCircle, Grid, Star, ShoppingBag } from "lucide-react-native";

const { width } = Dimensions.get('window');

const FOCUS_COLOR = "#F5A526"; 
const INACTIVE_COLOR = "#222"; 

const BottomNavigation = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.06,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1.0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scale]);

  const routes = ["Locker", "Play", "Home", "Buy", "Service"];

  // ✅ Display name function - label ko chhota karne ke liye
  const getDisplayName = (name) => {
    if (name === "Buy") return "Buy";
    // if (name === "Categories") return "Category";
    return name;
  };

  // ✅ Actual navigation name - screen ke liye
  const getNavigationName = (name) => {
    if (name === "Buy") return "BuyPolicies";
    return name;
  };

  return (
    <View style={styles.container}>
      {routes.map((name) => {
        const navName = getNavigationName(name);
        const isFocused = route.name === navName;

        // Get icon component
        let IconComp = null;
        let isHomeIcon = false;
        
        if (name === "Locker") IconComp = Wallet;
        if (name === "Play") IconComp = PlayCircle;
        if (name === "Home") {
          isHomeIcon = true;
        }
        if (name === "Buy") IconComp = ShoppingBag;
        // if (name === "Categories") IconComp = Grid;
        if (name === "Service") IconComp = Star;

        // ✅ Active tab gets the big centered button with animation
        if (isFocused) {
          return (
            <View key={name} style={styles.centerWrapper}>
              <Animated.View style={[{ transform: [{ scale: scale }] }]}>
                <TouchableOpacity
                  onPress={() => navigation.navigate(navName)}
                  activeOpacity={0.9}
                  style={styles.centerButton}
                >
                  {isHomeIcon ? (
                    <Image
                      source={require("../assets/Umbrella.png")}
                      style={styles.centerIcon}
                      resizeMode="contain"
                    />
                  ) : (
                    IconComp && (
                      <IconComp
                        size={25}
                        color="#fff"
                      />
                    )
                  )}
                </TouchableOpacity>
              </Animated.View>
              <Text
                style={[
                  styles.label,
                  {
                    marginTop: 6,
                    fontWeight: "600",
                    color: FOCUS_COLOR,
                  },
                ]}
              >
                {getDisplayName(name)}
              </Text>
            </View>
          );
        }

        // ✅ Inactive tabs remain small
        return (
          <TouchableOpacity
            key={name}
            style={styles.tabButton}
            onPress={() => {
              if (route.name !== navName) {
                navigation.navigate(navName);
              }
            }}
            activeOpacity={0.7}
          >
            {isHomeIcon ? (
              <Image
                source={require("../assets/Umbrella.png")}
                style={[styles.smallIcon, { tintColor: INACTIVE_COLOR }]}
                resizeMode="contain"
              />
            ) : (
              IconComp && (
                <IconComp
                  size={20}
                  color={INACTIVE_COLOR}
                />
              )
            )}
            <Text
              style={[
                styles.label,
                {
                  color: INACTIVE_COLOR,
                  fontWeight: "400",
                },
              ]}
            >
              {getDisplayName(name)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    height: width < 400 ? 70 : 78,
    paddingHorizontal: width < 400 ? 6 : 8, // Less padding for small screens
    paddingTop: width < 400 ? 6 : 8,
    backgroundColor: "#fff",
    alignItems: "flex-end",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: width < 400 ? 4 : 6,
  },
  label: {
    fontSize: width < 400 ? 9 : 10, 
    marginTop: 2,
  },
  centerWrapper: {
    width: width < 400 ? 70 : 80, 
    alignItems: "center",
    justifyContent: "flex-start",
    marginTop: width < 400 ? -24 : -28,
  },
  centerButton: {
    width: width < 400 ? 60 : 72, 
    height: width < 400 ? 60 : 72,
    borderRadius: width < 400 ? 30 : 36,
    backgroundColor: FOCUS_COLOR,
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#F5A526",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  centerIcon: {
    width: width < 400 ? 28 : 34, // Smaller center icon for small screens
    height: width < 400 ? 28 : 34,
    tintColor: "#fff",
  },
  smallIcon: {
    width: width < 400 ? 20 : 24, // Smaller small icons for small screens
    height: width < 400 ? 20 : 24,
  },
});

export default BottomNavigation;