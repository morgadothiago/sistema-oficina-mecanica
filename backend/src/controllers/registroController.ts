import { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import type { ValidarCpfCnpjResponse, CpfCnpjTipo } from '../interfaces/trial.interface'

const schemaValidar = z.object({
  cpfCnpj: z.string().min(11, 'CPF ou CNPJ inválido'),
})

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

function validarFormatoCNPJ(cnpj: string): boolean {
  cnpj = cnpj.replace(/\D/g, '')
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false
  const calc = (n: number): boolean => {
    let sum = 0
    let pos = n - 7
    for (let i = 0; i < n; i++) {
      sum += parseInt(cnpj[i]) * pos--
      if (pos < 2) pos = 9
    }
    const r = sum % 11 < 2 ? 0 : 11 - (sum % 11)
    return r === parseInt(cnpj[n])
  }
  return calc(12) && calc(13)
}

async function consultarBrasilAPICNPJ(cnpj: string): Promise<ValidarCpfCnpjResponse> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    const res = await fetch(`https://brasilapi.com.br/api/cnpj/v2/${cnpj}`, { signal: controller.signal })
    clearTimeout(timeout)
    if (res.status === 404) return { valido: false, erro: 'CNPJ não encontrado na Receita Federal' }
    if (!res.ok) return { valido: true, tipo: 'cnpj' }
    const dados = await res.json() as { razao_social?: string }
    return { valido: true, tipo: 'cnpj', razaoSocial: dados.razao_social }
  } catch {
    clearTimeout(timeout)
    return { valido: true, tipo: 'cnpj' }
  }
}

export async function validarCpfCnpj(req: Request, res: Response) {
  const parse = schemaValidar.safeParse(req.body)
  if (!parse.success) {
    return res.status(400).json({ valido: false, erro: 'Dados inválidos' })
  }

  const cpfCnpjLimpo = parse.data.cpfCnpj.replace(/\D/g, '')
  let tipo: CpfCnpjTipo
  let resultado: ValidarCpfCnpjResponse

  if (cpfCnpjLimpo.length === 11) {
    tipo = 'cpf'
    if (!validarCPF(cpfCnpjLimpo)) {
      return res.status(400).json({ valido: false, erro: 'CPF inválido' })
    }
    resultado = { valido: true, tipo }
  } else if (cpfCnpjLimpo.length === 14) {
    tipo = 'cnpj'
    if (!validarFormatoCNPJ(cpfCnpjLimpo)) {
      return res.status(400).json({ valido: false, erro: 'CNPJ inválido' })
    }
    resultado = await consultarBrasilAPICNPJ(cpfCnpjLimpo)
    if (!resultado.valido) {
      return res.status(400).json(resultado)
    }
  } else {
    return res.status(400).json({ valido: false, erro: 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos)' })
  }

  const duplicata = await prisma.trial.findUnique({ where: { cpfCnpj: cpfCnpjLimpo } })
  if (duplicata) {
    return res.status(400).json({ valido: false, erro: 'CPF/CNPJ já possui cadastro no sistema' })
  }

  return res.json(resultado)
}
