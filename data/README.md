# Dữ liệu lộ trình định hướng nghề nghiệp — Ngành Công nghệ thông tin

Thư mục này chứa dữ liệu lộ trình nghề nghiệp cho **6 chuyên ngành CNTT** đang có trong wizard của Studimap:

| Chuyên ngành | File | Thời lượng khuyến nghị | Hướng nghề tiêu biểu |
| --- | --- | --- | --- |
| Công nghệ thông tin | `majors/cong-nghe-thong-tin.json` | 30 tháng | Full-stack, Backend, Mobile, DevOps/Cloud |
| Khoa học dữ liệu | `majors/khoa-hoc-du-lieu.json` | 30 tháng | Data Analyst, Data Engineer, Data Scientist, BI |
| Khoa học máy tính | `majors/khoa-hoc-may-tinh.json` | 30 tháng | Software Engineer, Systems, Algorithms, Research |
| Trí tuệ nhân tạo | `majors/tri-tue-nhan-tao.json` | 30 tháng | ML Engineer, GenAI/LLM Engineer, MLOps, AI Research |
| Kỹ thuật phần mềm | `majors/ky-thuat-phan-mem.json` | 30 tháng | Backend, Frontend, Full-stack, QA Automation, DevOps |
| Hệ thống thông tin | `majors/he-thong-thong-tin.json` | 30 tháng | BA, System Analyst, ERP/CRM Consultant, BI, IT PM |

## Cấu trúc thư mục

```text
data/
├── README.md                     # Tài liệu này
├── index.json                    # Mục lục, metadata và thứ tự hiển thị
├── common-foundation.json        # Nền tảng chung cho mọi chuyên ngành
└── majors/
    ├── cong-nghe-thong-tin.json
    ├── khoa-hoc-du-lieu.json
    ├── khoa-hoc-may-tinh.json
    ├── tri-tue-nhan-tao.json
    ├── ky-thuat-phan-mem.json
    └── he-thong-thong-tin.json
```

## Nguyên tắc thiết kế lộ trình

- **Thời lượng 2–3 năm:** khuyến nghị 30 tháng, tối thiểu 24 tháng nếu đã có nền tảng hoặc học tăng tốc, tối đa 36 tháng nếu vừa học vừa thực tập. Mỗi giai đoạn đều ghi rõ khoảng tháng và số tuần ước tính.
- **Từ cơ bản đến nâng cao:** mỗi chuyên ngành có 4 giai đoạn: Nền tảng → Cốt lõi → Nâng cao/thực chiến → Sẵn sàng ứng tuyển.
- **Học qua dự án:** mỗi giai đoạn đều có dự án, tiêu chí nghiệm thu, minh chứng đầu ra và checklist hoàn thành. Portfolio được ưu tiên hơn việc chỉ hoàn thành khóa học.
- **Chứng chỉ có chọn lọc:** mỗi chuyên ngành phân biệt rõ:
  - `degrees`: bằng cấp (đại học và sau đại học) — đâu là nền tảng, đâu là nâng cao.
  - `certifications.recommended`: chứng chỉ quốc tế nên cân nhắc, kèm thời điểm học, mức ưu tiên và lý do.
  - `certifications.english`: chuẩn tiếng Anh theo mục tiêu (đi làm trong nước, công ty đa quốc gia, du học).
  - Chứng chỉ **không thay thế** bằng cấp, dự án thực tế và kỹ năng phỏng vấn. Không nên học quá 2–3 chứng chỉ cùng lúc.
- **Cập nhật:** tên chứng chỉ, nội dung kỳ thi và yêu cầu kinh nghiệm có thể thay đổi theo nhà cung cấp. Trước khi đăng ký, hãy kiểm tra lại trên website chính thức. Dữ liệu biên soạn ngày `2026-12-27`.

## Schema chính của mỗi file chuyên ngành

```jsonc
{
  "id": "ky-thuat-phan-mem",
  "name": "Kỹ thuật phần mềm",
  "shortName": "KTPM",
  "icon": "bi-tools",                       // Bootstrap Icons, khớp setup-data.js
  "tagline": "...",
  "summary": "...",
  "idealFor": ["..."],                       // Phù hợp với người như thế nào
  "realityCheck": "...",                     // Góc nhìn thực tế, tránh kỳ vọng sai
  "duration": {
    "minMonths": 24,
    "recommendedMonths": 30,
    "maxMonths": 36,
    "hoursPerWeek": "12–15 giờ/tuần",
    "scheduleNote": "..."
  },
  "careerPaths": [                           // Các hướng nghề sau khi ra trường
    {
      "id": "...",
      "name": "...",
      "description": "...",
      "entryRoles": ["..."],
      "keySkills": ["..."],
      "growthPath": "Junior → Mid → Senior → ..."
    }
  ],
  "skillsNeeded": {
    "foundation": [{ "name": "...", "outcome": "..." }],
    "specialized": [{ "name": "...", "outcome": "..." }],
    "advanced": [{ "name": "...", "outcome": "..." }],
    "soft": [{ "name": "...", "outcome": "..." }]
  },
  "roadmap": [                               // 4 giai đoạn, tổng ~30 tháng
    {
      "id": "...",
      "order": 1,
      "title": "...",
      "level": "Cơ bản | Cốt lõi | Nâng cao | Sẵn sàng ứng tuyển",
      "monthRange": "Tháng 1 - 6",
      "startMonth": 1,
      "endMonth": 6,
      "weeks": 24,
      "goal": "...",
      "skills": ["..."],
      "lessons": [
        { "id": "...", "name": "...", "details": "...", "basic": true }
      ],
      "projects": [
        {
          "name": "...",
          "description": "...",
          "acceptanceCriteria": ["..."],
          "evidence": "..."
        }
      ],
      "milestone": "...",
      "checklist": ["..."]
    }
  ],
  "certifications": {
    "note": "...",
    "degrees": [
      {
        "name": "...",
        "level": "Đại học | Sau đại học",
        "priority": "...",
        "when": "...",
        "why": "...",
        "advice": "..."
      }
    ],
    "recommended": [
      {
        "id": "...",
        "name": "...",
        "provider": "...",
        "priority": "Ưu tiên | Nên có | Tùy chọn",
        "suggestedWhen": "...",
        "why": "...",
        "note": "..."
      }
    ],
    "english": [{ "name": "...", "target": "...", "when": "...", "why": "..." }],
    "suggestedSequence": ["..."]
  },
  "portfolio": {
    "goal": "...",
    "mustHave": ["..."],
    "projectIdeas": ["..."],
    "channels": ["..."]
  },
  "jobReadiness": {
    "entryRoles": ["..."],
    "technicalInterview": ["..."],
    "behavioralInterview": ["..."],
    "cvTips": ["..."],
    "whereToApply": ["..."],
    "checklist": ["..."]
  },
  "faq": [{ "question": "...", "answer": "..." }]
}
```

## Cách dùng nhanh

### 1. Đọc toàn bộ mục lục

```js
const index = await fetch("data/index.json").then((r) => r.json());
const first = await fetch("data/" + index.majors[0].file).then((r) => r.json());
```

### 2. Tìm giai đoạn theo tháng hiện tại

```js
function phaseAtMonth(roadmap, month) {
  return roadmap.find((phase) => month >= phase.startMonth && month <= phase.endMonth);
}
```

### 3. Lọc chứng chỉ nên học trong 6 tháng tới

```js
// suggestedWhen là mô tả bằng lời, ví dụ "Tháng 12 - 18".
// Khi cần lọc tự động, hãy chuẩn hóa thêm trường suggestedFromMonth / suggestedToMonth.
```

> Ghi chú: `setup-data.js` hiện vẫn dùng dữ liệu rút gọn nhúng trong file. Thư mục `data/` này là nguồn dữ liệu đầy đủ, độc lập, sẵn sàng để chuyển thành API hoặc nạp trực tiếp vào giao diện sau này.
