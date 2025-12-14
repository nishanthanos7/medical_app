# 🏥 TeleMedicine Nepal

React Native/Expo app with **Nepali voice recognition** for medical consultations.

## 🚀 Quick Start

```bash
npm install
npm start
```

Then:
- Press **`w`** for web (voice works ✅)
- Scan QR with Expo Go (typing only, voice doesn't work in Expo Go)

## 🎤 Voice Recognition

| Platform | Voice | Notes |
|----------|-------|-------|
| **Web** | ✅ Works | Chrome/Edge/Safari - full Nepali support |
| **Expo Go** | ❌ No | Platform limitation - type manually |
| **Dev Build** | ✅ Works | Run `npx expo prebuild && npx expo run:android` |

## 🔧 Troubleshooting Voice on Web

### Check Browser Console
Open DevTools (F12) and look for error messages when you click the microphone button.

### Grant Microphone Permission
1. Click the 🔒 lock icon in the address bar
2. Allow microphone access
3. Refresh the page

### Use Supported Browser
- ✅ Chrome (best support)
- ✅ Edge (best support)
- ✅ Safari (works with permissions)
- ❌ Firefox (limited support)

### Common Errors

**"Speech recognition not supported"**
- Use Chrome or Edge browser

**"Microphone permission denied"**
- Click lock icon → Allow microphone → Refresh

**"No speech detected"**
- Speak clearly in Nepali
- Check microphone is working: chrome://settings/content/microphone
- Test with another app to verify mic works

**Voice starts but stops immediately**
- Check browser console for errors
- May need internet connection (Web Speech API uses Google servers)
- Try speaking immediately after clicking mic button

### Debug Mode
The app now has detailed console logging. Open browser DevTools (F12) and watch the Console tab:
- 🌐 Initialization messages
- 🎤 Start/stop events
- 📝 Transcription results
- ❌ Error details

## 📱 Mobile Development Build

For voice on mobile (not Expo Go):

```bash
npx expo prebuild
npx expo run:android  # or run:ios
```

## 🛠️ Tech Stack

- React Native + Expo
- Web Speech API (web)
- expo-speech-recognition (native)
- Nepali (ne-NP) language support

---

**Made for Nepal's healthcare 🇳🇵**

