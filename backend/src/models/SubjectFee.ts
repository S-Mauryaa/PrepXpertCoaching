import mongoose, { Document, Schema } from 'mongoose';

export interface ISubjectFee extends Document {
  name: string;
  classes: string;
  baseFee: number;
}

const SubjectFeeSchema = new Schema<ISubjectFee>({
  name: { type: String, required: true },
  classes: { type: String, required: true },
  baseFee: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model<ISubjectFee>('SubjectFee', SubjectFeeSchema);
