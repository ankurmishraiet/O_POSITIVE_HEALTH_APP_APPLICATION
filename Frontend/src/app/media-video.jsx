import { Pressable, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { showImage } from '../config/api';

const escapeAttr = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Plays a normal video file (uploaded by admin) with the phone's built-in HTML5 player
export default function MediaVideo() {
  const router = useRouter();
  const { url, title } = useLocalSearchParams();
  const src = escapeAttr(showImage(String(url || '')));

  const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000;display:flex;align-items:center;justify-content:center}
video{width:100%;max-height:100%}</style></head>
<body><video src="${src}" controls autoplay playsinline></video></body></html>`;

  return (
    <View className="flex-1 bg-black">
      <View className="flex-row items-center px-4 pb-3 pt-12">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </Pressable>
        <Text className="ml-4 flex-1 text-base font-bold text-white" numberOfLines={1}>{title || 'Video'}</Text>
      </View>
      <WebView
        source={{ html }}
        originWhitelist={['*']}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        style={{ flex: 1, backgroundColor: '#000' }}
      />
    </View>
  );
}
