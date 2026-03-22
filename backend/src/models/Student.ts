import mongoose, { Document, Schema } from 'mongoose';
import { IPayment } from './Payment';

export interface IStudent extends Document {
  name: string;
  studentId: string;
  class: string;
  subjects: string[];
  monthlyFee: number;
  status: 'Paid' | 'Pending' | 'Partial' | 'Unassigned' | '';
  enrollmentStatus?: 'Active' | 'Left' | 'Completed';
  dueDate: string;
  photoUrl?: string;
  gender?: string;
  dob?: string;
  admissionDate: string;
  stream?: string;
  mobile?: string;
  parentName?: string;
  parentMobile?: string;
  address?: string;
  subjectBatches?: Record<string, string>;
  subjectStatuses?: Record<string, string>;
  subjectDueDates?: Record<string, string>;
  monthJoined?: string;
  attendance?: Record<string, string>;
  payments?: IPayment[];
}

const StudentSchema = new Schema<IStudent>({
  name: { type: String, required: true },
  studentId: { type: String, required: true, unique: true },
  class: { type: String, required: true },
  subjects: [{ type: String }],
  monthlyFee: { type: Number, required: true },
  status: { type: String, enum: ['Paid', 'Pending', 'Partial', 'Unassigned', ''], default: 'Pending' },
  enrollmentStatus: { type: String, enum: ['Active', 'Left', 'Completed'], default: 'Active' },
  dueDate: { type: String, required: true },
  photoUrl: { type: String },
  gender: { type: String },
  dob: { type: String },
  admissionDate: { type: String, required: true },
  stream: { type: String },
  mobile: { type: String },
  parentName: { type: String },
  parentMobile: { type: String },
  address: { type: String },
  subjectBatches: { type: Map, of: String },
  subjectStatuses: { type: Map, of: String },
  subjectDueDates: { type: Map, of: String },
  monthJoined: { type: String },
  attendance: { type: Schema.Types.Mixed, default: {} },
  payments: [
    {
      studentId: String,
      amount: Number,
      date: String,
      monthFor: String,
      method: String,
      subjects: [String],
      referenceId: String,
    }
  ],
}, { timestamps: true });

export default mongoose.model<IStudent>('Student', StudentSchema);
