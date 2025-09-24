import Profile from "../models/profile.model.js"
import User from "../models/user.model.js"
import bcrypt from "bcrypt";
import Post from "../models/posts.model.js";
import Comment from "../models/comments.model.js";

export const activeCheck = async(req,res) => {
    return res.status(200).json({message:"RUNNING"})
}

export const register = async (req,res) => {
    try {
        const {name, email, password, username} = req.body;

        if(!name || !email || !password || !username) {
            return res.status(400).json({message:"All fields are required"});
        }

        const existingUserByEmail = await User.findOne({ email });
        if(existingUserByEmail) {
            return res.status(400).json({message:"User with this email already exists"});
        }

        const existingUserByUsername = await User.findOne({ username });
        if(existingUserByUsername) {
            return res.status(400).json({message:"Username already taken"});
        }

        const hashedPassword = await bcrypt.hash(password, 10); 
        
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            username
        });

        await newUser.save();

        const profile = new Profile({ userId: newUser._id });
        await profile.save();

        return res.status(201).json({
            message: "User registered successfully",
            userId: newUser._id
        });

    } catch(error){ 
        console.error("Registration error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}


export const createPost = async ( req,res) => {
    const { token } = req.body;

    try {
        const user = await User.findOne({ token : token });

        if(!user) {
            return res.status(404).json({message: " user not found"})
        }

        const post = new Post({
            userId: user._id,
            body: register.body.body,
            media: req.file != undefined ? req.file.filename : "",
            fileType: req.file != undefined ? req.file.mintype.split("/") : ""
        })

        await post.save();

        return res.status(200).json({ message: " Post Created "});

    } catch(error){
        return res.status(500).json({ message: error.message});
    }


}


export const getAllPosts = async (req,res) => {
    try {
        const posts = await Post.find().populate('userId', ' name username email profilePicture')
        return res.json({ posts })
    } catch (error) {
        return res.status(500).json({ message: error.message})
    }
}



export const deletePost = async( req,res ) => {
    
    const { token , post_id } = req.body;

    try {

        const user = await User
            .findOne({token: token})
            .select("-id");

        if(!user) {
            return res.status(404).json({ message: " user not found "})
        }

        const post = await Post.findOne({ _id: post_id});

        if(!post){
            return res.status(404).json({ message: " post not found "})
        }

        if(post.userId.toString() != user._id.toString()) {
            return res.status(401).json({ message: " Unauthorized"})
        }

        await Post.deleteOne({ _id: post_id});

        return res.jaon({ message: "Post deleted"})

    } catch( error ) {
        return res.status(500).json({ message: error.message})
    } 
}


export const commentPost = async( req,res) => {
    const { token, post_id , commentBody } = req.body;

    try {

        const user = await User.findOne({ token: token}).select("_id");

        if( !user) {
            return res.status(404).json({ message: "User not found"})
        }

        const post = await Post.findOne({
            _id: post_id
        });

        if(!post) {
            return res.status(404).json({ message : " Post not found "})
        }

        const comment = new Comment({
            userId: user._id,
            postId: post_id,
            comment: commentBody 
        });

        await comment.save();

        return res.status(200).json({ message: "Comment Added"})

    } catch( error) {
        return res.status(500).json({ message: error.message})
    }
}




export const get_commentsby_post = async( req,res) => {
    const { post_id} =  req.body;

    try {

        const post = await Post.findOne({ _id: post_id});

        if(!post){
            return res.status(404).json({ message : " post not found"})
        }

        return res.json({ comments: post.comments})

    } catch(error) {
        return res.status(500).json({ message: error.message})
    }
}


export const delete_comment_of_user = async (req,res) => {

    const { token , comment_id}  = req.body;

    try{ 

        const user = await User
            .findOne({ token:token})
            .select("_id");
        
        if(!user){
            return res.status(404).json({ message : "User not found"})
        }

        const comment  = await Comment.findOne({"_id": comment_id})

        if( !comment) {
            return res.status(404).json({ message: "Comment not found"})
        }

        if( comment.user.Id.toString() !== user._id.toString()){
            return res.status(401).json({ message: "Unauthorized"})
        }

        await Comment.deleteOne({"_id": comment_id});

        return res.json({ message: " Comment deleted"})

    } catch (error) {
        return res.status(500).json({ message: error.message})
    }
}


export const increment_likes = async ( req,res) => {

    const { post_id } = req.body;

    try{ 
        const post = await Post.findOne({ _id: post_id});

        if(!post){
            return res.status(404).json({ message: "post not found"})
        }

        post.likes = post.likes+1;

        await post.save();

        return res.json({ message: " likes Incremented"})

    } catch( error) {
        return res.status(500).json({ message: error.message});
    }
}