// Edit everything about your invitation here. No other file needs to change.
window.WEDDING = {
  groomName: "Mohammed Muhsin A",
  brideName: "Noohamol KM",
  brideShortName: "Nooha", // used in the hero and page title
  groomShortName: "Muhsin", // used in the "With Love" footer only

  heroBlessing: "With the blessings of Allah\nand the love of our families",
  heroSubtitle: "Together with our families,\nwe invite you to celebrate our wedding.",

  // Optional photos: put files in /assets and set the path, e.g. "assets/groom.jpg". Leave "" to show initials.
  groomPhoto: "assets/groom.jpeg?v=2026120907",
  bridePhoto: "assets/bride.jpeg",

  groomParents: "Hussain & Misiriya",
  groomAddress: "Achath House, Muvattupuzha, Ernakulam",
  brideParents: "Muhammed KP & Shameena",
  brideAddress: "Kottekkudi House, Muvattupuzha, Ernakulam",

  quoteTitle: "In the name of Allah, the Most Gracious, the Most Merciful",
  quoteText: "With immense joy and gratitude, we invite you to join us as we begin this beautiful journey together.",

  // Countdown target (local time of the viewer). ISO format: YYYY-MM-DDTHH:mm:ss
  countdownTo: "2027-01-03T11:30:00",

  // Time zone of the event, used for calendar entries (India = "+05:30").
  timezoneOffset: "+05:30",

  // Reminder before each event, in minutes (60 = 1 hour). Applies to the downloaded .ics calendar file.
  reminderMinutes: 60,

  events: [
    {
      title: "Nikkah",
      showCard: false,                // hides the Nikkah event card (set to true to show it again)
      featured: true,
      date: "Sunday, January 3, 2027",
      time: "11:30 AM",
      start: "2027-01-03T11:30:00",   // used for Save to Calendar
      end: "2027-01-03T13:30:00",     // Nikkah end time
      venue: "St. Maximilian Kolbe Church Hall",
      address: "East Vazhappilly, Muvattupuzha",
      // Location text used in calendar invites. Matches the Google Maps listing name so the map preview picks the church.
      calendarLocation: "St. Maximilian Kolbe Church, East Vazhappilly",
      mapUrl: "https://maps.app.goo.gl/FPtzGp9MfNhhEGhWA"
    },
    {
      title: "Reception",
      featured: true,                 // highlights this event as the main one
      date: "Sunday, January 3, 2027",
      time: "6:00 PM to 9:00 PM",
      start: "2027-01-03T18:00:00",
      end: "2027-01-03T21:00:00",
      venue: "St. Maximilian Kolbe Church Hall",
      address: "East Vazhappilly, Muvattupuzha",
      // Location text used in calendar invites. Matches the Google Maps listing name so the map preview picks the church.
      calendarLocation: "St. Maximilian Kolbe Church, East Vazhappilly",
      mapUrl: "https://maps.app.goo.gl/FPtzGp9MfNhhEGhWA"
    }
  ],

  // Timeline entries are built from `events` automatically. Set `true` to hide that section.
  hideTimeline: false,

  // RSVP via Google Form. Answers are filled in automatically from the guest's dialog.
  // url = the full form link (docs.google.com/forms/d/e/.../viewform); leave "" to use WhatsApp instead.
  rsvpForm: {
    // Answers are sent straight to the form from the RSVP dialog (formResponse endpoint).
    submitUrl: "https://docs.google.com/forms/d/e/1FAIpQLScnpIjqmm-chRDoHZnLt81iBVtlSXUWU3al4f1pqHhvq3ozog/formResponse",
    entries: {
      name: 1728519699,        // "Name"
      attending: 1636972960,   // "Will You Join Us?"
      guests: 1634158995       // "No.of Guests?"
    }
  },
  rsvpOptions: {
    yes: "Yes, I'll Be There",
    no: "Sorry, Can't Make It"
  },

  // Fallback when no form is set: replies are sent via WhatsApp. Country code + number, digits only (e.g. 919876543210).
  whatsappNumber: "919999999999",

  // Background music: put your mp3 at wedding-site/assets/music.mp3 (or change the path).
  musicUrl: "assets/music.mp3"
};
