import dbConnect from "@/lib/dbConnect";
import { getServerSession, User as SessionUser } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/model/User.model";

export async function POST(request: Request) {
    await dbConnect();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return Response.json({ success: false, message: "Not authenticated" }, { status: 401 })
    }

    const user = session?.user as SessionUser;


    const userId = user._id;
    const { acceptMessage } = await request.json();

    try {

        const updatedUser = await User.findByIdAndUpdate(userId, {
            isAcceptingMessage: acceptMessage
        }, { new: true });

        if (!updatedUser) {
            return Response.json({ success: false, message: "Failed to update user status to accept message" }, { status: 404 })
        }
        return Response.json({ success: true, message: "User status updated successfully", updatedUser }, { status: 200 })

    } catch (error) {
        console.error("Failed to update user status to accept message: ", error);
        return Response.json({ success: false, message: "Failed to update user status to accept message" }, { status: 500 })

    }
}

export async function GET(request: Request) {
    await dbConnect();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return Response.json({ success: false, message: "Not authenticated" }, { status: 401 })
    }

    const user = session?.user as SessionUser;

    const userId = user._id;
    try {
        const foundUser = await User.findById(userId);

        if (!foundUser) {
            return Response.json({ success: false, message: "User not found" }, { status: 404 });
        }


        return Response.json({
            success: true,
            isAcceptingMessages: foundUser.isAcceptingMessage
        }, { status: 200 });
    } catch (error) {
        console.error("Error in getting acceptance message: ", error);
        return Response.json({ success: false, message: "Error in getting acceptance message" }, { status: 500 })

    }
}