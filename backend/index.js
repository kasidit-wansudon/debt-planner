// The server that kept accounts and debts is retired: it stored passwords as plain text and gave
// every user's data to anyone who asked. This answer replaces it wherever it is still deployed.
import { createServer } from 'node:http'
import process from 'node:process'

createServer((req, res) => {
  res.writeHead(410, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ error: 'This service is retired. The planner now works in the browser only.' }))
}).listen(process.env.PORT || 3000)
