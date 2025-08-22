import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Users, Wifi, Play } from 'lucide-react-native';
import QRCode from 'react-native-qrcode-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function CreateGroupScreen() {
  const router = useRouter();
  const [groupCode, setGroupCode] = useState('');
  const [connectedDevices, setConnectedDevices] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [serverStarted, setServerStarted] = useState(false);

  useEffect(() => {
    initializeGroup();
  }, []);

  const initializeGroup = async () => {
    try {
      // Generate a unique group code
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      setGroupCode(code);
      
      // Store group info
      await AsyncStorage.setItem('groupCode', code);
      await AsyncStorage.setItem('isHost', 'true');
      
      // Simulate server initialization
      setTimeout(() => {
        setIsLoading(false);
        setServerStarted(true);
      }, 2000);
      
    } catch (error) {
      console.error('Error initializing group:', error);
      Alert.alert('Error', 'Failed to create group. Please try again.');
    }
  };

  const handleStartPlayer = () => {
    router.push('/(tabs)/player');
  };

  const handleGoBack = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6F00" />
          <Text style={styles.loadingText}>Creating Music Group...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Music Group Host</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.statusContainer}>
          <View style={styles.statusIcon}>
            <Wifi size={32} color="#4CAF50" />
          </View>
          <Text style={styles.statusText}>Group Created Successfully</Text>
          <Text style={styles.statusSubtext}>
            Up to 3 devices can connect to this server
          </Text>
        </View>

        <View style={styles.qrContainer}>
          <Text style={styles.qrTitle}>Scan this QR code to join</Text>
          <View style={styles.qrCodeWrapper}>
            {groupCode && (
              <QRCode
                value={JSON.stringify({
                  groupCode,
                  type: 'musicGroup',
                  timestamp: Date.now(),
                })}
                size={200}
                color="#000"
                backgroundColor="#fff"
              />
            )}
          </View>
          <Text style={styles.groupCode}>Group Code: {groupCode}</Text>
        </View>

        <View style={styles.deviceContainer}>
          <View style={styles.deviceStatus}>
            <Users size={24} color="#FF6F00" />
            <Text style={styles.deviceText}>
              Connected Devices: {connectedDevices}/3
            </Text>
          </View>
          
          {connectedDevices === 0 && (
            <Text style={styles.waitingText}>
              Waiting for devices to connect...
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.playerButton,
            { opacity: serverStarted ? 1 : 0.6 }
          ]}
          onPress={handleStartPlayer}
          disabled={!serverStarted}
        >
          <Play size={24} color="white" />
          <Text style={styles.playerButtonText}>Start Music Player</Text>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            • Keep this screen open while others join{'\n'}
            • Make sure all devices are on the same WiFi network{'\n'}
            • You control the music playback for all connected devices
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  statusIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  statusSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  qrTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 20,
  },
  qrCodeWrapper: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  groupCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6F00',
    letterSpacing: 2,
  },
  deviceContainer: {
    marginBottom: 30,
  },
  deviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    marginBottom: 12,
  },
  deviceText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginLeft: 8,
  },
  waitingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  playerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6F00',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 30,
  },
  playerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  infoContainer: {
    backgroundColor: '#F5F5F5',
    padding: 20,
    borderRadius: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});