import { useState } from 'react';
import { Avatar, Button, Field, FilterLinks, ListTable, Modal, Select, TextInput, useConfirm, useStrings, useToast } from '../../src/index.js';
import { useL } from '../i18n.js';

const ME = 1;

function UserForm({ user, users, roles, onSave, onClose }) {
  const L = useL();
  const t = useStrings();
  const [form, setForm] = useState(user);
  const [errors, setErrors] = useState({});
  const field = (key) => ({ value: form[key], onChange: (value) => setForm({ ...form, [key]: value }) });
  const submit = (e) => {
    e.preventDefault();
    const next = { ...form, name: form.name.trim(), email: form.email.trim() };
    const found = {};
    if (!next.name) found.name = L('Enter a name.', 'Bir ad yazın.');
    if (!/^\S+@\S+\.\S+$/.test(next.email)) found.email = L('Enter a valid email address.', 'Geçerli bir e-posta adresi yazın.');
    else if (users.some((u) => u.id !== next.id && u.email.toLowerCase() === next.email.toLowerCase())) {
      found.email = L('Another user has this address.', 'Bu adres başka bir kullanıcıda.');
    }
    setErrors(found);
    if (!Object.keys(found).length) onSave(next);
  };
  return (
    <Modal
      open
      size="small"
      onClose={onClose}
      title={user.id ? L('Edit User', 'Kullanıcıyı düzenle') : L('Add New User', 'Yeni kullanıcı ekle')}
      footer={
        <>
          <Button onClick={onClose}>{t.cancel}</Button>
          <Button type="submit" form="user-form" variant="primary">
            {user.id ? t.update : t.add}
          </Button>
        </>
      }
    >
      <form id="user-form" className="demo-stack" style={{ justifyItems: 'stretch' }} onSubmit={submit} noValidate>
        <Field label={L('Name', 'Ad')} required error={errors.name}>
          <TextInput width="full" maxLength={50} data-autofocus {...field('name')} />
        </Field>
        <Field label={L('Email', 'E-posta')} required error={errors.email}>
          <TextInput width="full" type="email" {...field('email')} />
        </Field>
        <Field label={L('Role', 'Rol')} help={user.id === ME ? L('You cannot change your own role.', 'Kendi rolünüzü değiştiremezsiniz.') : undefined}>
          <Select disabled={user.id === ME} options={roles} {...field('role')} />
        </Field>
      </form>
    </Modal>
  );
}

export function Users({ db, save, editing, setEditing }) {
  const L = useL();
  const t = useStrings();
  const toast = useToast();
  const confirm = useConfirm();
  const [filter, setFilter] = useState('all');
  const roles = [
    { value: 'admin', label: L('Administrator', 'Yönetici') },
    { value: 'editor', label: L('Editor', 'Editör') },
    { value: 'author', label: L('Author', 'Yazar') },
  ];
  // The first user is the author name from the settings screen.
  const users = db.users.map((user) => (user.id === ME ? { ...user, name: db.author } : user));
  const store = (user) => {
    const next = user.id ? db.users.map((u) => (u.id === user.id ? user : u)) : [...db.users, { ...user, id: Date.now() }];
    if (!save({ ...db, users: next, author: user.id === ME ? user.name : db.author })) return;
    setEditing(null);
    toast(user.id ? L('User updated.', 'Kullanıcı güncellendi.') : L('User added.', 'Kullanıcı eklendi.'), { type: 'success' });
  };
  const remove = async (user) => {
    const yes = await confirm({
      title: L(`Delete ${user.name}?`, `${user.name} silinsin mi?`),
      text: L('This person will no longer be able to log in.', 'Bu kişi artık giriş yapamaz.'),
      confirmLabel: L('Delete', 'Sil'),
      danger: true,
    });
    if (yes && save({ ...db, users: db.users.filter((u) => u.id !== user.id) })) toast(L('User deleted.', 'Kullanıcı silindi.'));
  };
  return (
    <>
      <div className="panel-tools">
        <FilterLinks
          value={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: L('All', 'Tümü'), count: users.length },
            ...roles.map((role) => ({ id: role.value, label: role.label, count: users.filter((u) => u.role === role.value).length })),
          ]}
        />
      </div>
      <ListTable
        key={filter}
        label={L('Users', 'Kullanıcılar')}
        rows={users.filter((u) => filter === 'all' || u.role === filter)}
        pageSize={20}
        columns={[
          {
            key: 'name',
            label: L('Name', 'Ad'),
            sortable: true,
            width: '40%',
            render: (user) => (
              <span className="panel-user">
                <Avatar name={user.name} size={32} />
                <Button variant="link" className="cl-row-title" onClick={() => setEditing(user)}>
                  {user.name}
                </Button>
              </span>
            ),
          },
          { key: 'email', label: L('Email', 'E-posta'), sortable: true },
          { key: 'role', label: L('Role', 'Rol'), sortable: true, render: (user) => roles.find((r) => r.value === user.role)?.label },
        ]}
        rowActions={(user) => [
          { label: t.edit, onClick: () => setEditing(user) },
          ...(user.id === ME ? [] : [{ label: L('Delete', 'Sil'), danger: true, onClick: () => remove(user) }]),
        ]}
      />
      {editing && <UserForm key={editing.id} user={editing} users={users} roles={roles} onSave={store} onClose={() => setEditing(null)} />}
    </>
  );
}
