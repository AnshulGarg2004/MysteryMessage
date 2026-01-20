import { ApiResponse } from "@/types/ApiResponse";
import {resend} from "@/lib/resend";
import verifyEmail from "../../emails/verificationEmails";

export async function sendVerificationEmail(email : string, username : string, verifyCode : string) : Promise<ApiResponse> {
    try {
        console.log("got data : email : " + email + " username : " + username + " verify cide : " + verifyCode);
        
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: email,
      subject: 'Mystery Message | Verification',
      react: verifyEmail({username : username , otp : verifyCode}),
    });
        return {
            success : true, 
            message : "Verification code sent successfully🎉"
        }
    } catch (emailError) {
        console.log("Error sending verification code: ", emailError);
        return {
            success : false, 
            message : "Failed to send verification email"
        }
        
    }   
}