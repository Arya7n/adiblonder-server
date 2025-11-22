# Wellness AI Assistant - Test Documentation

## Overview
This document provides a comprehensive guide for testing the Wellness AI Assistant application. It covers all major features and functionalities from initial registration to advanced features.

## Table of Contents
1. [Initial Setup and Registration](#initial-setup-and-registration)
2. [Profile Management](#profile-management)
3. [Health and Wellness Features](#health-and-wellness-features)
4. [Reminder System](#reminder-system)
5. [Language and Timezone](#language-and-timezone)
6. [Image Analysis](#image-analysis)
7. [Subscription and Limits](#subscription-and-limits)
8. [Emotional Support](#emotional-support)
9. [Progress Tracking](#progress-tracking)
10. [Error Handling](#error-handling)

## Initial Setup and Registration

### Basic Registration Flow
1. **Initial Contact**
   ```
   Send: "Hi" or any message
   Expected: Welcome message and start of registration process
   ```

2. **Complete Registration**
   ```
   Step 1: Name
   Send: "John"
   Expected: Confirmation and prompt for age

   Step 2: Age
   Send: "30"
   Expected: Confirmation and prompt for gender

   Step 3: Gender
   Send: "male"
   Expected: Confirmation and prompt for height

   Step 4: Height
   Send: "175"
   Expected: Confirmation and prompt for current weight

   Step 5: Current Weight
   Send: "75"
   Expected: Confirmation and prompt for target weight

   Step 6: Target Weight
   Send: "70"
   Expected: Confirmation and prompt for dietary preferences

   Step 7: Dietary Preferences
   Send: "vegetarian, gluten-free"
   Expected: Confirmation and prompt for health goals

   Step 8: Health Goals
   Send: "weight-loss, general-health"
   Expected: Confirmation and prompt for engagement frequency

   Step 9: Engagement Frequency
   Send: "daily"
   Expected: Confirmation and prompt for personalization

   Step 10: Personalization
   Send: "yes"
   Expected: Registration complete message
   ```

## Profile Management

### View Profile
```
Send: "Tell me about me"
Expected: Complete profile information including:
- Basic Information (name, age, gender, language, email)
- Physical Information (height, weight, target weight)
- Health Information (dietary preferences, health goals, allergies)
- Preferences (engagement frequency, notifications, personalization)
- Reminder Settings (morning, evening, weekly)
- Timezone Information
```

### Update Profile
```
1. Weight Update
Send: "Update my weight to 72 kg"
Expected: Confirmation of weight update

2. Height Update
Send: "Change my height to 178 cm"
Expected: Confirmation of height update

3. Dietary Preferences
Send: "Set my dietary preferences to vegan"
Expected: Confirmation of dietary preferences update

4. Health Goals
Send: "Update my health goals to muscle-gain"
Expected: Confirmation of health goals update

5. Email Update
Send: "Update my email to john.doe@example.com"
Expected: Confirmation of email update

Send: "Change my email to invalid-email"
Expected: Error message about invalid email format

Send: "Set my email to test@domain.com"
Expected: Confirmation of email update
```

### Email Verification
```
1. Request Email Verification
Send: "Verify my email"
Expected: Verification email sent message

2. Check Verification Status
Send: "Is my email verified?"
Expected: Current verification status

3. Resend Verification
Send: "Resend verification email"
Expected: New verification email sent message
```

## Health and Wellness Features

### Meal Planning
```
Send: "What should I eat today?"
Expected: Personalized meal suggestions based on:
- Dietary preferences
- Health goals
- Current weight
- Target weight
```

### Workout Planning
```
Send: "Give me a workout plan"
Expected: Personalized workout suggestions based on:
- Fitness level
- Health goals
- Available equipment
- Time constraints
```

### Progress Tracking
```
Send: "Track my progress"
Expected: Progress report including:
- Current weight vs target weight
- Progress percentage
- Time to goal
- Achievements
```

## Reminder System

### View Reminders
```
Send: "Show my reminders"
Expected: Current reminder settings:
- Morning reminder time
- Evening reminder time
- Weekly reminder day and time
```

### Update Reminders
```
1. Morning Reminder
Send: "Change morning reminder to 7:30"
Expected: Confirmation of morning reminder update

2. Evening Reminder
Send: "Set evening reminder to 20:30"
Expected: Confirmation of evening reminder update

3. Weekly Reminder
Send: "Set weekly reminder to Sunday at 9:00"
Expected: Confirmation of weekly reminder update
```

## Language and Timezone

### Language Management
```
1. Change Language
Send: "Change language to Spanish"
Expected: Confirmation and all subsequent messages in Spanish

2. Verify Language Change
Send: "¿Cómo estás?"
Expected: Response in Spanish

3. Change Back
Send: "Change language to English"
Expected: Confirmation and all subsequent messages in English
```

### Timezone Management
```
1. Check Current Timezone
Send: "What's my timezone?"
Expected: Current timezone information

2. Change Timezone
Send: "Change timezone to America/New_York"
Expected: Confirmation of timezone update

3. View Available Timezones
Send: "Show available timezones"
Expected: List of available timezones
```

## Image Analysis

### Food Analysis
```
Send: "Analyze this food" (with a food image)
Expected: Analysis including:
- Food identification
- Nutritional information
- Healthiness rating
- Portion size
```

### Fridge Analysis
```
Send: "What's in my fridge?" (with a fridge image)
Expected: Analysis including:
- Food items identified
- Freshness status
- Usage suggestions
- Shopping recommendations
```

## Subscription and Limits

### Message Limits
```
Send: "Show my message count"
Expected: Current message count and limit information

Send: "How many messages do I have left?"
Expected: Remaining message count
```

### Subscription Status
```
Send: "What's my subscription status?"
Expected: Current subscription status and benefits
```

## Emotional Support

### Support Scenarios
```
1. Diet Struggles
Send: "I'm struggling with my diet"
Expected: Supportive response with practical advice

2. Weight Loss Plateau
Send: "I'm not losing weight"
Expected: Motivational response with suggestions

3. Quitting Thoughts
Send: "I want to quit"
Expected: Encouraging response with support
```

## Error Handling

### Invalid Inputs
```
1. Invalid Weight
Send: "Update my weight to 500 kg"
Expected: Error message about invalid weight range

2. Invalid Height
Send: "Change my height to 50 cm"
Expected: Error message about invalid height range

3. Invalid Dietary Preference
Send: "Set my dietary preferences to invalid-preference"
Expected: Error message about invalid preference
```

## Testing Tips

### General Guidelines
1. Test each feature in sequence
2. Verify that changes are saved correctly
3. Check that error messages are clear and helpful
4. Ensure all responses are in the correct language
5. Verify that reminders are set correctly
6. Test both valid and invalid inputs
7. Check that profile updates are reflected immediately
8. Verify that timezone changes affect reminder times
9. Test image analysis with different types of images
10. Verify that message limits are enforced correctly

### Expected Behaviors
- All updates should be saved immediately
- Error messages should be clear and helpful
- Profile information should be complete and accurate
- Reminders should be set according to user's timezone
- Language changes should affect all subsequent messages
- Image analysis should provide relevant feedback
- Progress tracking should show accurate information
- Emotional support should provide appropriate responses

## Notes
- Keep track of any unexpected behaviors
- Document any error messages that need improvement
- Note any features that need additional testing
- Report any performance issues
- Document any user experience improvements needed 