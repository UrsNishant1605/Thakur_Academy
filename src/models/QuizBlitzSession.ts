import { Schema, model, models } from 'mongoose';

const questionSchema = new Schema(
  {
    text: { type: String, required: true },
    options: { type: [String], required: true },
    answerIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false },
);

const quizBlitzSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignmentId: { type: Schema.Types.ObjectId, ref: 'TeacherAssignment', index: true },
    classId: { type: Schema.Types.ObjectId, ref: 'TeacherClass', index: true },
    class: { type: Number, required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    questions: { type: [questionSchema], required: true },
    currentQuestionIndex: { type: Number, default: 0, required: true },
    score: { type: Number, default: 0, required: true },
    streak: { type: Number, default: 0, required: true },
    correctAnswers: { type: Number, default: 0, required: true },
    bestStreak: { type: Number, default: 0, required: true },
    status: { type: String, enum: ['active', 'completed'], default: 'active', required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true, versionKey: false },
);

const QuizBlitzSession = models.QuizBlitzSession || model('QuizBlitzSession', quizBlitzSessionSchema);

export default QuizBlitzSession;
