import dbConnect from "@/lib/dbConnect";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/model/User.model";
import { NextResponse } from "next/server";

export async function GET() {
  await dbConnect();

  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
  }

  try {
    const username = session.user.username; // safer than _id
    const user = await User.findOne({ username });

    console.log("User in get-message: ", user);
    

    if (!user) {
      return NextResponse.json({ success: true, messages: [] }, { status: 200 });
    }

    // Sort messages by newest first
    const messages = user.messages.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    console.log("Message: ", messages);
    
    return NextResponse.json({ success: true, messages }, { status: 200 });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch messages" }, { status: 500 });
  }
}
