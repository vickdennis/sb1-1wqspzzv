import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Camera, Keyboard, CheckCircle, XCircle } from 'lucide-react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ConnectionStatus = 'idle' | 'scanning' | 'connecting' | 'connected' | 'failed';

export default function JoinGroupScreen() {
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [groupCode, setGroupCode] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);

  useEffect(() => {
    getBarCodeScannerPermissions();
  }, []);

  const getBarCodeScannerPermissions = async () => {
    const { status } = await BarCodeScanner.requestPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    try {
      const qrData = JSON.parse(data);
      if (qrData.type === 'musicGroup' && qrData.groupCode) {
        connectToGroup(qrData.groupCode);
      } else {
        Alert.alert('Invalid QR Code', 'This QR code is not for a Music Group.');
        setScanned(false);
      }
    } catch (error) {
      Alert.alert('Invalid QR Code', 'Could not read QR code data.');
      setScanned(false);
    }
  };

  const connectToGroup = async (code: string) => {
    setConnectionStatus('connecting');
    
    try {
      // Store connection info
      await AsyncStorage.setItem('groupCode', code);
      await AsyncStorage.setItem('isHost', 'false');
      
      // Simulate connection process
      setTimeout(() => {
        setConnectionStatus('connected');
        setTimeout(() => {
          router.push('/waiting-room');
        }, 2000);
      }, 3000);
      
    } catch (error) {
      console.error('Connection error:', error);
      setConnectionStatus('failed');
    }
  };

  const handleManualConnect = () => {
    if (!groupCode.trim()) {
      Alert.alert('Error', 'Please enter a group code.');
      return;
    }
    connectToGroup(groupCode.toUpperCase());
  };

  const handleGoBack = () => {
    router.back();
  };

  const resetScanner = () => {
    setScanned(false);
    setConnectionStatus('idle');
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.centerContainer}>
          <Text>Requesting camera permission...</Text>
        </View>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Join Music Group</Text>
        </View>
        <View style={styles.centerContainer}>
          <XCircle size={64} color="#FF6F00" />
          <Text style={styles.errorTitle}>Camera Access Required</Text>
          <Text style={styles.errorText}>
            We need camera access to scan QR codes. Please enable camera permission in your device settings.
          </Text>
          <TouchableOpacity
            style={styles.manualButton}
            onPress={() => setShowManualEntry(true)}
          >
            <Keyboard size={20} color="#FF6F00" />
            <Text style={styles.manualButtonText}>Enter Code Manually</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (connectionStatus === 'connecting') {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6F00" />
          <Text style={styles.connectingText}>Connecting to Music Group...</Text>
          <Text style={styles.connectingSubtext}>Please wait while we establish connection</Text>
        </View>
      </View>
    );
  }

  if (connectionStatus === 'connected') {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.centerContainer}>
          <CheckCircle size={64} color="#4CAF50" />
          <Text style={styles.successTitle}>Connected!</Text>
          <Text style={styles.successText}>Successfully joined the Music Group</Text>
        </View>
      </View>
    );
  }

  if (connectionStatus === 'failed') {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Join Music Group</Text>
        </View>
        <View style={styles.centerContainer}>
          <XCircle size={64} color="#FF5722" />
          <Text style={styles.errorTitle}>Connection Failed</Text>
          <Text style={styles.errorText}>
            Not connecting? Try scanning again or check WiFi.
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={resetScanner}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (showManualEntry) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Enter Group Code</Text>
        </View>
        <View style={styles.manualContainer}>
          <Text style={styles.manualTitle}>Enter Group Code</Text>
          <Text style={styles.manualSubtext}>
            Enter the 6-character code shown on the host device
          </Text>
          
          <TextInput
            style={styles.codeInput}
            value={groupCode}
            onChangeText={setGroupCode}
            placeholder="e.g., ABC123"
            placeholderTextColor="#999"
            autoCapitalize="characters"
            maxLength={6}
          />
          
          <TouchableOpacity
            style={[styles.connectButton, { opacity: groupCode.length === 6 ? 1 : 0.6 }]}
            onPress={handleManualConnect}
            disabled={groupCode.length !== 6}
          >
            <Text style={styles.connectButtonText}>Connect to Group</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => setShowManualEntry(false)}
          >
            <Camera size={20} color="#FF6F00" />
            <Text style={styles.scanButtonText}>Scan QR Code Instead</Text>
          </TouchableOpacity>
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
        <Text style={styles.title}>Join Music Group</Text>
      </View>

      <View style={styles.scannerContainer}>
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={styles.scanner}
        />
        
        <View style={styles.scannerOverlay}>
          <View style={styles.scannerFrame} />
          <Text style={styles.scannerText}>
            Point your camera at the QR code
          </Text>
        </View>
      </View>

      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={styles.manualButton}
          onPress={() => setShowManualEntry(true)}
        >
          <Keyboard size={20} color="#FF6F00" />
          <Text style={styles.manualButtonText}>Enter Code Manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  scannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#FF6F00',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  scannerText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bottomContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  manualContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    backgroundColor: '#fff',
  },
  manualTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 8,
  },
  manualSubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  codeInput: {
    borderWidth: 2,
    borderColor: '#FF6F00',
    borderRadius: 12,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 16,
    marginBottom: 30,
    letterSpacing: 4,
    color: '#000',
  },
  connectButton: {
    backgroundColor: '#FF6F00',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  connectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#FF6F00',
    borderRadius: 12,
    gap: 8,
  },
  manualButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF6F00',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  scanButtonText: {
    fontSize: 16,
    color: '#FF6F00',
  },
  connectingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginTop: 20,
    marginBottom: 8,
  },
  connectingSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 20,
    marginBottom: 8,
  },
  successText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 20,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  retryButton: {
    backgroundColor: '#FF6F00',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});