const mongoose = require("mongoose");

const ExportJobSchema = new mongoose.Schema({

    jobId: String,

    type: String,

    status:{
        type:String,
        enum:["pending","processing","completed","failed"]
    },

    progress:Number,

    result:{
        type:mongoose.Schema.Types.Mixed,
        default:null
    },

    error:String

},{
    timestamps:true
});

module.exports = mongoose.model(
    "ExportJob",
    ExportJobSchema
);