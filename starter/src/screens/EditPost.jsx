import { useEffect, useRef, useState } from 'react';
import {
  Button,
  CategoryBox,
  ClassicEditor,
  EditorLayout,
  EmptyState,
  FeaturedImage,
  MediaPicker,
  Notice,
  PageHeader,
  Permalink,
  PostBox,
  PublishBox,
  Skeleton,
  slugify,
  TagInput,
  TitleInput,
  useConfirm,
  useToast,
} from 'classic-admin';
import * as api from '../api.js';
import { go, guard } from '../router.js';

const blank = { title: '', slug: '', body: '', status: 'draft', categories: [], tags: [], image: null };
const escape = (text) => text.replace(/[&"<>]/g, (c) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[c]);

export function EditPost({ id }) {
  const toast = useToast();
  const confirm = useConfirm();
  const editor = useRef(null);
  const [post, setPost] = useState(null);
  const [categories, setCategories] = useState([]);
  const [media, setMedia] = useState([]);
  const [state, setState] = useState('loading');
  const [picking, setPicking] = useState(null);
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([id ? api.getPost(id) : blank, api.listCategories(), api.listMedia()]).then(
      ([found, allCategories, allMedia]) => {
        setPost(found);
        setCategories(allCategories);
        setMedia(allMedia);
        setState(found ? 'ready' : 'missing');
      },
      () => setState('failed'),
    );
  }, [id]);
  // Ask before leaving with unsaved changes, both inside the panel and when the tab is closed.
  useEffect(() => {
    if (!changed) return undefined;
    const onUnload = (event) => event.preventDefault();
    window.addEventListener('beforeunload', onUnload);
    guard.ask = () => confirm({ title: 'Discard changes?', text: 'This post has unsaved changes.', confirmLabel: 'Discard', danger: true });
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      guard.ask = null;
    };
  }, [changed, confirm]);

  if (state === 'loading') return <Skeleton lines={8} />;
  if (state === 'failed') return <Notice type="error">Could not load the post. Reload the page to try again.</Notice>;
  if (state === 'missing') return <EmptyState title="Post not found" action={<Button onClick={() => go('posts')}>All Posts</Button>} />;

  const edit = (patch) => {
    setPost((old) => ({ ...old, ...patch }));
    setChanged(true);
  };
  const save = async (status) => {
    if (!post.title.trim()) {
      toast('Enter a title first.', { type: 'warning' });
      return;
    }
    setBusy(true);
    try {
      const stored = await api.savePost({ ...post, title: post.title.trim(), slug: post.slug || slugify(post.title), status });
      setPost(stored);
      setChanged(false);
      guard.ask = null;
      toast(status === 'published' ? 'Post published.' : 'Draft saved.', { type: 'success' });
      if (!post.id) go(`posts/${stored.id}`);
    } catch {
      toast('Could not save. Your text is still here; try again.', { type: 'error' });
    }
    setBusy(false);
  };

  return (
    <>
      <PageHeader title={post.id ? 'Edit Post' : 'Add New Post'} />
      <EditorLayout
        sidebar={
          <>
            <PublishBox status={post.status} onSave={save} busy={busy} />
            <PostBox title="Categories">
              <CategoryBox
                options={categories}
                value={post.categories}
                onChange={(value) => edit({ categories: value })}
                onCreate={async (name) => {
                  try {
                    setCategories(await api.addCategory(name));
                    edit({ categories: [...post.categories, name] });
                  } catch {
                    toast('Could not add the category. Try again.', { type: 'error' });
                  }
                }}
              />
            </PostBox>
            <PostBox title="Tags">
              <TagInput value={post.tags} onChange={(tags) => edit({ tags })} />
            </PostBox>
            <PostBox title="Featured image">
              <FeaturedImage image={post.image} onPick={() => setPicking('featured')} onRemove={() => edit({ image: null })} />
            </PostBox>
          </>
        }
      >
        <TitleInput value={post.title} onChange={(title) => edit({ title })} />
        {post.title && <Permalink base={`${window.location.origin}/`} slug={post.slug || slugify(post.title)} onChange={(slug) => edit({ slug })} />}
        <ClassicEditor ref={editor} value={post.body} onChange={(body) => edit({ body })} onAddMedia={() => setPicking('content')} />
      </EditorLayout>
      <MediaPicker
        open={Boolean(picking)}
        onClose={() => setPicking(null)}
        items={media}
        maxSize={1_000_000}
        onUpload={(files) => api.uploadMedia(files).then(setMedia, () => toast('Could not upload. Try a smaller image.', { type: 'error' }))}
        onSelect={(file) => {
          if (picking === 'featured') edit({ image: { src: file.src, alt: file.alt } });
          else editor.current.insertHTML(`<img src="${escape(file.src)}" alt="${escape(file.alt)}">`);
        }}
      />
    </>
  );
}
