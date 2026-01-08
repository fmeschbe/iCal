# ICS Calendar Viewer - Technical Specification

## Document Information

**Project Name:** ICS Calendar Viewer  
**Version:** 1.0  
**Date:** January 2026  
**Type:** Static Web Application  
**Standards Compliance:** RFC 5545 (iCalendar)

---

## 1. Project Overview

### 1.1 Purpose

The ICS Calendar Viewer is a fully client-side web application designed to parse, display, manage, and export ICS (iCalendar) calendar files. The application requires no server-side infrastructure and operates entirely within the user's web browser.

### 1.2 Key Objectives

- Provide intuitive visualization of calendar events from ICS files
- Enable event filtering, searching, and selection
- Support both file upload and URL-based calendar loading
- Export selected events with RFC 5545 compliance
- Maintain complete user privacy (no data leaves the browser)
- Ensure cross-platform compatibility

### 1.3 Technology Stack

- **HTML5** - Structure and markup
- **CSS3** - Styling and responsive design
- **Vanilla JavaScript (ES6+)** - Application logic
- **No external dependencies** - Pure browser APIs only

---

## 2. Architecture

### 2.1 Application Structure

```
ICS Calendar Viewer
├── Presentation Layer (HTML/CSS)
│   ├── Upload Interface
│   ├── Statistics Dashboard
│   ├── Event List View
│   ├── Calendar Grid View
│   └── Selection Toolbar
│
├── Business Logic Layer (JavaScript)
│   ├── ICS Parser
│   ├── Event Manager
│   ├── View Controller
│   ├── Selection Manager
│   └── Export Generator
│
└── Data Layer
    ├── Raw Event Storage
    ├── Parsed Event Objects
    └── Selection State
```

### 2.2 Design Patterns

- **Single Responsibility Principle** - Each method has one clear purpose
- **Encapsulation** - All logic contained within ICSParser class
- **Event-Driven Architecture** - DOM event listeners trigger actions
- **State Management** - Internal state tracking for filters, selections, views

### 2.3 File Structure

```
/Volumes/src/fmeschbe/ics/
├── index.html              # Main HTML structure
├── app.js                  # Application logic (837 lines)
├── styles.css              # Styling (818 lines)
├── README.md               # User documentation
├── specification.md        # This document
└── sample-calendar.ics     # Sample data for testing
```

---

## 3. Core Features

### 3.1 Calendar Loading

#### 3.1.1 File Upload
- **Methods:** Click-to-browse, drag-and-drop
- **Accepted Formats:** `.ics`, `.ical`
- **File Processing:** Asynchronous with FileReader API
- **Error Handling:** Format validation, user-friendly error messages

#### 3.1.2 URL Loading
- **Input:** Public HTTP/HTTPS URLs
- **Validation:** URL format check, ICS content verification
- **Network:** Fetch API with CORS handling
- **Loading States:** Visual spinner, disabled button during fetch
- **Error Handling:** Network errors, CORS issues, invalid content

#### 3.1.3 Upload Section Management
- **Initial State:** Visible and expanded
- **Post-Load State:** Automatically collapsed
- **Toggle Control:** "Load Different Calendar" button
- **Animations:** Smooth height transition (500ms), opacity fade (300ms)

### 3.2 ICS Parsing

#### 3.2.1 Parser Implementation

**Core Method:** `parseICS(icsContent)`

**Parsing Logic:**
```javascript
- Split content by line breaks (\r\n, \n, \r)
- Handle line folding (RFC 5545 Section 3.1)
  - Continuation lines start with space or tab
  - Concatenate folded lines
- Extract VEVENT components
- Preserve full property names with parameters
- Store raw and processed event data
```

**Supported Properties:**
- `UID` - Unique identifier
- `SUMMARY` - Event title
- `DESCRIPTION` - Event description
- `LOCATION` - Event location
- `DTSTART` - Start date/time
- `DTEND` - End date/time
- `ORGANIZER` - Event organizer
- `STATUS` - Event status
- `COMMENT` - Additional comments
- `X-ALT-DESC` - Alternative description
- All standard and custom properties

**Property Parameters:**
- Full preservation of parameters (e.g., `DESCRIPTION;LANGUAGE=en`)
- Support for `FMTTYPE=text/html`
- Timezone identifiers (`TZID`)
- Encoding specifications

#### 3.2.2 Date/Time Parsing

**Method:** `parseDateTime(dateString)`

**Supported Formats:**
- `YYYYMMDD` - Date only (all-day events)
- `YYYYMMDDTHHMMSS` - Local date/time
- `YYYYMMDDTHHMMSSZ` - UTC date/time

**Features:**
- Automatic timezone conversion
- All-day event detection
- Browser local timezone handling

#### 3.2.3 Value Decoding

**Method:** `decodeValue(value)`

**ICS Escape Sequences:**
- `\\n` → newline
- `\\,` → comma
- `\\;` → semicolon
- `\\\\` → backslash

### 3.3 View Modes

#### 3.3.1 List View

**Layout:**
- Chronologically sorted event cards
- Full event details displayed
- Checkbox for selection
- Visual distinction for past events (reduced opacity)

**Event Card Components:**
- Date badge (gradient background, day/month display)
- Event title (bold, prominent)
- Time range (clock icon)
- Location (pin icon, if present)
- Description (expandable, if present)
- Organizer (user icon, if present)

**Interactions:**
- Hover effects (translateX, shadow enhancement)
- Click checkbox to select
- Animated appearance (fadeIn)

#### 3.3.2 Calendar View

**Layout:**
- Monthly grid (7 columns for days of week)
- Day-of-week headers
- Day cells with date number
- Event indicators within cells

**Features:**
- Current day highlighting
- Navigation buttons (previous/next month)
- Up to 3 events shown per day
- "+X more" indicator for additional events
- Event titles truncated with ellipsis

**Navigation:**
- Previous/Next month buttons
- Month/Year header display
- Maintains filter state across navigation

### 3.4 Filtering & Search

#### 3.4.1 Time-Based Filters

**Filter Types:**
- **All Events** (default)
- **Upcoming Events** (start date >= current date)
- **Past Events** (start date < current date)

**Implementation:**
- Clickable statistics boxes
- Active filter highlighted (gradient background)
- Real-time event list update
- Persists across view mode changes

#### 3.4.2 Search Functionality

**Search Scope:**
- Event summaries/titles
- Event descriptions
- Event locations

**Features:**
- Real-time filtering (keyup event)
- Case-insensitive matching
- Works in combination with time filters
- Visual feedback (no results message)

#### 3.4.3 Filter Combination Logic

```
Displayed Events = Base Events
  → Filter by time (All/Upcoming/Past)
  → Filter by search query
  → Apply to current view
```

### 3.5 Event Selection

#### 3.5.1 Selection Mechanisms

**Individual Selection:**
- Checkbox per event card
- Toggle selection state
- Visual feedback (highlighted background)

**Bulk Selection:**
- "Select All" - selects all currently filtered/searched events
- "Deselect All" - clears all selections
- Smart scoping (respects active filters)

#### 3.5.2 Selection State Management

**Data Structure:**
```javascript
selectedEvents: Set<String>  // Set of UIDs
```

**State Tracking:**
- Add/remove UIDs from Set
- Update UI counts in real-time
- Enable/disable action buttons
- Persist across view refreshes

#### 3.5.3 Selection Toolbar

**Components:**
- Select All / Deselect All toggle
- Export button with count
- Delete button with count

**Button States:**
- Disabled when no selections
- Color-coded (green for export, red for delete)
- Display selection count

### 3.6 Event Management

#### 3.6.1 Delete Functionality

**Process:**
1. Validate selection (count > 0)
2. Confirmation dialog with count
3. Filter events array (remove selected UIDs)
4. Clear selection state
5. Update statistics
6. Refresh display
7. Show error if all events deleted

**Safety:**
- Confirmation required
- Cannot be undone
- Clear user communication

#### 3.6.2 Export Functionality

**Export Process:**
1. Filter events by selected UIDs
2. Generate RFC 5545 compliant ICS
3. Create Blob with text/calendar MIME type
4. Trigger download via temporary anchor element
5. Cleanup (revoke object URL)

**Filename:** `exported-events.ics`

### 3.7 Statistics Dashboard

**Metrics:**
- Total Events (all loaded events)
- Upcoming Events (future events count)
- Past Events (past events count)

**Interactions:**
- Clickable to filter
- Active state indication
- Hover effects
- Animated cards

---

## 4. Export System

### 4.1 RFC 5545 Compliance

#### 4.1.1 Line Folding

**Specification:** RFC 5545 Section 3.1

**Implementation:**
```javascript
foldLine(line) {
  - Maximum 75 octets per line
  - First line: 75 characters
  - Continuation lines: space + 74 characters
  - CRLF line endings (\r\n)
}
```

**Example:**
```
Input:  DESCRIPTION:Very long description text...
Output: DESCRIPTION:Very long description text that exceeds seventy-five charact
 ers and continues here
```

#### 4.1.2 Line Endings

- All lines: CRLF (`\r\n`)
- Continuation lines: CRLF + space + content
- No empty lines between fields
- Single CRLF at end of file

#### 4.1.3 File Structure

```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//ICS Calendar Viewer//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:Exported Events
BEGIN:VEVENT
[event properties with line folding]
END:VEVENT
[additional events...]
END:VCALENDAR
```

### 4.2 HTML Content Handling

#### 4.2.1 HTML Stripping Logic

**Decision Tree:**
```
For each text field (DESCRIPTION, SUMMARY, LOCATION, COMMENT, X-ALT-DESC):
  IF field has parameter FMTTYPE=text/html:
    → Preserve HTML (field explicitly marked as HTML)
  ELSE:
    → Strip HTML (convert to plain text)
```

#### 4.2.2 HTML Stripping Method

**Method:** `stripHtml(html)`

**Process:**
1. Create temporary DOM div element
2. Set innerHTML to HTML content
3. Extract textContent (browser parses and strips tags)
4. Return plain text
5. **Does NOT** collapse whitespace
6. **Does NOT** trim content

**Examples:**
```
Input:  <p>Meeting in <strong>Room 101</strong></p>
Output: Meeting in Room 101

Input:  <ul><li>Item 1</li><li>Item 2</li></ul>
Output: Item 1Item 2
```

#### 4.2.3 Field Parameter Preservation

**Critical Rule:** All field parameters preserved exactly

**Examples:**
```
Input:  X-ALT-DESC;FMTTYPE=text/html:<b>HTML</b>
Output: X-ALT-DESC;FMTTYPE=text/html:<b>HTML</b>
(HTML preserved due to FMTTYPE parameter)

Input:  DESCRIPTION;<b>HTML</b>
Output: DESCRIPTION:HTML
(HTML stripped, no FMTTYPE parameter)

Input:  DESCRIPTION;LANGUAGE=en:Text
Output: DESCRIPTION;LANGUAGE=en:Text
(LANGUAGE parameter preserved)
```

### 4.3 Value Escaping

**Method:** `escapeICSValue(value)`

**Escape Rules:**
- `\` → `\\`
- `;` → `\;`
- `,` → `\,`
- newline → `\n`

**Application:** After HTML stripping, before writing to ICS

---

## 5. User Interface

### 5.1 Design System

#### 5.1.1 Color Palette

```css
--primary: #6366f1          /* Indigo - main brand */
--primary-dark: #4f46e5     /* Darker indigo - hover states */
--primary-light: #818cf8    /* Lighter indigo - accents */
--secondary: #8b5cf6        /* Purple - secondary actions */
--success: #10b981          /* Green - export/positive */
--danger: #ef4444           /* Red - delete/negative */
--warning: #f59e0b          /* Amber - warnings */
--background: #f8fafc       /* Light gray - page background */
--surface: #ffffff          /* White - cards/panels */
--text-primary: #1e293b     /* Dark gray - main text */
--text-secondary: #64748b   /* Medium gray - secondary text */
--border: #e2e8f0           /* Light gray - borders */
--shadow: rgba(0,0,0,0.1)   /* Subtle shadow */
--shadow-lg: rgba(0,0,0,0.15) /* Prominent shadow */
```

#### 5.1.2 Typography

**Font Stack:**
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 
             Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
```

**Font Smoothing:** `-webkit-font-smoothing: antialiased`

**Hierarchy:**
- H1: 2.5rem (40px), bold
- H2: 1.5rem (24px), semibold
- H3: 1.25rem (20px), semibold
- Body: 1rem (16px), normal
- Small: 0.875rem (14px)

#### 5.1.3 Spacing System

**Base Unit:** 0.25rem (4px)

**Scale:**
- 0.5rem (8px)
- 0.75rem (12px)
- 1rem (16px)
- 1.5rem (24px)
- 2rem (32px)
- 3rem (48px)

#### 5.1.4 Border Radius

- Small: 0.5rem (8px)
- Medium: 0.75rem (12px)
- Large: 1rem (16px)
- Circular: 50%

### 5.2 Responsive Design

#### 5.2.1 Breakpoints

```css
Desktop:  > 768px  (default)
Tablet:   ≤ 768px
Mobile:   ≤ 480px
```

#### 5.2.2 Mobile Adaptations (≤ 768px)

- Single column layout
- Stacked toolbar buttons
- Simplified calendar cells
- Reduced padding
- Full-width inputs
- Vertical event cards

#### 5.2.3 Small Mobile (≤ 480px)

- Further reduced spacing
- Compressed upload box
- Smaller icons
- Full-width buttons

### 5.3 Animations

#### 5.3.1 Transitions

**Standard:**
```css
transition: all 0.2s ease;  /* Buttons, hovers */
transition: all 0.3s ease;  /* Cards, panels */
transition: max-height 0.5s ease;  /* Collapsible sections */
```

#### 5.3.2 Keyframe Animations

**Fade In:**
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

**Spinner:**
```css
@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
```

#### 5.3.3 Hover Effects

- Cards: `translateY(-4px)` + enhanced shadow
- Buttons: `translateY(-2px)` + enhanced shadow
- Upload box: `scale(1.02)` on dragover
- Calendar days: `scale(1.02)` + tinted background

### 5.4 Accessibility

#### 5.4.1 Keyboard Navigation

- All interactive elements focusable
- Visible focus states
- Tab order follows logical flow
- Enter key support (URL input)

#### 5.4.2 Visual Feedback

- Loading indicators for async operations
- Disabled state for unavailable actions
- Error messages with clear text
- Success states (selected items highlight)

#### 5.4.3 Color Contrast

- Text on background: WCAG AA compliant
- Button text: high contrast
- Icons: sufficient size (16px minimum)

---

## 6. JavaScript API

### 6.1 ICSParser Class

#### 6.1.1 Constructor

```javascript
constructor() {
  this.events = [];                    // Parsed event objects
  this.currentView = 'list';           // 'list' or 'calendar'
  this.currentDate = new Date();       // For calendar navigation
  this.currentFilter = 'all';          // 'all', 'upcoming', 'past'
  this.selectedEvents = new Set();     // Selected event UIDs
  this.uploadSectionCollapsed = false; // Upload UI state
  this.init();
}
```

#### 6.1.2 Core Methods

**Initialization:**
```javascript
init()
  → setupEventListeners()
```

**Event Listeners:**
```javascript
setupEventListeners()
  - File upload (click, change)
  - Drag and drop
  - URL loading
  - Search input
  - View toggle
  - Calendar navigation
  - Statistics clicks
  - Selection toolbar
  - Upload section toggle
```

**File Processing:**
```javascript
handleFileSelect(event)
  → processFile(file)
    → parseICS(text)
    → showResults()

handleUrlLoad()
  → loadFromUrl(url)
    → fetch(url)
    → parseICS(text)
    → showResults()
```

**Parsing:**
```javascript
parseICS(icsContent)
  - Split lines
  - Handle line folding
  - Extract VEVENT blocks
  - Parse properties with parameters
  - Store raw and processed data
  → processEvent(event)
    → return event object

getPropertyValue(event, propertyName)
  - Handle exact match
  - Handle parameterized properties
  → return value

processEvent(event)
  → return {
      summary, description, location,
      start, end, organizer, status, uid,
      raw
    }

parseDateTime(dateString)
  - Parse YYYYMMDD or YYYYMMDDTHHMMSS
  - Handle UTC (Z suffix)
  → return Date object

parseOrganizer(organizer)
  - Extract CN (Common Name)
  - Extract mailto
  → return string

decodeValue(value)
  - Unescape \n, \,, \;, \\
  → return string
```

**Display:**
```javascript
showResults()
  - Show controls, stats, toolbar
  - Collapse upload section
  → updateStats()
  → switchView()

updateStats()
  - Calculate total, upcoming, past counts
  - Update DOM
  - Highlight active filter

switchView()
  - Toggle list/calendar containers
  → displayEventsList() or displayCalendar()

displayEventsList(events)
  - Clear container
  - Create event cards
  → createEventCard(event) for each

createEventCard(event)
  - Build card HTML
  - Attach checkbox listener
  → return DOM element

displayCalendar()
  - Calculate month layout
  - Create day cells
  - Show events per day
  - Handle navigation
```

**Filtering:**
```javascript
applyTimeFilter(filter)
  - Set currentFilter
  - Clear search
  → updateStats()
  → refresh display

getFilteredEvents()
  - Apply time filter (all/upcoming/past)
  → return filtered array

filterEvents(query)
  - Get time-filtered events
  - Apply search query
  → displayEventsList()

navigateMonth(direction)
  - Adjust currentDate
  → displayCalendar()
```

**Selection:**
```javascript
toggleEventSelection(uid)
  - Add/remove from selectedEvents Set
  → updateSelectionUI()

selectAll()
  - Get filtered events
  - Get search-matched events
  - Add all UIDs to Set
  → updateSelectionUI()
  → refreshEventsList()

deselectAll()
  - Clear selectedEvents Set
  → updateSelectionUI()
  → refreshEventsList()

updateSelectionUI()
  - Update button counts
  - Enable/disable buttons
  - Toggle Select/Deselect button
```

**Export:**
```javascript
exportSelected()
  - Filter by selected UIDs
  → generateICS(events)
  → downloadFile()

generateICS(events)
  - Build calendar header
  - For each event:
    - Process raw or reconstructed data
    - Handle HTML stripping (conditional)
    - Preserve parameters
    → addICSLine() for each property
  - Build calendar footer
  → return ICS string

foldLine(line)
  - Split at 75 characters
  - Add CRLF + space for continuation
  → return folded string

addICSLine(line)
  → foldLine(line) + '\r\n'

formatICSDateTime(date)
  - Format: YYYYMMDDTHHMMSS
  → return string

escapeICSValue(value)
  - Escape \, ;, ,, newlines
  → return string

stripHtml(html)
  - Use DOM parsing to extract text
  - NO whitespace collapsing
  → return plain text
```

**Delete:**
```javascript
deleteSelected()
  - Confirm with user
  - Filter events array
  - Clear selections
  → updateStats()
  → refreshEventsList()
```

**Utilities:**
```javascript
formatDate(date) → localized date string
formatTime(date) → localized time string
isSameDay(date1, date2) → boolean
isToday(date) → boolean
escapeHtml(text) → HTML-safe string
showError(message) → display error
generateUID() → unique ID string
downloadFile(content, filename, mimeType)
```

**Upload Section:**
```javascript
toggleUploadSection()
  - Toggle collapsed state
  → updateUploadSectionState()

updateUploadSectionState()
  - Apply/remove 'collapsed' class
  - Update button text and icon
```

---

## 7. Data Structures

### 7.1 Event Object

```javascript
{
  summary: String,        // Event title
  description: String,    // Event description
  location: String,       // Event location
  start: Date,           // Start date/time
  end: Date,             // End date/time
  organizer: String,     // Organizer name/email
  status: String,        // Event status
  uid: String,           // Unique identifier
  raw: Object           // Original parsed properties
}
```

### 7.2 Raw Event Properties

```javascript
{
  "UID": "value",
  "SUMMARY": "value",
  "DESCRIPTION": "value",
  "DTSTART": "20260115T140000",
  "DTEND": "20260115T150000",
  "LOCATION": "value",
  "ORGANIZER": "CN=Name:mailto:email",
  "STATUS": "CONFIRMED",
  "X-ALT-DESC;FMTTYPE=text/html": "html content",
  // ... any other properties with full parameters
}
```

### 7.3 Application State

```javascript
{
  events: Array<Event>,              // All loaded events
  currentView: String,               // 'list' | 'calendar'
  currentDate: Date,                 // Calendar month being viewed
  currentFilter: String,             // 'all' | 'upcoming' | 'past'
  selectedEvents: Set<String>,       // UIDs of selected events
  uploadSectionCollapsed: Boolean    // Upload UI visibility
}
```

---

## 8. Standards Compliance

### 8.1 RFC 5545 (iCalendar)

**Specification:** Internet Calendaring and Scheduling Core Object Specification

**Compliance Areas:**

#### 8.1.1 Content Lines (Section 3.1)

✅ **Line Folding:**
- Lines limited to 75 octets
- Continuation with CRLF + space
- Proper multi-line support

✅ **Line Endings:**
- CRLF (`\r\n`) throughout

#### 8.1.2 Property Parameters (Section 3.2)

✅ **Parameter Preservation:**
- All parameters maintained
- Format: `PROPERTY;PARAM=value:content`
- Multiple parameters supported

#### 8.1.3 Value Data Types (Section 3.3)

✅ **Supported Types:**
- TEXT (with escaping)
- DATE-TIME
- DATE
- URI

✅ **Character Escaping:**
- Backslash escaping for special chars
- Proper handling of newlines

#### 8.1.4 Calendar Components (Section 3.4-3.6)

✅ **VCALENDAR:**
- Proper BEGIN/END blocks
- Required properties (VERSION, PRODID)

✅ **VEVENT:**
- All standard properties supported
- UID required (generated if missing)
- DTSTAMP included in exports

### 8.2 HTML5

✅ **Semantic Elements**
✅ **Valid DOCTYPE**
✅ **Character Encoding (UTF-8)**
✅ **Viewport Meta Tag**

### 8.3 CSS3

✅ **Flexbox Layouts**
✅ **Grid Layouts**
✅ **CSS Variables**
✅ **Media Queries**
✅ **Transitions & Animations**

### 8.4 ECMAScript (ES6+)

✅ **Classes**
✅ **Arrow Functions**
✅ **Template Literals**
✅ **Destructuring**
✅ **Async/Await**
✅ **Sets and Maps**
✅ **Spread Operator**

---

## 9. Browser Compatibility

### 9.1 Minimum Requirements

- **Chrome/Edge:** Version 90+
- **Firefox:** Version 88+
- **Safari:** Version 14+
- **Opera:** Version 76+

### 9.2 Required APIs

- FileReader API (file upload)
- Fetch API (URL loading)
- Blob API (file export)
- URL.createObjectURL (download)
- Set (selection management)
- Template literals (string handling)
- Async/Await (asynchronous operations)

### 9.3 Progressive Enhancement

- Core functionality works without JavaScript (initial upload form)
- Graceful degradation for older browsers (via feature detection)
- No polyfills required for target browsers

---

## 10. Security & Privacy

### 10.1 Data Privacy

**Principle:** Zero data transmission

- ✅ All processing in browser
- ✅ No server communication (except URL fetch)
- ✅ No analytics or tracking
- ✅ No cookies or local storage
- ✅ No third-party scripts

### 10.2 URL Loading Security

**CORS Compliance:**
- Respects CORS headers
- Clear error messages for CORS failures
- User advised of restrictions

**Content Validation:**
- Verify ICS format before processing
- Validate URL format
- Check response content type

### 10.3 XSS Prevention

**Output Escaping:**
```javascript
escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
```

**Safe DOM Manipulation:**
- textContent for user data display
- innerHTML only for trusted content
- Event data sanitized before display

### 10.4 File Security

**Upload Validation:**
- File extension check (.ics, .ical)
- Content validation (BEGIN:VCALENDAR)
- Size limits (browser enforced)

**Download Security:**
- Blob creation with proper MIME type
- Immediate URL revocation after download
- No persistent file storage

---

## 11. Performance

### 11.1 Optimization Strategies

**Parsing:**
- Single-pass parsing
- Efficient string operations
- Minimal regex usage

**Rendering:**
- DOM fragment building
- Batch DOM updates
- CSS transitions (GPU accelerated)

**Memory:**
- Set for O(1) selection lookups
- Event cleanup on new file load
- URL object revocation

### 11.2 Expected Performance

**File Parsing:**
- Small files (< 100 events): < 50ms
- Medium files (100-1000 events): 50-500ms
- Large files (1000+ events): 500ms-2s

**View Switching:**
- Instant (< 16ms frame time)

**Export:**
- 1000 events: < 500ms

### 11.3 Scalability Limits

**Practical Limits:**
- File size: Up to 10MB
- Event count: Up to 5000 events
- Browser memory: ~50MB

**Performance Degradation:**
- Large files (> 10MB): Slow parsing
- Many events (> 5000): Slow rendering
- Mobile devices: Earlier degradation

---

## 12. Testing Considerations

### 12.1 Functional Testing

**File Upload:**
- Valid ICS files
- Invalid formats
- Empty files
- Large files
- Files with special characters

**URL Loading:**
- Valid URLs
- Invalid URLs
- CORS-blocked URLs
- Network failures
- Non-ICS content

**Parsing:**
- Various date formats
- Timezones
- All-day events
- Multi-line values
- Special characters
- Missing required fields

**Display:**
- Zero events
- Single event
- Many events (1000+)
- Long descriptions
- HTML in descriptions
- Unicode characters

**Filtering:**
- All time filters
- Search combinations
- Empty results
- Special characters in search

**Selection:**
- Individual selection
- Select all
- Deselect all
- Mixed selections

**Export:**
- Single event
- Multiple events
- All events
- Long descriptions
- HTML content
- Special characters
- Various parameters

**Delete:**
- Single deletion
- Multiple deletions
- All deletions
- Cancellation

### 12.2 Browser Testing

**Desktop:**
- Chrome (Windows, Mac, Linux)
- Firefox (Windows, Mac, Linux)
- Safari (Mac)
- Edge (Windows)

**Mobile:**
- Chrome Mobile (Android)
- Safari Mobile (iOS)
- Firefox Mobile (Android)

### 12.3 UI/UX Testing

- Responsive breakpoints
- Touch interactions
- Keyboard navigation
- Visual feedback
- Error messages
- Loading states
- Empty states

---

## 13. Known Limitations

### 13.1 ICS Features Not Supported

❌ **Recurring Events (RRULE):**
- Only first instance shown
- Recurrence rules not expanded

❌ **Alarms (VALARM):**
- Not processed or displayed
- Not preserved in exports

❌ **Tasks (VTODO):**
- Only VEVENT supported
- Tasks ignored

❌ **Journals (VJOURNAL):**
- Not supported

❌ **Free/Busy (VFREEBUSY):**
- Not supported

❌ **Timezone Definitions (VTIMEZONE):**
- Uses browser timezone
- May not handle all edge cases

### 13.2 Export Limitations

⚠️ **Raw Data Dependency:**
- Best export when raw data available
- Reconstructed events may lose some properties

⚠️ **Recurrence:**
- Cannot export RRULE
- Each instance exported separately

### 13.3 Browser Limitations

⚠️ **CORS:**
- Cannot load from CORS-restricted URLs
- Workaround: Download and upload file

⚠️ **File Size:**
- Very large files may cause browser hang
- Recommendation: < 10MB

⚠️ **Mobile Performance:**
- Large calendars slower on mobile
- Recommendation: < 1000 events on mobile

---

## 14. Future Enhancements

### 14.1 Potential Features

**Phase 2 Features:**
- 📅 Recurring event expansion
- 🔔 Alarm/reminder display
- 🌍 Multiple timezone support
- 📊 Export statistics (CSV)
- 🎨 Theme customization
- 💾 Local storage persistence
- 📱 PWA support
- 🔗 Calendar subscription URLs

**Phase 3 Features:**
- ✏️ Event editing
- ➕ Event creation
- 🔄 Calendar merging
- 📤 Share via link
- 🖨️ Print view
- 📧 Email integration
- 🗓️ Task support (VTODO)

### 14.2 Architecture Evolution

**Modular Structure:**
- Split app.js into modules
- Separate parser, UI, and export
- Tree-shaking for optimization

**Framework Migration:**
- Consider React/Vue for complex state
- Component-based architecture
- Virtual DOM for large lists

**Backend Integration:**
- Optional server for URL proxy
- Calendar sync services
- User accounts

---

## 15. Deployment

### 15.1 Static Hosting Requirements

**Minimum:**
- HTTP/HTTPS server
- No server-side processing needed
- No database required

**Recommended Hosts:**
- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- AWS S3 + CloudFront
- Azure Static Web Apps

### 15.2 Deployment Steps

1. **Build (None Required):**
   - No compilation needed
   - No transpilation needed
   - No bundling needed

2. **Upload Files:**
   ```
   index.html
   app.js
   styles.css
   README.md
   sample-calendar.ics (optional)
   ```

3. **Configure Server:**
   - Enable HTTPS
   - Set caching headers
   - Configure MIME types

4. **Test:**
   - Verify file upload
   - Verify URL loading (CORS)
   - Test on target browsers

### 15.3 Performance Optimization

**Optional Optimizations:**
- Minify CSS/JS
- Enable gzip compression
- Set cache headers (1 year for static assets)
- Add CDN (CloudFlare, etc.)

---

## 16. Maintenance

### 16.1 Code Maintenance

**File Sizes:**
- app.js: 837 lines
- styles.css: 818 lines
- index.html: 136 lines
- Total: ~1,800 lines

**Complexity:**
- Single class (ICSParser)
- No external dependencies
- Well-commented code

### 16.2 Update Procedures

**Bug Fixes:**
1. Identify issue
2. Locate relevant method
3. Fix and test
4. Update version number
5. Deploy

**Feature Additions:**
1. Update specification
2. Implement feature
3. Update README
4. Test thoroughly
5. Deploy

**Breaking Changes:**
1. Document migration path
2. Update specification
3. Consider backward compatibility
4. Announce to users

---

## 17. Documentation

### 17.1 User Documentation

**README.md Contents:**
- Feature overview
- Getting started guide
- Usage instructions
- Use case scenarios
- Troubleshooting FAQ
- Browser compatibility
- Privacy information

### 17.2 Technical Documentation

**This Specification Contains:**
- Architecture overview
- Implementation details
- API reference
- Standards compliance
- Security considerations
- Performance guidelines
- Testing strategies

### 17.3 Code Documentation

**Inline Comments:**
- Method purposes
- Complex logic explanations
- RFC references
- Edge case handling

---

## 18. Changelog

### Version 1.0 (January 2026)

**Initial Release Features:**
- ✅ ICS file parsing
- ✅ File upload (click, drag-drop)
- ✅ URL loading
- ✅ List view with event cards
- ✅ Calendar grid view
- ✅ Time-based filtering
- ✅ Search functionality
- ✅ Event selection
- ✅ Export to ICS
- ✅ Event deletion
- ✅ Statistics dashboard
- ✅ RFC 5545 compliance
- ✅ HTML stripping with FMTTYPE awareness
- ✅ Responsive design
- ✅ Collapsible upload section
- ✅ Complete privacy (client-side only)

---

## 19. License & Attribution

**License:** Apache License 2.0 (ASL2)

**Copyright:** 2026

**Dependencies:** None

**Standards Referenced:**
- RFC 5545: Internet Calendaring and Scheduling Core Object Specification
- HTML5 Specification
- CSS3 Specification
- ECMAScript 2015+ Specification

---

## 20. Contact & Support

**Project Repository:** [GitHub URL]
**Issues:** [GitHub Issues URL]
**Documentation:** README.md, specification.md

---

## Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01 | System | Initial specification |

---

**End of Specification**

