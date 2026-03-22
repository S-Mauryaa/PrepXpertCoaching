import mongoose, { Document, Schema } from 'mongoose';

export interface ICourse extends Document {
  subjectName: string;
  class: string;
  description?: string;
  thumbnailUrl?: string;
}

const CourseSchema = new Schema<ICourse>({
  subjectName: { type: String, required: true },
  class: { type: String, required: true },
  description: { type: String },
  thumbnailUrl: { type: String },
}, { timestamps: true });

export default mongoose.model<ICourse>('Course', CourseSchema);
