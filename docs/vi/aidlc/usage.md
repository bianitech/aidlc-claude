# Hướng dẫn sử dụng skill

[← README](../README.vi.md) | [Các loại tài liệu](documents.md) | [Quy trình](process.md)

## Mục lục

- [1. Nguyên tắc chung](#1-nguyên-tắc-chung)
- [2. Tài liệu nền: aidlc:foundation](#2-tài-liệu-nền-aidlcfoundation)
- [3. Đặc tả tính năng: aidlc:spec](#3-đặc-tả-tính-năng-aidlcspec)
- [4. Test case, test plan: aidlc:testcase](#4-test-case-test-plan-aidlctestcase)
- [5. Phát triển: aidlc:develop](#5-phát-triển-aidlcdevelop)
- [6. Review: aidlc:review](#6-review-aidlcreview)
- [7. Quyết định kỹ thuật: aidlc:decision](#7-quyết-định-kỹ-thuật-aidlcdecision)
- [8. Cải tiến: aidlc:retro](#8-cải-tiến-aidlcretro)

## 1. Nguyên tắc chung

- Claude dừng sau mỗi tài liệu và trước khi code để bạn duyệt. Chỉ khi bạn nói rõ là duyệt thì tài liệu mới chuyển `approved`; im lặng hoặc chuyển chủ đề không tính là duyệt.
- Trước khi duyệt, đọc **Open Questions**: đây là những điểm Claude chưa có căn cứ.
- Thiếu tài liệu đứng trước (VD: chưa có SRD mà viết SAD) thì Claude báo một lần và hỏi bạn muốn làm nó trước hay làm tiếp.
- Muốn sửa thì nói điều cần sửa, không cần sửa tay file. Có sửa tay thì báo Claude đọc lại.
- Tên trong ví dụ (`leave-approval`, `api`) là tên thư mục tính năng, service. Không nêu tên thì Claude tự tìm và báo tên đã chọn.

## 2. Tài liệu nền: `aidlc:foundation`

Người chạy: BrSE / BA (SRD), Tech Lead (phần còn lại). Làm một lần cho dự án, cập nhật khi dự án thay đổi.

```text
/aidlc:foundation khởi tạo docs cho dự án này
/aidlc:foundation viết SRD từ HLR trong docs/system/brd/
/aidlc:foundation viết TDD cho service api
/aidlc:foundation thêm quy ước: service api không gọi repository từ controller
```

- "Khởi tạo docs": Claude đề xuất danh sách tài liệu, bạn chọn, rồi Claude soạn từng cái.
- Thứ tự nên làm: SRD → SAD → TDD từng service → playbook → deployment, runbook.
- Dự án đã có code thì nên có ít nhất TDD của từng service, vì đó là nơi Claude đọc quy ước code.
- SRD cần khách hàng xác nhận trước khi `approved`.

## 3. Đặc tả tính năng: `aidlc:spec`

Người chạy: BrSE / BA (SRS, common spec), Dev (BD, API, DB). Dùng cho tính năng **chưa code**; tính năng đã chạy thì dùng `aidlc:develop`.

```text
/aidlc:spec viết SRS cho chức năng duyệt đơn, wireframe ở docs/interfaces/ui/
/aidlc:spec duyệt SRS, viết BD cho leave-approval
/aidlc:spec sửa SRS leave-approval: lý do từ chối tối đa 500 ký tự
/aidlc:spec thiết kế API tạo đơn nghỉ phép cho service api
/aidlc:spec xuất word SRS leave-approval
```

- Muốn SRS sát ý hơn thì viết `features/{feature}/brief.md` trước, ghi những gì bạn biết về tính năng.
- BD chỉ viết sau khi SRS được duyệt. API contract và DB design sinh cùng lượt với BD, duyệt cùng nhau.
- Chỉ xuất DOCX sau khi tài liệu đã duyệt, nếu không hai bản sẽ lệch nhau.

## 4. Test case, test plan: `aidlc:testcase`

Người chạy: Tester, QA Lead.

```text
/aidlc:testcase viết test case cho leave-approval
/aidlc:testcase cập nhật test case leave-approval: OQ-02 đã có câu trả lời
/aidlc:testcase viết test e2e cho luồng xin nghỉ tới trừ phép
/aidlc:testcase viết test plan cho dự án
/aidlc:testcase xuất excel test case leave-approval
```

- Test case viết từ SRS, không từ code, nên viết được trước khi code xong.
- Script kiểm tra mọi yêu cầu trong SRS đã có test case, hoặc có lý do không kiểm.
- Sau khi sửa bug: "bổ sung test case cho bug vừa sửa".
- Muốn xuất Excel theo mẫu của dự án thì đặt mẫu ở `.aidlc/templates/testcase.xlsx`.
- Test tự động trong code thuộc `aidlc:develop`.

## 5. Phát triển: `aidlc:develop`

Người chạy: Dev. Người duyệt DD: Tech Lead.

**Tính năng mới**

```text
/aidlc:develop triển khai leave-approval
```

Claude soạn `scope.md` và DD, chờ duyệt → soạn `tasks.md`, chờ duyệt → code và chạy test.

**Đổi yêu cầu, sửa bug, refactor**

```text
fix bug: duyệt đơn hai lần thì trừ phép hai lần
CR: cho phép xin nghỉ trong ngày
```

Claude chọn cách làm theo kích thước thật của thay đổi:

| Loại | Khi nào | Claude dừng chờ duyệt |
| --- | --- | --- |
| Sửa thẳng | Đổi câu chữ, một config; tối đa 2 file, khoảng 20 dòng, không chạm API, DB, luồng nghiệp vụ | Không, và không tạo hồ sơ |
| Bug rõ | SRS đã quy định hành vi đúng, đã chắc nguyên nhân, không chạm API, DB, phân quyền | Trước khi đóng change |
| Change nhỏ | Bug khác, CR nhỏ, refactor nhỏ | Sau `scope.md`; trước khi đóng change |
| Change lớn | Tính năng mới; đổi API đang có bên gọi, kiến trúc, phân quyền; code ở từ hai service | Sau scope và DD; sau `tasks.md`; trước khi đóng change |

**Đóng change**

```text
/aidlc:develop đóng change
```

Claude đối chiếu code với `scope.md`, cập nhật SRS, BD, API, bảng, rồi chuyển hồ sơ sang `changes/archive/`. Làm bước này **trước khi merge**. Bỏ qua thì lần sau Claude sẽ đọc phải thông tin cũ.

## 6. Review: `aidlc:review`

Người chạy: Dev. Nên chạy ở **phiên mới**, vì phiên vừa viết code khó thấy lỗi của chính nó.

```text
/aidlc:review review change cr-018
/aidlc:review review branch này
/aidlc:develop sửa theo report review
/aidlc:review review lại
```

- Code thuộc một change: tạo report 3 phần trong `reviews/` của change đó. Không thuộc change nào: trả lời trong chat, không tạo file.
- Sửa hết mục ❌, tick phần Domain Review, rồi đóng change và merge.
- Muốn mọi lần review đều phân tích phạm vi ảnh hưởng thì đặt `review_impact_analysis: true` trong `.aidlc/config.yml`.

## 7. Quyết định kỹ thuật: `aidlc:decision`

Người chạy: Tech Lead, hoặc người đề xuất.

```text
/aidlc:decision so sánh các phương án gửi email, viết tài liệu để chốt
/aidlc:decision viết RFC bỏ API v1, cần team mobile và web đồng ý
/aidlc:decision ghi phản hồi RFC-0002: team mobile cần thêm 2 tuần
/aidlc:decision viết ADR: dùng RabbitMQ để gửi sự kiện giữa các service
/aidlc:decision duyệt ADR-0001
```

- Chưa biết chọn gì: SDD. Đã có đề xuất, cần nhiều bên đồng ý: RFC. Đã chốt: ADR.
- Chọn một phương án của SDD hoặc chốt RFC thì Claude viết ADR và chờ bạn duyệt.
- Sau khi duyệt ADR, Claude nêu những tài liệu và code cần sửa theo, kèm skill tương ứng.
- Chỉ hỏi nhanh "nên dùng A hay B" thì Claude trả lời trong chat, không tạo file.

## 8. Cải tiến: `aidlc:retro`

Khi bạn sửa hoặc chê output của một skill, Claude tự ghi log vào `.aidlc/retro/`. Định kỳ chạy:

```text
/aidlc:retro
/aidlc:retro góp ý: skill testcase nên hỗ trợ Gherkin
/aidlc:retro dọn perspective
```

- Bài học riêng của dự án được đưa vào `.aidlc/perspectives/`, và Claude đọc trước khi soạn loại tài liệu đó.
- Thiếu sót của chính skill được ghi vào `.aidlc/retro/feedback.md`, đã ẩn dữ liệu dự án, để gửi cho người phụ trách plugin.
