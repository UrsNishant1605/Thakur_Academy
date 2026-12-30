import { Schema, model, models } from 'mongoose';

const teacherClassSchema = new Schema(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    grade: { type: Number, required: true, min: 6, max: 12 },
    joinCode: { type: String, required: true, unique: true, uppercase: true, index: true },
    studentIds: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: [] },
  },
  { timestamps: true, versionKey: false },
);

const TeacherClass = models.TeacherClass || model('TeacherClass', teacherClassSchema);

export default TeacherClass;
