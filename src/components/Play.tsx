import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  LayoutChangeEvent,
  LayoutRectangle,
  StatusBar,
  Pressable,
  ViewToken,
  Dimensions,
} from 'react-native';
import Video from 'react-native-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import Header from './Header';
import Footer from './BottomNavigation';

// Get screen size as fallback for responsiveness
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Item = { id: string; url: string };

type ShortItemProps = {
  index: number;
  visible: boolean;
  url: string;
  layout: LayoutRectangle;
  tabFocused: boolean;
};

function ShortItem({ visible, url, layout, tabFocused }: ShortItemProps) {
  const playerRef = useRef<React.ElementRef<typeof Video>>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [pausedManually, setPausedManually] = useState(false);

  const togglePlayPause = () => setPausedManually((prev) => !prev);

  React.useEffect(() => {
    if (visible) {
      playerRef.current?.seek(0);
      setProgress(0);
      setPausedManually(false);
    }
  }, [visible]);

  return (
    <View
      style={{
        width: layout.width || SCREEN_WIDTH,
        height: layout.height || SCREEN_HEIGHT,
      }}
    >
      <Video
        ref={playerRef}
        source={{ uri: url }}
        style={{
          width: layout.width || SCREEN_WIDTH,
          height: layout.height || SCREEN_HEIGHT,
        }}
        resizeMode="cover"
        repeat={false}
        paused={!visible || pausedManually || !tabFocused}
        onProgress={(data) => setProgress(data.currentTime)}
        onLoad={(data) => setDuration(data.duration)}
        onEnd={() => {
          playerRef.current?.seek(0);
          setProgress(0);
        }}
      />

      {/* Tap to Play/Pause */}
      <Pressable
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: layout.width || SCREEN_WIDTH,
          height: layout.height || SCREEN_HEIGHT,
        }}
        onPress={togglePlayPause}
      >
        {pausedManually && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 80, color: 'grey' }}>▶</Text>
          </View>
        )}
      </Pressable>

      {/* Progress Info */}
      <View style={styles.progressOverlay}>
        <Text style={styles.progressText}>
          {Math.floor(progress)} / {Math.floor(duration)} sec
        </Text>
      </View>
    </View>
  );
}

type ShortsProps = {
  items: Item[];
  tabFocused: boolean;
};

function Shorts({ items, tabFocused }: ShortsProps) {
  const flatListRef = useRef<FlatList<Item>>(null);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [layout, setLayout] = useState<LayoutRectangle>({
    height: 0,
    width: 0,
    x: 0,
    y: 0,
  });

  const onViewRef = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setVisibleIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfigCallbackPairs = useRef([
    {
      onViewableItemsChanged: onViewRef,
      viewabilityConfig: { itemVisiblePercentThreshold: 80 },
    },
  ]);

  return (
    <View
      style={styles.container}
      onLayout={(e: LayoutChangeEvent) => setLayout(e.nativeEvent.layout)}
    >
      <FlatList
        ref={flatListRef}
        data={items}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        decelerationRate="fast"
        renderItem={({ item, index }) => (
          <ShortItem
            index={index}
            url={item.url}
            layout={layout}
            visible={index === visibleIndex}
            tabFocused={tabFocused}
          />
        )}
        pagingEnabled
        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs.current}
      />
    </View>
  );
}

// ✅ Server videos (10 videos from your server)
const items: Item[] = [
  { id: '001', url: 'http://3.126.208.169:8282/Shorts_Videos/video1.mp4' },
  { id: '002', url: 'http://3.126.208.169:8282/Shorts_Videos/video2.mp4' },
  { id: '003', url: 'http://3.126.208.169:8282/Shorts_Videos/video3.mp4' },
  { id: '004', url: 'http://3.126.208.169:8282/Shorts_Videos/video4.mp4' },
  { id: '005', url: 'http://3.126.208.169:8282/Shorts_Videos/video5.mp4' },
  { id: '006', url: 'http://3.126.208.169:8282/Shorts_Videos/video6.mp4' },
  { id: '007', url: 'http://3.126.208.169:8282/Shorts_Videos/video7.mp4' },
  { id: '008', url: 'http://3.126.208.169:8282/Shorts_Videos/video8.mp4' },
  { id: '009', url: 'http://3.126.208.169:8282/Shorts_Videos/video9.mp4' },
  { id: '010', url: 'http://3.126.208.169:8282/Shorts_Videos/video10.mp4' },
];

const Play = () => {
  const tabFocused = useIsFocused();

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <StatusBar barStyle="dark-content" />
      <Shorts items={items} tabFocused={tabFocused} />
      <Footer />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  progressOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
  },
  progressText: { color: '#fff', fontSize: 12 },
});

export default Play;