/* Studimap — Data layer
 * Tách dữ liệu mẫu và lớp truy cập dữ liệu khỏi UI.
 * Hiện tại dùng LocalStore (localStorage). Khi có backend, đổi một dòng:
 *   StudimapData.setStore(StudimapData.createApiStore('/api'))
 * hoặc gọi setStore(customStore) với bất kỳ object có cùng 4 phương thức async.
 *
 * Schema chuẩn để map với database:
 *   user_profile  : { year, major, level }
 *   roadmap_stage : { id, major, order, title }
 *   lesson        : { id, stage_id, name, is_basic }
 *   user_progress : { lesson_id, status: 'completed' | 'skipped' | 'pending', updated_at }
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "studimap.setup.v1";

  const STEPS = [
    {
      key: "year",
      title: "Bạn là sinh viên?",
      subtitle: "Chọn năm học hiện tại để lộ trình sát với giai đoạn của bạn.",
      options: [
        { value: "Năm 1", icon: "bi-1-circle" },
        { value: "Năm 2", icon: "bi-2-circle" },
        { value: "Năm 3", icon: "bi-3-circle" },
        { value: "Năm 4+", icon: "bi-4-circle" },
      ],
    },
    {
      key: "major",
      title: "Chuyên ngành của bạn là?",
      subtitle: "Chọn 1 chuyên ngành để xem đúng các bài học và kỹ năng cần thiết.",
      options: [
        { value: "Công nghệ thông tin", icon: "bi-code-square" },
        { value: "Khoa học dữ liệu", icon: "bi-bar-chart-line" },
        { value: "Khoa học máy tính", icon: "bi-cpu" },
        { value: "Trí tuệ nhân tạo", icon: "bi-stars" },
        { value: "Kỹ thuật phần mềm", icon: "bi-tools" },
        { value: "Hệ thống thông tin", icon: "bi-diagram-3" },
      ],
    },
    {
      key: "level",
      title: "Trình độ hiện tại của bạn?",
      subtitle: "Nếu đã có kinh nghiệm, bạn có thể bỏ qua nhanh các bài cơ bản.",
      options: [
        { value: "Người mới bắt đầu", icon: "bi-seedling" },
        { value: "Đã có kinh nghiệm", icon: "bi-patch-check" },
      ],
    },
  ];

  // Mock data: mỗi chặng có id, title và mảng lessons { id, name, basic }
  const ROADMAPS = {
    "Công nghệ thông tin": [
      { id: "cntt-s1", title: "Chặng 1 · Nền tảng", lessons: [
        { id: "cntt-c", name: "Nhập môn C", basic: true },
        { id: "cntt-html", name: "HTML cơ bản", basic: true },
        { id: "cntt-css", name: "CSS cơ bản", basic: true },
        { id: "cntt-git", name: "Git cơ bản", basic: true },
      ]},
      { id: "cntt-s2", title: "Chặng 2 · Cốt lõi", lessons: [
        { id: "cntt-dsa", name: "Cấu trúc dữ liệu và giải thuật" },
        { id: "cntt-oops", name: "Lập trình hướng đối tượng" },
        { id: "cntt-sql", name: "Cơ sở dữ liệu SQL" },
        { id: "cntt-js", name: "JavaScript cơ bản" },
      ]},
      { id: "cntt-s3", title: "Chặng 3 · Thực hành", lessons: [
        { id: "cntt-fe", name: "Xây dựng giao diện web" },
        { id: "cntt-api", name: "REST API và backend" },
        { id: "cntt-linux", name: "Linux và môi trường phát triển" },
        { id: "cntt-project", name: "Dự án ứng dụng hoàn chỉnh" },
      ]},
      { id: "cntt-s4", title: "Chặng 4 · Ứng tuyển", lessons: [
        { id: "cntt-test", name: "Kiểm thử và tối ưu" },
        { id: "cntt-portfolio", name: "Hoàn thiện portfolio" },
        { id: "cntt-interview", name: "Luyện phỏng vấn kỹ thuật" },
        { id: "cntt-apply", name: "Ứng tuyển và theo dõi" },
      ]},
    ],
    "Khoa học dữ liệu": [
      { id: "kdl-s1", title: "Chặng 1 · Nền tảng", lessons: [
        { id: "kdl-python", name: "Python cơ bản", basic: true },
        { id: "kdl-excel", name: "Excel và bảng tính", basic: true },
        { id: "kdl-git", name: "Git cơ bản", basic: true },
        { id: "kdl-math", name: "Toán học và xác suất", basic: true },
      ]},
      { id: "kdl-s2", title: "Chặng 2 · Dữ liệu", lessons: [
        { id: "kdl-pandas", name: "Pandas và làm sạch dữ liệu" },
        { id: "kdl-sql", name: "Truy vấn SQL nâng cao" },
        { id: "kdl-viz", name: "Trực quan hóa dữ liệu" },
        { id: "kdl-stats", name: "Thống kê ứng dụng" },
      ]},
      { id: "kdl-s3", title: "Chặng 3 · Phân tích", lessons: [
        { id: "kdl-ml", name: "Học máy cơ bản" },
        { id: "kdl-feat", name: "Kỹ thuật đặc trưng" },
        { id: "kdl-dash", name: "Dashboard và báo cáo" },
        { id: "kdl-project", name: "Dự án phân tích thực tế" },
      ]},
      { id: "kdl-s4", title: "Chặng 4 · Ứng tuyển", lessons: [
        { id: "kdl-story", name: "Kể chuyện bằng dữ liệu" },
        { id: "kdl-portfolio", name: "Hoàn thiện portfolio" },
        { id: "kdl-interview", name: "Luyện phỏng vấn" },
        { id: "kdl-apply", name: "Ứng tuyển và theo dõi" },
      ]},
    ],
    "Khoa học máy tính": [
      { id: "khmt-s1", title: "Chặng 1 · Nền tảng", lessons: [
        { id: "khmt-c", name: "Nhập môn C", basic: true },
        { id: "khmt-logic", name: "Logic học và chứng minh", basic: true },
        { id: "khmt-git", name: "Git cơ bản", basic: true },
        { id: "khmt-python", name: "Python cơ bản", basic: true },
      ]},
      { id: "khmt-s2", title: "Chặng 2 · Lý thuyết", lessons: [
        { id: "khmt-dsa", name: "Cấu trúc dữ liệu và giải thuật" },
        { id: "khmt-os", name: "Hệ điều hành" },
        { id: "khmt-db", name: "Hệ cơ sở dữ liệu" },
        { id: "khmt-net", name: "Mạng máy tính" },
      ]},
      { id: "khmt-s3", title: "Chặng 3 · Hệ thống", lessons: [
        { id: "khmt-arch", name: "Kiến trúc máy tính" },
        { id: "khmt-compiler", name: "Nguyên lý trình biên dịch" },
        { id: "khmt-algo", name: "Giải thuật nâng cao" },
        { id: "khmt-project", name: "Dự án hệ thống" },
      ]},
      { id: "khmt-s4", title: "Chặng 4 · Ứng tuyển", lessons: [
        { id: "khmt-test", name: "Kiểm thử phần mềm" },
        { id: "khmt-portfolio", name: "Hoàn thiện portfolio" },
        { id: "khmt-interview", name: "Luyện phỏng vấn thuật toán" },
        { id: "khmt-apply", name: "Ứng tuyển và theo dõi" },
      ]},
    ],
    "Trí tuệ nhân tạo": [
      { id: "ai-s1", title: "Chặng 1 · Nền tảng", lessons: [
        { id: "ai-python", name: "Python cơ bản", basic: true },
        { id: "ai-math", name: "Đại số tuyến tính", basic: true },
        { id: "ai-git", name: "Git cơ bản", basic: true },
        { id: "ai-prob", name: "Xác suất và thống kê", basic: true },
      ]},
      { id: "ai-s2", title: "Chặng 2 · Học máy", lessons: [
        { id: "ai-ml", name: "Học máy có giám sát" },
        { id: "ai-unsup", name: "Học không giám sát" },
        { id: "ai-eval", name: "Đánh giá mô hình" },
        { id: "ai-sklearn", name: "Scikit-learn thực hành" },
      ]},
      { id: "ai-s3", title: "Chặng 3 · Deep Learning", lessons: [
        { id: "ai-nn", name: "Mạng nơ-ron nhân tạo" },
        { id: "ai-cv", name: "Thị giác máy tính" },
        { id: "ai-nlp", name: "Xử lý ngôn ngữ tự nhiên" },
        { id: "ai-project", name: "Dự án mô hình AI" },
      ]},
      { id: "ai-s4", title: "Chặng 4 · Triển khai", lessons: [
        { id: "ai-deploy", name: "Triển khai mô hình" },
        { id: "ai-portfolio", name: "Hoàn thiện portfolio" },
        { id: "ai-interview", name: "Luyện phỏng vấn AI" },
        { id: "ai-apply", name: "Ứng tuyển và theo dõi" },
      ]},
    ],
    "Kỹ thuật phần mềm": [
      { id: "ktpm-s1", title: "Chặng 1 · Nền tảng", lessons: [
        { id: "ktpm-html", name: "HTML & CSS cơ bản", basic: true },
        { id: "ktpm-git", name: "Git và GitHub", basic: true },
        { id: "ktpm-oops", name: "Lập trình hướng đối tượng", basic: true },
        { id: "ktpm-sql", name: "Cơ sở dữ liệu SQL", basic: true },
      ]},
      { id: "ktpm-s2", title: "Chặng 2 · Kỹ thuật", lessons: [
        { id: "ktpm-dsa", name: "Cấu trúc dữ liệu" },
        { id: "ktpm-api", name: "Thiết kế REST API" },
        { id: "ktpm-test", name: "Kiểm thử tự động" },
        { id: "ktpm-agile", name: "Quy trình Agile & Scrum" },
      ]},
      { id: "ktpm-s3", title: "Chặng 3 · Kiến trúc", lessons: [
        { id: "ktpm-design", name: "Design pattern" },
        { id: "ktpm-ci", name: "CI/CD cơ bản" },
        { id: "ktpm-docker", name: "Docker và container" },
        { id: "ktpm-project", name: "Dự án nhóm thực tế" },
      ]},
      { id: "ktpm-s4", title: "Chặng 4 · Ứng tuyển", lessons: [
        { id: "ktpm-review", name: "Code review" },
        { id: "ktpm-portfolio", name: "Hoàn thiện portfolio" },
        { id: "ktpm-interview", name: "Luyện phỏng vấn" },
        { id: "ktpm-apply", name: "Ứng tuyển và theo dõi" },
      ]},
    ],
    "Hệ thống thông tin": [
      { id: "httt-s1", title: "Chặng 1 · Nền tảng", lessons: [
        { id: "httt-excel", name: "Excel và bảng tính", basic: true },
        { id: "httt-sql", name: "SQL cơ bản", basic: true },
        { id: "httt-html", name: "HTML cơ bản", basic: true },
        { id: "httt-kinh", name: "Kinh tế và quản trị", basic: true },
      ]},
      { id: "httt-s2", title: "Chặng 2 · Phân tích", lessons: [
        { id: "httt-er", name: "Mô hình hóa dữ liệu ER" },
        { id: "httt-require", name: "Thu thập yêu cầu" },
        { id: "httt-uml", name: "UML và thiết kế hệ thống" },
        { id: "httt-bpmn", name: "Mô hình hóa quy trình" },
      ]},
      { id: "httt-s3", title: "Chặng 3 · Triển khai", lessons: [
        { id: "httt-erp", name: "Hệ thống ERP" },
        { id: "httt-bi", name: "Business Intelligence" },
        { id: "httt-security", name: "Bảo mật thông tin" },
        { id: "httt-project", name: "Dự án phân tích hệ thống" },
      ]},
      { id: "httt-s4", title: "Chặng 4 · Ứng tuyển", lessons: [
        { id: "httt-doc", name: "Viết tài liệu nghiệp vụ" },
        { id: "httt-portfolio", name: "Hoàn thiện portfolio" },
        { id: "httt-interview", name: "Luyện phỏng vấn" },
        { id: "httt-apply", name: "Ứng tuyển và theo dõi" },
      ]},
    ],
  };

  const emptyState = () => ({
    step: 0,
    year: null,
    major: null,
    level: null,
    completed: [],
    skipped: [],
    updatedAt: null,
  });

  // LocalStorage adapter — trả về Promise để đổi sang fetch() sau này không cần sửa UI
  const LocalStore = {
    async getState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (!parsed) return emptyState();
        return Object.assign(emptyState(), parsed, {
          completed: Array.isArray(parsed.completed) ? parsed.completed : [],
          skipped: Array.isArray(parsed.skipped) ? parsed.skipped : [],
        });
      } catch {
        return emptyState();
      }
    },
    async saveState(state) {
      const payload = Object.assign({}, state, { updatedAt: new Date().toISOString() });
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch {}
      return payload;
    },
    async clearState() {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
    },
    async getRoadmap(major) {
      return ROADMAPS[major] || [];
    },
  };

  // REST adapter → server.mjs (SQLite). Đổi endpoint ở đây nếu tách backend riêng.
  function createApiStore(baseUrl = "/api") {
    const request = async (path, options) => {
      const res = await fetch(baseUrl + path, {
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        ...options,
      });
      if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
      return res.json();
    };
    return {
      kind: "sqlite",
      getState: () => request("/setup"),
      saveState: (state) => request("/setup", { method: "PUT", body: JSON.stringify(state) }),
      clearState: () => request("/setup", { method: "DELETE" }),
      getRoadmap: (major) => request(`/roadmaps/${encodeURIComponent(major)}`),
      getMajors: () => request("/majors"),
    };
  }

  // Hybrid: dùng SQLite khi chạy qua server, tự fallback về localStorage nếu mở file trực tiếp
  function createHybridStore(baseUrl = "/api") {
    const api = createApiStore(baseUrl);
    const fallback = (method) => async (...args) => {
      try { return await api[method](...args); }
      catch { return LocalStore[method](...args); }
    };
    return {
      kind: "hybrid",
      getState: fallback("getState"),
      saveState: fallback("saveState"),
      clearState: fallback("clearState"),
      getRoadmap: async (major) => {
        try {
          const rows = await api.getRoadmap(major);
          return Array.isArray(rows) && rows.length ? rows : LocalStore.getRoadmap(major);
        } catch { return LocalStore.getRoadmap(major); }
      },
      getMajors: async () => {
        try { return await api.getMajors(); }
        catch { return Object.keys(ROADMAPS).map((name) => ({ name })); }
      },
    };
  }

  let activeStore = LocalStore;
  let storeKind = "local";

  // Khi phục vụ qua HTTP (node server.mjs), ưu tiên SQLite; file:// dùng localStorage
  if (typeof location !== "undefined" && (location.protocol === "http:" || location.protocol === "https:")) {
    activeStore = createHybridStore("/api");
    storeKind = "hybrid";
  }

  global.StudimapData = {
    STEPS,
    ROADMAPS,
    emptyState,
    LocalStore,
    createApiStore,
    createHybridStore,
    get store() { return activeStore; },
    get storeKind() { return storeKind; },
    setStore(store) {
      activeStore = store;
      storeKind = store.kind || "custom";
    },
  };
})(window);
