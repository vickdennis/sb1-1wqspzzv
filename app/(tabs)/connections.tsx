import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  Users,
  Wifi,
  WifiOff,
  Smartphone,
  Crown,
  X,
  RefreshCw,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ConnectedDevice {
  id: string;
  name: string;
  isHost: boolean;
  connected: boolean;
  lastSeen: Date;
}

export default function ConnectionsScreen() {
  const [isHost, setIsHost] = useState(false);
  const [groupCode, setGroupCode] = useState('');
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDevice[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connected');

  useEffect(() => {
    loadConnectionInfo();
    // Simulate device connections for demo
    if (isHost) {
      setConnectedDevices([
        {
          id: '1',
          name: 'Samsung Galaxy S21',
          isHost: false,
          connected: true,
          lastSeen: new Date(),
        },
        {
          id: '2',
          name: 'iPhone 13',
          isHost: false,
          connected: true,
          lastSeen: new Date(),
        },
      ]);
    } else {
      setConnectedDevices([
        {
          id: 'host',
          name: 'Music Group Host',
          isHost: true,
          connected: true,
          lastSeen: new Date(),
        },
      ]);
    }
  }, [isHost]);

  const loadConnectionInfo = async () => {
    try {
      const hostStatus = await AsyncStorage.getItem('isHost');
      const code = await AsyncStorage.getItem('groupCode');
      
      setIsHost(hostStatus === 'true');
      setGroupCode(code || '');
    } catch (error) {
      console.error('Error loading connection info:', error);
    }
  };

  const handleDisconnectDevice = (deviceId: string) => {
    Alert.alert(
      'Disconnect Device',
      'Are you sure you want to disconnect this device?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: () => {
            setConnectedDevices(prev => 
              prev.filter(device => device.id !== deviceId)
            );
          },
        },
      ]
    );
  };

  const handleRefreshConnections = () => {
    setConnectionStatus('connecting');
    // Simulate refresh
    setTimeout(() => {
      setConnectionStatus('connected');
    }, 2000);
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      'Leave Group',
      'Are you sure you want to leave the music group?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            AsyncStorage.clear();
            // Navigate back to welcome screen
          },
        },
      ]
    );
  };

  const DeviceCard = ({ device }: { device: ConnectedDevice }) => (
    <View style={styles.deviceCard}>
      <View style={styles.deviceInfo}>
        <View style={styles.deviceIconContainer}>
          <Smartphone size={24} color="#FF6F00" />
          {device.isHost && (
            <View style={styles.hostIndicator}>
              <Crown size={12} color="#FFD700" />
            </View>
          )}
        </View>
        
        <View style={styles.deviceDetails}>
          <Text style={styles.deviceName}>{device.name}</Text>
          <View style={styles.deviceStatus}>
            {device.connected ? (
              <Wifi size={16} color="#4CAF50" />
            ) : (
              <WifiOff size={16} color="#FF5722" />
            )}
            <Text style={[
              styles.statusText,
              { color: device.connected ? '#4CAF50' : '#FF5722' }
            ]}>
              {device.connected ? 'Connected' : 'Disconnected'}
            </Text>
          </View>
          {device.isHost && (
            <Text style={styles.hostLabel}>Host Device</Text>
          )}
        </View>
      </View>
      
      {isHost && !device.isHost && (
        <TouchableOpacity
          style={styles.disconnectButton}
          onPress={() => handleDisconnectDevice(device.id)}
        >
          <X size={20} color="#FF5722" />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Connections</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefreshConnections}
        >
          <RefreshCw 
            size={20} 
            color="#FF6F00"
            style={{ 
              transform: [{ 
                rotate: connectionStatus === 'connecting' ? '360deg' : '0deg' 
              }] 
            }} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.groupInfo}>
        <View style={styles.groupStatus}>
          <View style={[
            styles.statusIndicator,
            { backgroundColor: connectionStatus === 'connected' ? '#4CAF50' : '#FF5722' }
          ]} />
          <Text style={styles.groupStatusText}>
            {connectionStatus === 'connected' ? 'Connected' : 
             connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
          </Text>
        </View>
        <Text style={styles.groupCode}>Group: {groupCode}</Text>
        <Text style={styles.roleText}>
          {isHost ? 'Host Device' : 'Client Device'}
        </Text>
      </View>

      <ScrollView style={styles.deviceList}>
        <View style={styles.sectionHeader}>
          <Users size={20} color="#000" />
          <Text style={styles.sectionTitle}>
            Connected Devices ({connectedDevices.length})
          </Text>
        </View>

        {connectedDevices.length === 0 ? (
          <View style={styles.emptyState}>
            <Users size={48} color="#CCC" />
            <Text style={styles.emptyTitle}>No devices connected</Text>
            <Text style={styles.emptyText}>
              {isHost 
                ? 'Share your QR code to let others join the group'
                : 'Waiting for connection to the host device'
              }
            </Text>
          </View>
        ) : (
          connectedDevices.map(device => (
            <DeviceCard key={device.id} device={device} />
          ))
        )}
      </ScrollView>

      <View style={styles.bottomActions}>
        {isHost ? (
          <View style={styles.hostActions}>
            <Text style={styles.hostInfo}>
              • You are controlling music playback for all devices{'\n'}
              • Up to 3 devices can connect to your group{'\n'}
              • Make sure all devices stay on the same WiFi network
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.leaveButton}
            onPress={handleLeaveGroup}
          >
            <Text style={styles.leaveButtonText}>Leave Group</Text>
          </TouchableOpacity>
        )}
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  refreshButton: {
    padding: 8,
  },
  groupInfo: {
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  groupStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  groupStatusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  groupCode: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6F00',
    marginBottom: 4,
    letterSpacing: 1,
  },
  roleText: {
    fontSize: 14,
    color: '#666',
  },
  deviceList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 8,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIconContainer: {
    position: 'relative',
    marginRight: 12,
  },
  hostIndicator: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deviceDetails: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  deviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    marginLeft: 4,
  },
  hostLabel: {
    fontSize: 12,
    color: '#FF6F00',
    fontWeight: '600',
  },
  disconnectButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  hostActions: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6F00',
  },
  hostInfo: {
    fontSize: 14,
    color: '#E65100',
    lineHeight: 20,
  },
  leaveButton: {
    backgroundColor: '#FF5722',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  leaveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});