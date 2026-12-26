import { randomBytes, scryptSync } from 'node:crypto'
import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { Client } from 'pg'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'

const db = new Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
try {
  const existing = (await db.query('SELECT id FROM "AdminAccount" WHERE id = 1')).rowCount
  if (process.argv.includes('--import')) {
    if (existing) throw new Error('Already configured. Import cancelled.')
    const { salt, hash } = JSON.parse(readFileSync(new URL('../.admin.local.json', import.meta.url), 'utf8'))
    if (!/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{64}$/.test(hash)) throw new Error('Invalid credentials file.')
    await save(salt, hash, false)
  } else {
    if (existing && !process.argv.includes('--replace')) throw new Error('Already configured. Use --replace for recovery.')
    await setup(Boolean(existing))
  }
} finally {
  await db.end()
}

async function save(salt, hash, replace) {
  const sql = replace
    ? 'UPDATE "AdminAccount" SET salt = $1, hash = $2 WHERE id = 1'
    : 'INSERT INTO "AdminAccount" (salt, hash, username) VALUES ($1, $2, $3)'
  await db.query(sql, replace ? [salt, hash] : [salt, hash, 'admin'])
  console.log('Saved. Restart the API after recovery.')
}

async function setup(replace) {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal.')
  const rl = createInterface({
    input: process.stdin,
    output: new Writable({ write(_chunk, _encoding, done) { done() } }),
    terminal: true,
    historySize: 0,
  })
  try {
    console.log('Tablobargh | local account - use a unique password (15-128 characters). Input is hidden.')
    process.stdout.write('New password: ')
    const password = await rl.question('')
    process.stdout.write('\nRepeat password: ')
    const repeat = await rl.question('')
    if (password !== repeat || password.trim().length < 15 || password.length > 128) {
      throw new Error('Passwords must match and be 15-128 characters long.')
    }
    const salt = randomBytes(16)
    const hash = scryptSync(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2 })
    await save(salt.toString('hex'), hash.toString('hex'), replace)
  } finally {
    rl.close()
  }
}
