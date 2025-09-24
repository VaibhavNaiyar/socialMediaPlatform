import Profile from "../models/profile.model.js";
import User from "../models/user.model.js";
import ConnectionRequest from "../models/connection.model.js";


import bcrypt from "bcrypt";
import crypto from "crypto";
import PDFDocument from 'pdfkit';
import fs from "fs";


const convertUserDataToPdf = async(userData) => {
    const doc = new PDFDocument

    const outputPath = crypto.randomBytes(32).toString("hex") + ".pdf";
    const stream = fs.createWriteStream("uploads/" + outputPath);

    doc.pipe(stream);

    doc.image(`uploads/${userData.userId.profilePicture}`, {align:"center", width: 100});
    doc.fontSize(14).text(`Name: ${userData.userId.profilePicture}`);
    doc.fontSize(14).text(`Username: ${userData.userId.username}`);
    doc.fontSize(14).text(`Email: ${userData.userId.email}`);
    doc.fontSize(14).text(`Bio: ${userData.bio}`);
    doc.fontSize(14).text(`Current Position: ${userData.currentPost}`);

    doc.fontSize(14).text("Past Work: ")
    userData.pastWork.forEach((work,index) => {
        doc.fontSize(14).text(`Company Name: ${work.company}`);
        doc.fontSize(14).text(`Position: ${work.position}`);
        doc.fontSize(14).text(`Years: ${work.years}`);
    });

    doc.end();

    return outputPath;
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


export const login = async (req,res) => {
    try {
        const { email,password} = req.body;

        if(!email || !password) return res.status(400).json({message: "All fields are required "})
        
        const user = await User.findOne({
            email
        });

        if(!user) return res.status(404).json({message:"User does not exist"})

        const isMatch  = await bcrypt.compare(password, user.password);
        if(!isMatch) return res.status(400).json({message:"Invalid Credentials"});

        const token = crypto.randomBytes(32).toString("hex");

        await User.updateOne({_id: user._id} , { token});
        return res.json({token: token})

    } catch(error) {

    }
}



export const uploadProfilePicture = async(req,res) => {
    const { token } = req.body;

    try{

        const user = await User.findOne({ token: token});

        if(!user) {
            return res.status(404).json({message: "User not found"});
        }

        user.profilePicture = req.file.filename;

        await user.save();

        return res.json({message: "Profile Picture Updated"})

    }catch(e){
        return res.staus(500).json({message:e.message})
    }
}


export const updateUserProfile = async(req,res) => {
    try {
        const {token, ...newUserData} = req.body;   // spread operator isse hummne token nikal diya or baki sah kuch update kr dega 

        const user = await User.findOne({token: token});

        if(!user){
            return res.status(404).json({message: "user not found"})
        }

        const { username , email } = newUserData;

        const existingUser = await User.findOne({ $or: [{ username} , { email }] });

        if(existingUser){
            if(exisitingUser || String(exisitingUser._id) !== String(user._id)){
                return res.status(400).json({message: "User already exists"})
            }
        }

        Object.assign(user,newUserData);

        await user.save();

        return res.json({message: "User updated"})

    } catch( error) {
        return res.status(500).json({ message: error.message})
    }
}


export const getUserAndProfile = async (req,res) => {
    try {
        const {token} = req.body;

        const user = await User.findOne({token: token})

        const userProfile = await Profile.findOne({userId: user._id})
            .populate('userId','name email username profilePicture');
        res.json(userProfile)

    } catch(error) {
        return res.status(500).json({ message: error.message})
    }
}



export const updateProfileData = async (req,res) => {
    try {

        const {token, ...newProfileData} = req.body;

        const userProfile = await user.findOne({token: token}); 

        if(!userProfile){
            return res.status(400).json({message: "User not found "})
        }

        const profile_to_update = await Profile.findOne({ userId: userProfile._id});

        Object.assign(profile_to_update,newProfileData);

        await profile_to_update.save();

        return res.json({ message: "Profile updated"})

    } catch (error){
        return res.status(500).json({message: error.message})
    }
}


export const getAllUserProfile = async (req,res) => {
    try{ 

        const profiles = await Profile.find().populate('userId','name username email profilePicture');

        return res.json({ profiles })

    } catch(error) {
        return res.status(500).json({message: error.message})
    }

}


export const downloadProfile = async (req,res) => {
    
    const user_id = req.query.id;

    const userProfile = await Profile.findOne({userId: user_id})
        .populate('userId','name username email profilePicture');

    let outputPath = await convertUserDataToPdf(userProfile);

    return res.json({ "message" : outputPath});

}



export const sendConnectionRequest = async (req,res) => {
    const {token , connectionId } = req.body;

    try {

        const user = await User.findOne({token});

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

         const connectionUser = await User.findOne({_id: connectionId});

        if(!connectionUser){
            return res.status(404).json({message:"Connection User not found"});
        }

        const exisitingRequst = await ConnectionRequest.findOne(
            {
                userId: user._id,
                connectionId: connectionUser._id
            }
        )        

        if(exisitingRequst){
            return res.status(400).json({ message: "Request already sent"})
        }

        const request = new ConnectionRequest({
            userId: user._id,
            connectionId: connection._id
        })

        await request.save();

        return res.json({message: " request sent"});


    } catch (error){
        return res.status(500).json({message: error.message})
    }
}


export const getMyconnectionsRequest = async (req,res) => {

    const {token} = req.body;

    try{
        
        const user  = await User.findOne({ token });

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connections = await ConnectionRequest.find({ userId: user._id})
            .populate('connectionId' , 'name username email profilePicture');

            return res.json({ connections })


    } catch(error){
        return res.status(500).json({message: error.message})
    }
}


export const whatAreMyConnections = async (req,res) => {

    const { token } = req.body;

    try {

        const user  = await User.findOne({ token });

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connections = await ConnectionRequest.find({ connectionId: user._id})
            .populate('userId', ' name username email profilePicture');

        return res.json(connections);


    } catch( error) {
        return res.status(500).json({message: error.message})
    }
}



export const acceptConnectionRequest = async (req, res) => {

    const { token , requestId, action_type } = req.body;

    try {

        const user = await User.findOne({ token });

         if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connection = await ConnectionRequest.find({ _id: requestId });

        if(!connection) {
            return res.status(404).json({ message: " Connection not found "})
        }

        if( action_type === " accept") { 
            connection.status_accepted = true;
        } else {
            connection.status_accepted = false;
        }

        await connection.save();
        return res.json({ message: "Request Updated"});


    }catch( error) {
        return res.status(500).json({message: error.message})
    }
}

