import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  Image,
  FlatList,
  Pressable,
} from 'react-native';
import { X } from 'lucide-react-native';
import YoutubePlayer from 'react-native-youtube-iframe';

const { width, height } = Dimensions.get('window');

const VideoCarousel = () => {
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isVideoPaused, setIsVideoPaused] = useState(true);
  const flatListRef = useRef(null);
  const scrollOffset = useRef(0);

  const videos = [
    { id: 1, videoId: '3jMQtteA3dQ', thumbnail: 'https://img.youtube.com/vi/3jMQtteA3dQ/maxresdefault.jpg' },
    { id: 2, videoId: 'ZNhaiM1e2nA', thumbnail: 'https://img.youtube.com/vi/ZNhaiM1e2nA/maxresdefault.jpg' },
    { id: 3, videoId: 'bfSbdW21wNM', thumbnail: 'https://img.youtube.com/vi/bfSbdW21wNM/maxresdefault.jpg' },
    { id: 4, videoId: 'Qvc0DN9Lxyk', thumbnail: 'https://img.youtube.com/vi/Qvc0DN9Lxyk/maxresdefault.jpg' },
    { id: 5, videoId: 'MPjTzINRnxU', thumbnail: 'https://img.youtube.com/vi/MPjTzINRnxU/maxresdefault.jpg' },
    { id: 6, videoId: 'cklTMTgYo-o', thumbnail: 'https://img.youtube.com/vi/cklTMTgYo-o/maxresdefault.jpg' },
    { id: 7, videoId: 'bR5POCwFTS0', thumbnail: 'https://img.youtube.com/vi/bR5POCwFTS0/maxresdefault.jpg' },
    { id: 8, videoId: 'hc_DyANXsFI', thumbnail: 'https://img.youtube.com/vi/hc_DyANXsFI/maxresdefault.jpg' },
    { id: 9, videoId: 'hiSGMOe_xck', thumbnail: 'https://img.youtube.com/vi/hiSGMOe_xck/maxresdefault.jpg' },
  ];

  // 🌀 Smooth continuous auto-scroll
  useEffect(() => {
    const itemWidth = width * 0.75 + 14;
    const scrollSpeed = 1; // Increased from 0.5 for a bit more speed

    const interval = setInterval(() => {
      scrollOffset.current += scrollSpeed;
      flatListRef.current?.scrollToOffset({
        offset: scrollOffset.current,
        animated: false,
      });

      const totalWidth = itemWidth * videos.length;
      if (scrollOffset.current > totalWidth) {
        scrollOffset.current = 0;
      }
    }, 16); // ~60 FPS

    return () => clearInterval(interval);
  }, []);

  const openVideoModal = (index) => {
    setActiveVideoIndex(index);
    setVideoModalVisible(true);
    setIsVideoPaused(false);
  };

  const closeVideoModal = () => {
    setVideoModalVisible(false);
    setIsVideoPaused(true);
  };

  const onStateChange = (state) => {
    if (state === 'ended') {
      setIsVideoPaused(true);
    }
  };

  const renderVideoCard = ({ item, index }) => (
    <Pressable onPress={() => openVideoModal(index)} style={styles.videoCard}>
      <Image source={{ uri: item.thumbnail }} style={styles.videoThumbnail} />
      <View style={styles.playBadge}>
        <Text style={styles.playBadgeText}>▶</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.videosSection}>
      <FlatList
        ref={flatListRef}
        data={videos}
        renderItem={renderVideoCard}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        contentContainerStyle={styles.videosContainer}
      />

      {/* 🎬 Video Modal */}
      <Modal
        visible={videoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeVideoModal}
      >
        <View style={styles.videoOverlay}>
          <View style={styles.videoModalCard}>
            <View style={styles.videoWrapper}>
              <TouchableOpacity
                style={styles.videoCloseButton}
                onPress={closeVideoModal}
              >
                <X size={26} color="#b51111ff" />
              </TouchableOpacity>

              <YoutubePlayer
                height={width * (9 / 16)}
                play={!isVideoPaused}
                videoId={videos[activeVideoIndex].videoId}
                onChangeState={onStateChange}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// 💅 Styles
const styles = StyleSheet.create({
  videosSection: {
    paddingHorizontal: width < 400 ? 15 : 20,
    marginBottom: width < 700 ? 15 : 20,
  },

  videosContainer: {
    paddingRight: width < 400 ? 15 : 20,
    alignItems: 'center',
  },
  videoCard: {
    width: width * 0.75, // Adjusted for better responsiveness across screens
    height: width * 0.42,
    borderRadius: 14,
    overflow: 'hidden',
    borderTopWidth: 7,
    borderBottomWidth: 7,
    marginRight: 14,
    backgroundColor: '#f0f0f0',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  playBadge: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
   
  },
  playBadgeText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  videoOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoModalCard: {
    width: '90%', // Responsive width
    height: '80%', // Responsive height for better centering on all screens
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoWrapper: {
    position: 'relative', // Makes the close button position relative to this wrapper (which holds the video)
    width: '100%',
    height: width * (9 / 16), // Fixed height based on 16:9 aspect ratio for centering
    maxHeight: height * 0.6, // Limits height on larger screens for better UX, but allows centering
  },
  videoCloseButton: {
    position: 'absolute',
    top: 10, // Positioned at the top of the video wrapper
    right: 5, // Positioned at the right of the video wrapper
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
   
  },
  videoPlayer: {
    width: '100%',
    height: '100%', // Fully responsive to wrapper, no fixed borders
  },
});

export default VideoCarousel;