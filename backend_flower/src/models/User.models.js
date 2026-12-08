import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true

    },
    password: {
        type: String,
        required: true,
        private: true, // do not return password on queries
    },
    Role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
},{
   timestamps: true
})

const User = mongoose.model('User', UserSchema);
export default User;