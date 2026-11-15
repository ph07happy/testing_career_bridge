/**
 * Free-Tier Email Notification Service — Career Bridge
 * Uses Google Apps Script MailApp or EmailJS (free tier), with graceful local fallback.
 */

const APPS_SCRIPT_URL = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export const emailService = {
  /**
   * Sends confirmation email to Employer after posting a job
   */
  async sendJobPostingConfirmation({
    employerName,
    employerEmail,
    firmName,
    jobProfile,
    jobId,
    deadline,
    openings,
    stipend
  }) {
    const subject = `Job Posted Successfully: ${jobProfile} [${jobId}] - Career Bridge`;
    const message = `
Dear ${employerName},

Congratulations! Your job posting for "${jobProfile}" has been published successfully on Career Bridge (an initiative by Rotaract District 3011).

Job Details:
- Job ID: ${jobId}
- Company: ${firmName}
- Openings: ${openings}
- Stipend / CTC: ${stipend}
- Application Deadline: ${deadline}

You can track applications, update candidate status, and export applicant data anytime from your Employer Dashboard.

Warm regards,
Team Career Bridge
Rotaract District 3011
https://rotaract3011.org
    `.trim();

    return this._dispatchEmail({
      toEmail: employerEmail,
      recipientName: employerName,
      subject,
      message,
      action: 'JOB_POSTED_EMAIL',
      meta: { jobId, jobProfile, firmName }
    });
  },

  /**
   * Sends confirmation email to Candidate after submitting an application
   */
  async sendApplicationConfirmation({
    candidateName,
    candidateEmail,
    jobProfile,
    companyName,
    applicationId
  }) {
    const subject = `Application Received: ${jobProfile} at ${companyName} [${applicationId}]`;
    const message = `
Dear ${candidateName},

Your application for the role of "${jobProfile}" at "${companyName}" has been successfully submitted via Career Bridge (an initiative by Rotaract District 3011).

Application Details:
- Application ID: ${applicationId}
- Role: ${jobProfile}
- Organization: ${companyName}
- Submitted: ${new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())}

You can check the progress of your application on your Job Finder Dashboard.

Best wishes for your career journey!

Warm regards,
Team Career Bridge
Rotaract District 3011
https://rotaract3011.org
    `.trim();

    return this._dispatchEmail({
      toEmail: candidateEmail,
      recipientName: candidateName,
      subject,
      message,
      action: 'APPLICATION_SUBMITTED_EMAIL',
      meta: { applicationId, jobProfile, companyName }
    });
  },

  /**
   * Internal dispatcher prioritizing Google Apps Script or EmailJS
   */
  async _dispatchEmail({ toEmail, recipientName, subject, message, action, meta }) {
    // 1. Google Apps Script Web App (Free: 100 emails/day)
    if (APPS_SCRIPT_URL && !APPS_SCRIPT_URL.includes('your_deployment_id')) {
      try {
        await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action,
            toEmail,
            recipientName,
            subject,
            message,
            ...meta
          }),
          mode: 'no-cors'
        });
        return { success: true, provider: 'Google Apps Script' };
      } catch (err) {
        console.warn('Google Apps Script email dispatcher error:', err);
      }
    }

    // 2. EmailJS Free Tier (200 emails/month)
    if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
      try {
        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: EMAILJS_TEMPLATE_ID,
            user_id: EMAILJS_PUBLIC_KEY,
            template_params: {
              to_email: toEmail,
              to_name: recipientName,
              subject,
              message
            }
          })
        });
        if (response.ok) {
          return { success: true, provider: 'EmailJS' };
        }
      } catch (err) {
        console.warn('EmailJS email dispatcher error:', err);
      }
    }

    // 3. Graceful simulation/logging for local development
    console.info(`[Email Service Simulation] Dispatched to ${toEmail}:`, {
      subject,
      action,
      meta
    });
    return { success: true, simulated: true };
  }
};
