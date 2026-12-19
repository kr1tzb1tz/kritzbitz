import { Env, corsHeaders } from "./types";

interface InquiryData {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

interface ValidationErrors {
  name: string;
  email: string;
  phone: string;
  message: string;
}

// RFC 5322 compliant email regex
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// E.164 international phone format (10-15 digits, optional + prefix)
const PHONE_REGEX = /^\+?[1-9]\d{9,14}$/;

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-\.\(\)]/g, "");
}

function validate(data: InquiryData): { valid: boolean; errors: ValidationErrors } {
  const errors: ValidationErrors = { name: "", email: "", phone: "", message: "" };

  // Name: required, 1-100 chars
  if (!data.name?.trim()) {
    errors.name = "Name is required.";
  } else if (data.name.trim().length > 100) {
    errors.name = "Name must be 100 characters or less.";
  }

  // Email: required
  const hasEmail = !!data.email?.trim();
  if (!hasEmail) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(data.email!.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  // Phone: required
  const hasPhone = !!data.phone?.trim();
  if (!hasPhone) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_REGEX.test(normalizePhone(data.phone!))) {
    errors.phone = "Please enter a valid phone number.";
  }

  const msg = data.message?.trim() ?? "";

  if (!msg) {
    errors.message = "Message is required.";
  } else if (msg.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  } else if (data.message!.length > 1000) {
    errors.message = "Message must be 1000 characters or less.";
  }

  const valid = !Object.values(errors).some((e) => e.length > 0);
  return { valid, errors };
}

const EMPTY_ERRORS: ValidationErrors = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

async function sendPushover(data: InquiryData, env: Env): Promise<boolean> {
  if (!env.PUSHOVER_API_TOKEN || !env.PUSHOVER_USER_KEYS) {
    console.error("Missing Pushover secrets on worker:", {
      hasToken: Boolean(env.PUSHOVER_API_TOKEN),
      hasUserKeys: Boolean(env.PUSHOVER_USER_KEYS),
    });
    return false;
  }

  const message = `New inquiry!\n\nName: ${data.name}\nEmail: ${data.email || "N/A"}\nPhone: ${data.phone || "N/A"}\nMessage: ${data.message || "N/A"}`;
  const userKeys = env.PUSHOVER_USER_KEYS.split(",").map((k) => k.trim()).filter(Boolean);
  if (userKeys.length === 0) {
    console.error("PUSHOVER_USER_KEYS is empty.");
    return false;
  }

  const results = await Promise.all(
    userKeys.map(async (user) => {
      const res = await fetch("https://api.pushover.net/1/messages.json", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ token: env.PUSHOVER_API_TOKEN, user, message }),
      });
      if (!res.ok) {
        console.error("Pushover delivery failed:", res.status, await res.text());
      }
      return res;
    })
  );

  return results.some((r) => r.ok);
}

export async function handleInquiry(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return Response.json(
      { success: false, detail: "Method not allowed", data: EMPTY_ERRORS },
      { status: 405, headers: corsHeaders }
    );
  }

  let data: InquiryData;
  try {
    data = await request.json();
  } catch {
    return Response.json(
      { success: false, detail: "Invalid request.", data: EMPTY_ERRORS },
      { status: 400, headers: corsHeaders }
    );
  }

  const { valid, errors } = validate(data);
  if (!valid) {
    return Response.json(
      { success: false, detail: "Please fix the errors above.", data: errors },
      { headers: corsHeaders }
    );
  }

  try {
    const sent = await sendPushover(data, env);
    if (!sent) {
      return Response.json(
        { success: false, detail: "Notification service unavailable.", data: EMPTY_ERRORS },
        { status: 500, headers: corsHeaders }
      );
    }

    return Response.json(
      { success: true, detail: "Received! I'll reach out soon.", data: EMPTY_ERRORS },
      { headers: corsHeaders }
    );
  } catch (err) {
    console.error("Error delivering inquiry:", err);
    return Response.json(
      { success: false, detail: "Unable to deliver inquiry.", data: EMPTY_ERRORS },
      { status: 500, headers: corsHeaders }
    );
  }
}
