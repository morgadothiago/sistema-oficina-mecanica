import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { prisma } from './lib/prisma'

const supabaseAdmin = createClient(
  'https://gpzoewuxbexlpuumxbbn.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function criarUsuario(email: string, senha: string, nome: string, papel: string) {
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  })

  if (error) {
    console.error(`Erro ao criar ${email}:`, error.message)
    return
  }

  await prisma.perfil.upsert({
    where: { id: data.user.id },
    update: { nome, papel },
    create: { id: data.user.id, nome, papel },
  })

  console.log(`✓ ${papel} criado: ${email} / ${senha}`)
}

async function main() {
  await criarUsuario('admin@oficina.com', 'Admin@123', 'Administrador', 'admin')
  await criarUsuario('atendente@oficina.com', 'Atendente@123', 'Atendente', 'atendente')
  await prisma.$disconnect()
}

main()
