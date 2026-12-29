# Danny Rose — Growth Partner

Mobile-first portfolio landing page for cold outreach. Prospects open it from email, watch the work, and book a free 10-minute strategy session.

## Update featured work, views, and stats

Edit only [`data/content.js`](data/content.js).

- Reorder `featuredGroups` or the items inside a group to change the layout.
- Keep the first group as the main featured set. Add later work to an existing group or create a new labeled group.
- Add a reel with a canonical `https://www.instagram.com/reel/.../` or `/p/.../` URL.
- Leave `views` as `null` to hide the badge. Set a real count when you have one.
- Change `heroReel.permalink` to choose the reel that leads the page. The current reel is a placeholder and every visual theme uses this same field.
- Leave `testimonials` empty until real quotes arrive. The section stays hidden while the array is empty. Do not invent testimonials.

## Local preview

```bash
npm run build
npm run dev
```

Then open http://127.0.0.1:4173

## Visual directions

The default page is the Bold Creator look: black, electric lime, and oversized type.

The earlier directions stay available for reference. They are not linked on the page:

- `/?theme=cinematic` or `/?theme=a`
- `/?theme=editorial` or `/?theme=b`
- `/?theme=creator` or `/?theme=c`
- `/?theme=minimal` or `/?theme=d`
- `/variants/` lists the same reference links
