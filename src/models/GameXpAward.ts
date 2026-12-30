import { Schema, model, models } from 'mongoose';

const gameXpAwardSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'QuizBlitzSession',
      required: true,
      unique: true,
    },
    assignmentId: { type: Schema.Types.ObjectId, ref: 'TeacherAssignment' },
    classId: { type: Schema.Types.ObjectId, ref: 'TeacherClass' },
    xp: { type: Number, required: true, min: 0 },
    score: { type: Number, required: true, min: 0 },
    correctAnswers: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1 },
    bestStreak: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

gameXpAwardSchema.index(
  { userId: 1, assignmentId: 1 },
  { unique: true, partialFilterExpression: { assignmentId: { $exists: true } } },
);

const GameXpAward = models.GameXpAward || model('GameXpAward', gameXpAwardSchema);

export default GameXpAward;
