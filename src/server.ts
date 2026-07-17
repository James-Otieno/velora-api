import app from './app'

const PORT = process.env.PORT ?? 3000

app.listen(PORT, () => {
  console.log(`Velora API  →  http://localhost:${PORT}`)
  console.log(`Health      →  http://localhost:${PORT}/health`)
})
