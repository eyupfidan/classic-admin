import { useEffect, useState } from 'react';
import { Button, Card, CardGrid, GlanceList, Notice, PageHeader, Skeleton } from 'classic-admin';
import * as api from '../api.js';
import { go } from '../router.js';

export function Dashboard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    Promise.all([api.listPosts(), api.listMedia()]).then(
      ([posts, media]) => setData({ posts, media }),
      () => setFailed(true),
    );
  }, []);

  return (
    <>
      <PageHeader title="Dashboard" />
      {failed && <Notice type="error">Could not load the dashboard. Reload the page to try again.</Notice>}
      {!data && !failed && <Skeleton lines={4} />}
      {data && (
        <CardGrid>
          <Card title="At a Glance">
            <GlanceList
              items={[
                { icon: 'admin-post', label: `${data.posts.length} ${data.posts.length === 1 ? 'Post' : 'Posts'}`, onClick: () => go('posts') },
                { icon: 'admin-media', label: `${data.media.length} ${data.media.length === 1 ? 'Image' : 'Images'}`, onClick: () => go('media') },
              ]}
            />
          </Card>
          <Card title="Recent Posts">
            {data.posts.slice(0, 5).map((post) => (
              <p key={post.id} style={{ marginBottom: 8 }}>
                <Button variant="link" onClick={() => go(`posts/${post.id}`)}>
                  {post.title}
                </Button>
              </p>
            ))}
            {!data.posts.length && <Button onClick={() => go('posts/new')}>Write your first post</Button>}
          </Card>
        </CardGrid>
      )}
    </>
  );
}
