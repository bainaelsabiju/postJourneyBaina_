# manual Testing Guide: Consult Doctor Module

Follow these steps to verify the "Consult a Doctor" feature on your mobile app.

## 1. Prerequisites
- **Backend Server**: Must be running.
    - Go to `backend` folder in terminal.
    - Run: `npm start`
    - You should see: `✅ MongoDB Connected`
- **Mobile App**: Must be running.
    - Go to `postJourneyMobile` folder.
    - Run: `expo start`

## 2. Testing Steps

### Step 1: Login
1. Open the PostJourney app on your device/emulator.
2. Login as a **Patient** (or register a new patient account).
3. You will land on the **Patient Dashboard**.

### Step 2: Navigate to Consult Doctor
1. Scroll down to the **Quick Actions** section.
2. Look for the card labeled **"Consult a Doctor"** (with a doctor icon).
3. **Tap it**.
4. **Verification**:
    - The app should navigate to a new screen titled **"Consult a Doctor"**.
    - You should see a list of doctors. (If the list is empty, ensure your backend has doctor data).

### Step 3: Book a Consultation
1. Select any doctor from the list.
2. Tap the **"Book Consultation"** button on their card.
3. A modal (popup) should appear asking for details.
4. **Action**:
    - Type a test problem description (e.g., "Leg pain").
    - Tap **"Confirm"**.
5. **Verification**:
    - The modal should close.
    - You should see a **Success Alert**: "Consultation booked successfully!".

## 3. Troubleshooting

### "Network Error" or "Fetch Error"
- **Cause**: The app cannot reach the backend.
- **Fix**: 
    1. Open `postJourneyMobile/screens/ConsultDoctor.jsx`.
    2. Check line 18: `const BASE_URL = 'http://172.20.10.5:5000/api';`.
    3. Ensure `172.20.10.5` matches your computer's local IP address.
    4. If using an Emulator, try changing it to `http://10.0.2.2:5000/api`.

### "No doctors available"
- **Cause**: Database is empty.
- **Fix**: You need to add doctors to your MongoDB. You can use a script or manually add them if you have a "Register as Doctor" flow (Service Provider flow).
