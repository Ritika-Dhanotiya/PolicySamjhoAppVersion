import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import YoutubePlayer from 'react-native-youtube-iframe';
import HeaderBar from "./Header";
import Footer from "./BottomNavigation";
import { useNavigation } from "@react-navigation/native";
import { ArrowRight, Play, X } from "lucide-react-native";

const { width, height } = Dimensions.get("window");

const insuranceData = {
  "Life Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=UAV6ro7z8RI",
      "https://www.youtube.com/watch?v=C48tdsnZF_Y",
      "https://www.youtube.com/watch?v=83FAagPvYG0",
      "https://www.youtube.com/watch?v=4OKFpur0MwU",
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Health Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=UAV6ro7z8RI",
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk",
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Home Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
      "https://www.youtube.com/watch?v=bR5POCwFTS0",
      "https://www.youtube.com/watch?v=hc_DyANXsFI",
      "https://www.youtube.com/watch?v=hiSGMOe_xck",
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA",
      "https://www.youtube.com/watch?v=bfSbdW21wNM"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Two Wheeler Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=bR5POCwFTS0",
      "https://www.youtube.com/watch?v=hc_DyANXsFI",
      "https://www.youtube.com/watch?v=hiSGMOe_xck",
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Car Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=hiSGMOe_xck",
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA",
      "https://www.youtube.com/watch?v=bfSbdW21wNM",
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk",
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
      "https://www.youtube.com/watch?v=bR5POCwFTS0"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Shopkeeper Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA",
      "https://www.youtube.com/watch?v=bfSbdW21wNM",
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk",
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
      "https://www.youtube.com/watch?v=bR5POCwFTS0",
      "https://www.youtube.com/watch?v=hc_DyANXsFI",
      "https://www.youtube.com/watch?v=hiSGMOe_xck"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Personal Accidental": {
    videos: [
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk",
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
      "https://www.youtube.com/watch?v=bR5POCwFTS0",
      "https://www.youtube.com/watch?v=hc_DyANXsFI",
      "https://www.youtube.com/watch?v=hiSGMOe_xck",
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Critical Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
      "https://www.youtube.com/watch?v=bR5POCwFTS0",
      "https://www.youtube.com/watch?v=hc_DyANXsFI",
      "https://www.youtube.com/watch?v=hiSGMOe_xck",
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA",
      "https://www.youtube.com/watch?v=bfSbdW21wNM",
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Insurance with Investment": {
    videos: [
      "https://www.youtube.com/watch?v=hc_DyANXsFI",
      "https://www.youtube.com/watch?v=hiSGMOe_xck",
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA",
      "https://www.youtube.com/watch?v=bfSbdW21wNM",
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk",
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  },
  "Cyber Insurance": {
    videos: [
      "https://www.youtube.com/watch?v=3jMQtteA3dQ",
      "https://www.youtube.com/watch?v=ZNhaiM1e2nA",
      "https://www.youtube.com/watch?v=bfSbdW21wNM",
      "https://www.youtube.com/watch?v=Qvc0DN9Lxyk",
      "https://www.youtube.com/watch?v=MPjTzINRnxU",
      "https://www.youtube.com/watch?v=cklTMTgYo-o",
      "https://www.youtube.com/watch?v=bR5POCwFTS0",
      "https://www.youtube.com/watch?v=hc_DyANXsFI"
    ],
    color: "#F5A526",
    description: "Comprehensive medical coverage for you and your family with cashless hospitalization, pre and post hospitalization expenses, and more.",
  }
};

const videoTitles = [
  "Understanding Life Insurance Basics",
  "How to Claim Insurance Benefits",
  "Complete Coverage Details Guide",
  "Best Policy Comparison Tips",
  "Insurance Planning Strategies",
  "Common Mistakes to Avoid",
  "Tax Benefits Explained",
  "Claim Settlement Process"
];

const videoChannels = [
  "Insurance Guide",
  "Policy Expert",
  "Coverage Pro",
  "Insurance Tips",
  "Finance Guru",
  "Money Matters",
  "Smart Insurance",
  "Plan Better"
];

const THUMBNAIL_WIDTH = 168;
const THUMBNAIL_HEIGHT = 101;

export default function ServiceDetails({ route }) {
  const { title } = route.params || { title: "Life Insurance" };
  const navigation = useNavigation();
  const content = insuranceData[title] || insuranceData["Life Insurance"];

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [playing, setPlaying] = useState(false);

  const displayVideos = content.videos;
  const videoCount = displayVideos.length;
  const shouldFixBottomSection = videoCount > 3;

  const extractVideoId = (url) => {
    const match = url.match(/[?&]v=([^&]+)/);
    return match ? match[1] : null;
  };

  const openVideoModal = (url) => {
    const videoId = extractVideoId(url);
    console.log('Opening video with ID:', videoId);
    setSelectedVideoId(videoId);
    setModalVisible(true);
    setPlaying(true);
  };

  const closeVideoModal = () => {
    setPlaying(false);
    setModalVisible(false);
    setTimeout(() => setSelectedVideoId(null), 300);
  };

  const renderVideoItem = (videoUrl, index) => {
    const videoId = extractVideoId(videoUrl);
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    
    return (
      <TouchableOpacity 
        key={`${videoId}-${index}`}
        style={styles.videoItemContainer}
        onPress={() => openVideoModal(videoUrl)}
        activeOpacity={0.7}
      >
        <View style={styles.thumbnailContainer}>
          <Image
            source={{ uri: thumbnailUrl }}
            style={styles.videoThumbnail}
            resizeMode="cover"
          />
          <View style={styles.playOverlay}>
            <View style={styles.playButton}>
              <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
            </View>
          </View>
        </View>

        <View style={styles.videoContentContainer}>
          <Text style={styles.videoTitle} numberOfLines={2}>
            {videoTitles[index % videoTitles.length]}
          </Text>
          <Text style={styles.videoChannel} numberOfLines={1}>
            {videoChannels[index % videoChannels.length]}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <HeaderBar title={title} />
      </SafeAreaView>

      <View style={styles.contentContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Educational Videos</Text>
          <Text style={styles.videoCountBadge}>{videoCount} videos</Text>
        </View>

        <ScrollView 
          style={[styles.videoScrollContainer, !shouldFixBottomSection && styles.videoScrollContainerFlex]}
          contentContainerStyle={[
            styles.videoScrollContent,
            !shouldFixBottomSection && styles.videoScrollContentGrow
          ]}
          showsVerticalScrollIndicator={true}
        >
          {displayVideos.map((videoUrl, index) => renderVideoItem(videoUrl, index))}
          
          {!shouldFixBottomSection && (
            <View style={styles.inlineBottomSection}>
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>About {title}</Text>
                <Text style={styles.infoDescription}>
                  {content.description}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.ctaButton, { backgroundColor: content.color }]}
                activeOpacity={0.8}
                onPress={() => {
                  navigation.navigate('Service', { openService: title });
                }}
              >
                <Text style={styles.ctaText}>Get Free Consultation</Text>
                <View style={styles.arrowCircle}>
                  <ArrowRight size={18} color="#FFFFFF" strokeWidth={3} />
                </View>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {shouldFixBottomSection && (
          <View style={styles.fixedBottomSection}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>About {title}</Text>
              <Text style={styles.infoDescription}>
                {content.description}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: content.color }]}
              activeOpacity={0.8}
              onPress={() => {
                navigation.navigate('Service', { openService: title });
              }}
            >
              <Text style={styles.ctaText}>Get Free Consultation</Text>
              <View style={styles.arrowCircle}>
                <ArrowRight size={18} color="#FFFFFF" strokeWidth={3} />
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Video Player Modal */}
      {/* Video Player Modal */}
<Modal
  animationType="fade"
  transparent={true}
  visible={modalVisible}
  onRequestClose={closeVideoModal}
>
  <View style={styles.modalOverlay}>
    {selectedVideoId && (
      <View style={styles.videoWrapper}>
        <TouchableOpacity 
          onPress={closeVideoModal}
          style={styles.closeButtonTop}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <X size={28} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>

        <YoutubePlayer
          height={(width - 40) * 9 / 16}
          width={width - 40}
          play={playing}
          videoId={selectedVideoId}
          onChangeState={(state) => {
            console.log('Video state:', state);
          }}
          onError={(error) => {
            console.log('YouTube Error:', error);
          }}
          webViewProps={{
            androidLayerType: 'hardware',
          }}
        />
      </View>
    )}
  </View>
</Modal>

      <View style={styles.footerWrapper}>
        <Footer />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  safeArea: {
    backgroundColor: "#FFFFFF",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
  },
  videoCountBadge: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  videoScrollContainer: {
    paddingHorizontal: 16,
  },
  videoScrollContainerFlex: {
    flex: 0,
  },
  videoScrollContent: {
    paddingBottom: 8,
  },
  videoScrollContentGrow: {
    flexGrow: 1,
  },
  videoItemContainer: {
    marginTop: 5,
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    height: THUMBNAIL_HEIGHT,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  thumbnailContainer: {
    width: THUMBNAIL_WIDTH,
    height: THUMBNAIL_HEIGHT,
    position: 'relative',
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  videoContentContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A202C',
    lineHeight: 19,
    marginBottom: 6,
  },
  videoChannel: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  inlineBottomSection: {
    marginTop: 8,
    paddingBottom: 12,
  },
  fixedBottomSection: {
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  infoCard: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: '#F5A526',
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
  },
  ctaButton: {
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5A526',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    gap: 10,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerWrapper: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoWrapper: {
    position: 'relative',
    width: width - 40,
    height: (width - 40) * 9 / 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  closeButtonTop: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  
 
});