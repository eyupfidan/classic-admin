import { AdminBarItem, DropdownMenu, schemes, useStrings } from '../src/index.js';

/** Language and color scheme menus for the toolbar. */
export function Preferences({ lang, setLang, scheme, setScheme }) {
  const t = useStrings();
  return (
    <>
      <DropdownMenu
        placement="bottom-end"
        label="Language / Dil"
        trigger={
          <AdminBarItem icon="translation" compact aria-label="Language / Dil">
            {lang === 'tr' ? 'Türkçe' : 'English'}
          </AdminBarItem>
        }
        items={[
          { id: 'en', label: 'English', checked: lang === 'en', onSelect: () => setLang('en') },
          { id: 'tr', label: 'Türkçe', checked: lang === 'tr', onSelect: () => setLang('tr') },
        ]}
      />
      <DropdownMenu
        placement="bottom-end"
        label={t.colorScheme}
        trigger={
          <AdminBarItem icon="admin-appearance" compact aria-label={t.colorScheme}>
            {t.schemes[scheme]}
          </AdminBarItem>
        }
        items={Object.keys(schemes).map((id) => ({
          id,
          label: t.schemes[id],
          checked: id === scheme,
          onSelect: () => setScheme(id),
        }))}
      />
    </>
  );
}
