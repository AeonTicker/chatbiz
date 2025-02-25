import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Sends an email notification to the user with the report link.
 */
export async function sendReportEmail(email: string, reportUrl: string) {
  try {
    // ✅ Ensure the report URL includes `/report/`
    const formattedReportUrl = reportUrl.startsWith("/report/")
    ? reportUrl
    : `/report/${reportUrl}`;

    const fullReportUrl = `${process.env.NEXT_PUBLIC_APP_URL}${formattedReportUrl}`;

    const response = await resend.emails.send({
      from: "Tech2Transfer <report@tech2transfer.app>",
      to: String(email), // ✅ Ensure it's explicitly a string
      subject: "Your Analysis Report is Ready",
      html: `
        <p>Hello,</p>
        <p>Your analysis report is now ready! Click the link below to view your report:</p>
        <p><a href="${fullReportUrl}" target="_blank">View Report: ${fullReportUrl}</a></p>
        <p>Thank you for accelerating tech transfer.</p>`,
      replyTo: "codinray@gmail.com", // 👈 Set the reply-to address here`,
    });

    console.log("📩 Email sent successfully:", response);
    return response;
  } catch (error) {
    console.error("❌ Error sending email:", error);
    return null;
  }
}
