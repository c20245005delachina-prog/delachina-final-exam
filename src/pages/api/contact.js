import { Resend } from 'resend';

export const prerender = false;

const escapeHtml = (value) =>
    value.replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[character]);

export async function POST({ request, redirect }) {
    try {
        const formData = await request.formData();

        // GET FORM VALUES
        const name = String(formData.get('name') || '').trim();
        const email = String(formData.get('email') || '').trim();
        const message = String(formData.get('message') || '').trim();

        // SERVER-SIDE VALIDATION
        if (
            !name ||
            name.length > 100 ||
            !email ||
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !message ||
            message.length < 10 ||
            message.length > 2000
        ) {
            return redirect('/error', 303);
        }

        // RESEND CONFIGURATION
        const apiKey = import.meta.env.RESEND_API_KEY;
        const recipient = import.meta.env.CONTACT_TO_EMAIL;
        const sender = import.meta.env.CONTACT_FROM_EMAIL;

        if (!apiKey || !recipient || !sender) {
            console.error('Contact form email environment variables are missing.');
            return redirect('/error', 303);
        }

        const resend = new Resend(apiKey);

        // ESCAPE USER INPUT
        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

        // SEND EMAIL
        const { error } = await resend.emails.send({
            from: sender,
            to: [recipient],
            replyTo: email,
            subject: 'New Message - Silay City Heritage Guide',
            html: `
                <h2>New Visitor Message</h2>

                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>

                <hr />

                <p><strong>Message:</strong></p>
                <p>${safeMessage}</p>
            `,
        });

        if (error) {
            console.error('Resend email error:', error);
            return redirect('/error', 303);
        }

        return redirect('/thanks', 303);

    } catch (error) {
        console.error('Contact form submission error:', error);
        return redirect('/error', 303);
    }
}
