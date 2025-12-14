# 🏥 TeleMedicine Nepal

React Native/Expo app with **Nepali voice recognition** for medical consultations.

**NEW:** 🔄 **n8n Automation Integration** - Automate patient intake, notifications, and workflows!

## 🚀 Quick Start

```bash
npm install
npm start
```

Then:
- Press **`w`** for web (voice works ✅)
- Scan QR with Expo Go (typing only, voice doesn't work in Expo Go)

## 🔄 n8n Automation (NEW!)

This app now supports **n8n workflow automation** for:
- 📊 Automatic data logging to Google Sheets
- 📧 Email notifications to doctors
- 📱 SMS/WhatsApp alerts
- 🔄 Custom workflow automation

**Quick Setup:**
1. Run n8n: `npx n8n`
2. Import workflow: `n8n-workflow-template.json`
3. Activate the workflow
4. Test with: `node test-n8n-integration.js`

📖 **Full Guide**: See [N8N_QUICK_START.md](./N8N_QUICK_START.md)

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

