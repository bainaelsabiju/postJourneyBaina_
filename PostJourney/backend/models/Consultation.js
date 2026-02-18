import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    timeSlot: { // e.g. "10:00 AM"
        type: String,
        required: true,
    },
    patientName: {
        type: String,
        required: true
    },
    doctorName: {
        type: String,
        required: true
    },
    problemDescription: {
        type: String,
        required: true,
    },
    consultationDate: {
        type: Date,
        required: true,
    },
    totalFee: {
        type: Number,
        required: true,
    },
    adminCommission: {
        type: Number,
        required: true,
    },
    doctorShare: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "completed", "cancelled"],
        default: "pending",
    },
    chatStarted: {
        type: Boolean,
        default: false
    },
    patientRequestedJoin: {
        type: Boolean,
        default: false
    },
    paymentStatus: {
        type: String,
        default: "Success", // Simulated payment
    },
    // Consultation Notes (Doctor's input)
    diagnosis: {
        type: String,
        default: ""
    },
    medicines: {
        type: String,
        default: ""
    },
    exerciseAdvice: {
        type: String,
        default: ""
    },
    followUpDate: {
        type: Date,
        default: null
    },
    generalComments: {
        type: String,
        default: ""
    }
}, { timestamps: true });

const Consultation = mongoose.model("Consultation", consultationSchema);
export default Consultation;
