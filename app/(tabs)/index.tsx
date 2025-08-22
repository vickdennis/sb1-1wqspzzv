import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Music, Users, HelpCircle, X } from 'lucide-react-native';
import * as MediaLibrary from 'expo-media-library';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const [showHelp, setShowHelp] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status: mediaStatus } = await MediaLibrary.requestPermissionsAsync();
      
      if (mediaStatus === 'granted') {
        setPermissionsGranted(true);
      } else {
        Alert.alert(
          'Permissions Required',
          'This app needs access to your media library to scan for music files.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  const handleCreateGroup = () => {
    if (!permissionsGranted) {
      Alert.alert('Error', 'Please grant media library permissions first.');
      return;
    }
    router.push('/create-group');
  };

  const handleJoinGroup = () => {
    router.push('/join-group');
  };

  const HelpModal = () => (
    <Modal
      visible={showHelp}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowHelp(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>How it works</Text>
            <TouchableOpacity
              onPress={() => setShowHelp(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalBody}>
            <Text style={styles.helpText}>
              You need at least 2 Android phones.{'\n\n'}
              
              <Text style={styles.boldText}>1. Create Music Group</Text>{'\n'}
              One phone should click on "Create Music Group\" to become the host.{'\n\n'}
              
              <Text style={styles.boldText}>2. Join Music Group</Text>{'\n'}
              Up to 3 phones can click on "Join Music Group\" and scan the QR code.{'\n\n'}
              
              <Text style={styles.boldText}>3. Synchronized Playback</Text>{'\n'}
              If the host plays music, it will instantly play on all joined phones.{'\n\n'}
              
              <Text style={styles.boldText}>Requirements:</Text>{'\n'}
              • All devices must be on the same WiFi network{'\n'}
              • Music files must be stored locally on the host device{'\n'}
              • Camera permission required for QR code scanning
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Music size={48} color="#FF6F00" />
          <Text style={styles.title}>Music Group</Text>
        </View>
        <Text style={styles.subtitle}>
          Start a group and share your music with everyone
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={handleCreateGroup}
          activeOpacity={0.8}
        >
          <Music size={24} color="white" />
          <Text style={styles.primaryButtonText}>Create Music Group</Text>
          <Text style={styles.buttonSubtext}>Host and control playback</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={handleJoinGroup}
          activeOpacity={0.8}
        >
          <Users size={24} color="#FF6F00" />
          <Text style={styles.secondaryButtonText}>Join a Music Group</Text>
          <Text style={styles.buttonSubtext}>Connect to an existing group</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.helpButton}
        onPress={() => setShowHelp(true)}
      >
        <HelpCircle size={20} color="#666" />
        <Text style={styles.helpButtonText}>How it works</Text>
      </TouchableOpacity>

      <HelpModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  buttonContainer: {
    gap: 16,
    marginBottom: 40,
  },
  button: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButton: {
    backgroundColor: '#FF6F00',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#FF6F00',
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginTop: 8,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF6F00',
    marginTop: 8,
  },
  buttonSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  helpButtonText: {
    fontSize: 16,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: width - 48,
    maxHeight: height * 0.8,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  helpText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#FF6F00',
  },
});