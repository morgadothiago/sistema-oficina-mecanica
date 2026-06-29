import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { registroService } from './registro.service'

const validarDTO = z.object({ cpfCnpj: z.string().min(11, 'CPF ou CNPJ inválido') })

export const registroController = {
  async validarCpfCnpj(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = validarDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ valido: false, erro: 'Dados inválidos' })
      const resultado = await registroService.validarCpfCnpj(parse.data.cpfCnpj)
      res.json(resultado)
    } catch (e) { next(e) }
  },
}
