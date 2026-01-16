import React, {useEffect, useState} from 'react';
import {View, Button, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {initializeTts, speak} from '../utils/tts';
import CameraScreen from '../features/camera/CameraScreen';

const App = (): React.JSX.Element => {

  useEffect(() => {
    initializeTts(); 
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <CameraScreen />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
