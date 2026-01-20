import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";

import { User as SessionUser } from "next-auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/model/User.model";
import { success } from "zod";
import mongoose from "mongoose";

export async function DELETE(request: Request, { params }: { params: { messageid: string } }) {
    const messageId = params.messageid;
    console.log("Messg id: ", messageId);
    
    await dbConnect();
    const session = await getServerSession(authOptions);
    console.log("SEssion got: ", session);
    
    if (!session || !session.user) {
        return Response.json({ success: false, message: "Not authenticated" }, { status: 401 })
    }

    const user = session?.user as SessionUser;
    console.log("User of sess: ", user);
    

    try {
        const updatedResult = await User.updateOne({username : user.username}, 
            {$pull : {messages : {_id : new mongoose.Types.ObjectId(messageId)}}}
        )
        console.log("Update done");
        
        if(updatedResult.modifiedCount === 0) {
            console.log("sigiing off");
            
             return Response.json({success : false, message : "Cannot find message or message already deleted"}, {status : 500})
        }
        console.log("DEl done");
        
        return Response.json({success : true, message : "deleted successfully"}, {status : 200});
    } catch (error) {
        console.log("Error in deleting message: ", error);
        
        return Response.json({success : false, message : "Error deleting message"}, {status : 500 })
    }
} 