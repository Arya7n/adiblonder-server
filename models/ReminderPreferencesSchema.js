// models/schemas/ReminderPreferencesSchema.js

const mongoose = require('mongoose');
const { Schema } = mongoose;

const timePreferenceSchema = new Schema({
  enabled: { type: Boolean, default: true },
  time: { type: String, default: '00:00' }, // Use override in each instance
}, { _id: false });

const weeklyPreferenceSchema = new Schema({
  enabled: { type: Boolean, default: true },
  day: { type: String, default: 'Sunday' },
  time: { type: String, default: '10:00' },
}, { _id: false });

const reminderPreferencesSchema = new Schema({
  morning: {
    type: timePreferenceSchema,
    default: () => ({ time: '07:30' })
  },
  midday: {
    type: timePreferenceSchema,
    default: () => ({ time: '11:00' })
  },
  evening: {
    type: timePreferenceSchema,
    default: () => ({ time: '18:30' })
  },
  weekly: {
    type: weeklyPreferenceSchema,
    default: () => ({ day: 'Sunday', time: '10:00' })
  }
}, { _id: false });

module.exports = reminderPreferencesSchema;
