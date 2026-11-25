
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import connectDB from './config/db.js'

dotenv.config()

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

app.use(express.json())

const startServer = async () => {
  try {
    await connectDB()

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log('========== SERVER STATUS ==========')
      console.log('✅ NEXCORE Server: Running')
      console.log(`🌐 Local URL: http://localhost:${PORT}`)
      console.log(`🔌 Port: ${PORT}`)
      console.log(`⚙️ Environment: ${process.env.NODE_ENV || 'development'}`)
      console.log('===================================\n')
    })
  } catch (error) {
    console.error('❌ Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
