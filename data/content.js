/**
 * Danny Rose portfolio content
 * ----------------------------
 * Edit ONLY this file to update featured work, view counts, stats,
 * case cards, the hero reel, and testimonials.
 *
 * Featured videos
 * - `featuredGroups` controls the work section. Reorder groups or items to
 *   change what visitors see first.
 * - Keep the first group as the main featured set.
 * - Add a new reel by copying an object and filling in `permalink`.
 * - `permalink` must be a canonical Instagram URL:
 *     https://www.instagram.com/reel/SHORTCODE/
 *     or https://www.instagram.com/p/SHORTCODE/
 * - `views`: leave null to hide the badge. Set a string like "1.2M" when you
 *   have a real count. Never invent a number.
 *
 * Hero reel
 * - `heroReel.permalink` is the large playable reel near the top.
 * - The current reel is a placeholder. Swap the permalink when Danny sends
 *   the video that should lead the page.
 * - Use a reel that Instagram allows to embed. The default Bold Creator page
 *   and the reference themes all read this same field.
 *
 * Stats
 * - Change labels or values here. Do not add figures that are not confirmed.
 *
 * Case cards
 * - Keep problem / action / result tied to confirmed facts only.
 *
 * Testimonials
 * - Leave `testimonials` empty until Danny sends real quotes.
 * - The page hides the section while the array is empty.
 * - Do not invent names, quotes, or photos.
 *
 * Example entry shape (commented on purpose — not rendered):
 * {
 *   name: "Client name",
 *   role: "What they do",
 *   quote: "Their words, unedited.",
 *   photo: "photos/client.jpg" // optional path, or omit
 * }
 */
window.SITE_CONTENT = {
  offer: {
    cta: "Book a free 10-min strategy session",
    ctaShort: "Free strategy call",
    ctaHeaderShort: "Free session",
    reassurance: "Quick call. Pick my brain. Leave with a game plan.",
    mailto:
      "mailto:danny@waxxbrandz.com?subject=Free%20strategy%20session&body=Hi%20Danny%2C%20I%27d%20like%20to%20book%20a%20free%2010-minute%20strategy%20session.",
  },

  heroReel: {
    permalink: "https://www.instagram.com/reel/Dhgok6UzNsk/",
    label: "Recent client reel. Press play.",
  },

  stats: [
    {
      value: "100M+",
      label: "Views generated",
    },
    {
      value: "4+",
      label: "Years creating",
    },
    {
      value: null,
      label: "Clients",
      categories: [
        "Restaurants",
        "Personal brands",
        "Entrepreneurs",
        "Coaches",
        "Cannabis",
      ],
    },
  ],

  cases: [
    {
      title: "Personal brands and entrepreneurs",
      problem:
        "The owner needs to become the face of the brand, not just post another clip.",
      action:
        "Danny builds the strategy, the visuals, and the aesthetic, then shoots the video.",
      result:
        "The work is built to turn attention into leads. Watch the personal-brand reels below.",
    },
    {
      title: "WAXX Brandz",
      problem:
        "A fast-moving brand needs a clear picture and organic reach.",
      action:
        "Danny currently works with WAXX Brandz on the strategy, visuals, aesthetic, and video.",
      result:
        "He describes WAXX Brandz as one of the hottest cannabis brands in the industry, and one of his best clients.",
    },
    {
      title: "Local businesses",
      problem:
        "Restaurants, coaches, and founders need content that brings people in.",
      action:
        "For four years he has created video for restaurants, personal brands, entrepreneurs, and life coaches.",
      result:
        "He has helped generate over 100 million views, plus organic reach and organic stardom.",
    },
  ],

  testimonials: [],

  featuredGroups: [
    {
      id: "featured",
      label: "Featured",
      items: [
        {
          permalink: "https://www.instagram.com/reel/DhWFtHevso-/",
          views: null,
        },
        {
          permalink: "https://www.instagram.com/reel/DfD8WXnMSWF/",
          views: null,
        },
        {
          permalink: "https://www.instagram.com/reel/DbUAMzqy0OA/",
          views: null,
        },
        {
          permalink: "https://www.instagram.com/reel/DecPc33TpbX/",
          views: null,
        },
        {
          // Resolved from https://www.instagram.com/share/EUEU2h6aF
          permalink: "https://www.instagram.com/reel/DhR2fsAN4zm/",
          views: null,
        },
        {
          // Resolved from https://www.instagram.com/share/GIFptp0_2
          permalink: "https://www.instagram.com/reel/DfTKjJLNxUF/",
          views: null,
        },
      ],
    },
    {
      id: "personal-brands",
      label: "Personal Brands & Entrepreneurs",
      items: [
        {
          permalink: "https://www.instagram.com/reel/Dhgok6UzNsk/",
          views: null,
        },
        {
          permalink: "https://www.instagram.com/reel/DdK-qKQBhYT/",
          views: null,
        },
        {
          permalink: "https://www.instagram.com/reel/DQccAWPAXDS/",
          views: null,
        },
        {
          permalink: "https://www.instagram.com/reel/DdC22cEoka9/",
          views: null,
        },
      ],
    },
  ],
};
