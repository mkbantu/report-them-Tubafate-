import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Text } from "react-native";

import HomeScreen            from "./src/screens/HomeScreen";
import FeedScreen            from "./src/screens/FeedScreen";
import ReportScreen          from "./src/screens/ReportScreen";
import ScammerProfileScreen  from "./src/screens/ScammerProfileScreen";
import { colors }            from "./src/lib/colors";

/* ── Stack navigator wrapping Feed so Profile can push on top ── */
const FeedStack = createNativeStackNavigator();
function FeedStackNavigator() {
  return (
    <FeedStack.Navigator screenOptions={{ headerShown: false }}>
      <FeedStack.Screen name="FeedList"        component={FeedScreen} />
      <FeedStack.Screen name="ScammerProfile"  component={ScammerProfileScreen} />
    </FeedStack.Navigator>
  );
}

/* ── Stack navigator wrapping Home so it can also navigate to Profile ── */
const HomeStack = createNativeStackNavigator();
function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain"       component={HomeScreen} />
      <HomeStack.Screen name="Feed"           component={FeedStackNavigator} />
      <HomeStack.Screen name="Report"         component={ReportScreen} />
      <HomeStack.Screen name="ScammerProfile" component={ScammerProfileScreen} />
    </HomeStack.Navigator>
  );
}

/* ── Bottom tab navigator ── */
const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor:   colors.primary,
            tabBarInactiveTintColor: "#9CA3AF",
            tabBarStyle: {
              backgroundColor: "#fff",
              borderTopColor: "#E5E7EB",
              paddingBottom: 4,
              height: 60,
            },
            tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
            tabBarIcon: ({ focused, color }) => {
              const icons: Record<string, string> = {
                Home:   focused ? "🏠" : "🏠",
                Browse: focused ? "🔍" : "🔍",
                Report: focused ? "📝" : "📝",
              };
              return <Text style={{ fontSize: 20 }}>{icons[route.name] ?? "❓"}</Text>;
            },
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeStackNavigator}
            options={{ tabBarLabel: "Ahabanza / Home" }}
          />
          <Tab.Screen
            name="Browse"
            component={FeedStackNavigator}
            options={{ tabBarLabel: "Birase / Feed" }}
          />
          <Tab.Screen
            name="Report"
            component={ReportScreen}
            options={{ tabBarLabel: "Raporo / Report" }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
