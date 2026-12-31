# aidlc — AI Development Lifecycle cho Claude Code

[English](../../README.md) | Tiếng Việt

## Mục lục

- [Giới thiệu](#giới-thiệu)
  - [Bài toán](#bài-toán)
  - [Chọn aidlc hay aidlc-lite](#chọn-aidlc-hay-aidlc-lite)
  - [Các skill](#các-skill)
  - [Tài liệu chi tiết](#tài-liệu-chi-tiết)
- [1. Cài đặt](#1-cài-đặt)
  - [1.1. Yêu cầu](#11-yêu-cầu)
  - [1.2. Cài plugin](#12-cài-plugin)
  - [1.3. Kiểm tra và cập nhật](#13-kiểm-tra-và-cập-nhật)
  - [1.4. Cài rule khuyến nghị](#14-cài-rule-khuyến-nghị)
- [2. Bắt đầu nhanh](#2-bắt-đầu-nhanh)
- [3. Cấu trúc tài liệu](#3-cấu-trúc-tài-liệu)
- [4. Điều chỉnh theo dự án](#4-điều-chỉnh-theo-dự-án)
- [5. Hành vi tự động (hook)](#5-hành-vi-tự-động-hook)
- [6. FAQ](#6-faq)

## Giới thiệu

Plugin `aidlc` giúp Claude Code làm việc theo quy trình có tài liệu: tài liệu nền → đặc tả → test case → code → review.

### Bài toán

Một hệ thống thường gồm nhiều service do nhiều team phụ trách. VD: hệ thống bán hàng có API, dashboard quản trị, trang bán hàng và app mobile. Một tính năng như đặt hàng chạm tới nhiều service cùng lúc, nên mỗi team dễ hiểu yêu cầu một kiểu, tài liệu rời rạc và cũ dần so với code. Plugin xử lý bằng cách:

- Mỗi tính năng có **một** thư mục, SRS, BD và test case dùng chung cho mọi team. Detail Design tách theo từng service nhưng vẫn truy vết về cùng SRS.
- Mỗi service có tài liệu kỹ thuật riêng (TDD, playbook). Claude đọc trước khi sửa code nên code theo đúng quy ước của service đó.
- Tài liệu luôn mô tả hệ thống **đang chạy**. Mỗi đợt thay đổi có hồ sơ riêng, code xong mới cập nhật lại tài liệu.
- Nội dung có ID và dẫn tới nhau. Script phát hiện tham chiếu gãy và yêu cầu chưa có test case.

Dự án chỉ có một service vẫn dùng được: khi đó `docs/services/` chỉ có một thư mục.

### Chọn `aidlc` hay `aidlc-lite`

Cả `aidlc` và `aidlc-lite` đều là quy trình triển khai cụ thể của **agentic coding**, cùng theo nguyên tắc: Claude soạn tài liệu, dừng chờ bạn duyệt, rồi mới viết code.

- **`aidlc`** là phiên bản hiện tại, dùng được cho cả hệ thống nhiều service/nhiều team lẫn dự án đơn. Với dự án lớn hoặc cần bàn giao tài liệu cho khách hàng, bạn dùng đủ quy trình (SRS, BD, DD theo service, kiến trúc, quyết định kỹ thuật). Với dự án đơn, team nhỏ hoặc làm một mình, chỉ cần không tạo các tài liệu tùy chọn là vẫn gọn nhẹ — mà sau này dự án phình to vẫn mở rộng tiếp được trên cùng cấu trúc.
- **[`aidlc-lite`](../../plugins/aidlc-lite/README.md)** là phiên bản cũ (legacy) của `aidlc`, hướng tới dự án đơn, team nhỏ hoặc làm một mình, với ưu điểm là **triển khai và sử dụng đơn giản hơn `aidlc`**. Bạn chỉ cần mô tả dự án trong vài file steering (nghiệp vụ, công nghệ, cấu trúc code), mỗi tính năng gồm 3 file (`requirements.md`, `design.md`, `tasks.md`), bug hoặc thay đổi nhỏ dùng một file riêng.

| Tiêu chí | `aidlc` (hiện tại) | `aidlc-lite` (legacy) |
| --- | --- | --- |
| Phù hợp với | Mọi cỡ dự án: đầy đủ cho hệ thống nhiều service/team, hoặc bỏ qua tài liệu tùy chọn cho dự án đơn, team nhỏ, làm một mình | Dự án đơn, team nhỏ hoặc làm một mình muốn cách triển khai và sử dụng đơn giản nhất |
| Tài liệu nền | SRD, TDD cho từng service (SAD, playbook tùy chọn) | Steering: `product.md`, `tech.md`, `structure.md` |
| Tài liệu tính năng | SRS bắt buộc; BD, API contract, DB design, Detail Design theo service tùy chọn | `requirements.md`, `design.md`, `tasks.md` |
| Đổi yêu cầu, sửa bug | Mở hồ sơ change riêng; khi đóng change mới cập nhật lại SRS, API, DB | Một file `cr_*.md` hoặc `fixbug_*.md` trong thư mục tính năng |
| Kiểm thử | Test case (bắt buộc); test suite liên tính năng, test plan (tùy chọn) | Test case |
| Quyết định kỹ thuật | SDD, RFC, ADR (tùy chọn) | Không có |
| Xuất file | Word (SRS, BD), Excel (test case) | Excel (test case) |
| Số skill | 7 | 4 |
| Đánh đổi | Cấu trúc nhiều mục hơn, cần hiểu quy trình change và trạng thái tài liệu | Là bản legacy; triển khai và sử dụng đơn giản hơn nhưng không có SRS / BD, không tách tài liệu theo từng service |

- **Bắt đầu dự án mới:** chọn `aidlc`. Nếu là dự án đơn, team nhỏ hoặc làm một mình, chỉ cần bỏ qua các tài liệu tùy chọn.
- **Dự án đơn muốn triển khai và sử dụng thật đơn giản, hoặc đã quen cấu trúc cũ:** có thể chọn [`aidlc-lite`](../../plugins/aidlc-lite/README.md).

Mỗi dự án chỉ nên bật **một** trong hai plugin: bật cả hai thì hook chạy hai lần và skill trùng chức năng. Hai plugin dùng cấu trúc `docs/` khác nhau và không tự chuyển đổi. Về `aidlc-lite`, xem [README](../../plugins/aidlc-lite/README.md) (tiếng Anh), [Các loại tài liệu](aidlc-lite/documents.md) và [Hướng dẫn sử dụng skill](aidlc-lite/usage.md).

> Dự án đang dùng cấu trúc của bản `aidlc` 0.x (`docs/specs`, `docs/steerings`): plugin không tự chuyển đổi. `/aidlc:foundation` đọc được steering cũ làm input để viết tài liệu nền mới, còn spec cũ phải viết lại khi cần.

### Các skill

| Skill | Lệnh | Dùng khi |
| --- | --- | --- |
| `foundation` | `/aidlc:foundation` | Tạo tài liệu nền: SRD, SAD, TDD, playbook, data migration, deployment, runbook |
| `spec` | `/aidlc:spec` | Viết SRS, BD, API contract, thiết kế DB cho tính năng; xuất SRS / BD sang DOCX |
| `develop` | `/aidlc:develop` | Triển khai tính năng, CR, sửa bug, refactor; viết Detail Design; đóng change |
| `testcase` | `/aidlc:testcase` | Viết test case, test plan cho tester; xuất Excel |
| `review` | `/aidlc:review` | Review code, đối chiếu với SRS, API contract, thiết kế DB |
| `decision` | `/aidlc:decision` | So sánh phương án (SDD), lấy ý kiến các team (RFC), lưu quyết định (ADR) |
| `retro` | `/aidlc:retro` | Đưa bài học từ những lần bạn sửa output vào quan điểm của dự án |

Không bắt buộc gõ lệnh: nói tự nhiên ("viết SRS cho màn hình đăng nhập", "review code vừa sửa") thì Claude tự chọn skill. Gõ lệnh khi Claude chọn sai skill.

### Tài liệu chi tiết

| Tài liệu | Đọc để làm gì |
| --- | --- |
| [Quy trình AI-DLC](aidlc/process.md) | Hiểu cách phân công giữa các vai trò trong team, cách duyệt output của AI và cách xử lý khi yêu cầu thay đổi giữa chừng |
| [Các loại tài liệu](aidlc/documents.md) | Quyết định dự án cần tạo những tài liệu nào, và biết chính xác thông tin nào nên đặt vào file nào để tránh viết trùng |
| [Hướng dẫn sử dụng skill](aidlc/usage.md) | Nắm cách gọi từng skill trong công việc hằng ngày, xem câu lệnh mẫu và các lưu ý để tránh làm sai bước |

---

## 1. Cài đặt

Thực hiện lần lượt: kiểm tra yêu cầu (1.1) → cài plugin (1.2) → kiểm tra (1.3). Mục 1.4 là bước tùy chọn nhưng nên làm.

### 1.1. Yêu cầu

- Claude Code hoặc Claude VS Code extension
- Node.js (chạy hook của plugin)
- Python 3: chạy script kiểm tra tài liệu. Chỉ cài thêm package khi cần các việc sau:
  - DOCX (SRS / BD): `pip install python-docx`
  - Excel (testcase): `pip install openpyxl`
  - Đánh dấu wireframe HTML: `pip install beautifulsoup4`

### 1.2. Cài plugin

Repo này đã được setup như một Claude marketplace. Hướng dẫn dưới đây cài plugin ở scope user, dùng được ở mọi dự án trên máy. Bạn có thể chọn scope khác khi cài. Mỗi thành viên tự cài trên máy mình. Chọn **một** trong ba cách sau:

#### Cách 1: Command line

Chạy hai lệnh sau ở thư mục bất kỳ:

```bash
claude plugin marketplace add https://github.com/bianitech/aidlc-claude.git
claude plugin install aidlc@biani-aidlc
```

Đang mở session Claude thì gõ `/reload-plugins` để nạp plugin, không cần khởi động lại.

Muốn dùng bản gọn thì cài `aidlc-lite@biani-aidlc` thay cho `aidlc@biani-aidlc`; ở cách 2 và 3 cũng thay tên plugin tương tự.

#### Cách 2: UI của VS Code extension

1. Mở dự án trong VS Code, mở Claude, gõ `/plugins`.
2. Tab **Marketplaces**: thêm marketplace `https://github.com/bianitech/aidlc-claude.git`.
3. Tab **Plugins**: chọn `aidlc`, bấm **Install**, rồi chọn scope.

#### Cách 3: Nhờ Claude cài bằng prompt

Gửi prompt sau cho Claude, Claude sẽ tự chạy các lệnh ở cách 1:

```text
Cài plugin aidlc: thêm marketplace https://github.com/bianitech/aidlc-claude.git và cài plugin aidlc@biani-aidlc, đều với scope user.
```

Cài xong, gõ `/reload-plugins` để nạp plugin.

### 1.3. Kiểm tra và cập nhật

Cài thành công khi:

- Gõ `/aidlc:` thấy 7 lệnh `foundation`, `spec`, `develop`, `testcase`, `review`, `decision`, `retro`.
- Gõ `/hooks` thấy các hook của plugin.

Khi plugin có bản mới:

- Chạy `claude plugin marketplace update biani-aidlc`, rồi `/reload-plugins` hoặc mở session mới.
- Hoặc gửi prompt `update aidlc plugin` để AI agent tự chạy lệnh cập nhật, rồi gõ `/reload-plugins`.

Skill đọc hướng dẫn nằm trong thư mục plugin nên Claude Code sẽ hỏi quyền đọc. Không muốn bị hỏi thì thêm vào `.claude/settings.json` của dự án (bắt buộc nếu chạy `claude -p`, vì chế độ đó không hỏi được):

```json
{ "permissions": { "allow": ["Read(~/.claude/plugins/cache/biani-aidlc/**)"] } }
```

### 1.4. Cài rule khuyến nghị

Rule là chỉ dẫn Claude luôn tuân theo trong mọi hội thoại. Plugin không kèm rule, nhưng nên cài thêm các rule dưới đây: chúng giúp Claude trả lời đúng ngôn ngữ, ngắn gọn, viết code gọn theo cấu trúc dự án và tiết kiệm context khi dùng skill.

| Rule | Nội dung |
| --- | --- |
| [communication.md](../../rules/communication.md) | Trả lời và viết tài liệu cùng ngôn ngữ với người dùng; tên file, identifier dùng tiếng Anh; trả lời ngắn gọn |
| [coding-principles.md](../../rules/coding-principles.md) | Nguyên tắc code: theo cấu trúc dự án, KISS, DRY, SRP, YAGNI, convention |
| [context-optimization.md](../../rules/context-optimization.md) | Không gọi lại skill đã nạp trong hội thoại |
| [git-safety.md](../../rules/git-safety.md) | Không tự thay đổi trạng thái git local/remote khi chưa có yêu cầu và xác nhận rõ từ người dùng |
| [karpathy-coding-guideline.md](../../rules/karpathy-coding-guideline.md) | Nạp skill `karpathy-guidelines` (của plugin `andrej-karpathy-skills`, nếu có cài) trước khi viết, sửa, review hoặc thiết kế code |

Để cài, chạy ở thư mục bất kỳ:

```bash
git clone --depth 1 https://github.com/bianitech/aidlc-claude.git /tmp/aidlc
mkdir -p ~/.claude/rules && cp /tmp/aidlc/rules/*.md ~/.claude/rules/
```

- Rule cài ở scope user, áp dụng cho mọi dự án trên máy.
- Không cần rule nào thì xoá file đó khỏi `~/.claude/rules/`.

---

## 2. Bắt đầu nhanh

**Bước 1. Đặt yêu cầu của khách hàng** (HLR, BRD), nếu có, vào `docs/system/brd/`.

**Bước 2. Tạo tài liệu nền**, một lần cho mỗi dự án:

```text
/aidlc:foundation khởi tạo docs cho dự án này
```

Claude đề xuất danh sách tài liệu, soạn từng cái và chờ bạn duyệt. Dự án đã có code thì nên có ít nhất TDD của từng service. Chưa có tài liệu nền vẫn làm tính năng được: Claude theo quy ước đang có trong code.

**Bước 3. Làm một tính năng:**

```text
/aidlc:spec viết SRS cho chức năng duyệt đơn, wireframe ở docs/interfaces/ui/
/aidlc:spec viết BD cho leave-approval
/aidlc:testcase viết test case cho leave-approval
/aidlc:develop triển khai leave-approval
/aidlc:review review change này
/aidlc:develop đóng change
```

Claude dừng chờ bạn duyệt sau mỗi tài liệu và trước khi code. Chạy review ở phiên mới, đóng change trước khi merge.

**Sửa bug, đổi yêu cầu** thì nói thẳng:

```text
fix bug: duyệt đơn hai lần thì trừ phép hai lần
```

Chi tiết từng skill: [Hướng dẫn sử dụng skill](aidlc/usage.md).

---

## 3. Cấu trúc tài liệu

Tên trong ngoặc là skill tạo ra tài liệu. `[chỉ đọc]` là tài liệu do người cung cấp, plugin không sửa. Nội dung từng loại: [Các loại tài liệu](aidlc/documents.md).

```text
project-root/
├── docs/
│   ├── README.md                       # điểm vào: danh sách service, bản đồ tài liệu   (foundation)
│   ├── CHANGELOG.md                    # nhật ký thay đổi tài liệu
│   ├── system/                         # toàn hệ thống
│   │   ├── brd/                        # [chỉ đọc] HLR, BRD của khách hàng
│   │   ├── srd/                        # yêu cầu: function list, phân quyền, NFR        (foundation)
│   │   ├── sad/                        # kiến trúc                                      (foundation)
│   │   ├── data-migration/             # chuyển dữ liệu từ hệ thống cũ                  (foundation)
│   │   └── common-spec/                # screenflow, thông báo, mã lỗi, validate        (spec)
│   ├── interfaces/                     # điểm giao tiếp giữa các phần
│   │   ├── ui/                         # [chỉ đọc] mockup, prototype
│   │   ├── contracts/api/{service}/    # index.md, mỗi API một file                     (spec)
│   │   └── databases/{database}/       # erd.md, tables/                                (spec)
│   ├── services/{service}/             # một đơn vị triển khai: backend, web, mobile
│   │   ├── README.md                   # khi nào đọc file nào                           (foundation)
│   │   ├── tdd/                        # stack, cấu trúc code, coding convention        (foundation)
│   │   ├── playbook/                   # lệnh, code mẫu, Definition of Done             (foundation)
│   │   └── runbook.md                  # vận hành riêng service                         (foundation)
│   ├── features/{feature}/             # một tính năng, dùng chung cho mọi team
│   │   ├── brief.md                    # [chỉ đọc] ý hiểu của dev về yêu cầu, tùy chọn
│   │   ├── srs.md                      # hành vi nhìn từ người dùng                     (spec)
│   │   ├── bd.md                       # giải pháp tổng quan                            (spec)
│   │   ├── assets/                     # wireframe của SRS                              (spec)
│   │   ├── dd/{service}.md             # thiết kế chi tiết theo service                 (develop)
│   │   └── testcases/                  # test case, file Excel xuất ra                  (testcase)
│   ├── testing/                        # test-plan.md, suites/                          (testcase)
│   ├── operations/                     # deployment.md, runbook.md                      (foundation)
│   ├── decisions/                      # README.md, sdd/, rfc/, adr/                    (decision)
│   └── changes/
│       ├── active/{change}/            # scope.md, tasks.md, qa.md                      (develop)
│       │   └── reviews/                # report review                                  (review)
│       └── archive/                    # change đã đóng
└── .aidlc/                             # tùy chỉnh của dự án, mục 4
    ├── config.yml
    ├── perspectives/{type}.md
    ├── templates/
    └── retro/                          # retro log, feedback                            (retro)
```

- Chỉ tạo file có nội dung, không cần đủ mọi thư mục.
- Trạng thái tài liệu: `draft` → `approved` → `implemented`. Ý nghĩa ở [Quy trình, mục 6](aidlc/process.md#6-liên-kết-nguồn-và-quản-lý-thay-đổi).
- Quy ước đầy đủ về frontmatter, mã ID: [docs-conventions.md](../../plugins/aidlc/shared/docs-conventions.md).

---

## 4. Điều chỉnh theo dự án

Mọi file trong `.aidlc/` đều tùy chọn. Không có thì plugin dùng mặc định.

**Cấu hình** ở `.aidlc/config.yml`, chỉ khai báo key muốn đổi:

| Key | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `docs_dir` | `docs` | Thư mục gốc của tài liệu |
| `review_impact_analysis` | `false` | `true`: mọi lần review đều phân tích phạm vi ảnh hưởng |

**Perspective** là ghi chú của team về cách làm một loại tài liệu, đặt ở `.aidlc/perspectives/{type}.md`, với `{type}` là giá trị `type` trong frontmatter (`srs`, `bd`, `testcase`...) hoặc `review`. VD `.aidlc/perspectives/review.md`:

```markdown
- Ưu tiên kiểm tra phân quyền ở mọi API thay đổi dữ liệu.
- Log không được chứa số điện thoại, email người dùng.
```

Perspective không phải nguồn yêu cầu nghiệp vụ. Quy ước code đặt ở TDD, playbook của service, không đặt ở đây.

**Template riêng:** đặt file ở `.aidlc/templates/` với đường dẫn giống trong thư mục `templates/` của skill, VD `.aidlc/templates/features/_feature/srs.md` hoặc `.aidlc/templates/testcase.xlsx`.

**Retro:** khi bạn sửa hoặc chê output của một skill, Claude tự ghi log vào `.aidlc/retro/`. Log không tự đổi perspective; chạy `/aidlc:retro` để xem lại và áp dụng.

---

## 5. Hành vi tự động (hook)

| Khi nào | Plugin làm gì |
| --- | --- |
| Mở phiên | Nạp quy tắc chọn skill; dự án có `docs/README.md` do plugin tạo thì nạp cả file đó |
| Claude sắp sửa code mà phiên chưa đọc gì trong `docs/services/` | Chặn một lần mỗi phiên, nhắc đọc tài liệu của service |
| Cuối lượt có sửa code | Đề xuất review và test case nếu thay đổi đáng kể, một lần mỗi phiên |
| Cuối lượt có sửa code mà phiên chưa đọc `docs/services/` | Ghi retro log, đọc tài liệu rồi rà lại thay đổi |
| Cuối lượt sửa lại file đã sửa ở lượt trước, phiên có dùng skill aidlc | Bạn vừa sửa output của skill thì ghi retro log |

Hai dòng về `docs/services/` chỉ áp dụng khi thư mục đó đã có tài liệu. Hook cuối lượt tốn thêm một lượt xử lý ngắn. Muốn tắt hết thì tắt plugin bằng `/plugin`.

---

## 6. FAQ

**Claude không gọi đúng skill?** Gõ lệnh trực tiếp, VD `/aidlc:spec`.

**Không thấy lệnh `/aidlc:`?** Kiểm tra đã cài plugin (mục 1.2) và gõ `/reload-plugins`.

**Có bắt buộc làm đủ mọi tài liệu không?** Không. Thiếu tài liệu đứng trước thì Claude báo một lần và hỏi bạn muốn làm nó trước hay làm tiếp.

**Muốn dừng ở bản nháp, chưa code?** Claude luôn dừng chờ duyệt. Không xác nhận bước tiếp theo là được.

**Tài liệu khác với CLAUDE.md?** CLAUDE.md và rule của dự án thắng; phần không mâu thuẫn vẫn áp dụng.

**Kiểm tra tài liệu bằng tay?** `python <thư mục plugin>/shared/scripts/aidlc_docs.py check docs`
