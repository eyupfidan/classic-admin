import { useEffect, useState } from 'react';
import { FileDrop, MediaGrid, Modal, Notice, PageHeader, useToast } from 'classic-admin';
import * as api from '../api.js';

export function Media() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(null);
  useEffect(() => {
    api.listMedia().then(setItems, () => setFailed(true));
  }, []);
  return (
    <>
      <PageHeader title="Media Library" />
      {failed && <Notice type="error">Could not load the images. Reload the page to try again.</Notice>}
      <FileDrop
        accept="image/*"
        maxSize={1_000_000}
        style={{ marginBottom: 16 }}
        onFiles={(files) => api.uploadMedia(files).then(setItems, () => toast('Could not upload. Try a smaller image.', { type: 'error' }))}
      />
      <MediaGrid items={items} onOpen={setShown} />
      <Modal open={Boolean(shown)} onClose={() => setShown(null)} title={shown?.title}>
        <img src={shown?.src} alt={shown?.alt} style={{ display: 'block', width: '100%' }} />
      </Modal>
    </>
  );
}
