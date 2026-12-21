const current = process.versions.node
const [major, minor] = current.split('.').map(Number)
const supported =
  (major === 20 && minor >= 19) || major > 22 || (major === 22 && minor >= 12)

if (!supported) {
  console.error(`この管理画面は Node.js ${current} では起動できません。`)
  console.error('Vite 8 は Node.js 20.19 以上、または 22.12 以上が必要です。')
  console.error('Node.js を入れ直したあと、admin で依存関係を入れ直してください。')
  console.error('')
  console.error('Windows:')
  console.error('  1. https://nodejs.org/ から 22 LTS を入れる')
  console.error('  2. 新しいターミナルで node -v を確認する')
  console.error('  3. cd admin')
  console.error('  4. Remove-Item -Recurse -Force node_modules')
  console.error('  5. npm install')
  console.error('  6. npm run dev')
  process.exit(1)
}
