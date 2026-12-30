import { useState } from 'react';
import { Button, Field, PageHeader, SettingsTable, TextInput, useToast } from 'classic-admin';
import * as api from '../api.js';

export function Settings({ settings, onSave }) {
  const toast = useToast();
  const [form, setForm] = useState(settings);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return setError('Enter a site title.');
    setError(null);
    setBusy(true);
    try {
      onSave(await api.saveSettings({ ...form, title: form.title.trim() }));
      toast('Settings saved.', { type: 'success' });
    } catch {
      toast('Could not save. Try again.', { type: 'error' });
    }
    setBusy(false);
  };
  return (
    <>
      <PageHeader title="General Settings" />
      <form onSubmit={submit} noValidate>
        <SettingsTable>
          <Field label="Site Title" required error={error}>
            <TextInput value={form.title} onChange={(title) => setForm({ ...form, title })} />
          </Field>
          <Field label="Tagline" help="In a few words, explain what this site is about.">
            <TextInput value={form.tagline} onChange={(tagline) => setForm({ ...form, tagline })} />
          </Field>
        </SettingsTable>
        <Button type="submit" variant="primary" busy={busy} style={{ marginTop: 14 }}>
          Save Changes
        </Button>
      </form>
    </>
  );
}
