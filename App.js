import { StyleSheet, Text, View } from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import { Alert } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Button } from 'react-native';

import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
});

function Inicial({ navigation }) {

  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(false);

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      Alert.alert("TOKEN EXPO ==> ", token);
      setExpoPushToken(token);
    });

    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      setNotification(notification);
    });

    responseListener.current =
    Notifications.addNotificationResponseReceivedListener((response) => {
      console.log("Usuário clicou na notificação:", response);
    });

    return () => {
      Notifications.removeNotificationSubscription(notificationListener.current);
      Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Expo Push Token:</Text>
      <Text>{expoPushToken}</Text>

      <Button 
        title="Enviar notificação local" 
        onPress={async () => {
          await Notifications.scheduleNotificationAsync({
            content: { 
              title: "Olá Sofia Laura e Rogério Lucas👋", 
              body: "Essa é uma notificação local programada!",
            },
            trigger: { seconds: 4 },
          });
        }}
      />

      <Text style={{ marginTop: 20 }}>
        Última notificação:{" "}
        {notification ? notification.request.content.body : "Nenhuma ainda"}
      </Text>
    </View>
  );
}

async function registerForPushNotificationsAsync() {
  let token;

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Permissão negada!");
      return;
    }

    token = (await Notifications.getExpoPushTokenAsync()).data;
    Alert.alert("TOKEN EXPO OBTIDO:", token);
  } else {
    alert("Você precisa testar em um dispositivo físico!");
    return;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return token;
}

const Stack = createNativeStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Inicial">
        <Stack.Screen name="Inicial" component={Inicial} options={{ headerShown: false }}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;