const mongoose = require('mongoose');
const { strictValidationPlugin } = require('../plugins/strictValidationPlugin');

const promptSchema = new mongoose.Schema({
    name: {
        type: String,
        minlength: 3, // ✅ should be 'minlength' not 'min'
        required: true,
        trim: true,
    },
    key : {
        type: String,
        enum : ['detect_profile_update_intent', 'detect_meal_plan_intent', 'generate_meal_plan', 'friendly_wellness_chat', 'image_analysis'],
        minlength: 3, // ✅ should be 'minlength' not 'min'
        required: true,
        trim: true,
    },
    message: { 
        type: String,
        minlength: 5, // ✅ should be 'minlength' not 'min'
        required: true,
        trim: true,
    },
    default : {
        type: String,
        minlength: 5,
        required: true,
        trim: true,
    },
    status: { 
        type: String, 
        enum: ['Active', 'Inactive'],
        default: 'Active',
    }
}, { 
    timestamps: true, 
    strict: true 
});

promptSchema.plugin(strictValidationPlugin);

module.exports = mongoose.model('Prompt', promptSchema);
