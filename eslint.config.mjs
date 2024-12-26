import antfu from '@antfu/eslint-config'

export default antfu({
  react: true,
  typescript: true,
  ignores: [
    '**/generated',
    'tailwind.config.ts',
  ],
}, {
  files: ['**/*.ts'],
  rules: {
    'style/semi': ['error', 'always'],
  },
})
