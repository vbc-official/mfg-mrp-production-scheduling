# Lập Kế hoạch nhu cầu vật tư (MRP) và điều độ lệnh sản xuất

> **Nhóm chuyên môn:** Sản xuất, Chất lượng, ISO & An toàn | **Kho độc lập:** `vbc-official/mfg-mrp-production-scheduling` | **Giấy phép:** MIT

Tính toán nhu cầu nguyên vật liệu thuần theo kế hoạch sản xuất tổng thể (MPS), cân đối tồn kho khả dụng, thời gian giao hàng (Lead Time) và xếp lịch điều độ chuyền sản xuất tối ưu.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Lập Kế hoạch nhu cầu vật tư (MRP) và điều độ lệnh sản xuất** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 5 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Nhà máy thường xuyên gặp tình trạng thiếu vật tư đột xuất gây dừng chuyền hoặc tồn kho ứ đọng quá mức do đặt hàng cảm tính.
- Bộ phận Kế hoạch (Planning/PPIC) cần chuyển đổi đơn hàng bán và dự báo nhu cầu thành lệnh sản xuất và đề nghị mua hàng theo tuần/ngày.
- Cần sắp xếp thứ tự chạy các lệnh sản xuất trên nhiều máy hoặc nhiều chuyền để giảm thời gian chuyển đổi mã hàng (Changeover).

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `mfg-mrp-production-scheduling` để thực hiện: Lập Kế hoạch nhu cầu vật tư (MRP) và điều độ lệnh sản xuất."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Lập Kế hoạch nhu cầu vật tư (MRP) và điều độ lệnh sản xuất."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Lập Kế hoạch nhu cầu vật tư (MRP) và điều độ lệnh sản xuất."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Hệ thống hoạch định nguồn lực sản xuất MRP II và mô hình MPS/MRP chuẩn APICS (Association for Supply Chain Management).
- Nguyên tắc quản trị tồn kho an toàn (Safety Stock), điểm đặt hàng lại (Reorder Point - ROP) và kích thước lô kinh tế (MOQ/EOQ).
- Kỹ thuật điều độ sản xuất hữu hạn năng lực (Finite Capacity Scheduling) và cân đối tải máy (CRP - Capacity Requirements Planning).

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Kế hoạch sản xuất tổng thể (MPS)** | Danh sách thành phẩm cần giao theo từng tuần/ngày, số lượng đơn hàng đã chốt và dự báo nhu cầu. |
| **BOM chuẩn và định mức hao hụt** | Cấu trúc vật tư cấu thành từng mã thành phẩm để phân rã nhu cầu (BOM Explosion). |
| **Tồn kho và hàng đang về** | Tồn kho vật tư thực tế khả dụng (On-hand), lượng đã giữ chỗ cho lệnh khác (Allocated) và PO đang giao (Scheduled Receipts). |
| **Thông số cung ứng vật tư** | Thời gian giao hàng của nhà cung cấp (Lead Time), số lượng đặt tối thiểu (MOQ) và tồn kho an toàn (Safety Stock). |
| **Năng lực máy móc và chuyền** | Công suất định mức theo giờ/ca của từng máy, lịch bảo trì dự kiến và thời gian chuyển đổi khuôn/mã hàng. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Kế hoạch sản xuất tổng thể (MPS)": "<Danh sách thành phẩm cần giao theo từng tuần/ngà>",
  "BOM chuẩn và định mức hao hụt": "<Cấu trúc vật tư cấu thành từng mã thành phẩm để >",
  "Tồn kho và hàng đang về": "<Tồn kho vật tư thực tế khả dụng (On-hand), lượng>",
  "Thông số cung ứng vật tư": "<Thời gian giao hàng của nhà cung cấp (Lead Time)>",
  "Năng lực máy móc và chuyền": "<Công suất định mức theo giờ/ca của từng máy, lịc>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Chốt kế hoạch sản xuất tổng thể (MPS) theo chu kỳ tuần
  - Tổng hợp đơn hàng bán (Sales Order) và dự báo (Forecast) đã được kinh doanh và ban giám đốc thống nhất.
  - Kiểm tra sơ bộ năng lực tổng thể (Rough-Cut Capacity Planning) để đảm bảo MPS khả thi về giờ máy và nhân lực.

### Bước 2: Phân rã BOM và tính nhu cầu vật tư gộp (Gross Requirements)
  - Nhân sản lượng từng mã thành phẩm trong MPS với định mức Gross BOM để ra nhu cầu từng mã bán thành phẩm và nguyên vật liệu.
  - Xác định ngày cần vật tư tại xưởng dựa trên ngày bắt đầu công đoạn sử dụng vật tư đó.

### Bước 3: Cân đối tồn kho và tính nhu cầu đặt hàng thuần (Net Requirements)
  - Tính lượng tồn kho khả dụng (Available = On-hand - Allocated + Scheduled Receipts - Safety Stock) theo từng mốc thời gian (Time Bucket).
  - Xác định số lượng cần mua hoặc cần sản xuất bổ sung (Net Requirements), làm tròn theo MOQ hoặc bội số đóng gói.

### Bước 4: Lùi lịch theo Lead Time để phát hành PR và Lệnh sản xuất
  - Trừ ngược Lead Time mua hàng, thời gian kiểm tra IQC và vận chuyển từ ngày cần vật tư để xác định ngày phát hành đề nghị mua hàng (Planned Order Release).
  - Phát hành Lệnh sản xuất (Work Order) cho các bán thành phẩm và thành phẩm theo thứ tự ưu tiên ngày giao hàng.

### Bước 5: Điều độ chi tiết (Production Scheduling) và theo dõi tiến độ
  - Sắp xếp thứ tự các lệnh sản xuất trên từng máy/chuyền để gom nhóm các mã cùng quy cách hoặc màu sắc, giảm thiểu thời gian đổi mã.
  - Cập nhật tiến độ hoàn thành hằng ngày để điều chỉnh lịch kịp thời khi có sự cố hỏng máy, thiếu hàng hoặc đơn gấp.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Nhu cầu thuần (Net Requirement) = Nhu cầu gộp (Gross) - Tồn kho thực tế (On-hand) - Hàng đang về (Scheduled Receipts) + Lượng đã giữ chỗ (Allocated) + Tồn kho an toàn (Safety Stock).
- Điểm đặt hàng lại (ROP) = (Mức tiêu thụ trung bình ngày x Lead Time tính bằng ngày) + Safety Stock.
- Quy tắc đóng băng lịch (Frozen Zone): Không thay đổi lệnh sản xuất trong vòng 3-7 ngày tới trừ trường hợp khẩn cấp được phê duyệt, để tránh xáo trộn vật tư.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Số liệu tồn kho trên phần mềm sai lệch so với thực tế tại kho dẫn đến MRP tính thiếu hoặc đặt thừa hàng loạt.
- [!] Bỏ qua thời gian kiểm tra chất lượng đầu vào (IQC Lead Time) và thời gian làm thủ tục hải quan khi tính ngày hàng sẵn sàng sản xuất.
- [!] Thay đổi lịch sản xuất liên tục trong ngắn hạn làm công nhân mất thời gian đổi khuôn, giảm hiệu suất chuyền.

### Checklist đầu ra bắt buộc
- [ ] Bảng cân đối nhu cầu vật tư MRP theo tuần (Time-phased MRP Grid) cho toàn bộ mã nguyên vật liệu trọng yếu.
- [ ] Danh sách Đề nghị mua hàng (PR) kèm ngày cần hàng và ngày phải đặt hàng chậm nhất.
- [ ] Lịch điều độ sản xuất chi tiết theo từng chuyền/máy (Production Schedule) cho tuần/tháng tới.
- [ ] Báo cáo tỷ lệ hoàn thành kế hoạch sản xuất (Schedule Adherence %) và danh sách vật tư có nguy cơ thiếu hụt.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/mfg-mrp-production-scheduling.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\mfg-mrp-production-scheduling` (Windows) hoặc `~/.gemini/config/plugins/mfg-mrp-production-scheduling` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/mfg-mrp-production-scheduling/` vào `.agents/skills/mfg-mrp-production-scheduling` hoặc `.claude/skills/mfg-mrp-production-scheduling`.

### Cấu trúc tệp trong Repository
```text
mfg-mrp-production-scheduling/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/mfg-mrp-production-scheduling/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
