import { EventEmitter } from "node:events";
import { emailSubject } from "../emails/email.utils.js";
import { sendEmail } from "../emails/email.utils.js";
import { template } from "../emails/generatHTML.js"
export const eventEmitter = new EventEmitter();



eventEmitter.on("confirmEmail", async (data) => {
    await sendEmail({
        to: data.to,
        subject: emailSubject.confirmEmail,
        html: template(data.otp,data.firstName,emailSubject.confirmEmail),
            
    }).catch((err) => {
        console.log(`Error in confirming email: ${err}`);
        
    });
});



eventEmitter.on("forgetPassword", async (data) => {
    await sendEmail({
        to: data.to,
        subject: emailSubject.resetPassword,
        html: template(
            data.otp,
            data.firstName,
            emailSubject.resetPassword),
            
    }).catch((err) => {
        console.log(`Error in sending email: ${err}`);
        
    });
});
