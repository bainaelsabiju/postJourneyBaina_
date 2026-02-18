# How to Run the Backend

Follow these steps to get the backend server up and running.

## Prerequisites
- **Node.js**: Ensure you have Node.js installed on your system.
- **MongoDB**: The backend connects to a local MongoDB instance by default. Make sure MongoDB is installed and running at `mongodb://127.0.0.1:27017`.

## Setup Steps

1. **Navigate to the Backend Directory**:
   Open a terminal and go to the backend folder:
   ```powershell
   cd PostJourney/backend
   ```

2. **Install Dependencies**:
   If this is your first time or if you've added new packages, run:
   ```powershell
   npm install
   ```

3. **Configure Environment Variables**:
   Check the `.env` file in the `backend` directory. It should contain:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/postJourneyDB
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   ```

4. **Run the Server**:
   - For **Development** (with automatic restart on changes):
     ```powershell
     npm run dev
     ```
   - For **Standard Start**:
     ```powershell
     npm start
     ```

The server will listen on `http://localhost:5000` (or the port specified in your `.env`).

## Common Issues
- **MongoDB Connection Error**: Ensure the MongoDB service is running on your machine.
- **Port Already in Use**: If port 5000 is occupied, you can change it in the `.env` file.
