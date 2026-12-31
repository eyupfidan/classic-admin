# Changelog

## 0.3.0 – 2026-12-30

The remaining screens of the classic admin: 93 components in total.

### New

- **Lists:** quick edit and bulk edit inside `ListTable`, highlighted rows, and notices under a row
- **Dashboard:** `BoxBoard`, boxes that people drag, fold and hide
- **Images:** `ImageEditor` to crop, rotate, flip and scale; `GalleryPicker`; `AttachmentDetails`
- **Writing:** `RevisionCompare`, `useAutosave()` with `AutosaveStatus`, `PostLockDialog`, "Read more" lines and page breaks in `ClassicEditor`
- **Site:** `WidgetAreas`, `Customizer` with a live preview, `CodeEditor`, `SiteHealth`
- **Help:** `Tour` introduces a screen step by step
- **For your site:** `splitContent()` returns the teaser and the pages of a post, `galleryHTML()` builds a gallery

### Fixed

- `PublishBox` no longer shows "Published on: immediately" for a published post without a date
- Text typed after a horizontal line in the editor is a paragraph again

The whole library is now 54 KB of JavaScript, gzipped. Bundlers leave out what you do not use.

## 0.2.0 – 2026-12-30

- `LoginScreen` with a password reset step
- TypeScript types for every component
- [Starter project](starter): a small CMS panel with all data access in one file
- Sample panel: comments, menus, users and logging out

## 0.1.0 – 2026-12-30

First release: 79 components, 9 color schemes, English and Turkish.
