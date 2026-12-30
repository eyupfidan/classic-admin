// Everything the panel reads and saves. This version lives in the browser and accepts any login.
// Replace the functions with calls to your backend before real use; see README.md.

const KEY = 'my-admin';
const initial = {
  user: null,
  settings: { title: 'My Site', tagline: 'Just another classic site' },
  categories: ['News', 'Notes'],
  media: [],
  posts: [
    {
      id: 1,
      title: 'Hello world!',
      slug: 'hello-world',
      body: '<p>Welcome. This is your first post. Edit or delete it, then start writing!</p>',
      status: 'published',
      categories: ['News'],
      tags: [],
      image: null,
      date: new Date().toISOString(),
    },
  ],
};

const read = () => ({ ...initial, ...JSON.parse(localStorage.getItem(KEY)) });
const write = (patch) => localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));

/** The logged-in user, or null. */
export async function getUser() {
  return read().user;
}

/** Returns `{ user }`, or `{ error }` with a text for the login form. */
export async function login({ username, password, remember }) {
  const user = { name: username };
  write({ user });
  return { user };
}

export async function logout() {
  write({ user: null });
}

export async function listPosts() {
  return read().posts.toSorted((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(id) {
  return read().posts.find((post) => post.id === id) ?? null;
}

/** Creates the post when it has no id. Returns the stored post. */
export async function savePost(post) {
  const { posts } = read();
  const stored = { ...post, id: post.id ?? Date.now(), date: post.date ?? new Date().toISOString() };
  write({ posts: post.id ? posts.map((p) => (p.id === post.id ? stored : p)) : [...posts, stored] });
  return stored;
}

export async function deletePosts(ids) {
  write({ posts: read().posts.filter((post) => !ids.includes(post.id)) });
}

export async function listCategories() {
  return read().categories;
}

export async function addCategory(name) {
  const categories = [...new Set([...read().categories, name])];
  write({ categories });
  return categories;
}

export async function listMedia() {
  return read().media;
}

/** Stores the files and returns the new list. A real backend would save them and return addresses. */
export async function uploadMedia(files) {
  const added = await Promise.all(
    files.map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ id: crypto.randomUUID(), src: reader.result, title: file.name, alt: '' });
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        }),
    ),
  );
  const media = [...read().media, ...added];
  write({ media });
  return media;
}

export async function getSettings() {
  return read().settings;
}

export async function saveSettings(settings) {
  write({ settings });
  return settings;
}
