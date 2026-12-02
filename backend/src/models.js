import mongoose from "mongoose";
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });
export const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },
      roll: { type: String, unique: true, sparse: true },
      password: { type: String, required: true, select: false },
      role: {
        type: String,
        enum: ["student", "admin", "staff"],
        required: true,
      },
    },
    { timestamps: true },
  ),
);
export const Category = model(
  "Category",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      key: { type: String, unique: true, required: true },
    },
    { timestamps: true },
  ),
);
export const Complaint = model(
  "Complaint",
  new Schema(
    {
      code: { type: String, unique: true, required: true },
      title: { type: String, required: true },
      location: { type: String, required: true },
      description: { type: String, required: true },
      category: { ...ref("Category"), required: true },
      student: { ...ref("User"), required: true },
      staff: ref("User"),
      status: {
        type: String,
        enum: ["Pending", "In Progress", "Resolved"],
        default: "Pending",
      },
      completionNote: { type: String, default: "" },
      awaitingVerification: { type: Boolean, default: false },
      history: [
        {
          action: String,
          note: String,
          actor: String,
          at: { type: Date, default: Date.now },
        },
      ],
    },
    { timestamps: true },
  ),
);
export const Counter = model(
  "Counter",
  new Schema({ _id: String, value: Number }),
);
export async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([
    User.init(),
    Category.init(),
    Complaint.init(),
    Counter.init(),
  ]);
}
