// eslint.config.js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['src/**/*.{ts,tsx}'],                 // <-- src로 한정
    languageOptions: {
      parser: tseslint.parser,                    // <-- parser 명시
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: { ...globals.browser },
      parserOptions: {
        project: ['./tsconfig.eslint.json'],      // <-- ESLint가 볼 tsconfig
        tsconfigRootDir: import.meta.dirname,     // <-- config 파일 기준 디렉토리
      },
    },
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked, // <-- 타입 인식 ruleset
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
  },

  // (선택) src 밖의 *.ts, *.tsx 는 "비타입" 린트로만 처리
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['src/**/*'], // 위 블록에서 이미 처리했음
    languageOptions: {
      parser: tseslint.parser,
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended, // 비타입 린트
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
  },
])
