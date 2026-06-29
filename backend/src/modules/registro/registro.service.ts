import { prisma } from '../../lib/prisma'
import { AppError } from '../../shared/errors/AppError'

// Validação de CPF com dígitos verificadores
function validarCPF(cpf: string): boolean {
  cpf = cpf.replace(/\D/g, '')
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false
  let sum = 0
  for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i)
  let r = (sum * 10) % 11
  if (r === 10 || r === 11) r = 0
  if (r !== parseInt(cpf[9])) return false
  sum = 0
  for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i)
  r = (sum * 10) % 11
  if (r === 10 || r === 11) r = 0
  return r === parseInt(cpf[10])
}

// Validação de CNPJ com dígitos verificadores
function validarFormatoCNPJ(cnpj: string): boolean {
  cnpj = cnpj.replace(/\D/g, '')
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false
  const calc = (n: number): boolean => {
    let sum = 0, pos = n - 7
    for (let i = 0; i < n; i++) {
      sum += parseInt(cnpj[i]) * pos--
      if (pos < 2) pos = 9
    }
    const r = sum % 11 < 2 ? 0 : 11 - (sum % 11)
    return r === parseInt(cnpj[n])
  }
  return calc(12) && calc(13)
}

async function consultarCNPJ(cnpj: string) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    const res = await fetch(`https://brasilapi.com.br/api/cnpj/v2/${cnpj}`, { signal: controller.signal })
    clearTimeout(timeout)
    if (res.status === 404) return { valido: false, erro: 'CNPJ não encontrado na Receita Federal' }
    if (!res.ok) return { valido: true, tipo: 'cnpj' as const }
    const dados = await res.json() as { razao_social?: string }
    return { valido: true, tipo: 'cnpj' as const, razaoSocial: dados.razao_social }
  } catch {
    clearTimeout(timeout)
    return { valido: true, tipo: 'cnpj' as const }
  }
}

export const registroService = {
  async validarCpfCnpj(cpfCnpj: string) {
    const limpo = cpfCnpj.replace(/\D/g, '')

    if (limpo.length === 11) {
      if (!validarCPF(limpo)) throw new AppError('CPF inválido', 400)
    } else if (limpo.length === 14) {
      if (!validarFormatoCNPJ(limpo)) throw new AppError('CNPJ inválido', 400)
      const resultado = await consultarCNPJ(limpo)
      if (!resultado.valido) throw new AppError(resultado.erro ?? 'CNPJ inválido', 400)
      const duplicata = await prisma.trial.findUnique({ where: { cpfCnpj: limpo } })
      if (duplicata) throw new AppError('CPF/CNPJ já possui cadastro no sistema', 400)
      return resultado
    } else {
      throw new AppError('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos)', 400)
    }

    const duplicata = await prisma.trial.findUnique({ where: { cpfCnpj: limpo } })
    if (duplicata) throw new AppError('CPF/CNPJ já possui cadastro no sistema', 400)
    return { valido: true, tipo: 'cpf' as const }
  },
}
