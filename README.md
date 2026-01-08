# ICS Calendar Viewer

A beautiful, modern web application for viewing and exploring ICS (iCalendar) files. This is a fully static, client-side application that requires no server or backend infrastructure.

![Calendar Viewer](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)

## Features

✨ **Modern UI/UX** - Clean, intuitive interface with smooth animations  
📅 **Dual View Modes** - Switch between List and Calendar views  
🔍 **Smart Search** - Filter events by title, description, or location  
📊 **Clickable Statistics** - Click stat boxes to filter by all, upcoming, or past events  
✅ **Event Selection** - Select, delete, and export events with checkboxes  
💾 **RFC 5545 Compliant Export** - Proper line folding, CRLF endings, and format compliance  
🗑️ **Delete Events** - Remove unwanted events from your calendar  
🌐 **URL Loading** - Load ICS files directly from public URLs  
🎯 **Drag & Drop** - Simply drag and drop your ICS files  
🔄 **Collapsible Upload** - Upload section auto-collapses after loading for cleaner view  
📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile  
🚀 **No Dependencies** - Pure vanilla JavaScript, no frameworks required  
🔒 **Privacy First** - All processing happens in your browser, no data sent to servers

## Getting Started

### Usage

1. **Open the Application**
   - Simply open `index.html` in your web browser
   - Or host the files on any static web server

2. **Load an ICS File**
   
   You have three options to load your calendar:
   
   - **Upload from computer**: Click "Choose File" to browse, or drag and drop your `.ics` or `.ical` file
   - **Load from URL**: Enter a publicly accessible ICS file URL and click "Load from URL"
   - **Enter key shortcut**: Press Enter in the URL field to quickly load
   
   The application will automatically parse and display your calendar events

3. **Explore Your Events**
   - **List View**: See all events in a chronological list with detailed information
   - **Calendar View**: Visualize events on a monthly calendar grid
   - **Quick Filters**: Click on the statistics boxes to filter by All Events, Upcoming, or Past Events
   - **Search**: Use the search box to filter events by keywords (works with time filters)
   - **Navigate**: Use arrow buttons in calendar view to browse different months
   - **Load Another Calendar**: Click "Load Different Calendar" button to show the upload section again

4. **Manage Your Events** (List View)
   - **Select Events**: Check the boxes next to events you want to manage
   - **Select All**: Click "Select All" to select all events matching your current filter
   - **Export**: Export selected events to a new ICS file
   - **Delete**: Remove selected events from your calendar (with confirmation)
   - **Deselect All**: Clear all selections to start fresh

## File Structure

```
ics/
├── index.html      # Main HTML structure
├── app.js          # JavaScript application logic and ICS parser
├── styles.css      # Modern CSS styling
└── README.md       # This file
```

## How It Works

### URL Loading

Load ICS files directly from the web:
- Supports any publicly accessible HTTP/HTTPS URL
- Validates URL format before attempting to load
- Shows loading indicator during fetch operation
- Handles various content types (text/calendar, text/plain)
- Provides helpful error messages for common issues

**Common URL Sources:**
- **Google Calendar**: Share your calendar publicly, then use the "Public address in iCal format" URL
- **Outlook.com/Office 365**: Use the "Publish" feature to get a public ICS URL
- **CalDAV servers**: Direct calendar URLs (if CORS-enabled)
- **GitHub**: Raw file URLs (e.g., `https://raw.githubusercontent.com/user/repo/main/calendar.ics`)
- **Static hosting**: Any web server serving `.ics` files with proper CORS headers

**Example URLs to try:**
```
https://raw.githubusercontent.com/yourusername/calendar/main/events.ics
https://calendar.google.com/calendar/ical/[calendar-id]/public/basic.ics
https://your-website.com/calendars/public-events.ics
```

**CORS Requirements:**
The remote server must allow cross-origin requests. If you encounter CORS errors, you have these options:
1. Download the file and upload it manually
2. Use a CORS proxy service (for testing only)
3. Host the file on a CORS-enabled server

### Export with RFC 5545 Compliance

When exporting events to ICS files, the application ensures full RFC 5545 compliance:

**Line Folding (RFC 5545 Section 3.1):**
- Lines longer than 75 octets are automatically folded
- Continuation lines start with a space character
- Proper CRLF line endings (`\r\n`)
- No empty lines between fields

**HTML Cleaning:**

**What Gets Cleaned:**
- Event descriptions (`DESCRIPTION`)
- Event summaries/titles (`SUMMARY`)
- Event locations (`LOCATION`)
- Comments (`COMMENT`)
- Alternative descriptions (`X-ALT-DESC`)
- All fields preserve their parameters (e.g., `X-ALT-DESC;FMTTYPE=text/html` keeps the `FMTTYPE` parameter)

**How It Works:**
1. Detects HTML tags in event text fields (e.g., `<p>`, `<br>`, `<strong>`, etc.)
2. **Smart HTML handling:**
   - Fields with `FMTTYPE=text/html` parameter: HTML is **preserved** (intentional HTML content)
   - Fields without this parameter: HTML is **stripped** (converted to plain text)
3. Converts to plain text while preserving whitespace and line breaks (when stripping)
4. Preserves all field parameters (e.g., `FMTTYPE=text/html`, `LANGUAGE=en`)
5. Properly escapes text for ICS format

**Examples:**

1. **Field WITH FMTTYPE=text/html** (HTML preserved):
   - **Input**: `X-ALT-DESC;FMTTYPE=text/html:<p>Meeting in <strong>Room 101</strong><br/>Bring laptop</p>`
   - **Output**: `X-ALT-DESC;FMTTYPE=text/html:<p>Meeting in <strong>Room 101</strong><br/>Bring laptop</p>`
   - HTML is kept because the field explicitly declares it's HTML format

2. **Field WITHOUT FMTTYPE=text/html** (HTML stripped):
   - **Input**: `DESCRIPTION:<p>Meeting in <strong>Room 101</strong><br/>Bring laptop</p>`
   - **Output**: `DESCRIPTION:Meeting in Room 101\nBring laptop`
   - HTML is removed because the field doesn't declare HTML format

**Whitespace Handling:**
- Line breaks, spaces, and formatting are preserved as they appear in the text
- Only HTML tags are removed; text content remains unchanged
- This ensures both compatibility and faithful reproduction of the original content

**Parameter Preservation:**
- All field parameters are preserved exactly as they appear in the input
- Examples: `LANGUAGE=en`, `FMTTYPE=text/html`, `ENCODING=QUOTED-PRINTABLE`, `CHARSET=UTF-8`
- This maintains full ICS format compliance and metadata

**RFC 5545 Line Folding:**
Long lines are automatically folded according to RFC 5545 specifications:
```
Original: DESCRIPTION:This is a very long description that exceeds seventy-five characters and needs to be folded properly
Exported: DESCRIPTION:This is a very long description that exceeds seventy-five cha
 racters and needs to be folded properly
```
- First line: 75 characters maximum
- Continuation lines: Space prefix + 74 characters
- CRLF (`\r\n`) line endings throughout

This ensures exported ICS files are compatible with all calendar applications and contain only standard plain text.

### ICS Parsing

The application includes a custom ICS parser that handles:
- Standard VEVENT components
- Date/time parsing (both UTC and local times)
- All-day events
- Line folding (multi-line values)
- Special character escaping
- Multiple event properties (summary, description, location, organizer, etc.)

### Features in Detail

#### List View
- Events displayed as cards with color-coded date badges
- Shows time, location, description, and organizer
- Past events are visually dimmed
- Smooth hover animations

#### Calendar View
- Monthly grid layout with day-of-week headers
- Today's date is highlighted
- Shows up to 3 events per day
- Indicates when there are more events with a "+X more" badge

#### Search & Filter
- Real-time search as you type
- Searches across event titles, descriptions, and locations
- Case-insensitive matching

#### Collapsible Upload Section
- Upload section automatically collapses after loading a calendar
- Provides more screen space to view your events
- Click "Load Different Calendar" button to expand and load another file
- Button text changes to "Hide Upload Section" when expanded
- Smooth animations for expand/collapse transitions

#### Statistics & Quick Filters
- **Total Events**: Click to show all events
- **Upcoming Events**: Click to show only future events
- **Past Events**: Click to show only past events
- Active filter is highlighted with a gradient background
- Filters work in both List and Calendar views
- Search works in combination with time filters

#### Event Selection & Management
- **Individual Selection**: Use checkboxes to select specific events
- **Select All**: Selects all events matching your current filter and search
  - If you're viewing "Upcoming" events, Select All will only select upcoming events
  - If you have a search active, Select All will only select matching events
- **Export Selected Events**: 
  - Creates a new ICS file with only the selected events
  - **RFC 5545 compliant** with proper line folding and CRLF endings
  - Preserves all event details and field parameters
  - **Smart HTML handling**: strips HTML unless field has `FMTTYPE=text/html`
  - No empty lines in output
  - Downloads as `exported-events.ics`
- **Delete Selected Events**:
  - Removes selected events from the current view
  - Requires confirmation before deletion
  - Cannot be undone (reload the original ICS file if needed)
- **Selection Indicators**:
  - Selected events have a highlighted background
  - Toolbar buttons show the count of selected events
  - Buttons are disabled when no events are selected

## Browser Compatibility

The application works in all modern browsers:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Opera (latest)

## Deployment Options

### Option 1: Local File System
Simply open `index.html` in your browser. No server required!

### Option 2: GitHub Pages
1. Push these files to a GitHub repository
2. Enable GitHub Pages in repository settings
3. Access your calendar viewer at `https://yourusername.github.io/repository-name/`

### Option 3: Static Web Hosting
Upload to any static hosting service:
- Netlify
- Vercel
- AWS S3
- Azure Static Web Apps
- Cloudflare Pages

## Use Cases

### Scenario 1: Load Calendar from URL
1. Find a public calendar URL (e.g., Google Calendar public address)
2. Copy the URL (should end in `.ics` or be a calendar subscription URL)
3. Paste the URL into the "Enter ICS file URL" field
4. Click "Load from URL" or press Enter
5. View and manage your events

### Scenario 2: Export Upcoming Events Only
1. Load your ICS file
2. Click the "Upcoming" statistics box to filter future events
3. Click "Select All" to select all upcoming events
4. Click "Export" to download a new ICS file with only future events

### Scenario 3: Clean Up Past Events
1. Load your ICS file
2. Click the "Past Events" statistics box
3. Click "Select All"
4. Click "Delete" to remove all past events (confirm when prompted)
5. Export the cleaned calendar if desired

### Scenario 4: Export Specific Events
1. Load your ICS file
2. Use search to find specific events (e.g., "meeting")
3. Manually check the events you want to export
4. Click "Export" to save selected events

### Scenario 5: Create a Filtered Calendar
1. Load your ICS file
2. Click "Upcoming" to see future events
3. Search for a keyword (e.g., "team")
4. Click "Select All" (selects only upcoming + matching search)
5. Click "Export" to create a focused calendar file

## Privacy & Security

🔒 **100% Client-Side Processing**
- Your calendar data never leaves your device
- No server uploads or external API calls
- All parsing and rendering happens in your browser
- Deleted events are only removed from the current session
- Exported files are generated locally and downloaded directly

## Customization

### Changing Colors
Edit the CSS variables in `styles.css`:

```css
:root {
    --primary: #6366f1;        /* Main brand color */
    --primary-dark: #4f46e5;   /* Hover states */
    --secondary: #8b5cf6;      /* Accent color */
    /* ... more variables ... */
}
```

### Adding Features
The code is well-structured and commented. Key sections:
- `ICSParser` class in `app.js` handles all application logic
- `parseICS()` method processes ICS file content
- `displayEventsList()` and `displayCalendar()` handle rendering

## Known Limitations

- Recurring events (RRULE) are not expanded - only the first instance is shown
- Timezones are simplified (may not handle all edge cases)
- VALARM (reminders) are not processed
- VTODO (tasks) are not supported (only VEVENT)

## Troubleshooting

**Q: Events are not displaying**  
A: Ensure your ICS file is properly formatted and contains VEVENT components.

**Q: Dates look wrong**  
A: The app uses your browser's local timezone. UTC times are converted automatically.

**Q: Large files are slow**  
A: Files with thousands of events may take a moment to process. Be patient!

**Q: Can I undo deleted events?**  
A: No, deletions only affect the current session. To restore events, reload the original ICS file.

**Q: Where do exported files go?**  
A: Exported ICS files are downloaded to your browser's default download folder as `exported-events.ics`.

**Q: Why can't I select events in Calendar View?**  
A: Selection and management features are only available in List View. Switch to List View to use these features.

**Q: Does Select All select hidden events?**  
A: No, Select All only selects events that match your current filter (All/Upcoming/Past) and search query.

**Q: I'm getting a CORS error when loading from URL**  
A: The server hosting the ICS file must allow cross-origin requests. Try:
- Downloading the file and uploading it instead
- Checking if the URL is publicly accessible
- Verifying the URL is correct and returns an ICS file
- Using a different calendar export option that provides a CORS-enabled URL

**Q: The URL loading seems stuck**  
A: Check your internet connection. Large calendar files may take a few seconds to download. If it persists, try downloading and uploading the file manually.

**Q: What URLs work with this app?**  
A: Any publicly accessible URL that returns an ICS file and allows CORS. Examples:
- Google Calendar public URLs (must be public, not private)
- GitHub raw file URLs
- Direct links to `.ics` files on web servers
- CalDAV calendar URLs (if CORS-enabled)

**Q: What happens to HTML in event descriptions when exporting?**  
A: The app automatically strips all HTML tags and converts content to plain text during export. This ensures maximum compatibility with all calendar applications. HTML is preserved when viewing events in the app, but removed when creating exported ICS files.

**Q: Why is HTML removed from exports?**  
A: ICS files should contain plain text, not HTML. While some calendar apps support HTML in descriptions, many don't. Removing HTML ensures your exported calendar works everywhere and follows the iCalendar standard.

**Q: Some fields keep their HTML - why?**  
A: Fields with the `FMTTYPE=text/html` parameter are explicitly marked as HTML content and are preserved as-is. For example, `X-ALT-DESC;FMTTYPE=text/html` contains intentional HTML and won't be stripped. Regular fields without this parameter have their HTML removed for compatibility.

## License

This project is licensed under the Apache License 2.0 (ASL2).

Copyright 2026

Licensed under the Apache License, Version 2.0 (the "License"); you may not use this project except in compliance with the License. You may obtain a copy of the License at:

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.

## Contributing

This is a standalone project, but suggestions and improvements are welcome!

## Support

For issues or questions:
1. Check that your ICS file is valid (test with other calendar apps)
2. Try in a different browser
3. Check the browser console for error messages

---

Made with ❤️ for calendar enthusiasts

