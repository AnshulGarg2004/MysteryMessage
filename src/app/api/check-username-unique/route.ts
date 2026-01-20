import dbConnect from "@/lib/dbConnect";
import User from "@/model/User.model";
import { usernameValidation } from "@/schemas/signUpSchema";
import z, { success } from "zod";

const UsernameQuerySchema = z.object({
    username : usernameValidation
})

export async function GET(request : Request) {

   
    await dbConnect();
    try {
        const {searchParams} = new URL(request.url);
        const getParam = {
            username : searchParams.get('username')
        }

        const result = UsernameQuerySchema.safeParse(getParam);

        if(!result.success) {
            const usernameError = result.error.format().username?._errors || [];

            return Response.json({success : false, message : usernameError.length > 0 ? usernameError.join(', ') : "Invalid query parameters"}, 
            {status : 400})
        }

        const {username} = result.data
        const user = await User.findOne({username, isVerified : true});

        if(user) {
            return Response.json({success : false, message : "Username is already taken"},
            {status : 400});
        }

        return Response.json({success : true, message : "Username is unique"}, {status : 200});
    } catch (error) {
        console.error("Error checking username: ", error);
        return Response.json({success : false, message : "Error checking username"}, {status : 500})
    }
}