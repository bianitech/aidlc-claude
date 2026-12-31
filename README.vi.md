# BIANI AI-DLC — Marketplace cho Claude Code

[English](README.md) | Tiếng Việt

Marketplace plugin cho Claude Code theo quy trình agentic coding có tài liệu: Claude soạn đặc tả và kế hoạch, dừng chờ bạn duyệt rồi mới viết code.

## Các plugin

Mỗi dự án chỉ nên bật **một** plugin. Nếu bật cả hai, hook sẽ chạy trùng và các skill bị chồng chéo.

- [`aidlc`](plugins/aidlc/docs/vi/README.vi.md) (bản hiện tại): dùng được cho cả hệ thống nhiều service/nhiều team lẫn dự án đơn. Dự án lớn dùng đủ quy trình (SRS, BD, DD theo service, kiến trúc, quyết định kỹ thuật); dự án đơn, team nhỏ hoặc làm một mình chỉ cần bỏ qua các tài liệu tùy chọn là vẫn gọn, về sau dự án lớn lên vẫn mở rộng được trên cùng cấu trúc.
- [`aidlc-lite`](plugins/aidlc-lite/docs/vi/README.vi.md) (bản legacy): dùng cho dự án đơn, team nhỏ hoặc làm một mình muốn cách triển khai đơn giản nhất, với vài file steering (`product.md`, `tech.md`, `structure.md`), mỗi tính năng 3 file (`requirements.md`, `design.md`, `tasks.md`), bug hoặc CR nhỏ gói trong một file riêng.

| Tiêu chí | `aidlc` (hiện tại) | `aidlc-lite` (legacy) |
| --- | --- | --- |
| Phù hợp với | Mọi cỡ dự án (bỏ qua tài liệu tùy chọn nếu làm dự án đơn hoặc làm một mình) | Dự án đơn muốn triển khai gọn nhất, hoặc đã quen cấu trúc cũ |
| Tài liệu nền | SRD, TDD cho từng service (SAD, playbook tùy chọn) | Steering: `product.md`, `tech.md`, `structure.md` |
| Tài liệu tính năng | SRS bắt buộc; BD, API contract, DB design, Detail Design tùy chọn | `requirements.md`, `design.md`, `tasks.md` |
| Đổi yêu cầu, sửa bug | Mở hồ sơ change riêng; đóng change mới cập nhật SRS, API, DB | Một file `cr_*.md` hoặc `fixbug_*.md` trong thư mục tính năng |
| Kiểm thử | Test case (bắt buộc); test suite liên tính năng, test plan (tùy chọn) | Test case |
| Quyết định kỹ thuật | SDD, RFC, ADR (tùy chọn) | Không có |
| Xuất file | Word (SRS, BD), Excel (test case) | Excel (test case) |
| Số skill | 7 | 4 |

Bắt đầu dự án mới thì nên chọn [`aidlc`](plugins/aidlc/docs/vi/README.vi.md). Chỉ chọn [`aidlc-lite`](plugins/aidlc-lite/docs/vi/README.vi.md) khi bạn làm dự án đơn và muốn quy trình tối giản nhất, hoặc đang dùng sẵn cấu trúc cũ.

### Tài liệu từng plugin

| Plugin | Tiếng Việt | English |
| --- | --- | --- |
| `aidlc` (hiện tại) | [README](plugins/aidlc/docs/vi/README.vi.md) · [Quy trình](plugins/aidlc/docs/vi/process.md) · [Tài liệu](plugins/aidlc/docs/vi/documents.md) · [Hướng dẫn](plugins/aidlc/docs/vi/usage.md) | [README](plugins/aidlc/README.md) · [Process](plugins/aidlc/docs/en/process.md) · [Documents](plugins/aidlc/docs/en/documents.md) · [Usage](plugins/aidlc/docs/en/usage.md) |
| `aidlc-lite` (legacy) | [README](plugins/aidlc-lite/docs/vi/README.vi.md) · [Tài liệu](plugins/aidlc-lite/docs/vi/documents.md) · [Hướng dẫn](plugins/aidlc-lite/docs/vi/usage.md) | [README](plugins/aidlc-lite/README.md) · [Documents](plugins/aidlc-lite/docs/en/documents.md) · [Usage](plugins/aidlc-lite/docs/en/usage.md) |

---

## 1. Cài đặt plugin

### Yêu cầu

- Claude Code hoặc Claude VS Code extension
- Node.js để chạy các hook của plugin
- Python 3 để chạy script kiểm tra tài liệu. Chỉ cài thêm khi dùng: `python-docx` (xuất Word), `openpyxl` (xuất Excel), `beautifulsoup4` (đánh dấu wireframe HTML)

### Cài đặt

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git
claude plugin install aidlc@biani-aidlc        # hoặc aidlc-lite@biani-aidlc
```

Nếu đang mở phiên Claude, gõ `/reload-plugins` để nạp plugin.

Muốn cả team dùng chung cấu hình, thêm `--scope project` vào cả hai lệnh trên rồi commit file `.claude/settings.json`.

### Cập nhật

```bash
claude plugin marketplace update biani-aidlc
```

Sau đó gõ `/reload-plugins` hoặc mở phiên mới.

Khi skill đọc file trong thư mục cache của plugin, Claude sẽ hỏi quyền đọc. Để không bị hỏi lại (và bắt buộc nếu chạy `claude -p`), thêm dòng sau vào `.claude/settings.json`:

```json
{ "permissions": { "allow": ["Read(~/.claude/plugins/cache/biani-aidlc/**)"] } }
```

---

## 2. Cài rule khuyến nghị (tùy chọn)

Rule là chỉ dẫn Claude luôn áp dụng trong mọi hội thoại. Plugin không đi kèm rule, nên bạn có thể cài riêng một lần ở scope user:

| Rule | Nội dung |
| --- | --- |
| [communication.md](rules/communication.md) | Trả lời và viết tài liệu cùng ngôn ngữ với người dùng; tên file và identifier dùng tiếng Anh; trả lời ngắn gọn |
| [coding-principles.md](rules/coding-principles.md) | Code theo cấu trúc dự án, KISS, DRY, SRP, YAGNI và coding convention |
| [context-optimization.md](rules/context-optimization.md) | Không gọi lại skill đã nạp trong cùng hội thoại |
| [git-safety.md](rules/git-safety.md) | Không tự thay đổi trạng thái git local hoặc remote khi chưa có yêu cầu và xác nhận của người dùng |
| [karpathy-coding-guideline.md](rules/karpathy-coding-guideline.md) | Nạp skill `karpathy-guidelines` (nếu có cài) trước khi viết, sửa, review hoặc thiết kế code |

```bash
git clone --depth 1 https://github.com/bianitech/aidlc-claude.git /tmp/aidlc
mkdir -p ~/.claude/rules && cp /tmp/aidlc/rules/*.md ~/.claude/rules/
```

Không dùng rule nào thì xóa file đó trong `~/.claude/rules/`.
