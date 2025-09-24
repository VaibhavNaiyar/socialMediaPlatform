import mongoose from "mongoose";

const PostSchema = mongoose.Schema({
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
    },

    body: {
        type: String,
        required:true
    },
    likes:{
        type:Number,
        required:0
    },
    createdAt:{
        type: Date,
        default: Date.now
    },
    updatedAt:{
        type:Date,
        default: Date.now  
    },
    media:{    // S3 bucket me daal kr save krenge kyuki agar database pr attack hua toh dead
        type:String, 
        default:''
    },
    active:{
        type:Boolean,
        default:true
    },
    fileType:{ 
        type:String,
        default:''
    }
});


const Post = mongoose.model("Post",PostSchema)

export default Post;