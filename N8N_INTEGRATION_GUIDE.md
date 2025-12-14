# 🔄 n8n Integration Guide for TeleMedicine Nepal

## 📚 What is n8n?

n8n is a **workflow automation platform** that connects your app to other services. Think of it as a "middleman" that:
- Receives data from your app
- Processes it (validates, transforms, enriches)
- Sends it to multiple destinations (Google Sheets, Email, SMS, Database, etc.)
- Can trigger actions based on conditions

## 🎯 Our Simple Workflow

```
Patient App → n8n Webhook → Process Data → Google Sheets → Email Doctor
```

---

## 🚀 Step 1: Install and Run n8n

### Option A: Quick Start (npx - Recommended for beginners)

```bash
# Run n8n without installing
npx n8n
```

### Option B: Install Globally

```bash
# Install n8n globally
npm install -g n8n

# Run n8n
n8n
```

### Option C: Docker (Advanced)

```bash
docker run -it --rm --name n8n -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n
```

After running any of these commands:
1. n8n will start on **http://localhost:5678**
2. Open your browser and go to http://localhost:5678
3. Create an account (stored locally)

---

## 🔧 Step 2: Create Your First Workflow

### 2.1 Create a New Workflow

1. Click **"New Workflow"** in n8n
2. You'll see a blank canvas

### 2.2 Add a Webhook Node (Trigger)

1. Click the **"+"** button
2. Search for **"Webhook"**
3. Select **"Webhook"** node
4. Configure:
   - **HTTP Method**: POST
   - **Path**: `telemedicine-patient`
   - Click **"Listen for Test Event"**
5. Copy the webhook URL (e.g., `http://localhost:5678/webhook-test/telemedicine-patient`)

### 2.3 Add Processing Nodes

**Node 2: Set Node (Process Data)**
- Extracts and formats the patient data
- Click **"+"** after Webhook → Search "Set" → Add "Set" node
- Add fields:
  - `patientName` = `{{ $json.body.name }}`
  - `symptoms` = `{{ $json.body.symptoms }}`
  - `timestamp` = `{{ $now }}`

**Node 3: Google Sheets (Save Data)**
- Click **"+"** → Search "Google Sheets" → Add
- Configure:
  - **Operation**: Append
  - **Spreadsheet**: Create a new Google Sheet first
  - **Sheet**: Sheet1
  - Map fields: Name, Symptoms, Timestamp

**Node 4: Send Email (Notify Doctor)**
- Click **"+"** → Search "Send Email" → Add
- Configure:
  - **To**: doctor@example.com
  - **Subject**: New Patient Request
  - **Body**: Use template with patient data

### 2.4 Activate Workflow

1. Click **"Save"** (top right)
2. Toggle **"Active"** switch to ON
3. Copy the **Production Webhook URL**

---

## 📱 Step 3: Update Your React Native App

We'll modify `App.tsx` to send data to n8n instead of Google Apps Script.

### What We'll Change:

```typescript
// OLD: Google Apps Script
const BACKEND_URL = "https://script.google.com/macros/s/...";

// NEW: n8n Webhook
const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/telemedicine-patient";
```

---

## 🧪 Step 4: Test the Integration

1. **Start n8n**: `npx n8n` (in one terminal)
2. **Start your app**: `npm start` (in another terminal)
3. **Test the flow**:
   - Enter patient name and symptoms
   - Click "Save & Get Appointment"
   - Check n8n workflow executions
   - Verify data in Google Sheets
   - Check email notification

---

## 🎓 Learning Resources

- **n8n Documentation**: https://docs.n8n.io
- **n8n Community**: https://community.n8n.io
- **Video Tutorials**: https://www.youtube.com/c/n8n-io

---

## 🔐 Production Deployment

For production, you'll need to:
1. Deploy n8n to a server (DigitalOcean, AWS, Heroku)
2. Use HTTPS for webhooks
3. Add authentication to webhooks
4. Set up environment variables

---

## 💡 Next Steps

After this basic integration works, you can:
- Add SMS notifications (Twilio)
- Integrate with WhatsApp
- Add appointment scheduling
- Create patient follow-up reminders
- Build doctor approval workflows

