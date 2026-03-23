import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  upiNumber: string;
  upiQrCode: string; // Base64 or URL
  signatureName?: string;
  signatureDesignation?: string;
  emailJsConfig?: {
    serviceId: string;
    templateId: string;
    publicKey: string;
  };
  disqusShortname?: string;
}

const SettingsSchema = new Schema<ISettings>({
  bankName: { type: String, default: '' },
  accountNumber: { type: String, default: '' },
  ifscCode: { type: String, default: '' },
  upiId: { type: String, default: '' },
  upiNumber: { type: String, default: '' },
  upiQrCode: { type: String, default: '' },
  signatureName: { type: String, default: '' },
  signatureDesignation: { type: String, default: '' },
  emailJsConfig: {
    serviceId: { type: String, default: '' },
    templateId: { type: String, default: '' },
    publicKey: { type: String, default: '' }
  },
  disqusShortname: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model<ISettings>('Settings', SettingsSchema);
