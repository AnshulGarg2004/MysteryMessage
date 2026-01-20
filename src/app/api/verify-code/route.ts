import dbConnect from "@/lib/dbConnect";
import User from "@/model/User.model";

export async function POST(request: Request) {
    await dbConnect();

    try {
        const { username, code } = await request.json();
        const decodedUsername = decodeURIComponent(username);

        const user = await User.findOne({username : decodedUsername})

        if(!user) {
            return Response.json({ success: false, message: "User not found" }, { status: 404 });
        }

        const isCodeValid = user.verifyCode === code;
        const isCodeExpiry = new Date(user.verifyCodeExpiry) > new Date();
        if(isCodeValid && isCodeExpiry) {
            user.isVerified = true;
            await user.save();

            return Response.json({ success: true, message: "User verified successfully" }, { status: 200 });
        }

        else if(!isCodeExpiry){
            return Response.json({success : false, message : "Verification code has been expired. Please sign up again to get a new code"}, {status : 400})
        }
        else {
            return Response.json({ success: false, message: "Invalid verification code" }, { status: 400 })
        }
        
    } catch (error) {
        console.error("Error verifying user: ", error);
        return Response.json({ success: false, message: "Error in verifying user" }, { status: 500 })

    }
}