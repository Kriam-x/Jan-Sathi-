import axios from "axios";

/**
 * Normalizes phone numbers:
 * - Extracts 10-digit format for Indian SMS gateways (e.g. "9876543210")
 * - Formats standard E.164 format for international gateways (e.g. "+919876543210")
 * @param {string} phone
 * @returns {{ raw: string, e164: string, clean10: string }}
 */
export const normalizePhoneNumber = (phone) => {
  if (!phone) return { raw: "", e164: "", clean10: "" };

  const cleaned = phone.replace(/[^0-9+]/g, "");
  let digitsOnly = cleaned.replace(/\+/g, "");

  // If 12 digits starting with 91 (India country code), get last 10 digits
  let clean10 = digitsOnly;
  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
    clean10 = digitsOnly.slice(2);
  } else if (digitsOnly.length > 10) {
    clean10 = digitsOnly.slice(-10);
  }

  // Build E.164 format (default to +91 if 10 digits without country code)
  let e164 = cleaned;
  if (!e164.startsWith("+")) {
    if (digitsOnly.length === 10) {
      e164 = `+91${digitsOnly}`;
    } else {
      e164 = `+${digitsOnly}`;
    }
  }

  return { raw: phone, e164, clean10 };
};

/**
 * Dispatches an SMS OTP via the configured provider (Fast2SMS, Twilio, 2Factor, or Custom Gateway).
 * Falls back gracefully to console logging if no SMS provider key is set or if SMS gateway fails.
 *
 * @param {string} phone - Target phone number
 * @param {string} otp - 6-digit numeric OTP
 * @param {"login"|"vote"|"generic"} purpose - Context of the OTP
 * @returns {Promise<{ success: boolean, provider: string, messageId?: string, note?: string }>}
 */
export const sendSmsOtp = async (phone, otp, purpose = "login") => {
  const { e164, clean10 } = normalizePhoneNumber(phone);

  const message =
    purpose === "vote"
      ? `Your OTP to verify your vote on Civic Tracker is: ${otp}. Do not share this code. Valid for 5 minutes.`
      : `Your Civic Tracker login verification OTP is: ${otp}. Valid for 5 minutes.`;

  // 1. FAST2SMS Provider (Instant for Indian Numbers)
  const fast2smsKey = process.env.FAST2SMS_API_KEY || (process.env.SMS_PROVIDER === "fast2sms" ? process.env.SMS_PROVIDER_API_KEY : null);
  if (fast2smsKey && fast2smsKey !== "change_me") {
    // Try Quick SMS Route ("q") first (doesn't require website domain verification)
    try {
      const response = await axios.post(
        "https://www.fast2sms.com/dev/bulkV2",
        {
          message: message,
          language: "english",
          route: "q",
          numbers: clean10
        },
        {
          headers: {
            authorization: fast2smsKey,
            "Content-Type": "application/json"
          },
          timeout: 10000
        }
      );

      if (response.data && (response.data.return === true || response.data.status_code === 200)) {
        console.log(`✅ [FAST2SMS] Real SMS dispatched to ${clean10}. (Request ID: ${response.data.request_id || "N/A"})`);
        return { success: true, provider: "fast2sms", messageId: response.data.request_id };
      }
    } catch (err1) {
      // Try OTP Route if Quick Route returned an error
      try {
        const otpResponse = await axios.post(
          "https://www.fast2sms.com/dev/bulkV2",
          {
            variables_values: otp,
            route: "otp",
            numbers: clean10
          },
          {
            headers: {
              authorization: fast2smsKey,
              "Content-Type": "application/json"
            },
            timeout: 10000
          }
        );

        if (otpResponse.data && (otpResponse.data.return === true || otpResponse.data.status_code === 200)) {
          console.log(`✅ [FAST2SMS OTP] Real SMS sent to ${clean10}.`);
          return { success: true, provider: "fast2sms", messageId: otpResponse.data.request_id };
        }
      } catch (err2) {
        console.warn(`⚠️ [FAST2SMS API Note] Gateway response: ${err1.response?.data?.message || err1.message}`);
      }
    }
  }

  // 2. Twilio Provider (Global Standard)
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_MESSAGING_SERVICE_SID;

  if (twilioSid && twilioAuthToken && twilioSid !== "change_me" && twilioAuthToken !== "change_me") {
    try {
      const authHeader = Buffer.from(`${twilioSid}:${twilioAuthToken}`).toString("base64");
      const params = new URLSearchParams();
      params.append("To", e164);
      if (twilioFrom?.startsWith("MG")) {
        params.append("MessagingServiceSid", twilioFrom);
      } else {
        params.append("From", twilioFrom);
      }
      params.append("Body", message);

      const twilioRes = await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        params.toString(),
        {
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/x-www-form-urlencoded"
          },
          timeout: 10000
        }
      );

      console.log(`✅ [TWILIO] SMS OTP sent successfully to ${e164}. SID: ${twilioRes.data?.sid}`);
      return { success: true, provider: "twilio", messageId: twilioRes.data?.sid };
    } catch (err) {
      console.error(`❌ [TWILIO Error] Failed to send SMS to ${phone}: ${err.response?.data?.message || err.message}`);
    }
  }

  // 3. 2Factor.in Provider (India OTP Route)
  const twoFactorKey = process.env.TWO_FACTOR_API_KEY;
  if (twoFactorKey && twoFactorKey !== "change_me") {
    try {
      const twoFactorUrl = `https://2factor.in/API/V1/${twoFactorKey}/SMS/${clean10}/${otp}/OTP1`;
      const res = await axios.get(twoFactorUrl, { timeout: 10000 });
      if (res.data?.Status === "Success") {
        console.log(`✅ [2FACTOR] SMS OTP sent successfully to ${clean10}. Session: ${res.data.Details}`);
        return { success: true, provider: "2factor", messageId: res.data.Details };
      }
    } catch (err) {
      console.error(`❌ [2FACTOR Error] Failed to send OTP to ${phone}: ${err.response?.data?.Details || err.message}`);
    }
  }

  // 4. Custom HTTP SMS Gateway / Webhook
  const customGatewayUrl = process.env.SMS_CUSTOM_GATEWAY_URL;
  if (customGatewayUrl) {
    try {
      const res = await axios.post(customGatewayUrl, {
        phone: e164,
        cleanPhone: clean10,
        otp,
        message,
        purpose
      }, { timeout: 10000 });
      console.log(`✅ [CUSTOM SMS GATEWAY] Dispatched OTP to ${phone}.`);
      return { success: true, provider: "custom_gateway", response: res.data };
    } catch (err) {
      console.error(`❌ [CUSTOM SMS GATEWAY Error] Failed to send SMS: ${err.message}`);
    }
  }

  // 5. Console Fallback (Development & Testing)
  console.log(`\n======================================================`);
  console.log(`📱 [SMS OTP DISPATCH - DEV / LOCAL FALLBACK]`);
  console.log(`➡️  Phone Number : ${phone} (${e164})`);
  console.log(`🔐  OTP Code     : ${otp}`);
  console.log(`🎯  Purpose      : ${purpose.toUpperCase()}`);
  console.log(`💬  Message Body : "${message}"`);
  console.log(`======================================================\n`);

  return {
    success: true,
    provider: "console_fallback",
    note: "Dispatched to terminal log. Configure FAST2SMS_API_KEY or TWILIO_ACCOUNT_SID for real mobile delivery."
  };
};
