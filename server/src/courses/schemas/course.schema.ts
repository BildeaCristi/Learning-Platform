import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: false })
export class Lesson {
    @Prop({ type: String, required: true })
    title: string;

    @Prop({ type: String, required: true })
    duration: string;
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);

@Schema({ _id: false })
export class Module {
    @Prop({ type: String, required: true })
    title: string;

    @Prop({ type: [LessonSchema], default: [] })
    lessons: Lesson[];
}

export const ModuleSchema = SchemaFactory.createForClass(Module);

@Schema({ timestamps: true })
export class Course extends Document {
    @Prop({ type: String, required: true })
    title: string;

    @Prop({ type: String, required: true })
    description: string;

    @Prop({ type: String, required: true })
    domain: string;

    @Prop({ type: Date, required: true })
    startDate: Date;

    @Prop({ type: Date, required: true })
    endDate: Date;

    @Prop({ type: Number, required: true })
    sessions: number;

    @Prop({ type: Number, required: true })
    cost: number;

    @Prop({ type: String, default: 'RON' })
    priceUnit: string;

    @Prop({ type: String })
    image: string;

    @Prop({ type: Number, default: 0 })
    availableSlots: number;

    @Prop({ type: String, default: 'en' })
    language: string;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    professorId: Types.ObjectId;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
    studentsEnrolled: Types.ObjectId[];

    @Prop({ type: [ModuleSchema], default: [] })
    modules: Module[];

    @Prop({ type: Boolean, default: true })
    isActive: boolean;

    @Prop({ type: Date })
    createdAt: Date;

    @Prop({ type: Date })
    updatedAt: Date;
}

export const CourseSchema = SchemaFactory.createForClass(Course); 
