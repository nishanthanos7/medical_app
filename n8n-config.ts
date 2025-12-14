/**
 * n8n Integration Configuration
 * 
 * This file contains the configuration for integrating with n8n workflows.
 * n8n is a workflow automation tool that will handle:
 * - Receiving patient data
 * - Saving to Google Sheets
 * - Sending notifications to doctors
 * - Managing appointment workflows
 */

// n8n Webhook Configuration
export const N8N_CONFIG = {
  // Local development URL (when running n8n locally)
  // Run: npx n8n
  // Then n8n will be available at http://localhost:5678
  LOCAL_WEBHOOK_URL: 'http://localhost:5678/webhook/telemedicine-patient',
  
  // Production URL (when you deploy n8n to a server)
  // Replace this with your actual n8n server URL
  PRODUCTION_WEBHOOK_URL: 'https://your-n8n-server.com/webhook/telemedicine-patient',
  
  // Use local for development, production for deployed app
  USE_PRODUCTION: false,
};

// Get the active webhook URL based on environment
export const getN8nWebhookUrl = (): string => {
  return N8N_CONFIG.USE_PRODUCTION 
    ? N8N_CONFIG.PRODUCTION_WEBHOOK_URL 
    : N8N_CONFIG.LOCAL_WEBHOOK_URL;
};

// Type definitions for patient data
export interface PatientData {
  name: string;
  symptoms: string;
  timestamp?: string;
  platform?: string;
}

// Type definitions for n8n response
export interface N8nResponse {
  success: boolean;
  message?: string;
  appointmentDetails?: {
    specialist: string;
    doctor: string;
    hospital: string;
    time: string;
  };
  error?: string;
}

/**
 * Send patient data to n8n webhook
 * 
 * @param patientData - The patient information to send
 * @returns Promise with the n8n response
 */
export const sendToN8n = async (patientData: PatientData): Promise<N8nResponse> => {
  const webhookUrl = getN8nWebhookUrl();
  
  try {
    console.log('📤 Sending data to n8n:', webhookUrl);
    console.log('📋 Patient data:', patientData);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: patientData.name,
        symptoms: patientData.symptoms,
        timestamp: patientData.timestamp || new Date().toISOString(),
        platform: patientData.platform || 'mobile',
      }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ n8n response:', data);
    
    return {
      success: true,
      message: 'Data sent successfully',
      appointmentDetails: data.appointmentDetails,
    };
  } catch (error) {
    console.error('❌ Error sending to n8n:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

/**
 * Fallback to Google Apps Script if n8n is not available
 * This ensures the app still works even if n8n is down
 */
export const sendToGoogleAppsScript = async (
  patientData: PatientData,
  googleScriptUrl: string
): Promise<N8nResponse> => {
  try {
    console.log('📤 Fallback: Sending to Google Apps Script');
    
    const formData = new FormData();
    formData.append('name', patientData.name);
    formData.append('symptoms', patientData.symptoms);
    
    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    
    if (data.result === 'success') {
      return {
        success: true,
        message: 'Data sent successfully (via Google Apps Script)',
      };
    } else {
      throw new Error(data.error || 'Unknown error');
    }
  } catch (error) {
    console.error('❌ Error with Google Apps Script:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

/**
 * Smart send function that tries n8n first, then falls back to Google Apps Script
 * This provides resilience and ensures the app always works
 */
export const sendPatientData = async (
  patientData: PatientData,
  googleScriptUrl?: string
): Promise<N8nResponse> => {
  // Try n8n first
  const n8nResult = await sendToN8n(patientData);
  
  if (n8nResult.success) {
    return n8nResult;
  }
  
  // If n8n fails and we have a Google Apps Script URL, try that
  if (googleScriptUrl) {
    console.log('⚠️ n8n failed, trying Google Apps Script fallback...');
    return await sendToGoogleAppsScript(patientData, googleScriptUrl);
  }
  
  // If both fail, return the n8n error
  return n8nResult;
};

