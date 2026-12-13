import { Resend } from "resend";
import process from "node:process";

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

export const prerender = false;

export const POST = async ({ request, redirect }) => {
  try {
    // Get submitted form information
    const formData = await request.formData();

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    // Validate submitted information
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
      !name ||
      name.length > 100 ||
      !email ||
      email.length > 254 ||
      !emailLooksValid ||
      !message ||
      message.length > 2000
    ) {
      console.error("Contact form validation failed.");

      return redirect("/error", 303);
    }

    // Get Vercel environment variables
    const apiKey = process.env.RESEND_API_KEY || import.meta.env.RESEND_API_KEY;
    const recipient =
      process.env.CONTACT_TO_EMAIL || import.meta.env.CONTACT_TO_EMAIL;
    const sender =
      process.env.CONTACT_FROM_EMAIL || import.meta.env.CONTACT_FROM_EMAIL;

    if (!apiKey || !recipient || !sender) {
      console.error("Contact form environment variables are missing.", {
        hasApiKey: Boolean(apiKey),
        hasRecipient: Boolean(recipient),
        hasSender: Boolean(sender),
      });

      return redirect("/error", 303);
    }

    // Initialize Resend
    const resend = new Resend(apiKey);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

    // Send email
    const { data, error } = await resend.emails.send({
      from: sender,
      to: [recipient],
      replyTo: email,
      subject: `New message from ${name} | Silay City Heritage Guide`,
      text: `
Name: ${name}
Email: ${email}

Message:
${message}
      `.trim(),
      html: `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F5F0E6;color:#30231D;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background-color:#F5F0E6;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;border:1px solid #E4D8C8;border-collapse:collapse;background-color:#FFFCF6;">
            <tr>
              <td height="8" style="height:8px;padding:0;background-color:#B76545;border:0;"></td>
            </tr>
            <tr>
              <td style="padding:34px 32px 16px;">
                <div style="font-size:12px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;color:#B76545;">New message</div>
                <h1 style="margin:12px 0 0;font-size:28px;line-height:1.25;font-weight:700;color:#30231D;">Website Contact</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:separate;border-spacing:0 10px;">
                  <tr>
                    <td width="112" style="padding:14px 12px;border-radius:10px 0 0 10px;background-color:#F5F0E6;font-size:13px;font-weight:bold;color:#B76545;">Name</td>
                    <td style="padding:14px 12px;border-radius:0 10px 10px 0;background-color:#F5F0E6;font-size:14px;color:#30231D;">${safeName}</td>
                  </tr>
                  <tr>
                    <td width="112" style="padding:14px 12px;border-radius:10px 0 0 10px;background-color:#F5F0E6;font-size:13px;font-weight:bold;color:#B76545;">Email</td>
                    <td style="padding:14px 12px;border-radius:0 10px 10px 0;background-color:#F5F0E6;font-size:14px;color:#30231D;overflow-wrap:anywhere;">${safeEmail}</td>
                  </tr>
                </table>
                <div style="margin-top:22px;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#B76545;">Message</div>
                <div style="margin-top:12px;padding:18px;border-left:4px solid #C49A50;border-radius:10px;background-color:#F5F0E6;font-size:15px;line-height:1.75;color:#30231D;overflow-wrap:anywhere;">${safeMessage}</div>
                <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#786D63;">Reply directly to this email to respond to ${safeName}.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #E4D8C8;background-color:#F5F0E6;font-size:11px;letter-spacing:1px;color:#786D63;">SILAY CITY HERITAGE GUIDE</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
    });

    // Check whether Resend returned an error
    if (error) {
      console.error("Resend email sending failed:", error);

      return redirect("/error", 303);
    }

    console.log("Contact email successfully submitted:", data?.id);

    // Redirect only after successful email submission
    return redirect("/thanks", 303);

  } catch (error) {
    console.error("Contact form submission error:", error);

    return redirect("/error", 303);
  }
};
