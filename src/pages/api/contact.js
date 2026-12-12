import { Resend } from "resend";

// This route runs on the server every time someone submits the form.
export const prerender = false;
export async function POST({ request, redirect }) {
  try {
    const formData = await request.formData();

    const name = (formData.get("name") || "").toString().trim();
    const email = (formData.get("email") || "").toString().trim();
    const message = (formData.get("message") || "").toString().trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
      !name ||
      !emailLooksValid ||
      !message ||
      name.length > 100 ||
      message.length > 2000
    ) {
      return redirect("/error", 303);
    }

    const apiKey = import.meta.env.RESEND_API_KEY;
    const recipient = import.meta.env.CONTACT_TO_EMAIL;
    const sender = import.meta.env.CONTACT_FROM_EMAIL;

    if (!apiKey || !recipient || !sender) {
      console.error("Missing RESEND_API_KEY, CONTACT_TO_EMAIL, or CONTACT_FROM_EMAIL");
      return redirect("/error", 303);
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: sender,
      to: [recipient],
      replyTo: email,
      subject: "New message from the Silay City Heritage Guide",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });

    if (error) {
      console.error(error);
      return redirect("/error", 303);
    }

    return redirect("/thanks", 303);
  } catch (error) {
    console.error("Contact form submission error:", error);
    return redirect("/error", 303);
  }
}
