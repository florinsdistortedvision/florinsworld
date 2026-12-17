FLORIN'S WORLD — NEWS PAGE

Posts are loaded from this file:
    news/posts.txt

Add a post using this format:

TITLE=Your announcement title
TAGS=Hora update,Version 1.0.1
DATE=2026-12-11
CONTENT=The first paragraph of your announcement.

The CONTENT value continues until the next line containing:
    ---POST---

FORMATTING INSIDE CONTENT

Use Markdown-style syntax:

  **bold text**       Bold emphasis
  *italic text*       Italic emphasis
  `inline code`       Inline code formatting
  ~~removed text~~    Strikethrough

  ## Section heading  Heading level 2
  ### Subheading      Heading level 3
  #### Small heading  Heading level 4

  - First bullet     Unordered list
  - Second bullet

  1. First step      Numbered list
  2. Second step

  ---                Horizontal divider

Bullet and numbered lists can contain blank lines between items; they remain
one list. Use a blank line to separate normal paragraphs. Lines that wrap in
your text editor are joined into the same paragraph when displayed.

Formatting is intentionally lightweight: HTML is not interpreted, and nested
inline formatting is not supported. Text is rendered as text, not executable
markup.

POST FIELDS

TITLE, TAGS and CONTENT are required. DATE is optional and should use YYYY-MM-DD.
Tags are separated by commas. Avoid commas inside a single tag because commas
are used as the separator.

The page builds its topic filter pills and post list from the tags in this file.
Multiple selected tags use OR matching: a post appears when it has at least one
selected tag. Select a tag again to turn it off, or choose All posts to clear
every filter.

The first post in posts.txt is the first item in the archive. Previous and Next
navigate through the currently visible posts. A post can be opened directly with
its URL hash, for example news.html#your-announcement-title.

The page fetches posts.txt at runtime, so it must be served over HTTP/HTTPS rather
than opened directly as a file in a browser.
