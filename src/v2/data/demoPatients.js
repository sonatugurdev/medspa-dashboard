// Auto-extracted from the approved Glowa Dashboard v6 prototype.
// Demo Mode only — never mixed into Live clinic data.

export const DEMO_CLINIC = {
  name: "Lumen Aesthetics",
  clinicianName: "Dr. Elena Ruiz",
  clinicianShort: "Dr. Ruiz",
  clinicianTitle: "Medical Director, MD",
  clinicianInitials: "ER",
  firstName: "Elena",
};

export const DEMO_DAYS = [
  { key: "d16", label: "Wed, Dec 16", phrase: "on Wednesday", short: "Wed", iso: "2026-12-16" },
  { key: "d17", label: "Yesterday, Dec 17", phrase: "yesterday", short: "Yesterday", iso: "2026-12-17" },
  { key: "d18", label: "Today, Dec 18", phrase: "today", short: "Today", iso: "2026-12-18" },
];

export const DEMO_WEEK_SHORT = {
  d12: "Sat", d13: "Sun", d14: "Mon", d15: "Tue", d16: "Wed", d17: "Yesterday", d18: "Today",
};

export const DEMO_RESULTS = {
  "month": {
    "label": "This month (Dec)",
    "rev": "$18,450",
    "revSub": "From 28 consults & 19 rebookings",
    "consults": 28,
    "chat": 19,
    "voice": 9,
    "missed": 34,
    "reviews": 14,
    "gifted": 9,
    "friendsBooked": 4,
    "scans": 142,
    "chats": 96,
    "scanBooked": 19,
    "rate": "13.4%",
    "outbound": 18,
    "pickup": "1.8s",
    "rebook": 19,
    "replyRate": "84%",
    "winbacks": 6,
    "routines": 41,
    "friendScans": 7,
    "referred": 4
  },
  "d30": {
    "label": "Last 30 days",
    "rev": "$27,900",
    "revSub": "From 41 consults & 29 rebookings",
    "consults": 41,
    "chat": 28,
    "voice": 13,
    "missed": 52,
    "reviews": 21,
    "gifted": 14,
    "friendsBooked": 6,
    "scans": 213,
    "chats": 141,
    "scanBooked": 28,
    "rate": "13.1%",
    "outbound": 27,
    "pickup": "1.9s",
    "rebook": 29,
    "replyRate": "83%",
    "winbacks": 9,
    "routines": 44,
    "friendScans": 11,
    "referred": 6
  },
  "d90": {
    "label": "Last 90 days",
    "rev": "$79,600",
    "revSub": "From 118 consults & 83 rebookings",
    "consults": 118,
    "chat": 83,
    "voice": 35,
    "missed": 147,
    "reviews": 58,
    "gifted": 37,
    "friendsBooked": 18,
    "scans": 604,
    "chats": 402,
    "scanBooked": 83,
    "rate": "13.7%",
    "outbound": 74,
    "pickup": "1.8s",
    "rebook": 83,
    "replyRate": "85%",
    "winbacks": 24,
    "routines": 47,
    "friendScans": 29,
    "referred": 18
  }
};

export const DEMO_RESULT_DELTAS = {
  month: ["+18% vs Nov", "+6 vs Nov", "100% answered", "+5 reviews"],
  d30: ["+15% vs prior 30 days", "+5 vs prior 30 days", "100% answered", "+6 vs prior 30 days"],
  d90: ["+22% vs prior 90 days", "+17 vs prior 90 days", "100% answered", "+14 vs prior 90 days"],
};

export const DEMO_WINS = [
  { id: "rachel", text: "Answered after-hours call (2m 14s) & booked consult", when: "Today" },
  { id: "nina", text: "Completed skin scan gifted by Camille Laurent", when: "Today" },
  { id: "priya", text: "Booked first consult directly in chat", when: "Today" },
  { id: "lauren", text: "Rebooked 90-day Hydrafacial via check-in", when: "Dec 16" },
  { id: "camille", text: "Left 5★ Google review after happy check-in", when: "Dec 12" },
];

export const DEMO_PATIENTS = [
  {
    "id": "maya",
    "name": "Maya Chen",
    "initials": "MC",
    "color": "#E8836B",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d18",
        "stage": "nurturing",
        "time": "9:12 AM",
        "sort": 912,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": "Wedding Jun 14",
    "hook": "First Botox · sister's wedding June 14",
    "when": "Scanned 9:12 AM",
    "first": true,
    "event": "Sister's wedding · June 14",
    "reply": false,
    "unread": false,
    "since": "New today",
    "score": 78,
    "skinAge": 31,
    "ageRange": "26–30",
    "concerns": [
      [
        "Fine lines",
        62
      ],
      [
        "Texture",
        48
      ],
      [
        "Redness",
        30
      ]
    ],
    "mindful": [
      "First time ever considering injectables",
      "Wants to look like herself in wedding photos",
      "Worried friends will notice"
    ],
    "opening": "Maya, congratulations on your sister's wedding! Tell me what you'd love to see in those photos, and we'll go gently from there.",
    "notes": "",
    "mb": {
      "title": "No appointment yet",
      "sub": "Not booked in Mindbody",
      "none": true
    },
    "suggest": [
      "Hi Maya! Thanks for trying our skin scan. Happy to answer anything, no pressure at all.",
      "Congrats on your sister's wedding! Want me to share what a first, very natural Botox visit looks like?",
      "Would it help to see a few first-timer before & afters that still look completely like them?"
    ],
    "thread": [
      {
        "from": "glowa",
        "text": "Hi Maya! Your skin scan is ready. Your skin scored 78, with some early fine lines around the eyes. Want to talk through what you're hoping for?",
        "time": "9:14 AM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Today · 9:12 AM",
        "b": "Score 78 · skin age 31. Early fine lines around the eyes, mild texture on cheeks."
      },
      {
        "k": "sms",
        "t": "Glowa scan results sent",
        "w": "Today · 9:14 AM",
        "b": "Gentle intro message with her results. Not opened yet."
      },
      {
        "k": "checkin",
        "t": "Follow-up if no reply",
        "w": "Sun, Dec 20",
        "b": "Soft check-in offering to answer questions before the wedding planning rush.",
        "future": true
      }
    ],
    "scanned": "Dec 18",
    "journey": [
      "Dec 18",
      "Active",
      "—",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        65
      ],
      [
        "Pigmentation",
        87
      ],
      [
        "Redness",
        73
      ],
      [
        "Texture",
        71
      ],
      [
        "Pores",
        84
      ],
      [
        "Under-eye",
        80
      ],
      [
        "Hydration",
        86
      ]
    ],
    "mindfulSrc": [
      {
        "t": "First time ever considering injectables",
        "src": "Glowa"
      },
      {
        "t": "Wants to look like herself in wedding photos",
        "src": "Glowa"
      },
      {
        "t": "Worried friends will notice",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/maya.jpg"
  },
  {
    "id": "hannah",
    "name": "Hannah Park",
    "initials": "HP",
    "color": "#5AA9E0",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d18",
        "stage": "nurturing",
        "time": "11:40 AM",
        "sort": 1140,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "Uneven tone after summer · curious about peels",
    "when": "Scanned 11:40 AM",
    "first": true,
    "event": null,
    "reply": false,
    "unread": false,
    "since": "New today",
    "score": 81,
    "skinAge": 29,
    "ageRange": "25–29",
    "concerns": [
      [
        "Pigmentation",
        58
      ],
      [
        "Texture",
        40
      ],
      [
        "Dryness",
        26
      ]
    ],
    "mindful": [
      "First visit to any medspa",
      "Sensitive skin, reacts to strong products",
      "Prefers texting over calls"
    ],
    "opening": "Hannah, thanks for coming in to see us. I noticed some sun-related tone on your cheeks. How has your skin been feeling since summer?",
    "notes": "",
    "mb": {
      "title": "No appointment yet",
      "sub": "Not booked in Mindbody",
      "none": true
    },
    "suggest": [
      "Hi Hannah! Your scan picked up some leftover summer pigmentation. Want a few gentle options for sensitive skin?",
      "No pressure at all. Happy to text over what a first peel visit feels like."
    ],
    "thread": [
      {
        "from": "glowa",
        "text": "Hi Hannah! Your skin scan is ready. Score 81. We noticed some uneven tone on your cheeks. Curious what you'd like to work on?",
        "time": "11:42 AM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Today · 11:40 AM",
        "b": "Score 81 · skin age 29. Sun-related pigmentation on cheeks."
      },
      {
        "k": "sms",
        "t": "Glowa scan results sent",
        "w": "Today · 11:42 AM",
        "b": "Intro message delivered by text."
      }
    ],
    "scanned": "Dec 18",
    "journey": [
      "Dec 18",
      "Active",
      "—",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        93
      ],
      [
        "Pigmentation",
        64
      ],
      [
        "Redness",
        80
      ],
      [
        "Texture",
        76
      ],
      [
        "Pores",
        84
      ],
      [
        "Under-eye",
        92
      ],
      [
        "Hydration",
        78
      ]
    ],
    "mindfulSrc": [
      {
        "t": "First visit to any medspa",
        "src": "Glowa"
      },
      {
        "t": "Sensitive skin, reacts to strong products",
        "src": "Glowa"
      },
      {
        "t": "Prefers texting over calls",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/hannah.jpg"
  },
  {
    "id": "tessa",
    "name": "Tessa Nguyen",
    "initials": "TN",
    "color": "#9B84E0",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d17",
        "stage": "nurturing",
        "time": "3:05 PM",
        "sort": 1505,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "Just browsing · started a chat, scan not finished",
    "when": "Scanned yesterday",
    "first": false,
    "event": null,
    "reply": false,
    "unread": false,
    "since": "Since yesterday",
    "score": 74,
    "skinAge": 38,
    "ageRange": "34–38",
    "concerns": [
      [
        "Dryness",
        70
      ],
      [
        "Dullness",
        55
      ],
      [
        "Fine lines",
        44
      ]
    ],
    "mindful": [
      "Said she is “just browsing for now”",
      "Started the skin scan but didn’t finish it",
      "Busy mom of two, limited time"
    ],
    "opening": "Tessa, I know life is busy. Let's keep this simple. What's the one thing about your skin you'd most like to change?",
    "notes": "",
    "mb": {
      "title": "No appointment yet",
      "sub": "Not booked in Mindbody",
      "none": true
    },
    "suggest": [
      "Hi Tessa! Totally fine to just browse. Want a simple 2-step routine based on your scan?",
      "If it helps, our Hydrafacial is about 45 minutes, easy to fit into a busy week."
    ],
    "thread": [
      {
        "from": "patient",
        "text": "Hi! I started the skin scan at your pop-up but my toddler needed me 😅 Can I finish it later?",
        "time": "Yesterday"
      },
      {
        "from": "glowa",
        "text": "Of course, Tessa! Your scan link stays open. Whenever you have a quiet minute, it takes about 30 seconds.",
        "time": "Yesterday"
      }
    ],
    "timeline": [
      {
        "k": "chat",
        "t": "Started a chat at the holiday pop-up",
        "w": "Yesterday · 3:05 PM",
        "b": "Opened the skin scan but didn’t finish it.",
        "q": "“Can I finish it later?”"
      },
      {
        "k": "sms",
        "t": "Glowa sent her scan link",
        "w": "Yesterday · 3:06 PM",
        "b": "Gentle note that the link stays open."
      }
    ],
    "noScan": true,
    "scanned": null,
    "journey": [
      "—",
      "Yesterday",
      "—",
      "—"
    ],
    "concerns7": [],
    "mindfulSrc": [
      {
        "t": "Said she is “just browsing for now”",
        "src": "Glowa"
      },
      {
        "t": "Started the skin scan but didn’t finish it",
        "src": "Glowa"
      },
      {
        "t": "Busy mom of two, limited time",
        "src": "Glowa"
      }
    ],
    "photo": null
  },
  {
    "id": "karen",
    "name": "Karen Liu",
    "initials": "KL",
    "color": "#E06C9F",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d16",
        "stage": "nurturing",
        "time": "7:15 PM",
        "sort": 1915,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "nurturing",
        "time": "22 min ago",
        "sort": 1613,
        "reason": "Needs provider answer",
        "needsClinic": true
      }
    ],
    "eventLabel": null,
    "hook": "First Botox · thinking about it for 2 years",
    "when": "Replied 22 min ago",
    "first": true,
    "event": null,
    "reply": true,
    "unread": true,
    "since": "Glowa contact since Dec 9",
    "score": 84,
    "skinAge": 36,
    "ageRange": "38–42",
    "concerns": [
      [
        "Forehead lines",
        66
      ],
      [
        "Frown lines",
        52
      ],
      [
        "Texture",
        28
      ]
    ],
    "mindful": [
      "Nervous about looking “frozen” or unlike herself",
      "Has thought about Botox for two years without booking",
      "Wants a provider who explains every step"
    ],
    "opening": "Karen, I know you've been thinking about this for a while, so there's no rush. What would feeling comfortable look like for you today?",
    "notes": "",
    "mb": {
      "title": "No appointment yet",
      "sub": "Not booked in Mindbody",
      "none": true
    },
    "suggest": [
      "Hi Karen, Dr. Ruiz here — great questions! For first-timers results usually last about 3–4 months, and a consult with no commitment is completely fine.",
      "Hi Karen, Dr. Ruiz here — most first-timers worry about looking frozen. We start very light, and you can always add more later."
    ],
    "thread": [
      {
        "day": "Dec 9"
      },
      {
        "from": "glowa",
        "text": "Hi Karen! Your skin scan is ready. Your skin scored 84. Want to talk about what you noticed?",
        "time": "Dec 9 · 6:40 PM"
      },
      {
        "from": "patient",
        "text": "Honestly I've been thinking about Botox for two years but I keep chickening out 😅",
        "time": "Dec 9 · 8:02 PM"
      },
      {
        "from": "glowa",
        "text": "That's so common, and it's great you're taking your time. What's the part that makes you most hesitant?",
        "time": "Dec 9 · 8:03 PM"
      },
      {
        "from": "patient",
        "text": "I'm scared of looking frozen. My coworker did it and her face doesn't move anymore.",
        "time": "Dec 9 · 8:10 PM"
      },
      {
        "from": "glowa",
        "text": "Makes sense. A light, natural approach keeps your expressions, and Elena always starts conservatively. Would you like me to share some natural results?",
        "time": "Dec 9 · 8:11 PM"
      },
      {
        "day": "Today"
      },
      {
        "from": "patient",
        "text": "Yes please! And is it weird to do a consult first without committing?",
        "time": "3:48 PM"
      },
      {
        "from": "patient",
        "text": "Also how long does it last for a first timer?",
        "time": "4:13 PM"
      },
      {
        "from": "glowa",
        "text": "Good question! Let me check with Dr. Ruiz and get right back to you.",
        "time": "4:14 PM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Dec 9 · 6:38 PM",
        "b": "Score 84 · skin age 36, younger than her range. Forehead and frown lines flagged."
      },
      {
        "k": "chat",
        "t": "Concierge chat started",
        "w": "Dec 9 · 8:02 PM",
        "b": "Shared she has considered Botox for two years.",
        "q": "“I keep chickening out 😅”"
      },
      {
        "k": "chat",
        "t": "Main hesitation shared",
        "w": "Dec 9 · 8:10 PM",
        "b": "Worried about looking frozen after seeing a coworker's result."
      },
      {
        "k": "sms",
        "t": "Glowa check-in",
        "w": "Dec 15 · 10:00 AM",
        "b": "Friendly nudge with natural first-timer results. Opened."
      },
      {
        "k": "chat",
        "t": "Re-engaged in chat",
        "w": "Today · 3:48 PM",
        "b": "Asked if she can do a consult without committing, and how long results last.",
        "q": "“Is it weird to do a consult first without committing?”"
      },
      {
        "k": "chat",
        "t": "Handed off to the clinic",
        "w": "Today · 4:14 PM",
        "b": "Glowa told Karen it would check with Dr. Ruiz about how long results last for first-timers."
      }
    ],
    "routine": {
      "am": [
        "Gentle cleanser",
        "Hydrating serum",
        "SPF 50"
      ],
      "pm": [
        "Gentle cleanser",
        "Light moisturizer"
      ]
    },
    "scanned": "Dec 9",
    "journey": [
      "Dec 9",
      "Active",
      "—",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        73
      ],
      [
        "Pigmentation",
        90
      ],
      [
        "Redness",
        87
      ],
      [
        "Texture",
        79
      ],
      [
        "Pores",
        88
      ],
      [
        "Under-eye",
        82
      ],
      [
        "Hydration",
        89
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Nervous about looking “frozen” or unlike herself",
        "src": "Glowa"
      },
      {
        "t": "Has thought about Botox for two years without booking",
        "src": "Glowa"
      },
      {
        "t": "Wants a provider who explains every step",
        "src": "Dr. Ruiz"
      }
    ],
    "photo": "/v2/portraits/karen.jpg"
  },
  {
    "id": "sofia",
    "name": "Sofia Morales",
    "initials": "SM",
    "color": "#F0A063",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d14",
        "stage": "nurturing",
        "time": "1:25 PM",
        "sort": 1325,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "nurturing",
        "time": "1:15 PM",
        "sort": 1315,
        "reason": "Requested custom slot",
        "needsClinic": true
      }
    ],
    "eventLabel": "Tulum Feb 12",
    "hook": "Lip filler curious · vacation to Tulum Feb 12",
    "when": "Replied 1 hr ago",
    "first": true,
    "event": "Tulum trip · Feb 12",
    "reply": true,
    "unread": true,
    "since": "Glowa contact since Dec 14",
    "score": 80,
    "skinAge": 28,
    "ageRange": "25–29",
    "concerns": [
      [
        "Lip volume",
        50
      ],
      [
        "Dryness",
        42
      ],
      [
        "Texture",
        30
      ]
    ],
    "mindful": [
      "Wants subtle lips, “not duck lips”",
      "Trip to Tulum Feb 8, wants to be healed by then",
      "First time with filler"
    ],
    "opening": "Sofia, love that you're planning ahead for Tulum. Let's talk about a soft, natural lip that still looks like you.",
    "notes": "",
    "mb": {
      "title": "Custom time requested",
      "sub": "No Mindbody slot worked",
      "none": true
    },
    "suggest": [
      "Hi Sofia, Dr. Ruiz here — thanks for checking. We can look at an early-evening consult for you. Would Tuesday or Thursday around 6 PM work?",
      "Hi Sofia, Dr. Ruiz here — subtle is exactly our style, and with Tulum in February there is plenty of time to heal."
    ],
    "thread": [
      {
        "from": "glowa",
        "text": "Hi Sofia! Your scan is ready. Anything you've been curious about?",
        "time": "Dec 14"
      },
      {
        "from": "patient",
        "text": "I've been thinking about lip filler but I really don't want duck lips",
        "time": "Dec 14"
      },
      {
        "from": "glowa",
        "text": "Totally get it. Subtle, balanced lips are the goal. When were you hoping to have it done?",
        "time": "Dec 14"
      },
      {
        "day": "Today"
      },
      {
        "from": "patient",
        "text": "I'm going to Tulum in February so ideally before that. How much downtime is there?",
        "time": "3:20 PM"
      },
      {
        "from": "patient",
        "text": "I tried booking a consult but none of the times work with my shifts. Could someone do early evening?",
        "time": "1:15 PM"
      },
      {
        "from": "glowa",
        "text": "Thanks Sofia! I’ll ask the clinic about an early-evening consult and get back to you.",
        "time": "1:16 PM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Dec 14 · 1:10 PM",
        "b": "Score 80 · skin age 28."
      },
      {
        "k": "chat",
        "t": "Concierge chat",
        "w": "Dec 14 · 1:25 PM",
        "b": "Interested in lip filler, wants subtle results.",
        "q": "“I really don't want duck lips”"
      },
      {
        "k": "chat",
        "t": "Shared upcoming trip",
        "w": "Today · 3:20 PM",
        "b": "Tulum on Feb 8. Asked about downtime."
      },
      {
        "k": "consult",
        "t": "Requested a custom consult time",
        "w": "Today · 1:15 PM",
        "b": "No Mindbody slot fit her shifts. Asked about early evening.",
        "q": "“Could someone do early evening?”"
      }
    ],
    "scanned": "Dec 14",
    "journey": [
      "Dec 14",
      "Active",
      "Requested",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        87
      ],
      [
        "Pigmentation",
        84
      ],
      [
        "Redness",
        79
      ],
      [
        "Texture",
        73
      ],
      [
        "Pores",
        80
      ],
      [
        "Under-eye",
        86
      ],
      [
        "Hydration",
        71
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Wants subtle lips, “not duck lips”",
        "src": "Glowa"
      },
      {
        "t": "Trip to Tulum Feb 8, wants to be healed by then",
        "src": "Glowa"
      },
      {
        "t": "First time with filler",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/sofia.jpg"
  },
  {
    "id": "priya",
    "name": "Priya Patel",
    "initials": "PP",
    "color": "#4CB98A",
    "stage": "booked",
    "acts": [
      {
        "day": "d17",
        "stage": "nurturing",
        "time": "2:00 PM",
        "sort": 1400,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "booked",
        "time": "10:32 AM",
        "sort": 1032,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "Comparing clinics · wants under-eye help",
    "when": "Last message yesterday",
    "first": false,
    "event": null,
    "reply": false,
    "unread": false,
    "since": "Glowa contact since Dec 11",
    "score": 76,
    "skinAge": 35,
    "ageRange": "32–36",
    "concerns": [
      [
        "Under-eye",
        64
      ],
      [
        "Pigmentation",
        46
      ],
      [
        "Fine lines",
        35
      ]
    ],
    "mindful": [
      "Comparing 3 clinics on price",
      "Works night shifts, looks tired",
      "Prefers honest, no-upsell advice"
    ],
    "opening": "Priya, I know you've been looking around, so I'll be straight with you about what will and won't help your under-eyes.",
    "notes": "",
    "mb": {
      "title": "Consult · Mon 11:00 AM",
      "sub": "with Dr. Ruiz · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Priya! Happy to explain exactly what we'd recommend for under-eyes and why, no pressure.",
      "Would a quick call with Dr. Ruiz help you compare options?"
    ],
    "thread": [
      {
        "from": "patient",
        "text": "Hi, what do you offer for dark under eyes? I've been looking at a few places.",
        "time": "Dec 11"
      },
      {
        "from": "staff",
        "text": "Hi Priya! It depends on the cause. Dr. Ruiz can take a look and walk you through options honestly.",
        "time": "Dec 11"
      },
      {
        "from": "glowa",
        "text": "Just checking in, Priya. Any questions we can answer while you compare?",
        "time": "Yesterday"
      },
      {
        "from": "patient",
        "text": "Okay, I’d like an honest look. I booked a consult for Monday.",
        "time": "Today · 10:32 AM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Dec 11 · 9:50 AM",
        "b": "Score 76 · under-eye darkness flagged."
      },
      {
        "k": "chat",
        "t": "Asked about under-eyes",
        "w": "Dec 11 · 10:02 AM",
        "b": "Mentioned comparing a few clinics."
      },
      {
        "k": "chat",
        "t": "Staff replied",
        "w": "Dec 11 · 11:15 AM",
        "b": "Dr. Ruiz's team offered an honest assessment."
      },
      {
        "k": "sms",
        "t": "Glowa check-in",
        "w": "Yesterday · 2:00 PM",
        "b": "Gentle follow-up. No reply yet."
      },
      {
        "k": "consult",
        "t": "Consult booked in Mindbody",
        "w": "Today · 10:32 AM",
        "b": "Monday, Dec 21 · 11:00 AM with Dr. Ruiz."
      }
    ],
    "scanned": "Dec 11",
    "journey": [
      "Dec 11",
      "Dec 11",
      "Mon 11:00 AM",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        74
      ],
      [
        "Pigmentation",
        69
      ],
      [
        "Redness",
        82
      ],
      [
        "Texture",
        77
      ],
      [
        "Pores",
        84
      ],
      [
        "Under-eye",
        67
      ],
      [
        "Hydration",
        79
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Comparing 3 clinics on price",
        "src": "Glowa"
      },
      {
        "t": "Works night shifts, looks tired",
        "src": "Glowa"
      },
      {
        "t": "Prefers honest, no-upsell advice",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/priya.jpg"
  },
  {
    "id": "rachel",
    "name": "Rachel Bennett",
    "initials": "RB",
    "color": "#D9A441",
    "stage": "booked",
    "acts": [
      {
        "day": "d17",
        "stage": "booked",
        "time": "5:44 PM",
        "sort": 1744,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "booked",
        "time": "7:42 AM",
        "sort": 742,
        "reason": null,
        "needsClinic": false,
        "voice": true
      }
    ],
    "eventLabel": "Wedding Mar 20",
    "hook": "Booked via Glowa Voice · 2m 14s call",
    "when": "Booked yesterday",
    "first": false,
    "event": "Own wedding · March 20",
    "reply": false,
    "unread": false,
    "since": "Patient since Dec 2",
    "score": 86,
    "skinAge": 30,
    "ageRange": "28–32",
    "concerns": [
      [
        "Texture",
        45
      ],
      [
        "Redness",
        38
      ],
      [
        "Fine lines",
        22
      ]
    ],
    "mindful": [
      "Bride, wedding March 20",
      "Wants to start early so nothing looks “done”",
      "Gets redness on cheeks easily"
    ],
    "opening": "Rachel, congratulations! You've given yourself lovely timing. Let's map out a gentle plan so you glow on March 20 and still look like you.",
    "notes": "",
    "mb": {
      "title": "Peel consult · Fri 9:30 AM",
      "sub": "with Dr. Ruiz · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Rachel! Looking forward to seeing you Friday at 9:30.",
      "Anything you'd like Dr. Ruiz to focus on during your consult?"
    ],
    "thread": [
      {
        "day": "Dec 2"
      },
      {
        "from": "patient",
        "text": "Hi! I'm getting married in March and want my skin to look its best but natural",
        "time": "7:31 PM"
      },
      {
        "from": "glowa",
        "text": "Congratulations, Rachel! Starting early is a great idea. Would you like to book a consult with Elena?",
        "time": "7:32 PM"
      },
      {
        "from": "patient",
        "text": "Yes, I booked Thursday at 2!",
        "time": "7:40 PM"
      },
      {
        "day": "Yesterday"
      },
      {
        "from": "patient",
        "text": "Quick question before Thursday: is there any downtime with a light peel? I have engagement photos this weekend.",
        "time": "5:44 PM"
      },
      {
        "from": "glowa",
        "text": "Great question, Rachel! Let me check with Dr. Ruiz and get right back to you.",
        "time": "5:45 PM"
      },
      {
        "from": "staff",
        "text": "Hi Rachel, Dr. Ruiz here — a light peel usually means 2–3 days of mild flaking, so you're fine for photos this weekend. We can talk through timing on Thursday.",
        "time": "6:20 PM"
      },
      {
        "from": "patient",
        "text": "Thank you, that's a relief!",
        "time": "6:31 PM"
      },
      {
        "day": "Today"
      },
      {
        "voice": true,
        "dir": "Inbound call · Answered by Glowa Voice · after-hours",
        "dur": 134,
        "time": "7:42 AM",
        "summary": "Called before opening to move her Thursday consult earlier. Glowa Voice found Fri, Dec 19 at 9:30 AM and booked it in Mindbody while on the call.",
        "transcript": [
          [
            "Rachel",
            "Hi, this is Rachel Bennett. I know you're not open yet, but I wanted to see if I could move my consult on Thursday?"
          ],
          [
            "Glowa Voice",
            "Good morning, Rachel! I can help with that. Is there a day that works better for you?"
          ],
          [
            "Rachel",
            "Friday morning, if anything is open before work."
          ],
          [
            "Glowa Voice",
            "There's a 9:30 AM on Friday, December 19 with Elena. Shall I move your consult there?"
          ],
          [
            "Rachel",
            "Yes, perfect. Thank you!"
          ],
          [
            "Glowa Voice",
            "All done. You'll get a confirmation text shortly. See you Friday, Rachel!"
          ]
        ]
      },
      {
        "from": "glowa",
        "text": "Hi Rachel! Confirming your consult is now Friday, Dec 19 at 9:30 AM with Elena.",
        "time": "7:44 AM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Dec 2 · 7:20 PM",
        "b": "Score 86 · mild texture and cheek redness."
      },
      {
        "k": "consult",
        "t": "Peel consult booked in Mindbody",
        "w": "Dec 2 · 7:40 PM",
        "b": "Thursday, Dec 24 · 2:00 PM with Dr. Ruiz."
      },
      {
        "k": "chat",
        "t": "Asked about peel downtime",
        "w": "Yesterday · 5:44 PM",
        "b": "Engagement photos this weekend. Dr. Ruiz replied at 6:20 PM.",
        "q": "“Is there any downtime with a light peel?”"
      },
      {
        "k": "sms",
        "t": "After-hours call answered by Glowa Voice",
        "w": "Today · 7:42 AM",
        "b": "2m 14s call. Asked to move her consult earlier."
      },
      {
        "k": "consult",
        "t": "Consult moved in Mindbody",
        "w": "Today · 7:44 AM",
        "b": "Friday, Dec 19 · 9:30 AM with Dr. Ruiz. Booked during the call."
      }
    ],
    "hookByDay": {
      "d17": "Peel consult booked · asked about downtime"
    },
    "scanned": "Dec 2",
    "journey": [
      "Dec 2",
      "Dec 17",
      "Fri 9:30 AM",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        89
      ],
      [
        "Pigmentation",
        92
      ],
      [
        "Redness",
        72
      ],
      [
        "Texture",
        79
      ],
      [
        "Pores",
        85
      ],
      [
        "Under-eye",
        94
      ],
      [
        "Hydration",
        91
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Bride, wedding March 20",
        "src": "Glowa"
      },
      {
        "t": "Wants to start early so nothing looks “done”",
        "src": "Glowa"
      },
      {
        "t": "Gets redness on cheeks easily",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/rachel.jpg"
  },
  {
    "id": "chloe",
    "name": "Chloe Vance",
    "initials": "CV",
    "color": "#6C8AE4",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d15",
        "stage": "nurturing",
        "time": "12:30 PM",
        "sort": 1230,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "nurturing",
        "time": "2:05 PM",
        "sort": 1405,
        "reason": "Needs provider answer",
        "needsClinic": true
      }
    ],
    "eventLabel": null,
    "hook": "Asked for consult · jaw tension headaches",
    "when": "Requested today",
    "first": false,
    "event": null,
    "reply": true,
    "unread": true,
    "since": "Glowa contact since Dec 6",
    "score": 79,
    "skinAge": 33,
    "ageRange": "30–34",
    "concerns": [
      [
        "Jaw tension",
        60
      ],
      [
        "Fine lines",
        36
      ],
      [
        "Dryness",
        25
      ]
    ],
    "mindful": [
      "Clenches jaw at night, gets headaches",
      "Nervous about needles",
      "Asked about pricing twice"
    ],
    "opening": "Chloe, tell me about the headaches. When are they worst, and have you noticed any clenching during the day?",
    "notes": "",
    "mb": {
      "title": "Consult requested",
      "sub": "Not yet booked in Mindbody",
      "none": true
    },
    "suggest": [
      "Hi Chloe, Dr. Ruiz here — thanks for reaching out. Jaw tension is something I treat often. Would Friday morning or Monday afternoon work for a consult?",
      "Hi Chloe, Dr. Ruiz here — totally understand the needle nerves. We use very fine needles and numbing if you'd like."
    ],
    "thread": [
      {
        "from": "patient",
        "text": "Do you do masseter Botox for jaw clenching? I get bad headaches.",
        "time": "Dec 6"
      },
      {
        "from": "glowa",
        "text": "Yes, Elena treats jaw tension often. Would you like to set up a consult?",
        "time": "Dec 6"
      },
      {
        "day": "Today"
      },
      {
        "from": "patient",
        "text": "Yes I'd like a consult. How much does it usually cost? And does it hurt?",
        "time": "2:05 PM"
      },
      {
        "from": "glowa",
        "text": "Let me check with Dr. Ruiz and get right back to you on pricing and comfort.",
        "time": "2:06 PM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Dec 6 · 12:15 PM",
        "b": "Score 79."
      },
      {
        "k": "chat",
        "t": "Asked about jaw clenching",
        "w": "Dec 6 · 12:30 PM",
        "b": "Mentioned headaches from clenching."
      },
      {
        "k": "consult",
        "t": "Consult requested",
        "w": "Today · 2:05 PM",
        "b": "Asked about cost and discomfort. Waiting on a reply.",
        "q": "“How much does it usually cost? And does it hurt?”"
      },
      {
        "k": "chat",
        "t": "Handed off to the clinic",
        "w": "Today · 2:06 PM",
        "b": "Pricing and comfort question escalated to Dr. Ruiz."
      }
    ],
    "scanned": "Dec 6",
    "journey": [
      "Dec 6",
      "Active",
      "Requested",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        74
      ],
      [
        "Pigmentation",
        84
      ],
      [
        "Redness",
        77
      ],
      [
        "Texture",
        80
      ],
      [
        "Pores",
        82
      ],
      [
        "Under-eye",
        81
      ],
      [
        "Hydration",
        75
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Clenches jaw at night, gets headaches",
        "src": "Glowa"
      },
      {
        "t": "Nervous about needles",
        "src": "Glowa"
      },
      {
        "t": "Asked about pricing twice",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/chloe.jpg"
  },
  {
    "id": "lauren",
    "name": "Lauren Brooks",
    "initials": "LB",
    "color": "#C26BD6",
    "stage": "followup",
    "acts": [
      {
        "day": "d16",
        "stage": "followup",
        "time": "10:05 AM",
        "sort": 1005,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "followup",
        "time": "10:00 AM",
        "sort": 1000,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "90-day Hydrafacial glow check",
    "when": "Check-in sent 10 AM",
    "first": false,
    "event": null,
    "reply": false,
    "unread": false,
    "since": "Patient since Mar 2026",
    "score": 88,
    "skinAge": 40,
    "ageRange": "41–45",
    "concerns": [
      [
        "Dryness",
        40
      ],
      [
        "Texture",
        32
      ],
      [
        "Fine lines",
        30
      ]
    ],
    "mindful": [
      "Loves Hydrafacial, books every 3 months",
      "Prefers morning appointments",
      "Allergic to lavender"
    ],
    "opening": "Lauren, it's been about three months! How has your skin been feeling since your last Hydrafacial?",
    "notes": "Prefers fragrance-free products.",
    "mb": {
      "title": "Last visit · Sep 21",
      "sub": "Hydrafacial · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Lauren! It's been about 90 days since your Hydrafacial. How's your glow holding up?",
      "Want me to find a morning time for your next one?"
    ],
    "thread": [
      {
        "from": "staff",
        "text": "Thanks for coming in today, Lauren! Your skin looked great.",
        "time": "Sep 21"
      },
      {
        "day": "Today"
      },
      {
        "day": "Dec 16"
      },
      {
        "from": "patient",
        "text": "It's holding up nicely! I'd love to book my next one, mornings only please.",
        "time": "10:05 AM"
      },
      {
        "from": "glowa",
        "text": "Lovely to hear, Lauren! I'll have the front desk hold a morning Hydrafacial for you.",
        "time": "10:06 AM"
      },
      {
        "from": "glowa",
        "text": "Hi Lauren! It's been about 90 days since your Hydrafacial. How is your skin feeling? Want help finding a morning time?",
        "time": "10:00 AM"
      }
    ],
    "timeline": [
      {
        "k": "consult",
        "t": "Hydrafacial visit",
        "w": "Sep 21 · 9:30 AM",
        "b": "Booked in Mindbody. Loved the results."
      },
      {
        "k": "consult",
        "t": "Rebooked 90-day Hydrafacial",
        "w": "Dec 16 · 10:05 AM",
        "b": "Replied to the glow check and rebooked a morning slot in Mindbody."
      },
      {
        "k": "checkin",
        "t": "Glowa 90-day check-in",
        "w": "Today · 10:00 AM",
        "b": "Friendly glow check with morning time offer."
      },
      {
        "k": "checkin",
        "t": "Follow-up if no reply",
        "w": "Dec 23",
        "b": "Second gentle nudge.",
        "future": true
      }
    ],
    "note": "AM/PM routine active",
    "routine": {
      "am": [
        "Gentle gel cleanser",
        "Hyaluronic acid serum",
        "Light moisturizer",
        "SPF 50"
      ],
      "pm": [
        "Gel cleanser",
        "Niacinamide serum",
        "Barrier cream"
      ]
    },
    "scanned": "Sep 14",
    "journey": [
      "Sep 14",
      "Dec 16",
      "Dec 16",
      "Active"
    ],
    "concerns7": [
      [
        "Fine lines",
        85
      ],
      [
        "Pigmentation",
        92
      ],
      [
        "Redness",
        94
      ],
      [
        "Texture",
        87
      ],
      [
        "Pores",
        90
      ],
      [
        "Under-eye",
        89
      ],
      [
        "Hydration",
        79
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Loves Hydrafacial, books every 3 months",
        "src": "Glowa"
      },
      {
        "t": "Prefers morning appointments",
        "src": "Dr. Ruiz"
      },
      {
        "t": "Allergic to lavender",
        "src": "Dr. Ruiz"
      },
      {
        "t": "Prefers fragrance-free products.",
        "src": "Dr. Ruiz"
      }
    ],
    "photo": "/v2/portraits/lauren.jpg"
  },
  {
    "id": "camille",
    "name": "Camille Laurent",
    "initials": "CL",
    "color": "#3FA7A0",
    "stage": "followup",
    "acts": [
      {
        "day": "d16",
        "stage": "followup",
        "time": "11:00 AM",
        "sort": 1100,
        "reason": null,
        "needsClinic": false
      },
      {
        "day": "d18",
        "stage": "followup",
        "time": "8:40 AM",
        "sort": 840,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": "Reunion Jan 16",
    "hook": "Pre-event check-in · 20-yr reunion Jan 16",
    "when": "Replied this morning",
    "first": false,
    "event": "Class reunion · Jan 16",
    "reply": false,
    "unread": false,
    "since": "Patient since Jan 2026",
    "score": 85,
    "skinAge": 42,
    "ageRange": "43–47",
    "concerns": [
      [
        "Fine lines",
        48
      ],
      [
        "Pigmentation",
        36
      ],
      [
        "Texture",
        30
      ]
    ],
    "mindful": [
      "20-year class reunion Jan 16",
      "Regular Botox patient, every 4 months",
      "Likes subtle, refreshed look"
    ],
    "opening": "Camille, the reunion is coming up! Let's make sure you feel refreshed and confident, without anyone knowing why.",
    "notes": "",
    "mb": {
      "title": "Botox · Tue 10:30 AM",
      "sub": "with Dr. Ruiz · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Camille! So fun about the reunion. See you Tuesday at 10:30!",
      "Anything you'd like to add before the reunion? We can chat Tuesday."
    ],
    "thread": [
      {
        "from": "glowa",
        "text": "Hi Camille! Your 20-year reunion is coming up in January. Want to plan a refresh before then?",
        "time": "Dec 16"
      },
      {
        "from": "patient",
        "text": "Yes! I booked Tuesday morning with Elena.",
        "time": "Today · 8:40 AM"
      },
      {
        "from": "staff",
        "text": "Perfect, Camille. See you Tuesday at 10:30!",
        "time": "Today · 9:05 AM"
      }
    ],
    "timeline": [
      {
        "k": "consult",
        "t": "Last Botox visit",
        "w": "Aug 18",
        "b": "Booked in Mindbody. Happy with subtle result."
      },
      {
        "k": "note",
        "t": "Left a 5★ Google review",
        "w": "Dec 12",
        "b": "Asked at a happy moment after her check-in. Gifted a free skin scan to Nina Ross."
      },
      {
        "k": "checkin",
        "t": "Pre-event check-in sent",
        "w": "Dec 16 · 11:00 AM",
        "b": "Mentioned her reunion on Jan 16."
      },
      {
        "k": "chat",
        "t": "Replied and booked",
        "w": "Today · 8:40 AM",
        "b": "Booked Tuesday morning.",
        "q": "“Yes! I booked Tuesday morning with Elena.”"
      },
      {
        "k": "consult",
        "t": "Botox appointment",
        "w": "Tue, Dec 22 · 10:30 AM",
        "b": "With Dr. Ruiz · Mindbody.",
        "future": true
      }
    ],
    "note": "5★ Google review · gifted 1 scan",
    "routine": {
      "am": [
        "Cream cleanser",
        "Vitamin C serum",
        "Moisturizer",
        "SPF 50"
      ],
      "pm": [
        "Cream cleanser",
        "Retinol (3 nights a week)",
        "Rich night cream"
      ]
    },
    "referralRow": "5★ Google review left Dec 12 · Gifted scan to Nina Ross",
    "scanned": "Aug 18",
    "journey": [
      "Aug 18",
      "Done",
      "Tue 10:30 AM",
      "Active"
    ],
    "concerns7": [
      [
        "Fine lines",
        74
      ],
      [
        "Pigmentation",
        82
      ],
      [
        "Redness",
        91
      ],
      [
        "Texture",
        86
      ],
      [
        "Pores",
        89
      ],
      [
        "Under-eye",
        80
      ],
      [
        "Hydration",
        93
      ]
    ],
    "mindfulSrc": [
      {
        "t": "20-year class reunion Jan 16",
        "src": "Glowa"
      },
      {
        "t": "Regular Botox patient, every 4 months",
        "src": "Glowa"
      },
      {
        "t": "Likes subtle, refreshed look",
        "src": "Dr. Ruiz"
      }
    ],
    "photo": "/v2/portraits/camille.jpg"
  },
  {
    "id": "nina",
    "name": "Nina Ross",
    "initials": "NR",
    "color": "#8A919D",
    "stage": "nurturing",
    "acts": [
      {
        "day": "d18",
        "stage": "nurturing",
        "time": "12:26 PM",
        "sort": 1226,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "Gifted by Camille Laurent · first skin scan",
    "when": "Scanned 12:26 PM",
    "first": true,
    "event": null,
    "reply": false,
    "unread": false,
    "referral": true,
    "since": "New today · referred",
    "score": 80,
    "skinAge": 29,
    "ageRange": "27–31",
    "concerns": [
      [
        "Texture",
        46
      ],
      [
        "Dryness",
        38
      ],
      [
        "Redness",
        24
      ]
    ],
    "mindful": [
      "Came through a free scan gifted by her friend Camille",
      "Curious, but has never visited a medspa",
      "Wants honest advice, not a sales pitch"
    ],
    "opening": "Nina, Camille told us lovely things about you. What made you curious enough to try the scan?",
    "notes": "",
    "mb": {
      "title": "No appointment yet",
      "sub": "Not booked in Mindbody",
      "none": true
    },
    "suggest": [
      "Hi Nina! Welcome, and thanks to Camille for sharing Glowa with you. Happy to answer anything about your scan.",
      "No pressure at all. Want a simple routine based on your results?"
    ],
    "thread": [
      {
        "from": "glowa",
        "text": "Hi Nina! Camille Laurent gifted you a free skin scan. Your results are ready: score 80. Want to talk through what you noticed?",
        "time": "12:28 PM"
      },
      {
        "from": "patient",
        "text": "That's so sweet of her! Yes, I'm curious about the texture on my cheeks.",
        "time": "12:41 PM"
      },
      {
        "from": "glowa",
        "text": "Great question to start with. Texture often improves with a gentle routine. Would you like me to suggest one?",
        "time": "12:42 PM"
      }
    ],
    "timeline": [
      {
        "k": "note",
        "t": "Received a gifted skin scan",
        "w": "Today · 11:58 AM",
        "b": "Camille Laurent shared her “Gift a Free Skin Scan” link."
      },
      {
        "k": "scan",
        "t": "First AI Skin Scan completed",
        "w": "Today · 12:26 PM",
        "b": "Score 80 · skin age 29. Mild texture on cheeks."
      },
      {
        "k": "chat",
        "t": "Started chatting with Glowa",
        "w": "Today · 12:41 PM",
        "b": "Curious about cheek texture."
      }
    ],
    "referralRow": "Gifted free skin scan by Camille Laurent · today",
    "scanned": "Dec 18",
    "journey": [
      "Dec 18",
      "Active",
      "—",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        90
      ],
      [
        "Pigmentation",
        84
      ],
      [
        "Redness",
        80
      ],
      [
        "Texture",
        68
      ],
      [
        "Pores",
        75
      ],
      [
        "Under-eye",
        87
      ],
      [
        "Hydration",
        76
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Came through a free scan gifted by her friend Camille",
        "src": "Glowa"
      },
      {
        "t": "Curious, but has never visited a medspa",
        "src": "Glowa"
      },
      {
        "t": "Wants honest advice, not a sales pitch",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/nina.jpg"
  },
  {
    "id": "olivia",
    "name": "Olivia Grant",
    "initials": "OG",
    "color": "#8A919D",
    "stage": "booked",
    "acts": [
      {
        "day": "d18",
        "stage": "booked",
        "time": "11:18 AM",
        "sort": 1118,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "Laser consult · skin scan + chat",
    "when": "Booked 11:18 AM",
    "first": true,
    "event": null,
    "reply": false,
    "unread": false,
    "since": "New today",
    "score": 77,
    "skinAge": 34,
    "ageRange": "33–37",
    "concerns": [
      [
        "Sun spots",
        62
      ],
      [
        "Redness",
        44
      ],
      [
        "Texture",
        30
      ]
    ],
    "mindful": [
      "Sun spots from years of outdoor running",
      "First laser treatment, wants to know about downtime",
      "Prefers a consult before deciding"
    ],
    "opening": "Olivia, thanks for booking. Tell me about the sun spots you've noticed, and I'll explain what laser can and can't do.",
    "notes": "",
    "mb": {
      "title": "Laser consult · Mon 3:30 PM",
      "sub": "with Dr. Ruiz · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Olivia! Looking forward to your laser consult on Monday at 3:30.",
      "Any questions about downtime before then? Happy to help."
    ],
    "thread": [
      {
        "from": "glowa",
        "text": "Hi Olivia! Your skin scan is ready. Score 77. We noticed some sun spots on your cheeks. Curious what you'd like to work on?",
        "time": "10:52 AM"
      },
      {
        "from": "patient",
        "text": "Yes, the sun spots. Would laser help? And how much downtime is there?",
        "time": "11:05 AM"
      },
      {
        "from": "glowa",
        "text": "Laser can work well for sun spots. A consult lets Elena look closely and explain downtime. Want me to share open times?",
        "time": "11:06 AM"
      },
      {
        "from": "patient",
        "text": "Sure, I booked Monday at 3:30.",
        "time": "11:18 AM"
      }
    ],
    "timeline": [
      {
        "k": "scan",
        "t": "AI Skin Scan completed",
        "w": "Today · 10:50 AM",
        "b": "Score 77 · sun spots on cheeks."
      },
      {
        "k": "chat",
        "t": "Asked about laser and downtime",
        "w": "Today · 11:05 AM",
        "b": "Concierge chat explained the consult."
      },
      {
        "k": "consult",
        "t": "Laser consult booked in Mindbody",
        "w": "Today · 11:18 AM",
        "b": "Monday, Dec 21 · 3:30 PM with Dr. Ruiz."
      }
    ],
    "scanned": "Dec 18",
    "journey": [
      "Dec 18",
      "Dec 18",
      "Mon 3:30 PM",
      "—"
    ],
    "concerns7": [
      [
        "Fine lines",
        83
      ],
      [
        "Pigmentation",
        64
      ],
      [
        "Redness",
        69
      ],
      [
        "Texture",
        77
      ],
      [
        "Pores",
        80
      ],
      [
        "Under-eye",
        84
      ],
      [
        "Hydration",
        82
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Sun spots from years of outdoor running",
        "src": "Glowa"
      },
      {
        "t": "First laser treatment, wants to know about downtime",
        "src": "Glowa"
      },
      {
        "t": "Prefers a consult before deciding",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/olivia.jpg"
  },
  {
    "id": "danielle",
    "name": "Danielle Kim",
    "initials": "DK",
    "color": "#8A919D",
    "stage": "followup",
    "acts": [
      {
        "day": "d18",
        "stage": "followup",
        "time": "9:26 AM",
        "sort": 926,
        "reason": "Voice handoff · asked about redness",
        "needsClinic": true,
        "voice": true
      }
    ],
    "eventLabel": null,
    "hook": "Day 3 post-peel check-in",
    "when": "Called 9:26 AM",
    "first": false,
    "event": null,
    "reply": true,
    "unread": true,
    "since": "Patient since Oct 2026",
    "score": 83,
    "skinAge": 35,
    "ageRange": "34–38",
    "concerns": [
      [
        "Pigmentation",
        50
      ],
      [
        "Texture",
        42
      ],
      [
        "Redness",
        36
      ]
    ],
    "mindful": [
      "Day 3 after her first chemical peel",
      "Worried redness means something went wrong",
      "Sensitive skin, uses fragrance-free products"
    ],
    "opening": "Danielle, thanks for calling us. Tell me about the redness. When did you first notice it, and is it itchy or warm?",
    "notes": "",
    "mb": {
      "title": "Last visit · Tue, Dec 15",
      "sub": "Chemical peel · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Danielle, Dr. Ruiz here — mild redness on day 3 can be normal. Is it itchy, warm, or spreading? A quick photo would help me take a look.",
      "Hi Danielle, Dr. Ruiz here — happy to call you this afternoon to check in. What time works?"
    ],
    "thread": [
      {
        "day": "Tue, Dec 15"
      },
      {
        "from": "staff",
        "text": "Thanks for coming in, Danielle! Remember to keep it gentle and skip actives for a few days.",
        "time": "4:10 PM"
      },
      {
        "day": "Today"
      },
      {
        "voice": true,
        "dir": "Outbound check-in call · Placed by Glowa Voice",
        "dur": 102,
        "time": "9:26 AM",
        "summary": "Day 3 post-peel check-in. Danielle said her cheeks are still red and asked if that's normal. Glowa Voice didn't give medical advice and handed the question to the clinic.",
        "transcript": [
          [
            "Glowa Voice",
            "Hi Danielle, it's Glowa calling from Lumen Aesthetics. Just checking in, how is your skin feeling three days after your peel?"
          ],
          [
            "Danielle",
            "Mostly okay, but my cheeks are still pretty red. Is that normal?"
          ],
          [
            "Glowa Voice",
            "Thanks for telling me. I don't want to guess on that, so I'll pass it to Elena and someone from the clinic will get back to you today."
          ],
          [
            "Danielle",
            "Okay, thank you."
          ]
        ]
      },
      {
        "from": "patient",
        "text": "Just following up on the call. Should I be worried about the redness?",
        "time": "9:48 AM"
      }
    ],
    "timeline": [
      {
        "k": "consult",
        "t": "Chemical peel visit",
        "w": "Tue, Dec 15 · 3:30 PM",
        "b": "First peel. Aftercare explained."
      },
      {
        "k": "checkin",
        "t": "Day 3 check-in call by Glowa Voice",
        "w": "Today · 9:26 AM",
        "b": "1m 42s call. Asked about redness.",
        "q": "“My cheeks are still pretty red. Is that normal?”"
      },
      {
        "k": "chat",
        "t": "Handed off to the clinic",
        "w": "Today · 9:27 AM",
        "b": "Glowa Voice didn't give medical advice and flagged the question for Dr. Ruiz."
      }
    ],
    "scanned": "Oct 12",
    "journey": [
      "Oct 12",
      "Dec 15",
      "Dec 15",
      "Day 3"
    ],
    "concerns7": [
      [
        "Fine lines",
        90
      ],
      [
        "Pigmentation",
        74
      ],
      [
        "Redness",
        71
      ],
      [
        "Texture",
        81
      ],
      [
        "Pores",
        84
      ],
      [
        "Under-eye",
        89
      ],
      [
        "Hydration",
        92
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Day 3 after her first chemical peel",
        "src": "Glowa"
      },
      {
        "t": "Worried redness means something went wrong",
        "src": "Glowa"
      },
      {
        "t": "Sensitive skin, uses fragrance-free products",
        "src": "Dr. Ruiz"
      }
    ],
    "photo": "/v2/portraits/danielle.jpg",
    "routine": {
      "am": ["Gentle fragrance-free cleanser", "Barrier repair moisturizer", "Mineral SPF 50"],
      "pm": ["Gentle fragrance-free cleanser", "Soothing moisturizer"]
    }
  },
  {
    "id": "denise",
    "name": "Denise Harper",
    "initials": "DH",
    "color": "#8A919D",
    "stage": "followup",
    "acts": [
      {
        "day": "d17",
        "stage": "followup",
        "time": "2:30 PM",
        "sort": 1430,
        "reason": null,
        "needsClinic": false
      }
    ],
    "eventLabel": null,
    "hook": "120-day lapsed win-back · replied, wants January",
    "when": "Replied yesterday",
    "first": false,
    "event": null,
    "reply": false,
    "unread": false,
    "winback": true,
    "note": "Win-back reply",
    "since": "Patient since 2025",
    "score": 79,
    "skinAge": 52,
    "ageRange": "53–57",
    "concerns": [
      [
        "Fine lines",
        58
      ],
      [
        "Dryness",
        50
      ],
      [
        "Pigmentation",
        40
      ]
    ],
    "mindful": [
      "Last visit in August, about 120 days ago",
      "Likes a familiar injector",
      "Prefers weekday afternoons"
    ],
    "opening": "Denise, it's lovely to hear from you again. How has your skin been since August?",
    "notes": "",
    "mb": {
      "title": "Last visit · Aug 19",
      "sub": "Botox · Mindbody",
      "none": false
    },
    "suggest": [
      "Hi Denise! So glad to hear from you. Would a weekday afternoon in January work?",
      "Welcome back, Denise. Want me to share a few afternoon times with Dr. Ruiz?"
    ],
    "thread": [
      {
        "day": "Yesterday"
      },
      {
        "from": "glowa",
        "text": "Hi Denise! It's been a few months since your last visit with Elena. Would you like help finding a time that suits you?",
        "time": "11:00 AM"
      },
      {
        "from": "patient",
        "text": "Oh I'd love to come back! January would be best for me.",
        "time": "2:30 PM"
      },
      {
        "from": "glowa",
        "text": "Wonderful! I'll share a few weekday afternoon times in January.",
        "time": "2:31 PM"
      }
    ],
    "timeline": [
      {
        "k": "consult",
        "t": "Last Botox visit",
        "w": "Aug 19",
        "b": "Booked in Mindbody."
      },
      {
        "k": "checkin",
        "t": "120-day win-back note sent",
        "w": "Yesterday · 11:00 AM",
        "b": "Warm, no-pressure note from Glowa."
      },
      {
        "k": "chat",
        "t": "Replied, wants January",
        "w": "Yesterday · 2:30 PM",
        "b": "Open to returning.",
        "q": "“Oh I'd love to come back!”"
      }
    ],
    "routine": {
      "am": [
        "Gentle cream cleanser",
        "Vitamin C serum",
        "Rich moisturizer",
        "SPF 50"
      ],
      "pm": [
        "Cream cleanser",
        "Peptide serum",
        "Night cream"
      ]
    },
    "scanned": "Aug 19",
    "journey": [
      "Aug 19",
      "Yesterday",
      "Aug 19",
      "Yesterday"
    ],
    "concerns7": [
      [
        "Fine lines",
        68
      ],
      [
        "Pigmentation",
        80
      ],
      [
        "Redness",
        88
      ],
      [
        "Texture",
        82
      ],
      [
        "Pores",
        85
      ],
      [
        "Under-eye",
        76
      ],
      [
        "Hydration",
        74
      ]
    ],
    "mindfulSrc": [
      {
        "t": "Last visit in August, about 120 days ago",
        "src": "Glowa"
      },
      {
        "t": "Likes a familiar injector",
        "src": "Glowa"
      },
      {
        "t": "Prefers weekday afternoons",
        "src": "Glowa"
      }
    ],
    "photo": "/v2/portraits/denise.jpg"
  }
];
