/**
 * ThreadCounty Email Service — powered by EmailJS
 *
 * Setup (one-time):
 *  1. Create a free account at https://www.emailjs.com
 *  2. Add a Gmail/Outlook service → copy Service ID
 *  3. Create an email template with variables:
 *       {{from_name}}, {{from_email}}, {{subject}}, {{message}}, {{to_email}}
 *     Copy Template ID
 *  4. Copy your Public Key from Account → API Keys
 *  5. Add to Replit Secrets:
 *       VITE_EMAILJS_SERVICE_ID  = service_xxxxxxx
 *       VITE_EMAILJS_TEMPLATE_ID = template_xxxxxxx
 *       VITE_EMAILJS_PUBLIC_KEY  = xxxxxxxxxxxxxxxxxxxx
 *
 * Without secrets set, the service logs a warning and returns success
 * so the rest of the form flow (Supabase save, toast, etc.) still works.
 */

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const isConfigured = () =>
  Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY &&
    SERVICE_ID !== "YOUR_SERVICE_ID");

let _emailjsLoaded = false;

async function loadEmailJS() {
  if (_emailjsLoaded) return;
  // Dynamic import so it's only loaded when needed
  const ejs = await import("@emailjs/browser");
  ejs.default.init(PUBLIC_KEY);
  _emailjsLoaded = true;
}

/**
 * Send a contact form email to the admin.
 * @param {{ name: string, email: string, subject: string, message: string }} params
 * @returns {Promise<{ success: boolean, method: "emailjs"|"fallback" }>}
 */
export async function sendContactEmail({ name, email, subject, message }) {
  if (!isConfigured()) {
    console.warn(
      "[EmailService] EmailJS not configured. Set VITE_EMAILJS_SERVICE_ID, " +
      "VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY in Replit Secrets."
    );
    return { success: true, method: "fallback" };
  }

  try {
    await loadEmailJS();
    const ejs = await import("@emailjs/browser");
    await ejs.default.send(SERVICE_ID, TEMPLATE_ID, {
      from_name:   name,
      from_email:  email,
      subject:     subject || "ThreadCounty Contact",
      message:     message,
      to_email:    "misalharsh07@gmail.com",
      reply_to:    email,
    });
    return { success: true, method: "emailjs" };
  } catch (err) {
    console.error("[EmailService] EmailJS send failed:", err);
    throw new Error("Email delivery failed. Your message was saved and we will respond shortly.");
  }
}

/**
 * Send a welcome / confirmation email back to the user after they contact us.
 * Uses a separate auto-reply template if VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID is set,
 * otherwise skips gracefully.
 */
export async function sendAutoReply({ name, email }) {
  const autoReplyTemplate = import.meta.env.VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID;
  if (!isConfigured() || !autoReplyTemplate) return;

  try {
    await loadEmailJS();
    const ejs = await import("@emailjs/browser");
    await ejs.default.send(SERVICE_ID, autoReplyTemplate, {
      to_name:  name,
      to_email: email,
      from_name: "ThreadCounty Team",
    });
  } catch {
    // Silent — auto-reply failure should not block the main flow
  }
}

/**
 * Send an analysis-complete notification email to the user.
 * Requires VITE_EMAILJS_ANALYSIS_TEMPLATE_ID.
 */
export async function sendAnalysisCompleteEmail({ userEmail, fabricType, score, grade }) {
  const analysisTemplate = import.meta.env.VITE_EMAILJS_ANALYSIS_TEMPLATE_ID;
  if (!isConfigured() || !analysisTemplate) return;

  try {
    await loadEmailJS();
    const ejs = await import("@emailjs/browser");
    await ejs.default.send(SERVICE_ID, analysisTemplate, {
      to_email:    userEmail,
      fabric_type: fabricType || "Unknown",
      score:       score || "N/A",
      grade:       grade || "N/A",
    });
  } catch {
    // Silent
  }
}

export const emailServiceConfigured = isConfigured;
