# Usage

This guide describes how to use Fleet Manager step by step. For a summary of what the application does, see [Main Features](../README.md#main-features). To install and start the application first, see the [Installation Guide](installation.md).

Back to the [README](../README.md#usage).

1. Open the application in your browser: http://localhost:4200
2. Register a new user account using an email address and password.
3. Sign in with your credentials.
4. Manage your vehicles from the vehicle management panel:
   - Create, edit, and delete vehicles.
   - Search and sort vehicles using the table controls.
   - Share a vehicle with the "Share Vehicle" button. Type the email of a user who already has an account and send the invitation. The user does not get access until they accept it.
   - Review the invitations you sent in the same window: the pending ones are listed with their date, and you can cancel any of them.
   - Remove a user from a vehicle at any time. A user with access can also remove themselves.
5. Manage invitations and notifications:
   - The notification bell shows how many invitations you have pending. The list is loaded when you sign in, so reload the page to see an invitation sent after that.
   - Accept an invitation to add the vehicle to your garage, or decline it to dismiss it. A declined invitation cannot be accepted afterwards, but the owner can send a new one.
   - If the owner cancels an invitation before you answer it, it disappears from the list.
6. View and manage vehicles on the interactive map (Map):
   - All registered vehicles are displayed by default.
   - Filter vehicles to display a specific vehicle on the map.
   - Update vehicle locations by dragging and dropping map markers.
   - Update a vehicle location automatically using the geolocation feature to set it to the user's current position.
7. Schedule and manage vehicle usage events through the calendar (Calendar):
   - Create, edit, and delete usage events for each vehicle.
   - Define specific start and end dates and times for each event.
   - The application prevents overlapping usage events for the same vehicle.
   - The application validates that event time ranges are consistent, preventing invalid schedules where the end time occurs before the start time.
   - Events can be filtered by vehicle or displayed for the entire garage.
   - Add comments to scheduled events.
8. View vehicle statistics in the dashboard (Graphics):
   - Analyze total accumulated usage hours per vehicle.
   - Identify the most-used vehicle.
   - View usage hour distribution by day of the week.
   - Filter statistics by period: This Month, This Year, and All Time.

---

[↑ Back to top](#usage)
