
import mongoose from 'mongoose'
import dns from 'node:dns'

dns.setServers(['8.8.8.8', '8.8.4.4'])

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI)

    console.log('\n========== DATABASE STATUS ==========')
    console.log('✅ MongoDB Atlas: Connected')
    console.log(`Database: ${connection.connection.name}`)
    console.log(`Host: ${connection.connection.host}`)
    console.log(`Connection Status: ${connection.connection.readyState}`)
    console.log('=====================================\n')
  } catch (error) {
    console.error('\n❌ MongoDB Atlas Connection Failed!')
    console.error(error.message)
    process.exit(1)
  }
}

export default connectDB
 