import emailjs from '@emailjs/browser';

const SERVICE_ID = 'service_chrd32p';
const TEMPLATE_ID = 'template_t48rhhq';
const PUBLIC_KEY = '0_u0J8G8WvyM5ncOF';

export const emailService = {
    sendOtp: async (email: string, otp: string) => {
        try {
            const templateParams = {
                email: email,
                passcode: otp,
                time: new Date().toLocaleTimeString(),
            };

            const response = await emailjs.send(
                SERVICE_ID,
                TEMPLATE_ID,
                templateParams,
                PUBLIC_KEY
            );

            console.log('Email sent successfully!', response.status, response.text);
            return response;
        } catch (error) {
            console.error('Failed to send email:', error);
            throw error;
        }
    },

    sendResetLink: async (email: string, link: string) => {
        // FALLBACK: Using OTP Template temporarily because new Template ID was not provided.
        // User should replace `TEMPLATE_ID` with their new "Reset Password" Template ID later.
        const USE_TEMPLATE_ID = TEMPLATE_ID;

        try {
            // Mapping `link` to `passcode` so it appears in the OTP template
            const templateParams = {
                email: email,       // OTP template uses 'email'
                passcode: link,     // OTP template uses 'passcode'
                reset_link: link,   // ADDED: If user made a new template with {{reset_link}} var
                time: new Date().toLocaleTimeString(),
            };

            const response = await emailjs.send(
                SERVICE_ID,
                USE_TEMPLATE_ID,
                templateParams,
                PUBLIC_KEY
            );
            console.log('Reset link sent!', response.status, response.text);
            return response;
        } catch (error) {
            console.error('Failed to send reset email:', error);
            throw error;
        }
    }


};
