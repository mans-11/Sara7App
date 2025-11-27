import nodemailer from"nodemailer";

export async function sendEmail({
    to = "",
    subject,
    text = "",
    html="",
    attachments = [],
    cc,
    bcc,
}) {
   


    const transporter = nodemailer.createTransport({
    service:"gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

  const info = await transporter.sendMail({
    from: `" mohamed " <${process.env.EMAIL}>`,
      to,
      subject,
      text,
      attachments,
      html, 
      cc,
      bcc,
  });

  

};




export const emailSubject = {
    confirmEmail: "Comfirm your email",
    resetPassword: "Reset your password",
    Welcome: "Welcome to Hex shit"
};






