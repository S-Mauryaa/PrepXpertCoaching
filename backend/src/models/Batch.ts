import mongoose, { Document, Schema } from 'mongoose';

export interface IBatch extends Document {
  time: string;
  days: string;
  class?: string;
}

const BatchSchema = new Schema<IBatch>({
  time: { type: String, required: true },
  days: { type: String, required: true },
  class: { type: String },
}, { timestamps: true });

export default mongoose.model<IBatch>('Batch', BatchSchema);
