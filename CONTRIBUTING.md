# Contributing

```sh
npm install
npm run dev    # showcase with live reload
npm test
```

## Add a language

1. Copy `src/locales/en.js` to `src/locales/<code>.js` and translate the values. Set `code`, and `dir: 'rtl'` for right-to-left languages.
2. Register it in `src/locales/index.js`.
3. Copy the two key checks for Turkish in `test/library.test.jsx`, so a missing text fails the tests.

## Add a component

- Keep the WordPress look: 1px borders, square boxes, 3px corners on controls, colors only from `src/styles/tokens.css`.
- `onChange` passes the value first. Support both `value` and `defaultValue`.
- Every visible text comes from the locale files. It has to work with the keyboard and in right-to-left layouts.
- Describe the props in a JSDoc block above the function. The showcase tables and the TypeScript types are built from it; `npm run build` fails when a prop is missing or its type is unknown to `scripts/build-types.js`.
- Export it in `src/index.js`, then add an example in `demo/examples` and an entry in `demo/catalog.js`.
