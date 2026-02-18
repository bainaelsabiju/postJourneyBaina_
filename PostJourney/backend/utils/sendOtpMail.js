import nodemailer from "nodemailer";

export const sendOtpMail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER || "postjourneycc2025@gmail.com",
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  try {
    await transporter.sendMail({
      from: `PostJourney <${process.env.GMAIL_USER || "postjourneycc2025@gmail.com"}>`,
      to: email,
      subject: "PostJourney OTP Verification",
      html: `
        <h2>Email Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for <b>10 minutes</b>.</p>
      `,
    });
    console.log(`✅ OTP sent to ${email}`);
  } catch (error) {
    console.log("❌ Email sending failed. The user probably hasn't configured .env or GMAIL_APP_PASSWORD.");
    console.log("-----------------------------------------");
    console.log(`🔑 DEV OTP for ${email}: ${otp}`);
    console.log("-----------------------------------------");
  }
};