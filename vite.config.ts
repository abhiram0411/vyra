import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {localServer} from './server/local'
export default defineConfig({
 plugins:[react(),tailwind(),{name:'private-development',configureServer(server){
 if(!process.env.VITE_SUPABASE_URL||process.env.VYRA_DB)server.middlewares.use('/api/local',localServer())
 }}],
 server:{allowedHosts:['792d4917825881919ad9bb0447c103d8--3000--preview.chatgpt.site'],fs:{deny:['.env','.env.*','**/.env*','**/*.{crt,pem,sqlite,sqlite*}','**/.git/**','**/.local/**','**/server/**']}},
 build:{target:'es2022'}
})
