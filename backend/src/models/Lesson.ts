import mongoose, { Document, Schema } from 'mongoose';

interface ITopic {
  id: string;
  title: string;
  description?: string;
  youtubeId: string;
  driveUrl?: string;
}

interface IOneShotVideo {
  id: string;
  title: string;
  description?: string;
  youtubeId: string;
  driveUrl?: string;
}

export interface ILesson extends Document {
  courseId: string;
  title: string;
  description?: string;
  topics: ITopic[];
  oneShots: IOneShotVideo[];
}

const TopicSchema = new Schema<ITopic>({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  youtubeId: { type: String, required: true },
  driveUrl: { type: String },
});

const OneShotVideoSchema = new Schema<IOneShotVideo>({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  youtubeId: { type: String, required: true },
  driveUrl: { type: String },
});

const LessonSchema = new Schema<ILesson>({
  courseId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  topics: [TopicSchema],
  oneShots: [OneShotVideoSchema],
}, { timestamps: true });

export default mongoose.model<ILesson>('Lesson', LessonSchema);
