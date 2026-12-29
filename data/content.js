/**
 * Danny Rose portfolio content
 * ----------------------------
 * Edit ONLY this file to update featured work, view counts, and stats.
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
 * Stats
 * - Change labels or values here. Do not add figures that are not confirmed.
 */
window.SITE_CONTENT = {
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
      // Categories only — no invented totals.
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
