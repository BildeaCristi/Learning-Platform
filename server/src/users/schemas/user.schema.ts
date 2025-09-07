import {Prop, Schema, SchemaFactory} from '@nestjs/mongoose';
import {Document, Types} from 'mongoose';
import {UserRole} from "../../common/utils/constants";

@Schema({timestamps: true})
export class User extends Document {
    @Prop({type: String, required: true})
    name: string;

    @Prop({type: String, required: true, unique: true})
    email: string;

    @Prop({type: String, required: true})
    password: string;

    @Prop({type: String, required: true, enum: UserRole})
    role: UserRole;

    @Prop({type: String, default: 'en'})
    preferredLanguage: string;

    @Prop({type: String, required: false})
    profileImage?: string;

    @Prop({type: [{type: Types.ObjectId, ref: 'Course'}], default: []})
    enrolledCourses: Types.ObjectId[];

    @Prop({type: [{type: Types.ObjectId, ref: 'Course'}], default: []})
    createdCourses: Types.ObjectId[];

    @Prop({type: Date})
    createdAt: Date;

    @Prop({type: Date})
    updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User); 
