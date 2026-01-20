import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";
import dbConnect from "@/lib/dbConnect";
import User from "@/model/User.model";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    await dbConnect();
    try {
        const { username, email, password } = await request.json();

        const existingUserVerifiedByUsername = await User.findOne({
            username: username,
            isVerified: true
        })

        if (existingUserVerifiedByUsername) {
            return Response.json({ success: false, message: "User already exist by this Username" }, { status: 400 });
        }

        const existinguserByEmail = await User.findOne({ email });

        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
        if (existinguserByEmail) { 
            if(existinguserByEmail.isVerified) {
                return Response.json({
                    success : false, message: "User already exist with this email"
                }, {status : 400})
            }
            else {
                const hashedPassword = await bcrypt.hash(password, 10);
                existinguserByEmail.username = username;
                existinguserByEmail.password = hashedPassword;
                existinguserByEmail.verifyCode = verifyCode;
                existinguserByEmail.verifyCodeExpiry = new Date(Date.now() + 3600000);

                await existinguserByEmail.save();
            }
        }
        else {
            const hashedPassword = await bcrypt.hash(password, 10);
            const expiryDate = new Date();
            expiryDate.setHours(expiryDate.getHours() + 1);

            const newuser = new User({
                email: email,
                username: username,
                password: hashedPassword,
                verifyCode: verifyCode,
                verifyCodeExpiry: expiryDate,
                isVerified: false,
                isAcceptingMessage: true,
                messages: []
            })

            await newuser.save();
        }

        const emailResponse = await sendVerificationEmail(email, username, verifyCode)
        if (!emailResponse.success) {
            return Response.json({ success: false, message: emailResponse.message }, { status: 500 });
        }
        return Response.json({ success: true, message: "User registered successfully, Please verify your email" }, { status: 201 });
    } catch (error) {
        console.error("Error registering user: ", error);
        return Response.json({ success: false, message: "Error in registering user" }, { status: 500 });
    }
}