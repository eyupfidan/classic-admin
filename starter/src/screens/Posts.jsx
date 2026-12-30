import { useEffect, useState } from 'react';
import { Badge, Button, FilterLinks, formatDate, ListTable, Notice, PageHeader, SearchBox, Skeleton, useConfirm, useToast } from 'classic-admin';
import * as api from '../api.js';
import { go } from '../router.js';

export function Posts() {
  const toast = useToast();
  const confirm = useConfirm();
  const [posts, setPosts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  useEffect(() => {
    api.listPosts().then(setPosts, () => setFailed(true));
  }, []);

  const remove = async (ids) => {
    const yes = await confirm({
      title: ids.length === 1 ? 'Delete this post?' : `Delete ${ids.length} posts?`,
      text: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!yes) return;
    try {
      await api.deletePosts(ids);
      setPosts((list) => list.filter((post) => !ids.includes(post.id)));
      toast('Deleted.');
    } catch {
      toast('Could not delete. Try again.', { type: 'error' });
    }
  };

  const by = (status) => (posts ?? []).filter((post) => status === 'all' || post.status === status);
  const rows = by(filter).filter((post) => post.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeader title="Posts" actions={<Button onClick={() => go('posts/new')}>Add New Post</Button>} />
      {failed && <Notice type="error">Could not load the posts. Reload the page to try again.</Notice>}
      {!posts && !failed && <Skeleton lines={6} />}
      {posts && (
        <>
          <FilterLinks
            value={filter}
            onChange={setFilter}
            items={[
              { id: 'all', label: 'All', count: by('all').length },
              { id: 'published', label: 'Published', count: by('published').length },
              { id: 'draft', label: 'Drafts', count: by('draft').length },
            ]}
          />
          <ListTable
            label="Posts"
            rows={rows}
            pageSize={20}
            defaultSort={{ key: 'date', dir: 'desc' }}
            toolbar={<SearchBox onSearch={setQuery} />}
            columns={[
              {
                key: 'title',
                label: 'Title',
                width: '45%',
                sortable: true,
                render: (post) => (
                  <Button variant="link" className="cl-row-title" onClick={() => go(`posts/${post.id}`)}>
                    {post.title}
                  </Button>
                ),
              },
              { key: 'categories', label: 'Categories', render: (post) => post.categories.join(', ') || '—' },
              { key: 'status', label: 'Status', render: (post) => (post.status === 'published' ? <Badge type="success">Published</Badge> : <Badge>Draft</Badge>) },
              { key: 'date', label: 'Date', sortable: true, render: (post) => formatDate(post.date, 'en') },
            ]}
            rowActions={(post) => [
              { label: 'Edit', onClick: () => go(`posts/${post.id}`) },
              { label: 'Delete', danger: true, onClick: () => remove([post.id]) },
            ]}
            bulkActions={[{ value: 'delete', label: 'Delete' }]}
            onBulkAction={(action, ids) => remove(ids)}
          />
        </>
      )}
    </>
  );
}
