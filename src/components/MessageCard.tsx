'use client'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "./ui/button"
import { X } from "lucide-react"
import { Messages } from "@/model/User.model"
import axios from "axios"
import { toast } from "sonner"
import { ApiResponse } from "@/types/ApiResponse"
import { useSession } from "next-auth/react"

type MessageProp = {
    message: Messages;
    onDeleteMessage: (messageId: string) => void;
}

const MessageCard = ({ message, onDeleteMessage }: MessageProp) => {

    const { data: session } = useSession();
    console.log("Session i got in msg card", session);


    const handleDeleteConfirm = async () => {
        try {
            console.log("Msg id: ", message._id);
            
            const response = await axios.delete<ApiResponse>(`/api/delete-message/${message._id}`);
            console.log("Response got on deleting message: ", response);

            if (!response.data.success) {
                toast.error("Failed to delete message");
            }
            toast.success("Message deleted successfully🎉🎉")
            onDeleteMessage(message._id.toString());
        } catch (error) {
            console.error("Delete message error:", error);
            toast.error("Something went wrong");
        }
    }
    return (
        <Card className="relative bg-gray-900 border border-gray-800 rounded-lg hover:border-gray-700 transition-all duration-200">

            {/* Delete Button */}
            <div className="absolute top-3 right-3">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-950/20"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>

                    <AlertDialogContent className="bg-gray-900 border border-gray-800">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl font-semibold text-white">
                                Delete Message?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-gray-400">
                                This action cannot be undone. The message will be permanently removed.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700">
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDeleteConfirm}
                                className="bg-red-600 hover:bg-red-700 text-white"
                            >
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>

            {/* Header */}
            <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">{session?.user?.username?.charAt(0).toUpperCase()}</span>
                    </div>
                    <CardTitle className="text-lg font-semibold text-gray-100">
                        @{session?.user?.username}
                    </CardTitle>
                </div>
            </CardHeader>

            {/* Message Content */}
            <CardContent className="space-y-3">
                <CardDescription className="text-gray-300 text-base leading-relaxed">
                    {message.content}
                </CardDescription>

                <p className="text-sm text-gray-500">
                    {new Date(message.createdAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                </p>
            </CardContent>
        </Card>
    )
}
export default MessageCard
