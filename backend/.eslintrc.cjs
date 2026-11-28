module.exports = {
  root: true,
  env: {
    es2021: true,
    node: true,
    mocha: true,
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: './tsconfig.eslint.json',
    tsconfigRootDir: __dirname,
  },
  plugins: ['import'],
  extends: ['airbnb-typescript/base'],
  rules: {
    quotes: ['error', 'single', { avoidEscape: true, allowTemplateLiterals: false }],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'always'],
    'space-in-parens': ['error', 'always'],
    eqeqeq: ['error', 'always', { null: 'ignore' }],
  },
};
