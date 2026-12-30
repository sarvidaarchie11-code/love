/**
 * ============================================================
 *  MONTHSARY CARD CONFIG (edit here, or click "Customize" in app)
 * ============================================================
 *  Tanan nga text, dates, songs, captions, ug letter diri ra nimo
 *  ma-edit. Pwede pud i-edit directly sa browser gamit ang
 *  Customize button sa ubos sa card!
 */

window.DEFAULT_CARD_DATA = {
  // Basic info
  partnerName: "Analex",
  senderName: "Archie",
  monthsaryLabel: "Happy Monthsary",
  startDate: "2023-07-31", // July 31, 2023 (celebrating every 31st!)
  monthsaryDay: 31,
  coverNote: "since July 31, 2023 · a little gift for you, lovelove",
  hubSubtitle: "every 31st, still you",

  // Spotify Love Songs (verified Spotify Track IDs)
  // Default song plays on the Letter page.
  defaultTrackId: "4Rlbzn3nj9XJMZTijQUXMs",
  tracks: [
    {
      id: "4Rlbzn3nj9XJMZTijQUXMs",
      title: "Palagi",
      artist: "TJ Monterde",
      note: "Our constant song, still you every day."
    },
    {
      id: "1lORkxEMmsCZqhoxcmk3A3",
      title: "Nothing",
      artist: "Bruno Major",
      note: "For the quiet nights when it's just the two of us."
    },
    {
      id: "1zKhSZAKkXGv4iQ63m2G2p",
      title: "Best Part",
      artist: "Daniel Caesar ft. H.E.R.",
      note: "Because you're always the best part of my day."
    }
  ],

  // Wrapped / Recap Stats
  wrapped: {
    subtitle: "a little recap of us",
    coreMemory: "Every chill date where we just talked for hours without checking the time.",
    ourPhrase: "“Have you eaten yet, lovelove?”",
    comfortHabit: "Late-night talks and sharing songs",
    soundtrackTitle: "OUR TOP THREE SOUNDTRACK"
  },

  // Highlights Photo Carousel
  highlights: {
    subtitle: "some of my favorite photos of us",
    slides: [
      {
        image: "photos/pic1.jpg",
        tag: "01 · FAVORITE SMILE",
        caption: "Still my favorite smile, lovelove. One look at you and my whole day feels better.",
        art: "polaroid"
      },
      {
        image: "photos/pic2.jpg",
        tag: "02 · BEACH HANGOUT",
        caption: "Nothing fancy, just us hanging out and having the best time together.",
        art: "bouquet"
      },
      {
        image: "photos/pic3.jpg",
        tag: "03 · EVEN WHEN YOU POUT",
        caption: "Even when you're making this face, you're still the cutest person to me.",
        art: "coffee"
      },
      {
        image: "photos/pic4.jpg",
        tag: "04 · STILL YOU",
        caption: "Since July 31, 2023 and counting. So many more dates and 31sts to go.",
        art: "sunset"
      }
    ]
  },

  // Bucket List (interactive checkboxes saved on the viewer's device)
  bucketList: {
    subtitle: "little goals I want to do with you",
    items: [
      { id: "b1", text: "Have a picnic with homemade food" },
      { id: "b2", text: "Take a spontaneous weekend beach trip" },
      { id: "b3", text: "Cook dinner together from scratch" },
      { id: "b4", text: "Recreate our first date" },
      { id: "b5", text: "Thrift outfits for each other" },
      { id: "b6", text: "Go on a late-night drive with our playlist" },
      { id: "b7", text: "Coffee hopping at new cafes" },
      { id: "b8", text: "Take way too many photobooth strips" },
      { id: "b9", text: "Watch the sunset with no phones" },
      { id: "b10", text: "Dine at a nice restaurant on our next milestone" }
    ]
  },

  // Love Letter (natural, genuine English — zero AI clichés)
  letter: {
    heading: "Happy Monthsary, Lovelove!",
    sub: "play the song while you read this",
    paragraphs: [
      "Happy monthsary, lovelove. I honestly still can't believe it's been more than three years since July 31, 2023. Out of everything that's happened between us, the good days, the hard ones, and all the little arguments we've been through, I'm just really thankful it's still you beside me every 31st.",
      "Thank you so much for always being understanding and for always choosing to be patient and humble with me, no matter how hard things get. And thank you for all the chances you've given me to keep proving to you that I won't just walk away or give up on us, no matter what tries to pull us apart. I really don't take any of that for granted.",
      "I know I'm not perfect and I still have things to work on, but I promise I'm always trying to be better for you. You mean so much to me, lovelove, more than I'm even good at saying out loud.",
      "I'm always proud of you, Analex, and I'm always going to be here for you no matter what. Here's to more 31sts, more dates, and more years with you. Happy monthsary again, lovelove. I love you so much."
    ],
    closing: "Always yours,"
  },

  // Optional share URL override (paste your live Netlify/Vercel link here)
  shareUrl: ""
};
