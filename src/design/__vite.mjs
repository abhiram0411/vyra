import {createServer} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
const server=await createServer({configFile:false,plugins:[react(),tailwindcss()],server:{port:4712}})
await server.listen()
server.printUrls()
