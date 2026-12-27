/* Studimap local server — Node 22+ built-in SQLite, zero dependencies
 * Chạy: node server.mjs            (tự tạo & nạp data/studimap.sqlite nếu chưa có)
 *       node server.mjs --seed     (nạp lại toàn bộ dữ liệu từ data/*.json)
 *       node server.mjs --port 3000
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const ROOT = import.meta.dirname;
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = process.env.VERCEL
  ? "/tmp/studimap.sqlite"
  : path.join(DATA_DIR, "studimap.sqlite");

const args = process.argv.slice(2);
const forceSeed = args.includes("--seed");
const portArg = args.indexOf("--port");
const PORT = portArg >= 0 ? Number(args[portArg + 1]) || 3000 : Number(process.env.PORT) || 3000;

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = ON");

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS majors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT,
      icon TEXT,
      tagline TEXT,
      summary TEXT,
      duration_months INTEGER,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS common_foundation (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stages (
      id TEXT PRIMARY KEY,
      major_id TEXT NOT NULL REFERENCES majors(id) ON DELETE CASCADE,
      stage_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      level TEXT,
      month_range TEXT,
      start_month INTEGER,
      end_month INTEGER,
      weeks INTEGER,
      goal TEXT,
      skills_json TEXT,
      projects_json TEXT,
      milestone TEXT,
      checklist_json TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_stages_major ON stages(major_id, stage_order);

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      stage_id TEXT NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      details TEXT,
      is_basic INTEGER NOT NULL DEFAULT 0,
      position INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_lessons_stage ON lessons(stage_id, position);

    -- 6 điểm/lộ trình (mỗi điểm 5 tháng), dựng từ 4 giai đoạn gốc; giữ nguyên lesson.id để tiến độ tương thích
    CREATE TABLE IF NOT EXISTS phases (
      id TEXT PRIMARY KEY,
      major_id TEXT NOT NULL REFERENCES majors(id) ON DELETE CASCADE,
      phase_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      level TEXT,
      month_range TEXT,
      start_month INTEGER,
      end_month INTEGER,
      duration_months INTEGER,
      goal TEXT,
      skills_json TEXT,
      projects_json TEXT,
      lessons_json TEXT NOT NULL,
      milestone TEXT,
      checklist_json TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_phases_major ON phases(major_id, phase_order);

    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      year TEXT,
      major TEXT,
      level TEXT,
      step INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_id TEXT PRIMARY KEY REFERENCES lessons(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK (status IN ('completed', 'skipped')),
      updated_at TEXT NOT NULL
    );
  `);
}

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, rel), "utf8"));
}

// Chia 4 giai đoạn gốc thành 6 điểm × 5 tháng, phân bài theo thứ tự và gắn mục tiêu/dự án/checklist của giai đoạn nguồn
function buildPhases(m) {
  const COUNT = 6, MONTHS = 5;
  const flat = [];
  for (const s of m.roadmap || []) {
    for (const l of s.lessons || []) flat.push({ ...l, stage: s });
  }
  const phases = [];
  let cursor = 0;
  for (let i = 0; i < COUNT; i++) {
    const size = Math.floor(flat.length / COUNT) + (i < flat.length % COUNT ? 1 : 0);
    const chunk = flat.slice(cursor, cursor + size);
    cursor += size;
    const counts = new Map();
    for (const item of chunk) counts.set(item.stage.id, (counts.get(item.stage.id) || 0) + 1);
    const dominant = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const src = (m.roadmap || []).find((s) => s.id === dominant) || (m.roadmap || [])[0] || {};
    const start = i * MONTHS + 1;
    const end = start + MONTHS - 1;
    phases.push({
      id: `${m.id}-p${i + 1}`,
      major_id: m.id,
      order: i + 1,
      title: (src.title || "").replace(/^Giai đoạn \d+ · /, ""),
      level: src.level || null,
      month_range: `Tháng ${start} - ${end}`,
      start_month: start,
      end_month: end,
      duration_months: MONTHS,
      goal: src.goal || null,
      skills_json: JSON.stringify(src.skills || []),
      projects_json: JSON.stringify(src.projects || []),
      lessons_json: JSON.stringify(chunk.map((l) => ({
        id: l.id, name: l.name, details: l.details || null, basic: Boolean(l.basic),
      }))),
      milestone: src.milestone || null,
      checklist_json: JSON.stringify(src.checklist || []),
    });
  }
  return phases;
}

function seed() {
  const index = readJson("index.json");
  const now = new Date().toISOString();
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM lesson_progress");
    db.exec("DELETE FROM user_profile");
    db.exec("DELETE FROM phases");
    db.exec("DELETE FROM lessons");
    db.exec("DELETE FROM stages");
    db.exec("DELETE FROM majors");
    db.exec("DELETE FROM common_foundation");

    const common = readJson(index.commonFoundation.file);
    db.prepare("INSERT INTO common_foundation (id, title, data_json) VALUES (?, ?, ?)")
      .run(common.id || index.commonFoundation.id, common.title || index.commonFoundation.title, JSON.stringify(common));

    const insertMajor = db.prepare(`
      INSERT INTO majors (id, name, short_name, icon, tagline, summary, duration_months, data_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertStage = db.prepare(`
      INSERT INTO stages (id, major_id, stage_order, title, level, month_range, start_month, end_month, weeks, goal, skills_json, projects_json, milestone, checklist_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertLesson = db.prepare(`
      INSERT INTO lessons (id, stage_id, name, details, is_basic, position)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertPhase = db.prepare(`
      INSERT INTO phases (id, major_id, phase_order, title, level, month_range, start_month, end_month,
                          duration_months, goal, skills_json, projects_json, lessons_json, milestone, checklist_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const meta of index.majors) {
      const m = readJson(meta.file);
      insertMajor.run(
        m.id, m.name, m.shortName || meta.shortName || null, m.icon || meta.icon || null,
        m.tagline || meta.tagline || null, m.summary || null,
        m.duration?.recommendedMonths || meta.durationMonths || null,
        JSON.stringify(m), now
      );
      for (const s of m.roadmap || []) {
        insertStage.run(
          s.id, m.id, s.order, s.title, s.level || null, s.monthRange || null,
          s.startMonth ?? null, s.endMonth ?? null, s.weeks ?? null, s.goal || null,
          JSON.stringify(s.skills || []), JSON.stringify(s.projects || []),
          s.milestone || null, JSON.stringify(s.checklist || [])
        );
        (s.lessons || []).forEach((l, i) => {
          insertLesson.run(l.id, s.id, l.name, l.details || null, l.basic ? 1 : 0, i);
        });
      }
      for (const p of buildPhases(m)) {
        insertPhase.run(
          p.id, p.major_id, p.order, p.title, p.level, p.month_range, p.start_month, p.end_month,
          p.duration_months, p.goal, p.skills_json, p.projects_json, p.lessons_json, p.milestone, p.checklist_json
        );
      }
    }
    db.exec("COMMIT");
    console.log("[seed] Đã nạp dữ liệu vào", DB_PATH);
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

initSchema();
const majorCount = db.prepare("SELECT COUNT(*) AS n FROM majors").get().n;
if (forceSeed || majorCount === 0) seed();

/* ---------- Truy vấn ---------- */
function getSetup() {
  const profile = db.prepare("SELECT year, major, level, step, updated_at FROM user_profile WHERE id = 1").get();
  if (!profile) return { step: 0, year: null, major: null, level: null, completed: [], skipped: [], updatedAt: null };
  const rows = db.prepare("SELECT lesson_id, status FROM lesson_progress").all();
  return {
    step: profile.step,
    year: profile.year,
    major: profile.major,
    level: profile.level,
    completed: rows.filter((r) => r.status === "completed").map((r) => r.lesson_id),
    skipped: rows.filter((r) => r.status === "skipped").map((r) => r.lesson_id),
    updatedAt: profile.updated_at,
  };
}

function saveSetup(body) {
  const now = new Date().toISOString();
  const completed = Array.isArray(body.completed) ? body.completed : [];
  const skipped = Array.isArray(body.skipped) ? body.skipped : [];
  db.exec("BEGIN");
  try {
    db.prepare(`
      INSERT INTO user_profile (id, year, major, level, step, updated_at)
      VALUES (1, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET year=excluded.year, major=excluded.major, level=excluded.level,
                                    step=excluded.step, updated_at=excluded.updated_at
    `).run(body.year ?? null, body.major ?? null, body.level ?? null, body.step ?? 0, now);
    db.prepare("DELETE FROM lesson_progress").run();
    const upsert = db.prepare(`
      INSERT INTO lesson_progress (lesson_id, status, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(lesson_id) DO UPDATE SET status=excluded.status, updated_at=excluded.updated_at
    `);
    for (const id of completed) upsert.run(String(id), "completed", now);
    for (const id of skipped) upsert.run(String(id), "skipped", now);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return getSetup();
}

function getRoadmap(majorKey) {
  const major = db.prepare("SELECT id, name FROM majors WHERE id = ? OR name = ?").get(majorKey, majorKey);
  if (!major) return null;
  const phases = db.prepare("SELECT * FROM phases WHERE major_id = ? ORDER BY phase_order").all(major.id);
  return phases.map((p) => ({
    id: p.id,
    order: p.phase_order,
    title: p.title,
    level: p.level,
    monthRange: p.month_range,
    startMonth: p.start_month,
    endMonth: p.end_month,
    durationMonths: p.duration_months,
    goal: p.goal,
    skills: JSON.parse(p.skills_json || "[]"),
    projects: JSON.parse(p.projects_json || "[]"),
    lessons: JSON.parse(p.lessons_json || "[]"),
    milestone: p.milestone,
    checklist: JSON.parse(p.checklist_json || "[]"),
  }));
}

/* ---------- HTTP ---------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(payload);
}

function serveStatic(res, pathname) {
  let rel = decodeURIComponent(pathname === "/" ? "/index.html" : pathname);
  const full = path.resolve(ROOT, "." + rel);
  if (!full.startsWith(ROOT + path.sep) && full !== ROOT) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    res.writeHead(404); res.end("Not found"); return;
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(full).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(full).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;

  try {
    if (p.startsWith("/api/")) {
      if (p === "/api/health" && req.method === "GET") {
        return sendJson(res, 200, {
          ok: true,
          db: path.basename(DB_PATH),
          majors: db.prepare("SELECT COUNT(*) AS n FROM majors").get().n,
          stages: db.prepare("SELECT COUNT(*) AS n FROM stages").get().n,
          phases: db.prepare("SELECT COUNT(*) AS n FROM phases").get().n,
          lessons: db.prepare("SELECT COUNT(*) AS n FROM lessons").get().n,
        });
      }
      if (p === "/api/majors" && req.method === "GET") {
        const rows = db.prepare("SELECT id, name, short_name, icon, tagline, duration_months FROM majors ORDER BY id").all();
        return sendJson(res, 200, rows.map((r) => ({
          id: r.id, name: r.name, shortName: r.short_name, icon: r.icon,
          tagline: r.tagline, durationMonths: r.duration_months,
        })));
      }
      if (p === "/api/setup") {
        if (req.method === "GET") return sendJson(res, 200, getSetup());
        if (req.method === "PUT") {
          let raw = "";
          for await (const chunk of req) raw += chunk;
          return sendJson(res, 200, saveSetup(JSON.parse(raw || "{}")));
        }
        if (req.method === "DELETE") {
          db.exec("BEGIN");
          db.exec("DELETE FROM lesson_progress");
          db.exec("DELETE FROM user_profile");
          db.exec("COMMIT");
          return sendJson(res, 200, { ok: true });
        }
      }
      if (p.startsWith("/api/roadmaps/") && req.method === "GET") {
        const key = decodeURIComponent(p.slice("/api/roadmaps/".length));
        const stages = getRoadmap(key);
        return stages ? sendJson(res, 200, stages) : sendJson(res, 404, { error: "Chuyên ngành không tồn tại" });
      }
      return sendJson(res, 404, { error: "API endpoint không tồn tại" });
    }
    if (p === "/favicon.ico") { res.writeHead(204); res.end(); return; }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405); res.end("Method not allowed"); return;
    }
    serveStatic(res, p);
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Studimap chạy tại http://localhost:${PORT}`);
  console.log(`SQLite: ${DB_PATH}`);
});
