import mongoose from "mongoose";


const CommentSechema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Users"
    },
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"Post"
    },
    body:{
        type: String,
        required: true
    }
});

const Comment = mongoose.model("Comment",CommentSechema);

export default Comment;