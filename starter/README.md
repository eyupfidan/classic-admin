# Classic Admin starter

A small CMS panel with a login, posts, media and settings, built with [Classic Admin](https://github.com/eyupfidan/classic-admin).

```sh
npm install
npm run dev
```

It runs right away: `src/api.js` keeps everything in the browser and **lets anyone log in**. That is for trying it out only.

## Connect your backend

Change the functions in [src/api.js](src/api.js); the screens call nothing else. Each one can become a request:

```js
const request = async (path, options) => {
  const response = await fetch(`/api${path}`, { credentials: 'include', ...options });
  if (!response.ok) throw new Error(response.statusText);
  return response.status === 204 ? null : response.json();
};
const send = (path, method, body) =>
  request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const listPosts = () => request('/posts');
export const savePost = (post) => (post.id ? send(`/posts/${post.id}`, 'PUT', post) : send('/posts', 'POST', post));
```

Your backend has to check on every request who is logged in and what they may do, and clean the HTML of a post before storing it.

## Files

| File | What it does |
| --- | --- |
| `src/api.js` | All reading and saving |
| `src/App.jsx` | Login, menu and pages |
| `src/screens/` | One file per screen |
| `src/router.js` | Addresses such as `#/posts/3`; replace it with your router if you use one |

To change the language, set `locale` on `ClassicProvider` in `src/main.jsx`. The texts of the screens themselves are in the screen files.
