# ✅ n8n Integration Setup Checklist

Follow this checklist step-by-step to get n8n working with your telemedicine app!

---

## 📋 Pre-requisites

- [ ] Node.js installed (v14 or higher)
- [ ] npm or npx available
- [ ] Your telemedicine app is working (can run `npm start`)
- [ ] You have a web browser (Chrome, Edge, or Safari recommended)

---

## 🚀 Step 1: Install and Run n8n (5 minutes)

### Terminal 1: Start n8n

- [ ] Open a new terminal window
- [ ] Run: `npx n8n`
- [ ] Wait for n8n to start (may take 1-2 minutes first time)
- [ ] Browser should open automatically to http://localhost:5678
- [ ] If not, manually open: http://localhost:5678

### Create n8n Account

- [ ] Click "Sign up" or "Get started"
- [ ] Enter email and password (stored locally, not sent anywhere)
- [ ] Click "Create account"
- [ ] You should see the n8n dashboard

**✅ Checkpoint**: You should see the n8n interface with "New Workflow" button

---

## 🔧 Step 2: Create Your Workflow (10 minutes)

### Option A: Import Template (Easiest)

- [ ] In n8n, click "Import from File" (top right, or in menu)
- [ ] Select file: `n8n-workflow-template.json`
- [ ] Click "Import"
- [ ] Workflow appears on canvas
- [ ] Click "Save" (top right)
- [ ] Toggle "Active" switch to ON (top right)
- [ ] Skip to Step 3

### Option B: Build Manually (Learning)

#### Add Webhook Node
- [ ] Click "New Workflow"
- [ ] Click the "+" button on canvas
- [ ] Search: "webhook"
- [ ] Click "Webhook" node
- [ ] Configure:
  - [ ] HTTP Method: POST
  - [ ] Path: `telemedicine-patient`
  - [ ] Respond: "Using 'Respond to Webhook' Node"
- [ ] Click "Execute Node" to test

#### Add Set Node
- [ ] Click "+" after Webhook node
- [ ] Search: "set"
- [ ] Click "Set" node
- [ ] Click "Add Value" → "String"
- [ ] Add 4 fields:
  - [ ] Name: `patientName`, Value: `{{ $json.body.name }}`
  - [ ] Name: `symptoms`, Value: `{{ $json.body.symptoms }}`
  - [ ] Name: `timestamp`, Value: `{{ $json.body.timestamp }}`
  - [ ] Name: `platform`, Value: `{{ $json.body.platform }}`

#### Add Respond to Webhook Node
- [ ] Click "+" after Set node
- [ ] Search: "respond to webhook"
- [ ] Click "Respond to Webhook" node
- [ ] Configure:
  - [ ] Respond With: JSON
  - [ ] Response Body: (copy from `n8n-workflow-template.json`)

#### Save and Activate
- [ ] Click "Save" (top right)
- [ ] Name it: "TeleMedicine Nepal - Patient Intake"
- [ ] Toggle "Active" switch to ON

**✅ Checkpoint**: Workflow should show "Active" with green indicator

---

## 🧪 Step 3: Test n8n Webhook (5 minutes)

### Terminal 2: Run Test Script

- [ ] Open a NEW terminal (keep n8n running in Terminal 1)
- [ ] Navigate to your project folder
- [ ] Run: `node test-n8n-integration.js`
- [ ] You should see: "✅ SUCCESS! n8n is working correctly!"

### Verify in n8n

- [ ] Go back to n8n in browser
- [ ] Click "Executions" in left sidebar
- [ ] You should see 1 successful execution
- [ ] Click on it to see the data flow

**✅ Checkpoint**: Test script shows success, execution appears in n8n

---

## 📱 Step 4: Test with Your App (5 minutes)

### Terminal 3: Start Your App

- [ ] Open a NEW terminal (keep n8n running in Terminal 1)
- [ ] Run: `npm start`
- [ ] Press `w` for web
- [ ] Browser opens with your app

### Test Patient Intake

- [ ] App should show: "🔄 n8n Automation Active" badge
- [ ] Enter patient name: "Ram Bahadur"
- [ ] Enter symptoms: "टाउको दुख्छ" (or any text)
- [ ] Click "Save & Get Appointment"
- [ ] You should see success modal with appointment details

### Verify in n8n

- [ ] Go back to n8n
- [ ] Click "Executions"
- [ ] You should see a new execution
- [ ] Click on it to see the patient data

**✅ Checkpoint**: App submits successfully, data appears in n8n executions

---

## 🎓 Step 5: Understand What You Built (Learning)

### Review the Flow

- [ ] Open `ARCHITECTURE.md` to see the system diagram
- [ ] Open `N8N_INTEGRATION_GUIDE.md` for detailed explanation
- [ ] Review `n8n-config.ts` to understand the code

### Explore n8n

- [ ] In n8n, click on each node to see its configuration
- [ ] Click "Execute Node" on individual nodes to test them
- [ ] Try modifying the response data in "Respond to Webhook" node
- [ ] Test again with your app to see the changes

**✅ Checkpoint**: You understand how data flows from app → n8n → back to app

---

## 🚀 Step 6: Extend Your Workflow (Optional)

### Add Google Sheets Integration

- [ ] In n8n workflow, click "+" after "Extract Patient Data"
- [ ] Search: "Google Sheets"
- [ ] Click "Google Sheets" node
- [ ] Click "Create Credential" to connect your Google account
- [ ] Configure:
  - [ ] Operation: Append
  - [ ] Document: Create a new Google Sheet first
  - [ ] Sheet: Sheet1
  - [ ] Map fields: patientName, symptoms, timestamp
- [ ] Save and test

### Add Email Notification

- [ ] Click "+" after Google Sheets
- [ ] Search: "Send Email" or "Gmail"
- [ ] Configure email settings
- [ ] Test sending email to yourself

**✅ Checkpoint**: Data is logged to Google Sheets and email is sent

---

## 🔍 Troubleshooting

### ❌ "n8n connection failed"

- [ ] Check n8n is running: http://localhost:5678
- [ ] Check workflow is Active (green toggle)
- [ ] Check webhook path is: `telemedicine-patient`
- [ ] Check browser console for errors (F12)

### ❌ "Workflow not executing"

- [ ] Click on Webhook node in n8n
- [ ] Copy the Production URL
- [ ] Make sure it matches the URL in `n8n-config.ts`
- [ ] Check "Executions" tab for error messages

### 🔄 Switch Back to Google Apps Script

- [ ] Open `App.tsx`
- [ ] Find line 22: `const USE_N8N = true;`
- [ ] Change to: `const USE_N8N = false;`
- [ ] Save and reload app

---

## 📚 Next Steps

After completing this checklist:

- [ ] Read `N8N_INTEGRATION_GUIDE.md` for advanced features
- [ ] Explore n8n workflow templates: https://n8n.io/workflows
- [ ] Join n8n community: https://community.n8n.io
- [ ] Plan your next automation workflow
- [ ] Consider deploying n8n to production

---

## 🎉 Congratulations!

You've successfully integrated n8n workflow automation into your telemedicine app!

**What you learned:**
- ✅ How to install and run n8n
- ✅ How to create automation workflows
- ✅ How to connect your app to n8n via webhooks
- ✅ How to process and respond to data
- ✅ How to extend workflows with integrations

**Keep learning:**
- Explore more n8n nodes
- Build complex workflows
- Add more integrations
- Deploy to production

---

**Need help?** Check the documentation files or ask questions!

