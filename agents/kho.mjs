// Kho dữ liệu SQLite tại chỗ.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';

export const bam = s => createHash('sha256').update(String(s)).digest('hex');
export const bangNhau = (a, b) => timingSafeEqual(Buffer.from(bam(a)), Buffer.from(bam(b)));
export const maNgau = (n = 24) => randomBytes(n).toString('base64url');

export function moKho(thuMuc) {
  if (thuMuc !== ':memory:') mkdirSync(thuMuc, { recursive: true });
  const db = new DatabaseSync(thuMuc === ':memory:' ? thuMuc : join(thuMuc, 'kho.db'));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
CREATE TABLE IF NOT EXISTS web(id TEXT PRIMARY KEY, khoa TEXT NOT NULL, xem TEXT NOT NULL, slug TEXT UNIQUE, nhap TEXT NOT NULL DEFAULT '{}', dang TEXT, goi TEXT, het_han INTEGER, mkt_han INTEGER, khoa_boi TEXT, tao INTEGER NOT NULL, sua INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ban_nhap(so INTEGER PRIMARY KEY, web TEXT NOT NULL REFERENCES web(id), du_lieu TEXT NOT NULL, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ban_dang(so INTEGER PRIMARY KEY, web TEXT NOT NULL REFERENCES web(id), du_lieu TEXT NOT NULL, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS chat(so INTEGER PRIMARY KEY, web TEXT NOT NULL REFERENCES web(id), ai TEXT NOT NULL, chu TEXT NOT NULL, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS don(ma TEXT PRIMARY KEY, web TEXT NOT NULL REFERENCES web(id), goi TEXT NOT NULL, tien INTEGER NOT NULL, trang_thai TEXT NOT NULL DEFAULT 'cho', du_lieu TEXT, luc INTEGER NOT NULL, tra_luc INTEGER);
CREATE TABLE IF NOT EXISTS giao_dich(id TEXT PRIMARY KEY, don TEXT, tien INTEGER NOT NULL, noi_dung TEXT, ket_qua TEXT NOT NULL, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS bai(so INTEGER PRIMARY KEY, web TEXT NOT NULL REFERENCES web(id), tuan INTEGER NOT NULL, ten TEXT NOT NULL, chu TEXT NOT NULL, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS luot(web TEXT NOT NULL, ngay TEXT NOT NULL, so INTEGER NOT NULL, PRIMARY KEY(web, ngay));
CREATE TABLE IF NOT EXISTS nhat_ky(so INTEGER PRIMARY KEY, web TEXT, agent TEXT NOT NULL, viec TEXT NOT NULL, luc INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS bao_cao(so INTEGER PRIMARY KEY, web TEXT NOT NULL, chu TEXT NOT NULL, luc INTEGER NOT NULL);`);
  const nho = new Map();
  const c = sql => nho.get(sql) ?? (nho.set(sql, db.prepare(sql)), nho.get(sql));
  return {
    db,
    mot: (sql, ...a) => c(sql).get(...a),
    ds: (sql, ...a) => c(sql).all(...a),
    chay: (sql, ...a) => c(sql).run(...a),
    giaoDich(f) { db.exec('BEGIN IMMEDIATE'); try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } },
    ghi(web, agent, viec) { c('INSERT INTO nhat_ky(web,agent,viec,luc) VALUES(?,?,?,?)').run(web, agent, viec, Date.now()); }
  };
}
