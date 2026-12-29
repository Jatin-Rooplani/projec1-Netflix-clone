const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },

    passwordHash: {
        type: String,
        required: true
    },

    createdAtIST: {
        type: String
    },

    updatedAtIST: {
        type: String
    }

}, { timestamps: true });

userSchema.pre("save", function () {

    const indianTime = new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata"
    });

    if (this.isNew) {
        this.createdAtIST = indianTime;
    }

    this.updatedAtIST = indianTime;
});

module.exports = mongoose.model("User", userSchema);