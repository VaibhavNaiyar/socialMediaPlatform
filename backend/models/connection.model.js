import mongoose from "mongoose";

const connectionRequest = new mongoose.Schema({
    userId: {
        type:mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    connectionId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    status_accepted:{
        type: Boolean,
        default: null
    }
});

///lets think as an intern aapko main db ko touch nhi krne denge so foriegn key vala tarika use kro comments creete krke usko link kro

const ConnectionRequest = mongoose.model("ConnectionRequest",connectionRequest);

export default ConnectionRequest;