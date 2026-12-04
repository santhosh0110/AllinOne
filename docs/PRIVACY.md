# EverydayKit — Privacy Architecture

## Privacy-First Commitments
1. **Zero Data Transmission**: EverydayKit has no backend server and makes zero analytics, telemetry, or tracking requests.
2. **Local Execution**: Every calculator, text processor, JSON/Base64/URL/Regex tool, and QR generator runs exclusively inside browser memory.
3. **What Is Stored Locally (`localStorage`)**:
   - `everydaykit_theme`: Selected theme (`light`, `dark`, or `system`).
   - `everydaykit_favorites`: Array of favorited tool IDs.
   - `everydaykit_recent`: Array of up to 8 recently opened tool IDs with timestamps.
   - `everydaykit_todos`: Tasks created in the To-do List tool.
   - `everydaykit_notes`: Notes created in the Daily Notes tool.
   - `everydaykit_pomodoro`: Custom timer interval preferences.
4. **What Is NEVER Stored**:
   - Generated passwords, UUIDs, text tool inputs, JSON payloads, or financial calculator numbers are never persisted or logged.
5. **User Control**:
   - Clearing browser site data removes all locally stored EverydayKit data permanently.
   - A dedicated **"Clear All Local Data"** control is provided on the Privacy and Favorites pages.
