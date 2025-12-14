# 🚀 n8n Quick Start Guide - TeleMedicine Nepal

## 📋 What You'll Learn

By following this guide, you'll:
1. ✅ Install and run n8n locally
2. ✅ Create your first automation workflow
3. ✅ Connect your React Native app to n8n
4. ✅ Test the complete integration
5. ✅ Understand how to extend the workflow

---

## 🎯 Step 1: Install and Run n8n (5 minutes)

### Option 1: Quick Start with npx (Recommended)

Open a **new terminal** and run:

```bash
npx n8n
```

**What happens:**
- n8n downloads and starts automatically
- Opens at `http://localhost:5678`
- Your browser should open automatically
- Create an account (stored locally on your computer)

### Option 2: Install Globally

```bash
npm install -g n8n
n8n
```

### ✅ Verify n8n is Running

1. Open browser: http://localhost:5678
2. You should see the n8n login/signup page
3. Create an account (email + password)
4. You'll see the n8n dashboard

---

## 🔧 Step 2: Create Your First Workflow (10 minutes)

### Method A: Import the Template (Easiest)

1. In n8n, click **"Import from File"** (top right)
2. Select the file: `n8n-workflow-template.json`
3. Click **"Import"**
4. The workflow is ready! Skip to Step 3.

### Method B: Build from Scratch (Learning)

#### 2.1 Create New Workflow

1. Click **"New Workflow"** button
2. Name it: "TeleMedicine Nepal - Patient Intake"

#### 2.2 Add Webhook Node (Trigger)

1. Click the **"+"** button on the canvas
2. Search: **"Webhook"**
3. Click **"Webhook"** node
4. Configure:
   - **HTTP Method**: `POST`
   - **Path**: `telemedicine-patient`
   - **Respond**: `Using 'Respond to Webhook' Node`
5. Click **"Execute Node"** to test
6. Copy the **Webhook URL** (e.g., `http://localhost:5678/webhook/telemedicine-patient`)

#### 2.3 Add Set Node (Process Data)

1. Click **"+"** after the Webhook node
2. Search: **"Set"**
3. Add these fields:
   - **Name**: `patientName` | **Value**: `{{ $json.body.name }}`
   - **Name**: `symptoms` | **Value**: `{{ $json.body.symptoms }}`
   - **Name**: `timestamp` | **Value**: `{{ $json.body.timestamp }}`
   - **Name**: `platform` | **Value**: `{{ $json.body.platform }}`

#### 2.4 Add Respond to Webhook Node

1. Click **"+"** after the Set node
2. Search: **"Respond to Webhook"**
3. Configure:
   - **Respond With**: `JSON`
   - **Response Body**:
   ```json
   {
     "success": true,
     "message": "Patient data received successfully",
     "appointmentDetails": {
       "specialist": "Neurologist",
       "doctor": "Dr. Raj",
       "hospital": "Norvic",
       "time": "9-1"
     }
   }
   ```

#### 2.5 Save and Activate

1. Click **"Save"** (top right)
2. Toggle **"Active"** switch to **ON**
3. Your workflow is now live! 🎉

---

## 📱 Step 3: Test the Integration (5 minutes)

### 3.1 Start Your App

In a **new terminal** (keep n8n running in the first one):

```bash
npm start
```

Then press **`w`** for web (easiest to test)

### 3.2 Test the Flow

1. Open the app in your browser
2. You should see: **"🔄 n8n Automation Active"** badge
3. Enter patient name: "Ram Bahadur"
4. Enter symptoms: "टाउको दुख्छ" (or any text)
5. Click **"Save & Get Appointment"**

### 3.3 Verify in n8n

1. Go back to n8n dashboard
2. Click **"Executions"** (left sidebar)
3. You should see a successful execution
4. Click on it to see the data flow

---

## 🎓 Understanding the Flow

```
Your App → n8n Webhook → Process Data → Respond to App
```

**What happens:**
1. User submits symptoms in the app
2. App sends POST request to n8n webhook
3. n8n receives data and processes it
4. n8n responds with appointment details
5. App shows confirmation to user

---

## 🔍 Troubleshooting

### ❌ "n8n connection failed"

**Problem**: App can't reach n8n

**Solutions**:
1. Make sure n8n is running: `npx n8n`
2. Check n8n is on port 5678: http://localhost:5678
3. Make sure workflow is **Active** (toggle switch ON)
4. Check the webhook path matches: `telemedicine-patient`

### ❌ "Workflow not found"

**Problem**: Webhook URL is wrong

**Solutions**:
1. In n8n, click on the Webhook node
2. Copy the **Production URL**
3. Update `n8n-config.ts` if needed

### 🔄 Switch Back to Google Apps Script

If n8n isn't working, you can switch back:

1. Open `App.tsx`
2. Find line 22: `const USE_N8N = true;`
3. Change to: `const USE_N8N = false;`
4. Save and reload the app

---

## 🚀 Next Steps: Extend Your Workflow

Now that the basic integration works, you can add more nodes:

### Add Google Sheets Integration

1. Click **"+"** after "Extract Patient Data"
2. Search: **"Google Sheets"**
3. Connect your Google account
4. Configure to append data to a spreadsheet

### Add Email Notification

1. Click **"+"** after Google Sheets
2. Search: **"Send Email"** or **"Gmail"**
3. Configure to send email to doctor

### Add SMS Notification (Twilio)

1. Click **"+"** 
2. Search: **"Twilio"**
3. Configure to send SMS to doctor

---

## 📚 Learning Resources

- **n8n Docs**: https://docs.n8n.io
- **n8n Community**: https://community.n8n.io
- **Video Tutorials**: https://www.youtube.com/c/n8n-io
- **Workflow Templates**: https://n8n.io/workflows

---

## 💡 Tips for Learning

1. **Start Simple**: Get the basic webhook working first
2. **Test Each Node**: Use "Execute Node" to test individual steps
3. **Check Executions**: Always check the Executions tab to debug
4. **Use Templates**: Browse n8n.io/workflows for inspiration
5. **Ask Questions**: The n8n community is very helpful!

---

**You're all set! 🎉**

Your telemedicine app now has powerful automation capabilities with n8n!

