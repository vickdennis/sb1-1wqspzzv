import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Slider,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  Music,
  Users,
  Shuffle,
  Repeat,
} from 'lucide-react-native';
import { Audio } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Song {
  id: string;
  filename: string;
  uri: string;
  duration: number;
}

export default function PlayerScreen() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1.0);
  const [isHost, setIsHost] = useState(false);
  const [connectedDevices, setConnectedDevices] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadMusicLibrary();
    checkHostStatus();
    setupAudio();
    
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && sound) {
      interval = setInterval(async () => {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          setPosition(status.positionMillis || 0);
          setDuration(status.durationMillis || 0);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, sound]);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error setting up audio:', error);
    }
  };

  const checkHostStatus = async () => {
    try {
      const hostStatus = await AsyncStorage.getItem('isHost');
      setIsHost(hostStatus === 'true');
    } catch (error) {
      console.error('Error checking host status:', error);
    }
  };

  const loadMusicLibrary = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Media library access is required to load music files.');
        setIsLoading(false);
        return;
      }

      const media = await MediaLibrary.getAssetsAsync({
        mediaType: 'audio',
        first: 100,
      });

      const musicFiles: Song[] = media.assets.map((asset, index) => ({
        id: asset.id,
        filename: asset.filename,
        uri: asset.uri,
        duration: asset.duration * 1000, // Convert to milliseconds
      }));

      setSongs(musicFiles);
      if (musicFiles.length > 0) {
        setCurrentSong(musicFiles[0]);
      }
    } catch (error) {
      console.error('Error loading music library:', error);
      Alert.alert('Error', 'Failed to load music library.');
    } finally {
      setIsLoading(false);
    }
  };

  const playPause = async () => {
    if (!currentSong) return;

    try {
      if (!sound) {
        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: currentSong.uri },
          { shouldPlay: true }
        );
        setSound(newSound);
        setIsPlaying(true);
      } else {
        if (isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
        } else {
          await sound.playAsync();
          setIsPlaying(true);
        }
      }
    } catch (error) {
      console.error('Error playing/pausing:', error);
      Alert.alert('Error', 'Failed to play/pause music.');
    }
  };

  const playNextSong = async () => {
    if (songs.length === 0) return;
    
    const nextIndex = (currentIndex + 1) % songs.length;
    await playSongAtIndex(nextIndex);
  };

  const playPreviousSong = async () => {
    if (songs.length === 0) return;
    
    const prevIndex = currentIndex === 0 ? songs.length - 1 : currentIndex - 1;
    await playSongAtIndex(prevIndex);
  };

  const playSongAtIndex = async (index: number) => {
    if (sound) {
      await sound.unloadAsync();
      setSound(null);
    }

    const song = songs[index];
    setCurrentSong(song);
    setCurrentIndex(index);
    setPosition(0);
    
    try {
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: song.uri },
        { shouldPlay: isPlaying }
      );
      setSound(newSound);
    } catch (error) {
      console.error('Error loading new song:', error);
    }
  };

  const seekToPosition = async (value: number) => {
    if (sound) {
      await sound.setPositionAsync(value);
      setPosition(value);
    }
  };

  const changeVolume = async (value: number) => {
    setVolume(value);
    if (sound) {
      await sound.setVolumeAsync(value);
    }
  };

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#FF6F00" />
        <Text style={styles.loadingText}>Loading music library...</Text>
      </View>
    );
  }

  if (songs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar style="dark" />
        <Music size={64} color="#CCC" />
        <Text style={styles.emptyTitle}>No music found</Text>
        <Text style={styles.emptyText}>
          Make sure you have music files stored on your device.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Music Player</Text>
        {isHost && (
          <View style={styles.hostBadge}>
            <Users size={16} color="#fff" />
            <Text style={styles.hostBadgeText}>Host</Text>
          </View>
        )}
      </View>

      {/* Connection Status */}
      <View style={styles.connectionStatus}>
        <Text style={styles.connectionText}>
          {isHost ? `${connectedDevices} devices connected` : 'Connected to group'}
        </Text>
      </View>

      {/* Album Art Area */}
      <View style={styles.albumArtContainer}>
        <View style={styles.albumArt}>
          <Music size={80} color="#FF6F00" />
        </View>
        <Text style={styles.songTitle} numberOfLines={1}>
          {currentSong?.filename.replace(/\.[^/.]+$/, '') || 'No song selected'}
        </Text>
        <Text style={styles.artistName}>Unknown Artist</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <Text style={styles.timeText}>{formatTime(position)}</Text>
        <Slider
          style={styles.progressSlider}
          minimumValue={0}
          maximumValue={duration}
          value={position}
          onValueChange={seekToPosition}
          minimumTrackTintColor="#FF6F00"
          maximumTrackTintColor="#DDD"
          thumbStyle={styles.sliderThumb}
          disabled={!isHost}
        />
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.controlButton, !isHost && styles.disabledButton]}
          onPress={playPreviousSong}
          disabled={!isHost}
        >
          <SkipBack size={32} color={isHost ? "#000" : "#CCC"} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.playButton, !isHost && styles.disabledButton]}
          onPress={playPause}
          disabled={!isHost}
        >
          {isPlaying ? (
            <Pause size={36} color={isHost ? "#fff" : "#CCC"} />
          ) : (
            <Play size={36} color={isHost ? "#fff" : "#CCC"} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, !isHost && styles.disabledButton]}
          onPress={playNextSong}
          disabled={!isHost}
        >
          <SkipForward size={32} color={isHost ? "#000" : "#CCC"} />
        </TouchableOpacity>
      </View>

      {/* Volume Control */}
      <View style={styles.volumeContainer}>
        <Volume2 size={20} color="#666" />
        <Slider
          style={styles.volumeSlider}
          minimumValue={0}
          maximumValue={1}
          value={volume}
          onValueChange={changeVolume}
          minimumTrackTintColor="#FF6F00"
          maximumTrackTintColor="#DDD"
          thumbStyle={styles.sliderThumb}
        />
      </View>

      {/* Playlist */}
      <ScrollView style={styles.playlistContainer}>
        <Text style={styles.playlistTitle}>Playlist ({songs.length} songs)</Text>
        {songs.map((song, index) => (
          <TouchableOpacity
            key={song.id}
            style={[
              styles.playlistItem,
              currentIndex === index && styles.activePlaylistItem,
            ]}
            onPress={() => isHost && playSongAtIndex(index)}
            disabled={!isHost}
          >
            <View style={styles.playlistItemContent}>
              <Text
                style={[
                  styles.playlistItemTitle,
                  currentIndex === index && styles.activePlaylistItemTitle,
                ]}
                numberOfLines={1}
              >
                {song.filename.replace(/\.[^/.]+$/, '')}
              </Text>
              <Text style={styles.playlistItemDuration}>
                {formatTime(song.duration)}
              </Text>
            </View>
            {currentIndex === index && isPlaying && (
              <View style={styles.nowPlayingIndicator}>
                <Music size={16} color="#FF6F00" />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  hostBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6F00',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  hostBadgeText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  connectionStatus: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  connectionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  albumArtContainer: {
    alignItems: 'center',
    paddingHorizontal: 40,
    marginBottom: 30,
  },
  albumArt: {
    width: 200,
    height: 200,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  songTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 4,
  },
  artistName: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
    width: 40,
    textAlign: 'center',
  },
  progressSlider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  sliderThumb: {
    backgroundColor: '#FF6F00',
    width: 20,
    height: 20,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginBottom: 30,
  },
  controlButton: {
    padding: 15,
    marginHorizontal: 20,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF6F00',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  volumeSlider: {
    flex: 1,
    marginLeft: 10,
    height: 30,
  },
  playlistContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  playlistTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  activePlaylistItem: {
    backgroundColor: '#FFF3E0',
  },
  playlistItemContent: {
    flex: 1,
  },
  playlistItemTitle: {
    fontSize: 16,
    color: '#000',
    marginBottom: 2,
  },
  activePlaylistItemTitle: {
    color: '#FF6F00',
    fontWeight: '600',
  },
  playlistItemDuration: {
    fontSize: 12,
    color: '#666',
  },
  nowPlayingIndicator: {
    marginLeft: 12,
  },
});