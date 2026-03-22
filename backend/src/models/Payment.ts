import mongoose, { Document, Schema } from 'mongoose';

export interface IPayment extends Document {
  studentId: string;
  amount: number;
  date: string;
  monthFor: string;
  method: string;
  subjects: string[];
  referenceId?: string;
}

const PaymentSchema = new Schema<IPayment>({
  studentId: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: String, required: true },
  monthFor: { type: String, required: true },
  method: { type: String, required: true },
  subjects: [{ type: String }],
  referenceId: { type: String },
}, { timestamps: true });

export default mongoose.model<IPayment>('Payment', PaymentSchema);
