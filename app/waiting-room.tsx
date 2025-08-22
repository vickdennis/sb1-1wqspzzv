import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Music, Users, Wifi } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WaitingRoomScreen() {
  const router = useRouter();
  const [groupCode, setGroupCode] = useState('');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    loadGroupInfo();
    // Simulate connection monitoring
    const interval = setInterval(() => {
      setIsConnected(true);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const loadGroupInfo = async () => {
    try {
      const code = await AsyncStorage.getItem('groupCode');
      if (code) {
        setGroupCode(code);
      }
    } catch (error) {
      console.error('Error loading group info:', error);
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  const handleGoToPlayer = () => {
    router.push('/(tabs)/player');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Music Group Client</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.statusContainer}>
          <View style={styles.statusIcon}>
            {isConnected ? (
              <Wifi size={32} color="#4CAF50" />
            ) : (
              <ActivityIndicator size={32} color="#FF6F00" />
            )}
          </View>
          <Text style={styles.statusText}>
            {isConnected ? 'Connected to Music Group' : 'Connecting...'}
          </Text>
          <Text style={styles.statusSubtext}>
            Group Code: {groupCode}
          </Text>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.infoItem}>
            <Users size={24} color="#FF6F00" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Waiting for playback</Text>
              <Text style={styles.infoSubtext}>
                The host will control music playback for all connected devices
              </Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <Music size={24} color="#FF6F00" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Synchronized playback</Text>
              <Text style={styles.infoSubtext}>
                When music starts playing, all devices will sync automatically
              </Text>
            </View>
          </View>
        </View>

        {isConnected && (
          <TouchableOpacity
            style={styles.playerButton}
            onPress={handleGoToPlayer}
          >
            <Music size={24} color="white" />
            <Text style={styles.playerButtonText}>Open Music Player</Text>
          </TouchableOpacity>
        )}

        <View style={styles.noticeContainer}>
          <Text style={styles.noticeText}>
            • Keep your device connected to the same WiFi network{'\n'}
            • Don't close this app while music is playing{'\n'}
            • Volume can be controlled individually on each device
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
  statusContainer: {
    alignItems: 'center',
    marginBottom: 50,
    paddingVertical: 30,
  },
  statusIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  statusSubtext: {
    fontSize: 16,
    color: '#FF6F00',
    fontWeight: '600',
    letterSpacing: 2,
  },
  infoContainer: {
    marginBottom: 40,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 16,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  infoSubtext: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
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
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  playerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  noticeContainer: {
    backgroundColor: '#FFF3E0',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6F00',
  },
  noticeText: {
    fontSize: 14,
    color: '#E65100',
    lineHeight: 20,
  },
});