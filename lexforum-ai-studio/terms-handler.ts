import admin from 'firebase-admin';
import type { Application, Request, Response } from 'express';

/** Versões aceitas: números separados por ponto (ex.: "1.2"). */
const VERSAO_VALIDA = /^\d{1,3}(\.\d{1,3}){0,2}$/;
const ORIGENS = ['web', 'ios'] as const;
type Origem = (typeof ORIGENS)[number];

export type VerificarToken = (token: string) => Promise<{ uid: string; email?: string }>;

/**
 * Registro do aceite dos Termos de Uso.
 *
 * As regras do Firestore não deixam o cliente alterar users/{uid} (update: false),
 * então o aceite passa pelo servidor (Admin SDK), como os pagamentos:
 *  - users/{uid}: termosAceitosEm (hora do servidor) e termosVersao, como o site já tentava gravar;
 *  - termsAcceptances/{id}: um registro por aceite, com uid, e-mail, versão, origem e hora,
 *    para consulta posterior. Sem leitura nem escrita pelo cliente (regra padrão: negar).
 */
export function registerTermsRoutes(
  app: Application,
  adminDb: admin.firestore.Firestore,
  verificarToken: VerificarToken = (t) => admin.auth().verifyIdToken(t),
  agora: () => admin.firestore.FieldValue = () => admin.firestore.FieldValue.serverTimestamp(),
): void {
  app.post('/api/terms/accept', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    let uid: string;
    let email: string | null;
    try {
      const decoded = await verificarToken(authHeader.split('Bearer ')[1]);
      uid = decoded.uid;
      email = decoded.email ?? null;
    } catch {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const versao = req.body?.versao;
    const origem: Origem = ORIGENS.includes(req.body?.origem) ? req.body.origem : 'web';
    if (typeof versao !== 'string' || !VERSAO_VALIDA.test(versao)) {
      res.status(400).json({ error: 'versao inválida' });
      return;
    }

    try {
      const batch = adminDb.batch();
      batch.set(
        adminDb.collection('users').doc(uid),
        { termosAceitosEm: agora(), termosVersao: versao },
        { merge: true },
      );
      batch.set(adminDb.collection('termsAcceptances').doc(), {
        uid,
        email,
        versao,
        origem,
        aceitoEm: agora(),
      });
      await batch.commit();
      res.json({ ok: true });
    } catch (error) {
      console.error('[terms/accept] falha ao gravar aceite:', error);
      res.status(500).json({ error: 'Falha ao registrar o aceite' });
    }
  });
}
