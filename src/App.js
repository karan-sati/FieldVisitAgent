import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {VisitsProvider} from './context/VisitsContext';
import TodayVisitsScreen from './screens/TodayVisitsScreen';
import AddVisitScreen from './screens/AddVisitScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <VisitsProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F7F2" />
        <NavigationContainer>
          <Stack.Navigator screenOptions={{headerShown: false}}>
            <Stack.Screen name="TodayVisits" component={TodayVisitsScreen} />
            <Stack.Screen name="AddVisit" component={AddVisitScreen} options={{animation: 'slide_from_right'}} />
          </Stack.Navigator>
        </NavigationContainer>
      </VisitsProvider>
    </SafeAreaProvider>
  );
}
