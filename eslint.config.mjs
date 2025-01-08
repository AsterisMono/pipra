import antfu from '@antfu/eslint-config'

export default antfu({
  react: true,
  typescript: true,
  ignores: [
    '**/generated',
    'tailwind.config.ts',
  ],
}, {
  files: ['**/*.ts', '**/*.tsx'],
  rules: {
    'style/semi': ['error', 'always'],
    'react/no-forward-ref': 'off',
  },
})
