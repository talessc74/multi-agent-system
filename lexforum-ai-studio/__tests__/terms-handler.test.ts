// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import type { AddressInfo } from 'net';
import { registerTermsRoutes } from '../terms-handler';

function bancoFalso(falhar = false) {
  const gravados: Array<{ caminho: string; dados: any; opcoes?: any }> = [];
  let pendentes: typeof gravados = [];
  let seq = 0;
  const db: any = {
    collection: (c: string) => ({ doc: (id?: string) => ({ path: `${c}/${id ?? `auto${++seq}`}` }) }),
    batch: () => ({
      set: (ref: any, dados: any, opcoes?: any) => { pendentes.push({ caminho: ref.path, dados, opcoes }); },
      commit: async () => {
        if (falhar) throw new Error('falhou');
        gravados.push(...pendentes);
        pendentes = [];
      },
    }),
  };
  return { db, gravados };
}

async function servidor(falhar = false) {
  const { db, gravados } = bancoFalso(falhar);
  const app = express();
  app.use(express.json());
  const verificar = vi.fn(async (t: string) => {
    if (t !== 'tok-ok') throw new Error('token inválido');
    return { uid: 'u1', email: 'a@b.com' };
  });
  registerTermsRoutes(app, db, verificar, () => 'HORA_DO_SERVIDOR' as any);
  const srv = app.listen(0);
  const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/api/terms/accept`;
  const post = (body: any, token?: string) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
  return { post, gravados, fechar: () => srv.close() };
}

describe('POST /api/terms/accept', () => {
  it('grava o aceite no usuário e um registro consultável', async () => {
    const s = await servidor();
    const r = await s.post({ versao: '1.2', origem: 'ios' }, 'tok-ok');
    expect(r.status).toBe(200);
    expect(s.gravados).toHaveLength(2);
    expect(s.gravados[0]).toEqual({
      caminho: 'users/u1',
      dados: { termosAceitosEm: 'HORA_DO_SERVIDOR', termosVersao: '1.2' },
      opcoes: { merge: true },
    });
    expect(s.gravados[1].caminho.startsWith('termsAcceptances/')).toBe(true);
    expect(s.gravados[1].dados).toEqual({ uid: 'u1', email: 'a@b.com', versao: '1.2', origem: 'ios', aceitoEm: 'HORA_DO_SERVIDOR' });
    s.fechar();
  });

  it('origem desconhecida vira web', async () => {
    const s = await servidor();
    await s.post({ versao: '1.3', origem: 'x' }, 'tok-ok');
    expect(s.gravados[1].dados.origem).toBe('web');
    s.fechar();
  });

  it('recusa sem login ou com token inválido, sem gravar nada', async () => {
    const s = await servidor();
    expect((await s.post({ versao: '1.2' })).status).toBe(401);
    expect((await s.post({ versao: '1.2' }, 'tok-ruim')).status).toBe(401);
    expect(s.gravados).toHaveLength(0);
    s.fechar();
  });

  it('recusa versão inválida', async () => {
    const s = await servidor();
    for (const versao of [undefined, '', 'abc', '1.2.3.4', 12]) {
      expect((await s.post({ versao }, 'tok-ok')).status).toBe(400);
    }
    expect(s.gravados).toHaveLength(0);
    s.fechar();
  });

  it('falha no banco devolve 500', async () => {
    const s = await servidor(true);
    expect((await s.post({ versao: '1.2' }, 'tok-ok')).status).toBe(500);
    s.fechar();
  });
});
