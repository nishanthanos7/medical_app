# 🏗️ TeleMedicine Nepal - Architecture Overview

## 📊 System Architecture

### Current Architecture (with n8n)

```
┌─────────────────────────────────────────────────────────────────┐
│                     PATIENT MOBILE APP                          │
│  (React Native + Expo)                                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Voice Input  │  │ Text Input   │  │ Submit Form  │         │
│  │ (Nepali)     │  │              │  │              │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ HTTP POST
                              │ (Patient Data)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      n8n WORKFLOW ENGINE                        │
│                   (http://localhost:5678)                       │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Webhook    │→ │ Process Data │→ │   Response   │         │
│  │   Trigger    │  │   (Set Node) │  │   to App     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                              │                                  │
│                              ├─────────────┬──────────────┐     │
│                              ▼             ▼              ▼     │
│                    ┌──────────────┐ ┌──────────┐ ┌──────────┐  │
│                    │Google Sheets │ │  Email   │ │   SMS    │  │
│                    │   (Logging)  │ │ (Doctor) │ │(Patient) │  │
│                    └──────────────┘ └──────────┘ └──────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Fallback Architecture (Google Apps Script)

```
┌─────────────────────────────────────────────────────────────────┐
│                     PATIENT MOBILE APP                          │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ HTTP POST (FormData)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Google Apps Script (Cloud Function)                │
│                                                                 │
│  Processes data and returns hardcoded appointment info          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### 1. Patient Input
- Patient speaks or types symptoms in Nepali
- Voice recognition converts speech to text (Web Speech API / expo-speech-recognition)
- Data collected: Name, Symptoms, Timestamp, Platform

### 2. Data Submission
- App sends POST request to n8n webhook
- Payload format:
  ```json
  {
    "name": "Ram Bahadur",
    "symptoms": "टाउको दुख्छ",
    "timestamp": "2025-12-14T10:30:00Z",
    "platform": "web"
  }
  ```

### 3. n8n Processing
- **Webhook Node**: Receives the data
- **Set Node**: Extracts and formats fields
- **Parallel Processing**:
  - Google Sheets: Logs patient data
  - Email: Notifies doctor
  - SMS: Sends confirmation to patient
- **Response Node**: Returns appointment details

### 4. App Response
- App receives appointment confirmation
- Displays to patient:
  - Specialist type
  - Doctor name
  - Hospital
  - Appointment time

---

## 🛠️ Technology Stack

### Frontend (Mobile App)
- **Framework**: React Native + Expo
- **Language**: TypeScript
- **Voice Recognition**:
  - Web: Web Speech API (Chrome/Edge/Safari)
  - Native: expo-speech-recognition (requires dev build)
- **UI**: React Native components (no external UI library)

### Backend (Automation)
- **Primary**: n8n (self-hosted workflow automation)
- **Fallback**: Google Apps Script
- **Webhook**: HTTP POST endpoint

### Integrations (via n8n)
- **Google Sheets**: Data logging
- **Email**: Gmail / SMTP
- **SMS**: Twilio / other SMS providers
- **WhatsApp**: Twilio / WhatsApp Business API
- **Database**: PostgreSQL / MySQL (optional)

---

## 🔐 Security Considerations

### Current (Development)
- ⚠️ Webhook is public (no authentication)
- ⚠️ Running on localhost (not accessible from internet)
- ⚠️ No data encryption

### Production Recommendations
1. **Authentication**: Add API key or OAuth to webhook
2. **HTTPS**: Deploy n8n with SSL certificate
3. **Rate Limiting**: Prevent abuse
4. **Data Encryption**: Encrypt sensitive patient data
5. **HIPAA Compliance**: If handling real medical data
6. **Access Control**: Restrict who can access workflows

---

## 📈 Scalability

### Current Capacity
- **n8n**: Can handle 100s of requests per minute
- **Bottleneck**: Google Sheets (limited to 100 requests/100 seconds)

### Scaling Options
1. **Replace Google Sheets** with PostgreSQL/MySQL
2. **Deploy n8n** to cloud (DigitalOcean, AWS, Heroku)
3. **Add Queue System** for high-volume processing
4. **Use n8n Cloud** for managed hosting

---

## 🚀 Deployment Options

### n8n Deployment

#### Option 1: DigitalOcean (Recommended)
- $5/month droplet
- One-click n8n installation
- Easy SSL setup with Let's Encrypt

#### Option 2: Heroku
- Free tier available
- Easy deployment with Git
- Automatic SSL

#### Option 3: Docker on VPS
- Full control
- Any VPS provider (AWS, Linode, etc.)
- Requires more setup

#### Option 4: n8n Cloud
- Managed hosting
- No server management
- Paid plans starting at $20/month

### Mobile App Deployment

#### Web Version
- Deploy to Vercel/Netlify (free)
- Works with voice recognition
- Instant deployment

#### Mobile Version
- **Expo Go**: Limited (no voice on mobile)
- **Development Build**: Full features
- **EAS Build**: Production-ready builds
- **App Stores**: Publish to Google Play / App Store

---

## 🎯 Future Enhancements

### Phase 1 (Current)
- ✅ Basic patient intake
- ✅ Nepali voice recognition
- ✅ n8n integration
- ✅ Google Sheets logging

### Phase 2 (Next)
- [ ] Doctor approval workflow
- [ ] SMS notifications
- [ ] Email confirmations
- [ ] Appointment scheduling

### Phase 3 (Advanced)
- [ ] Video consultation integration
- [ ] Payment processing
- [ ] Electronic health records (EHR)
- [ ] Multi-language support
- [ ] AI-powered symptom analysis

---

## 📚 File Structure

```
telemedicine-nepal/
├── App.tsx                      # Main app component
├── n8n-config.ts               # n8n integration utilities
├── package.json                # Dependencies
├── README.md                   # Main documentation
├── N8N_QUICK_START.md         # n8n setup guide
├── N8N_INTEGRATION_GUIDE.md   # Detailed n8n guide
├── ARCHITECTURE.md            # This file
├── n8n-workflow-template.json # Importable workflow
├── test-n8n-integration.js    # Test script
└── assets/                    # Images and icons
```

---

## 🤝 Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 📞 Support

For questions or issues:
- Check the documentation files
- Review n8n docs: https://docs.n8n.io
- Open an issue on GitHub
- Contact the development team

---

**Built with ❤️ for Nepal's healthcare 🇳🇵**

