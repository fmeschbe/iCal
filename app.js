// ICS Calendar Viewer Application

class ICSParser {
    constructor() {
        this.events = [];
        this.currentView = 'list';
        this.currentDate = new Date();
        this.currentFilter = 'all'; // 'all', 'upcoming', 'past'
        this.selectedEvents = new Set(); // Track selected event UIDs
        this.uploadSectionCollapsed = false; // Track upload section state
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const uploadBox = document.getElementById('uploadBox');
        const fileInput = document.getElementById('fileInput');
        const uploadBtn = document.getElementById('uploadBtn');
        const urlInput = document.getElementById('urlInput');
        const loadUrlBtn = document.getElementById('loadUrlBtn');
        const toggleUploadBtn = document.getElementById('toggleUploadBtn');
        const searchInput = document.getElementById('searchInput');
        const toggleBtns = document.querySelectorAll('.toggle-btn');
        const prevMonth = document.getElementById('prevMonth');
        const nextMonth = document.getElementById('nextMonth');

        // File upload
        uploadBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // URL loading
        loadUrlBtn.addEventListener('click', () => this.handleUrlLoad());
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleUrlLoad();
            }
        });

        // Toggle upload section
        toggleUploadBtn.addEventListener('click', () => this.toggleUploadSection());

        // Drag and drop
        uploadBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadBox.classList.add('dragover');
        });

        uploadBox.addEventListener('dragleave', () => {
            uploadBox.classList.remove('dragover');
        });

        uploadBox.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadBox.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && (file.name.endsWith('.ics') || file.name.endsWith('.ical'))) {
                this.processFile(file);
            }
        });

        // Search
        searchInput.addEventListener('input', (e) => this.filterEvents(e.target.value));

        // View toggle
        toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                toggleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentView = btn.dataset.view;
                this.switchView();
            });
        });

        // Calendar navigation
        prevMonth.addEventListener('click', () => this.navigateMonth(-1));
        nextMonth.addEventListener('click', () => this.navigateMonth(1));

        // Stat card filters
        document.getElementById('totalEvents').parentElement.addEventListener('click', () => {
            this.applyTimeFilter('all');
        });
        document.getElementById('upcomingEvents').parentElement.addEventListener('click', () => {
            this.applyTimeFilter('upcoming');
        });
        document.getElementById('pastEvents').parentElement.addEventListener('click', () => {
            this.applyTimeFilter('past');
        });

        // Selection toolbar
        document.getElementById('selectAllBtn').addEventListener('click', () => {
            this.selectAll();
        });
        document.getElementById('deselectAllBtn').addEventListener('click', () => {
            this.deselectAll();
        });
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportSelected();
        });
        document.getElementById('deleteBtn').addEventListener('click', () => {
            this.deleteSelected();
        });
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    async processFile(file) {
        try {
            const text = await file.text();
            this.parseICS(text);
            this.showResults();
        } catch (error) {
            this.showError('Error reading file: ' + error.message);
        }
    }

    async handleUrlLoad() {
        const urlInput = document.getElementById('urlInput');
        const url = urlInput.value.trim();

        if (!url) {
            this.showError('Please enter a URL');
            return;
        }

        // Basic URL validation
        try {
            new URL(url);
        } catch (e) {
            this.showError('Please enter a valid URL');
            return;
        }

        this.loadFromUrl(url);
    }

    async loadFromUrl(url) {
        const loadUrlBtn = document.getElementById('loadUrlBtn');
        const originalText = loadUrlBtn.innerHTML;

        try {
            // Show loading state
            loadUrlBtn.disabled = true;
            loadUrlBtn.innerHTML = `
                <svg class="icon spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="2" x2="12" y2="6"></line>
                    <line x1="12" y1="18" x2="12" y2="22"></line>
                    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                    <line x1="2" y1="12" x2="6" y2="12"></line>
                    <line x1="18" y1="12" x2="22" y2="12"></line>
                    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                </svg>
                Loading...
            `;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const contentType = response.headers.get('content-type');
            if (contentType && !contentType.includes('text/calendar') && !contentType.includes('text/plain')) {
                console.warn('Unexpected content type:', contentType);
            }

            const text = await response.text();

            if (!text.includes('BEGIN:VCALENDAR')) {
                throw new Error('Invalid ICS file format');
            }

            this.parseICS(text);
            this.showResults();

            // Clear the URL input on success
            document.getElementById('urlInput').value = '';

        } catch (error) {
            let errorMessage = 'Error loading from URL: ';
            
            if (error.message.includes('Failed to fetch')) {
                errorMessage += 'Unable to fetch the file. This might be due to CORS restrictions or network issues. Try downloading the file and uploading it instead.';
            } else if (error.message.includes('HTTP error')) {
                errorMessage += 'The URL returned an error. Please check if the URL is correct and accessible.';
            } else {
                errorMessage += error.message;
            }

            this.showError(errorMessage);
        } finally {
            // Restore button state
            loadUrlBtn.disabled = false;
            loadUrlBtn.innerHTML = originalText;
        }
    }

    parseICS(icsContent) {
        this.events = [];
        const lines = icsContent.split(/\r\n|\n|\r/);
        let currentEvent = null;
        let currentProperty = '';

        for (let i = 0; i < lines.length; i++) {
            let line = lines[i];

            // Handle line folding (continuation lines start with space or tab)
            while (i + 1 < lines.length && (lines[i + 1].startsWith(' ') || lines[i + 1].startsWith('\t'))) {
                line += lines[i + 1].substring(1);
                i++;
            }

            if (line === 'BEGIN:VEVENT') {
                currentEvent = {};
            } else if (line === 'END:VEVENT' && currentEvent) {
                this.events.push(this.processEvent(currentEvent));
                currentEvent = null;
            } else if (currentEvent) {
                const colonIndex = line.indexOf(':');
                
                if (colonIndex === -1) {
                    continue;
                }
                
                // Property name is everything before the colon (includes parameters like DESCRIPTION;ENCODING=...)
                const propertyName = line.substring(0, colonIndex);
                const propertyValue = line.substring(colonIndex + 1);

                currentEvent[propertyName] = propertyValue;
            }
        }

        // Sort events by date
        this.events.sort((a, b) => a.start - b.start);
    }

    getPropertyValue(event, propertyName) {
        // First try exact match
        if (event[propertyName]) {
            return event[propertyName];
        }
        
        // Then try to find property with parameters (e.g., SUMMARY;LANGUAGE=en)
        for (const key in event) {
            if (key.startsWith(propertyName + ';') || key === propertyName) {
                return event[key];
            }
        }
        
        return null;
    }

    processEvent(event) {
        return {
            summary: this.decodeValue(this.getPropertyValue(event, 'SUMMARY') || 'Untitled Event'),
            description: this.decodeValue(this.getPropertyValue(event, 'DESCRIPTION') || ''),
            location: this.decodeValue(this.getPropertyValue(event, 'LOCATION') || ''),
            start: this.parseDateTime(this.getPropertyValue(event, 'DTSTART')),
            end: this.parseDateTime(this.getPropertyValue(event, 'DTEND') || this.getPropertyValue(event, 'DTSTART')),
            organizer: this.parseOrganizer(this.getPropertyValue(event, 'ORGANIZER')),
            status: this.getPropertyValue(event, 'STATUS') || '',
            uid: this.getPropertyValue(event, 'UID') || '',
            raw: event
        };
    }

    parseDateTime(dateString) {
        if (!dateString) return null;

        // Remove TZID and other parameters
        const cleanDate = dateString.split(':').pop();

        // Parse YYYYMMDD or YYYYMMDDTHHMMSS format
        const year = parseInt(cleanDate.substring(0, 4));
        const month = parseInt(cleanDate.substring(4, 6)) - 1;
        const day = parseInt(cleanDate.substring(6, 8));

        if (cleanDate.length === 8) {
            // All-day event
            return new Date(year, month, day);
        }

        const hour = parseInt(cleanDate.substring(9, 11)) || 0;
        const minute = parseInt(cleanDate.substring(11, 13)) || 0;
        const second = parseInt(cleanDate.substring(13, 15)) || 0;

        if (cleanDate.endsWith('Z')) {
            return new Date(Date.UTC(year, month, day, hour, minute, second));
        }

        return new Date(year, month, day, hour, minute, second);
    }

    parseOrganizer(organizer) {
        if (!organizer) return '';
        const match = organizer.match(/CN=([^:;]+)/);
        if (match) return match[1];
        const emailMatch = organizer.match(/mailto:(.+)/);
        return emailMatch ? emailMatch[1] : organizer;
    }

    decodeValue(value) {
        if (!value) return '';
        // Unescape ICS special characters
        return value
            .replace(/\\n/g, '\n')
            .replace(/\\,/g, ',')
            .replace(/\\;/g, ';')
            .replace(/\\\\/g, '\\');
    }

    showResults() {
        document.getElementById('controls').style.display = 'block';
        document.getElementById('stats').style.display = 'grid';
        document.getElementById('selectionToolbar').style.display = 'flex';
        this.currentFilter = 'all'; // Reset filter when loading new file
        this.selectedEvents.clear(); // Clear selections
        this.updateStats();
        this.updateSelectionUI();
        this.switchView();
        
        // Show toggle button and collapse upload section
        document.getElementById('toggleUploadBtn').style.display = 'flex';
        this.uploadSectionCollapsed = true;
        this.updateUploadSectionState();
    }

    toggleUploadSection() {
        this.uploadSectionCollapsed = !this.uploadSectionCollapsed;
        this.updateUploadSectionState();
    }

    updateUploadSectionState() {
        const uploadSection = document.getElementById('uploadSection');
        const toggleBtn = document.getElementById('toggleUploadBtn');
        const toggleIcon = toggleBtn.querySelector('.toggle-icon polyline');
        const toggleText = toggleBtn.querySelector('.toggle-text');

        if (this.uploadSectionCollapsed) {
            uploadSection.classList.add('collapsed');
            toggleIcon.setAttribute('points', '6 9 12 15 18 9'); // Down arrow
            toggleText.textContent = 'Load Different Calendar';
        } else {
            uploadSection.classList.remove('collapsed');
            toggleIcon.setAttribute('points', '18 15 12 9 6 15'); // Up arrow
            toggleText.textContent = 'Hide Upload Section';
        }
    }

    updateStats() {
        const now = new Date();
        const upcoming = this.events.filter(e => e.start >= now).length;
        const past = this.events.filter(e => e.start < now).length;

        document.getElementById('totalEvents').textContent = this.events.length;
        document.getElementById('upcomingEvents').textContent = upcoming;
        document.getElementById('pastEvents').textContent = past;

        // Update active state
        document.querySelectorAll('.stat-card').forEach(card => card.classList.remove('active'));
        if (this.currentFilter === 'all') {
            document.getElementById('totalEvents').parentElement.classList.add('active');
        } else if (this.currentFilter === 'upcoming') {
            document.getElementById('upcomingEvents').parentElement.classList.add('active');
        } else if (this.currentFilter === 'past') {
            document.getElementById('pastEvents').parentElement.classList.add('active');
        }
    }

    applyTimeFilter(filter) {
        this.currentFilter = filter;
        this.updateStats();
        
        // Clear search box when applying time filter
        document.getElementById('searchInput').value = '';
        
        // Apply filter and display
        const filteredEvents = this.getFilteredEvents();
        if (this.currentView === 'list') {
            this.displayEventsList(filteredEvents);
        } else {
            this.displayCalendar();
        }
    }

    getFilteredEvents() {
        const now = new Date();
        
        if (this.currentFilter === 'upcoming') {
            return this.events.filter(e => e.start >= now);
        } else if (this.currentFilter === 'past') {
            return this.events.filter(e => e.start < now);
        }
        
        return this.events; // 'all'
    }

    switchView() {
        const listContainer = document.getElementById('eventsContainer');
        const calendarContainer = document.getElementById('calendarContainer');

        if (this.currentView === 'list') {
            listContainer.style.display = 'block';
            calendarContainer.style.display = 'none';
            const filteredEvents = this.getFilteredEvents();
            this.displayEventsList(filteredEvents);
        } else {
            listContainer.style.display = 'none';
            calendarContainer.style.display = 'block';
            this.displayCalendar();
        }
    }

    displayEventsList(events) {
        const container = document.getElementById('eventsList');
        container.innerHTML = '';

        if (events.length === 0) {
            container.innerHTML = '<div class="no-events">No events found</div>';
            return;
        }

        events.forEach(event => {
            const eventCard = this.createEventCard(event);
            container.appendChild(eventCard);
        });
    }

    createEventCard(event) {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.dataset.uid = event.uid;

        const isPast = event.start < new Date();
        if (isPast) card.classList.add('past');
        
        const isSelected = this.selectedEvents.has(event.uid);
        if (isSelected) card.classList.add('selected');

        const startDate = this.formatDate(event.start);
        const startTime = this.formatTime(event.start);
        const endTime = event.end ? this.formatTime(event.end) : '';

        card.innerHTML = `
            <div class="event-checkbox">
                <input type="checkbox" class="event-select" ${isSelected ? 'checked' : ''}>
            </div>
            <div class="event-content">
                <div class="event-header">
                    <div class="event-date">
                        <div class="event-day">${event.start.getDate()}</div>
                        <div class="event-month">${event.start.toLocaleString('en', { month: 'short' })}</div>
                    </div>
                    <div class="event-info">
                        <h3 class="event-title">${this.escapeHtml(event.summary)}</h3>
                        <div class="event-time">
                            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                            ${startTime}${endTime ? ' - ' + endTime : ''}
                        </div>
                        ${event.location ? `
                            <div class="event-location">
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                    <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                                ${this.escapeHtml(event.location)}
                            </div>
                        ` : ''}
                    </div>
                </div>
                ${event.description ? `
                    <div class="event-description">${this.escapeHtml(event.description)}</div>
                ` : ''}
                ${event.organizer ? `
                    <div class="event-organizer">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        ${this.escapeHtml(event.organizer)}
                    </div>
                ` : ''}
            </div>
        `;

        // Add checkbox event listener
        const checkbox = card.querySelector('.event-select');
        checkbox.addEventListener('change', (e) => {
            e.stopPropagation();
            this.toggleEventSelection(event.uid);
        });

        return card;
    }

    displayCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        document.getElementById('monthYear').textContent = 
            `${this.currentDate.toLocaleString('en', { month: 'long' })} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const grid = document.getElementById('calendarGrid');
        grid.innerHTML = '';

        // Day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-day-header';
            header.textContent = day;
            grid.appendChild(header);
        });

        // Empty cells before first day
        for (let i = 0; i < firstDay; i++) {
            const empty = document.createElement('div');
            empty.className = 'calendar-day empty';
            grid.appendChild(empty);
        }

        // Calendar days
        const filteredEvents = this.getFilteredEvents();
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day';

            const date = new Date(year, month, day);
            const eventsOnDay = filteredEvents.filter(e => this.isSameDay(e.start, date));

            if (this.isToday(date)) {
                dayCell.classList.add('today');
            }

            dayCell.innerHTML = `
                <div class="day-number">${day}</div>
                ${eventsOnDay.length > 0 ? `
                    <div class="day-events">
                        ${eventsOnDay.slice(0, 3).map(e => `
                            <div class="day-event" title="${this.escapeHtml(e.summary)}">
                                ${this.escapeHtml(e.summary)}
                            </div>
                        `).join('')}
                        ${eventsOnDay.length > 3 ? `
                            <div class="day-event-more">+${eventsOnDay.length - 3} more</div>
                        ` : ''}
                    </div>
                ` : ''}
            `;

            grid.appendChild(dayCell);
        }
    }

    navigateMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.displayCalendar();
    }

    filterEvents(query) {
        // Start with time-filtered events
        let filtered = this.getFilteredEvents();
        
        if (query) {
            const searchText = query.toLowerCase();
            filtered = filtered.filter(event => {
                return event.summary.toLowerCase().includes(searchText) ||
                       event.description.toLowerCase().includes(searchText) ||
                       event.location.toLowerCase().includes(searchText);
            });
        }

        this.displayEventsList(filtered);
    }

    // Utility methods
    formatDate(date) {
        return date.toLocaleDateString('en', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    formatTime(date) {
        return date.toLocaleTimeString('en', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    isSameDay(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    }

    isToday(date) {
        return this.isSameDay(date, new Date());
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    stripHtml(html) {
        if (!html) return '';
        const div = document.createElement('div');
        div.innerHTML = html;
        // Get text content which automatically strips HTML tags
        let text = div.textContent || div.innerText || '';
        return text;
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    // Selection Management
    toggleEventSelection(uid) {
        if (this.selectedEvents.has(uid)) {
            this.selectedEvents.delete(uid);
        } else {
            this.selectedEvents.add(uid);
        }
        this.updateSelectionUI();
    }

    selectAll() {
        const filteredEvents = this.getFilteredEvents();
        const searchQuery = document.getElementById('searchInput').value;
        
        let eventsToSelect = filteredEvents;
        if (searchQuery) {
            const searchText = searchQuery.toLowerCase();
            eventsToSelect = filteredEvents.filter(event => {
                return event.summary.toLowerCase().includes(searchText) ||
                       event.description.toLowerCase().includes(searchText) ||
                       event.location.toLowerCase().includes(searchText);
            });
        }

        eventsToSelect.forEach(event => this.selectedEvents.add(event.uid));
        this.updateSelectionUI();
        this.refreshEventsList();
    }

    deselectAll() {
        this.selectedEvents.clear();
        this.updateSelectionUI();
        this.refreshEventsList();
    }

    updateSelectionUI() {
        const count = this.selectedEvents.size;
        const exportBtn = document.getElementById('exportBtn');
        const deleteBtn = document.getElementById('deleteBtn');
        const selectAllBtn = document.getElementById('selectAllBtn');
        const deselectAllBtn = document.getElementById('deselectAllBtn');

        document.getElementById('exportCount').textContent = count;
        document.getElementById('deleteCount').textContent = count;

        exportBtn.disabled = count === 0;
        deleteBtn.disabled = count === 0;

        // Toggle select all / deselect all button
        if (count > 0) {
            selectAllBtn.style.display = 'none';
            deselectAllBtn.style.display = 'flex';
        } else {
            selectAllBtn.style.display = 'flex';
            deselectAllBtn.style.display = 'none';
        }
    }

    refreshEventsList() {
        if (this.currentView === 'list') {
            const searchQuery = document.getElementById('searchInput').value;
            this.filterEvents(searchQuery);
        }
    }

    deleteSelected() {
        if (this.selectedEvents.size === 0) return;

        const count = this.selectedEvents.size;
        if (!confirm(`Are you sure you want to delete ${count} event${count > 1 ? 's' : ''}? This cannot be undone.`)) {
            return;
        }

        // Remove selected events from the events array
        this.events = this.events.filter(event => !this.selectedEvents.has(event.uid));
        this.selectedEvents.clear();

        // Update UI
        this.updateStats();
        this.updateSelectionUI();
        this.refreshEventsList();
        
        if (this.events.length === 0) {
            this.showError('All events have been deleted. Please load a new ICS file.');
        }
    }

    exportSelected() {
        if (this.selectedEvents.size === 0) return;

        const selectedEventObjects = this.events.filter(event => 
            this.selectedEvents.has(event.uid)
        );

        const icsContent = this.generateICS(selectedEventObjects);
        this.downloadFile(icsContent, 'exported-events.ics', 'text/calendar');
    }

    foldLine(line) {
        // RFC 5545 Section 3.1: Lines should be folded at 75 octets
        // Continuation lines start with a space
        if (line.length <= 75) {
            return line;
        }

        let result = '';
        let remaining = line;
        
        // First line gets 75 characters
        result = remaining.substring(0, 75);
        remaining = remaining.substring(75);
        
        // Continuation lines get 74 characters (1 space + 74 chars = 75 total)
        while (remaining.length > 0) {
            result += '\r\n '; // CRLF + space for continuation
            result += remaining.substring(0, 74);
            remaining = remaining.substring(74);
        }
        
        return result;
    }

    addICSLine(line) {
        return this.foldLine(line) + '\r\n';
    }

    generateICS(events) {
        let ics = '';
        
        ics += this.addICSLine('BEGIN:VCALENDAR');
        ics += this.addICSLine('VERSION:2.0');
        ics += this.addICSLine('PRODID:-//ICS Calendar Viewer//EN');
        ics += this.addICSLine('CALSCALE:GREGORIAN');
        ics += this.addICSLine('METHOD:PUBLISH');
        ics += this.addICSLine('X-WR-CALNAME:Exported Events');

        events.forEach(event => {
            ics += this.addICSLine('BEGIN:VEVENT');
            
            // Use original raw data if available, otherwise reconstruct
            if (event.raw) {
                for (const [key, value] of Object.entries(event.raw)) {
                    if (key !== 'BEGIN' && key !== 'END') {
                        let processedValue = value;
                        
                        // Strip HTML from text fields UNLESS they have FMTTYPE=text/html parameter
                        const textFields = ['DESCRIPTION', 'SUMMARY', 'LOCATION', 'COMMENT', 'X-ALT-DESC'];
                        const fieldName = key.split(';')[0]; // Handle fields with parameters like DESCRIPTION;ENCODING=...
                        const hasHtmlFormat = key.includes('FMTTYPE=text/html');
                        
                        // Only strip HTML if field is a text field AND doesn't explicitly declare HTML format
                        if (textFields.includes(fieldName) && !hasHtmlFormat) {
                            // Decode ICS escaping first
                            processedValue = this.decodeValue(value);
                            // Strip HTML tags
                            processedValue = this.stripHtml(processedValue);
                            // Re-escape for ICS format
                            processedValue = this.escapeICSValue(processedValue);
                        }
                        
                        // Preserve the full field name with all parameters
                        ics += this.addICSLine(`${key}:${processedValue}`);
                    }
                }
            } else {
                // Reconstruct from parsed data
                ics += this.addICSLine(`UID:${event.uid || this.generateUID()}`);
                ics += this.addICSLine(`DTSTAMP:${this.formatICSDateTime(new Date())}`);
                ics += this.addICSLine(`DTSTART:${this.formatICSDateTime(event.start)}`);
                if (event.end) {
                    ics += this.addICSLine(`DTEND:${this.formatICSDateTime(event.end)}`);
                }
                ics += this.addICSLine(`SUMMARY:${this.escapeICSValue(this.stripHtml(event.summary))}`);
                if (event.description) {
                    ics += this.addICSLine(`DESCRIPTION:${this.escapeICSValue(this.stripHtml(event.description))}`);
                }
                if (event.location) {
                    ics += this.addICSLine(`LOCATION:${this.escapeICSValue(this.stripHtml(event.location))}`);
                }
                if (event.organizer) {
                    ics += this.addICSLine(`ORGANIZER:${event.organizer}`);
                }
                if (event.status) {
                    ics += this.addICSLine(`STATUS:${event.status}`);
                }
            }
            
            ics += this.addICSLine('END:VEVENT');
        });

        ics += this.addICSLine('END:VCALENDAR');
        return ics;
    }

    formatICSDateTime(date) {
        const pad = (n) => n.toString().padStart(2, '0');
        const year = date.getFullYear();
        const month = pad(date.getMonth() + 1);
        const day = pad(date.getDate());
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());
        return `${year}${month}${day}T${hours}${minutes}${seconds}`;
    }

    escapeICSValue(value) {
        if (!value) return '';
        return value
            .replace(/\\/g, '\\\\')
            .replace(/;/g, '\\;')
            .replace(/,/g, '\\,')
            .replace(/\n/g, '\\n');
    }

    generateUID() {
        return `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@ics-viewer`;
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new ICSParser();
});

