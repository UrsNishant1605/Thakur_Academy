import { Schema, model, models } from 'mongoose';

const assignmentQuestionSchema = new Schema(
  {
    text: { type: String, required: true },
    options: { type: [String], required: true },
    answerIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false },
);

const teacherAssignmentSchema = new Schema(
  {
    classId: { type: Schema.Types.ObjectId, ref: 'TeacherClass', required: true, index: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    subject: { type: String, required: true, trim: true, maxlength: 80 },
    topic: { type: String, required: true, trim: true, maxlength: 120 },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    questions: { type: [assignmentQuestionSchema], required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', required: true },
  },
  { timestamps: true, versionKey: false },
);

const TeacherAssignment =
  models.TeacherAssignment || model('TeacherAssignment', teacherAssignmentSchema);

export default TeacherAssignment;
