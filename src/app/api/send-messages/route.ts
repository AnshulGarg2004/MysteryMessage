import dbConnect from "@/lib/dbConnect";
import User, { Messages } from "@/model/User.model";

export async function POST(request: Request) {
    await dbConnect();

    const {username, content} = await request.json();

    if (!username || !content) {
    return Response.json(
      { success: false, message: "Username or content missing" },
      { status: 400 }
    );
  }


    try {
        const user = await User.findOne({username : username});
        if(!user) {
            return Response.json({ success: false, message: "User not found" }, { status: 404 });
        }

        if(!user.isAcceptingMessage) {
            return Response.json({ success: false, message: "User is not accepting messages" }, { status: 403 });
        }

        const newMessage = {
            content,
            createdAt : new Date()
        };

        user.messages.push(newMessage as Messages);
        console.log("Message pushing in db in send-msg: ", newMessage);
        
        await user.save();
        console.log("msg saved to user");
        

        return Response.json({ success: true, message: "Message sent successfully" }, { status: 200 });
    } catch (error) {
        console.error("An unexpected error in sending message occured: ", error);
        
       return Response.json({ success: false, message: "Error in sending message" }, { status: 500 })
    }
}