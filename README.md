# Danny Rose — Growth Partner

Mobile-first portfolio landing page for cold outreach. Prospects open it from email, watch the work, and book a free 10-minute strategy session.

## Update featured work, views, and stats

Edit only [`data/content.js`](data/content.js).

- Reorder the `videos` list to change the grid. Add a reel by copying an object; the layout is built to grow to about 20 videos.
- Add an Instagram reel with a canonical `https://www.instagram.com/reel/.../` or `/p/.../` URL. Add a local `poster` when you have a thumbnail.
- If Instagram will not embed a reel, replace it with a self-hosted video. If no hosted file is available, remove the item so the grid does not keep a blank tile.
- Add a self-hosted video with `src`, `poster`, and `label`. Product Showcase is the current example.
- Leave `views` as `null`. The grid does not show view counts.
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
