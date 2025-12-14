import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  Animated,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
// Import n8n integration utilities
import { sendPatientData } from './n8n-config';

// Keep Google Apps Script as fallback
const BACKEND_URL = "https://script.google.com/macros/s/AKfycbzVuPb_eAW_mX1inqY6qii8aDzdwO-M7oBHYAkFj2MzhuxesSMalFWekdzjCVHo7DF5nA/exec";

// n8n Integration Flag - Set to true to use n8n, false to use Google Apps Script
const USE_N8N = true;

// Declare Web Speech API types for TypeScript
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

// Conditionally import expo-speech-recognition only for native platforms
// NOTE: expo-speech-recognition does NOT work in Expo Go!
// It requires a development build (npx expo prebuild && npx expo run:android)
let ExpoSpeechRecognitionModule: any = null;
let useSpeechRecognitionEvent: any = null;

if (Platform.OS !== 'web') {
  try {
    const expoSpeech = require('expo-speech-recognition');
    ExpoSpeechRecognitionModule = expoSpeech.ExpoSpeechRecognitionModule;
    useSpeechRecognitionEvent = expoSpeech.useSpeechRecognitionEvent;
  } catch (error) {
    // Module not available in Expo Go - this is expected
    console.log('expo-speech-recognition not available (Expo Go limitation)');
  }
}

export default function App() {
  const [patientName, setPatientName] = useState('Ram Bahadur');
  const [symptoms, setSymptoms] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Tap to speak (Nepali)');
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Processing');
  const [modalContent, setModalContent] = useState('Connecting...');

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const finalTranscripts = useRef('');
  const recognitionRef = useRef<any>(null);
  const shouldBeListening = useRef(false);

  // Handle speech recognition events for NATIVE platforms only
  if (Platform.OS !== 'web' && useSpeechRecognitionEvent) {
    useSpeechRecognitionEvent('start', () => {
      setIsListening(true);
      setStatusMsg('🔴 Listening... (Speak Now)');
      finalTranscripts.current = symptoms;
    });

    useSpeechRecognitionEvent('end', () => {
      setIsListening(false);
      setStatusMsg('Tap to speak (Nepali)');
      setInterimText('');
    });

    useSpeechRecognitionEvent('result', (event: any) => {
      console.log('📝 Native Speech result received:', JSON.stringify(event, null, 2));
      const results = event.results;
      // isFinal is on the EVENT level, not on individual results
      const isFinal = event.isFinal === true;

      if (results && results.length > 0) {
        let interim = '';
        let newFinal = '';

        for (let i = 0; i < results.length; i++) {
          const result = results[i];
          const transcript = result.transcript || '';

          console.log(`Result ${i}: isFinal=${isFinal}, transcript="${transcript}"`);

          if (isFinal) {
            newFinal += transcript;
          } else {
            interim += transcript;
          }
        }

        if (newFinal.length > 0) {
          console.log('✅ Final text:', newFinal);
          const cleanedChunk = removeDuplicatePhrases(newFinal);
          finalTranscripts.current = mergeOverlap(finalTranscripts.current, cleanedChunk);
          finalTranscripts.current = removeDuplicatePhrases(finalTranscripts.current);
          setSymptoms(finalTranscripts.current);
          console.log('📝 Updated symptoms state to:', finalTranscripts.current);
        }

        if (interim.length > 0) {
          console.log('⏳ Interim text:', interim);
          setInterimText(interim + '...');
        } else {
          setInterimText('');
        }
      }
    });

    useSpeechRecognitionEvent('error', (event: any) => {
      console.error('Speech Error:', event.error);
      setIsListening(false);

      if (event.error === 'not-allowed') {
        Alert.alert(
          'Microphone Permission',
          'Please enable microphone access in your settings.'
        );
      } else {
        Alert.alert('Error', `Speech recognition error: ${event.error}`);
      }
    });
  }

  useEffect(() => {
    if (Platform.OS === 'web') {
      // Initialize Web Speech API for web
      console.log('🌐 Initializing Web Speech API...');
      console.log('Platform.OS:', Platform.OS);

      // Small delay to ensure window is ready
      const initSpeech = () => {
        // Access global window object
        const win = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);

        if (!win) {
          console.error('❌ Window/globalThis object not available');
          return;
        }

        console.log('typeof win:', typeof win);
        console.log('win.SpeechRecognition:', typeof (win as any).SpeechRecognition);
        console.log('win.webkitSpeechRecognition:', typeof (win as any).webkitSpeechRecognition);

        // Try to get SpeechRecognition constructor
        let SpeechRecognition = null;
        try {
          SpeechRecognition = (win as any).SpeechRecognition || (win as any).webkitSpeechRecognition;
        } catch (e) {
          console.error('Error accessing SpeechRecognition:', e);
        }

        if (!SpeechRecognition) {
          console.error('❌ Speech Recognition not supported in this browser');
          console.error('Browser:', (win as any).navigator?.userAgent);
          setStatusMsg('Speech not supported - use Chrome/Edge');

          // Show alert with instructions
          setTimeout(() => {
            Alert.alert(
              'Speech Recognition Not Supported',
              'Your browser doesn\'t support speech recognition.\n\n' +
              'Please use:\n' +
              '• Google Chrome\n' +
              '• Microsoft Edge\n' +
              '• Safari (on macOS/iOS)\n\n' +
              'Or test with the test-speech.html file in your browser.'
            );
          }, 1000);
          return;
        }

        console.log('✅ Speech Recognition API found:', SpeechRecognition);

        try {
          recognitionRef.current = new SpeechRecognition();
          console.log('✅ Recognition instance created:', recognitionRef.current);
        } catch (e) {
          console.error('❌ Error creating recognition instance:', e);
          return;
        }

        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'ne-NP';

        console.log('✅ Speech Recognition configured:', {
          continuous: true,
          interimResults: true,
          lang: 'ne-NP'
        });

        recognitionRef.current.onstart = () => {
          console.log('🎤 Speech Recognition STARTED');
          setIsListening(true);
          setStatusMsg('🔴 Listening... (Speak Now)');
          finalTranscripts.current = symptoms;
        };

        recognitionRef.current.onend = () => {
          console.log('🛑 Speech Recognition ENDED');
          setIsListening(false);

          // Auto-restart if we didn't manually stop it
          if (shouldBeListening.current) {
            console.log('🔄 Auto-restarting recognition...');
            try {
              recognitionRef.current.start();
            } catch (e) {
              console.log('⚠️ Restart ignored', e);
            }
          } else {
            setStatusMsg('Tap to speak (Nepali)');
            setInterimText('');
          }
        };

        recognitionRef.current.onresult = (event: any) => {
          console.log('📝 Speech result received:', event.results.length, 'results');
          let interim = '';
          let newFinal = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              newFinal += event.results[i][0].transcript;
              console.log('✅ Final:', event.results[i][0].transcript);
            } else {
              interim += event.results[i][0].transcript;
              console.log('⏳ Interim:', event.results[i][0].transcript);
            }
          }

          if (newFinal.length > 0) {
            const cleanedChunk = removeDuplicatePhrases(newFinal);
            finalTranscripts.current = mergeOverlap(finalTranscripts.current, cleanedChunk);
            finalTranscripts.current = removeDuplicatePhrases(finalTranscripts.current);
            setSymptoms(finalTranscripts.current);
          }

          if (interim.length > 0) {
            setInterimText(interim + '...');
          } else {
            setInterimText('');
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('❌ Speech Error:', event.error);
          setIsListening(false);
          shouldBeListening.current = false;

          if (event.error === 'not-allowed' || event.error === 'permission-denied') {
            Alert.alert(
              '🎤 Microphone Permission Required',
              'Please allow microphone access in your browser.\n\n' +
              '1. Click the 🔒 lock icon in the address bar\n' +
              '2. Allow microphone access\n' +
              '3. Refresh the page and try again'
            );
          } else if (event.error === 'no-speech') {
            console.log('⚠️ No speech detected, will auto-restart');
            setStatusMsg('No speech detected. Try again.');
          } else if (event.error === 'network') {
            Alert.alert('Network Error', 'Speech recognition requires internet connection.');
          } else {
            setStatusMsg(`Error: ${event.error}`);
          }
        };

        console.log('✅ Web Speech API initialized successfully');
      };

      // Call initialization
      initSpeech();
    } else {
      // Request permissions for native platforms
      console.log('📱 Native platform detected, requesting permissions...');
      const requestPermissions = async () => {
        try {
          if (ExpoSpeechRecognitionModule) {
            const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
            console.log('✅ Permissions result:', result);
          } else {
            console.log('⚠️ ExpoSpeechRecognitionModule not available (Expo Go)');
          }
        } catch (error) {
          console.error('❌ Permission error:', error);
        }
      };

      requestPermissions();
    }

    return () => {
      // Cleanup
      if (Platform.OS === 'web' && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.error('Cleanup error:', e);
        }
      } else if (Platform.OS !== 'web' && ExpoSpeechRecognitionModule) {
        try {
          ExpoSpeechRecognitionModule.stop();
        } catch (e) {
          console.error('Cleanup error:', e);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (isListening) {
      startPulseAnimation();
    } else {
      stopPulseAnimation();
    }
  }, [isListening]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.4,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopPulseAnimation = () => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  const removeDuplicatePhrases = (text: string): string => {
    if (!text) return '';
    const cleaned = text.replace(/(\b\S+(?: \S+)*)( \1)+/gi, '$1');
    return cleaned;
  };

  const mergeOverlap = (previous: string, newText: string): string => {
    if (!previous) return newText;
    if (!newText) return previous;
    const p = previous.trim();
    const n = newText.trim();
    let maxOverlap = 0;
    const checkLength = Math.min(p.length, n.length, 50);
    for (let i = 1; i <= checkLength; i++) {
      const suffix = p.substring(p.length - i);
      const prefix = n.substring(0, i);
      if (suffix === prefix) maxOverlap = i;
    }
    return maxOverlap > 0 ? p + n.substring(maxOverlap) : p + ' ' + n;
  };

  const toggleListening = async () => {
    if (Platform.OS === 'web') {
      // Web platform - use Web Speech API
      console.log('🎤 Toggle listening clicked (Web)');

      if (!recognitionRef.current) {
        console.error('❌ Recognition not initialized');
        Alert.alert(
          'Not Supported',
          'Speech recognition is not supported in this browser.\n\n' +
          'Please use Chrome, Edge, or Safari.'
        );
        return;
      }

      if (isListening) {
        console.log('🛑 Stopping recognition...');
        shouldBeListening.current = false;
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.error('❌ Stop error:', e);
        }
      } else {
        console.log('▶️ Starting recognition...');
        shouldBeListening.current = true;
        try {
          recognitionRef.current.start();
          console.log('✅ Recognition start() called');
        } catch (e: any) {
          console.error('❌ Start error:', e);
          Alert.alert('Error', 'Could not start microphone: ' + e.message);
        }
      }
    } else {
      // Native platform - check if module is available
      if (!ExpoSpeechRecognitionModule) {
        // Module not available - show helpful message
        Alert.alert(
          '🎤 Voice Input on Expo Go',
          'Voice recognition requires a development build and does not work in Expo Go.\n\n' +
          '📝 For now, please type your symptoms manually in the text box above.\n\n' +
          '🌐 Alternative: Use the web version for voice input:\n' +
          '   • Press W in the terminal\n' +
          '   • Voice recognition works perfectly on web!\n\n' +
          '📱 To enable voice on mobile:\n' +
          '   1. Run: npx expo prebuild\n' +
          '   2. Run: npx expo run:android\n' +
          '   (This creates a development build with native voice support)',
          [
            { text: 'Type Manually', style: 'cancel' },
            { text: 'OK', style: 'default' }
          ]
        );
        return;
      }

      if (isListening) {
        // Stop listening
        try {
          ExpoSpeechRecognitionModule.stop();
        } catch (e) {
          console.error('Stop error:', e);
        }
      } else {
        // Start listening
        try {
          // Request permissions first
          const { status } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();

          if (status !== 'granted') {
            Alert.alert(
              'Permission Required',
              'Microphone permission is required for voice input.'
            );
            return;
          }

          // Start recognition
          ExpoSpeechRecognitionModule.start({
            lang: 'ne-NP',
            interimResults: true,
            maxAlternatives: 1,
            continuous: true,
            requiresOnDeviceRecognition: false,
            addsPunctuation: false,
            contextualStrings: [],
          });
        } catch (e: any) {
          console.error('Start error:', e);
          Alert.alert('Error', 'Could not start microphone: ' + (e.message || e));
        }
      }
    }
  };

  const handleSubmit = async () => {
    // Stop listening before submit
    shouldBeListening.current = false;

    if (isListening) {
      try {
        if (Platform.OS === 'web' && recognitionRef.current) {
          recognitionRef.current.stop();
        } else if (Platform.OS !== 'web' && ExpoSpeechRecognitionModule) {
          ExpoSpeechRecognitionModule.stop();
        }
      } catch (e) {
        console.error('Stop error on submit:', e);
      }
    }

    if (!symptoms.trim()) {
      Alert.alert('Error', 'Please speak or type symptoms.');
      return;
    }

    setShowModal(true);
    setModalTitle('Processing...');
    setModalContent(USE_N8N
      ? 'Connecting to n8n automation workflow...'
      : 'Connecting to AI Specialist...');

    try {
      let result;

      if (USE_N8N) {
        // 🔄 NEW: Use n8n workflow automation
        console.log('🔄 Using n8n workflow automation');

        result = await sendPatientData(
          {
            name: patientName,
            symptoms: symptoms,
            timestamp: new Date().toISOString(),
            platform: Platform.OS,
          },
          BACKEND_URL // Fallback to Google Apps Script if n8n fails
        );

        if (!result.success) {
          throw new Error(result.error || 'Failed to send data');
        }

        // Success! Show appointment details
        setModalTitle('✅ Appointment Confirmed!');
        setModalContent(
          `तपाईंको लक्षण अनुसार:\n\n` +
          `विशेषज्ञ: ${result.appointmentDetails?.specialist || 'Neurologist'}\n` +
          `डाक्टर: ${result.appointmentDetails?.doctor || 'Dr. Raj'}\n` +
          `अस्पताल: ${result.appointmentDetails?.hospital || 'Norvic'}\n` +
          `समय: ${result.appointmentDetails?.time || '9-1'}\n\n` +
          `We have forwarded your request to the doctor via n8n automation. ` +
          `You will be notified once the doctor approves.`
        );
      } else {
        // 📝 OLD: Use Google Apps Script (original method)
        console.log('📝 Using Google Apps Script (original method)');

        const formData = new FormData();
        formData.append('name', patientName);
        formData.append('symptoms', symptoms);

        const response = await fetch(BACKEND_URL, {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();

        if (data.result === 'success') {
          setModalTitle('✅ Appointment Confirmed!');
          setModalContent(
            `तपाईंको लक्षण अनुसार:\n\n` +
            `विशेषज्ञ: Neurologist\n` +
            `डाक्टर: Dr. Raj\n` +
            `अस्पताल: Norvic\n` +
            `समय: 9-1\n\n` +
            `We have forwarded your request to the doctor. You will be notified once the doctor approves.`
          );
        } else {
          throw new Error(data.error || 'Unknown error');
        }
      }

      // Clear form after successful submission
      setSymptoms('');
      finalTranscripts.current = '';
      setInterimText('');

    } catch (err) {
      setModalTitle('❌ Error');
      setModalContent(
        USE_N8N
          ? 'n8n connection failed. Make sure n8n is running on http://localhost:5678\n\n' +
            'To start n8n, run: npx n8n\n\n' +
            'Or set USE_N8N = false in App.tsx to use Google Apps Script.'
          : 'Connection failed. Please check internet.'
      );
      console.error('❌ Submit error:', err);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.phoneFrame}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>🩺 TeleMedicine Nepal</Text>
            <Text style={styles.subtitle}>
              {Platform.OS === 'web'
                ? 'Web - Voice Enabled ✅'
                : ExpoSpeechRecognitionModule
                  ? 'Mobile - Voice Enabled ✅'
                  : 'Mobile - Type Mode 📝'}
            </Text>
            <Text style={styles.automationBadge}>
              {USE_N8N ? '🔄 n8n Automation Active' : '📝 Google Apps Script'}
            </Text>
          </View>

          {/* Patient Name Input */}
          <Text style={styles.label}>Patient Name (नाम)</Text>
          <TextInput
            style={styles.input}
            value={patientName}
            onChangeText={setPatientName}
            placeholder="Enter patient name"
          />

          {/* Symptoms Textarea */}
          <Text style={styles.label}>Symptoms (लक्षणहरू)</Text>
          <TextInput
            style={styles.textarea}
            value={symptoms}
            onChangeText={(text) => {
              setSymptoms(text);
              finalTranscripts.current = text;
            }}
            placeholder={
              Platform.OS === 'web'
                ? "Tap mic and speak Nepali..."
                : ExpoSpeechRecognitionModule
                  ? "Tap mic and speak Nepali..."
                  : "Type symptoms here (Expo Go - voice needs dev build)..."
            }
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          {/* Interim Result */}
          {interimText ? (
            <View style={styles.interimContainer}>
              <Text style={styles.interimText}>{interimText}</Text>
            </View>
          ) : null}

          {/* Voice Section */}
          <View style={styles.voiceSection}>
            <View style={styles.micWrapper}>
              <TouchableOpacity
                style={[
                  styles.micBtn,
                  isListening && styles.micBtnListening,
                ]}
                onPress={toggleListening}
              >
                <Text style={styles.micIcon}>🎙️</Text>
              </TouchableOpacity>
              {isListening && (
                <Animated.View
                  style={[
                    styles.pulseRing,
                    {
                      transform: [{ scale: pulseAnim }],
                      opacity: pulseAnim.interpolate({
                        inputRange: [1, 1.4],
                        outputRange: [0.6, 0],
                      }),
                    },
                  ]}
                />
              )}
            </View>
            <Text style={[styles.statusMsg, isListening && styles.statusMsgListening]}>
              {statusMsg}
            </Text>
            {Platform.OS !== 'web' && !ExpoSpeechRecognitionModule && (
              <Text style={styles.helpText}>
                Tap mic for voice setup info • Or type manually above
              </Text>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={styles.actionBtn} onPress={handleSubmit}>
            <Text style={styles.actionBtnText}>Save & Get Appointment</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Result Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[
              styles.modalTitle,
              modalTitle.includes('Error') && styles.modalTitleError,
            ]}>
              {modalTitle}
            </Text>
            <ScrollView style={styles.modalScrollView}>
              <Text style={styles.modalText}>{modalContent}</Text>
            </ScrollView>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>


    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0fdfa',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  phoneFrame: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    width: '100%',
    maxWidth: 400,
    minHeight: '100%',
    padding: 30,
    borderRadius: Platform.OS === 'web' ? 30 : 0,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 40,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#064e3b',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  automationBadge: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
    marginTop: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#d1fae5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 5,
  },
  input: {
    width: '100%',
    padding: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    fontSize: 14,
    backgroundColor: '#f9fafb',
    marginBottom: 15,
  },
  textarea: {
    width: '100%',
    height: 140,
    padding: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  interimContainer: {
    minHeight: 30,
    marginTop: 5,
    marginBottom: 15,
    paddingLeft: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  interimText: {
    fontSize: 15,
    color: '#2563eb',
    fontWeight: '600',
    opacity: 0.8,
  },
  voiceSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  micWrapper: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  micBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  micBtnListening: {
    backgroundColor: '#ef4444',
  },
  micIcon: {
    fontSize: 24,
  },
  pulseRing: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#ef4444',
    zIndex: 1,
  },
  statusMsg: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 10,
    fontWeight: '500',
  },
  statusMsgListening: {
    color: '#ef4444',
  },
  helpText: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 5,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  actionBtn: {
    backgroundColor: '#059669',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
    minHeight: 50,
    ...Platform.select({
      ios: {
        shadowColor: '#059669',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 30,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#059669',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalTitleError: {
    color: '#ef4444',
  },
  modalScrollView: {
    maxHeight: 400,
  },
  modalText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    backgroundColor: '#f0fdfa',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ccfbf1',
  },
  closeBtn: {
    backgroundColor: '#4b5563',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});

