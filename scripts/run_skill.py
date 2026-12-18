#!/usr/bin/env python3
"""Python runner and input validator for mfg-mrp-production-scheduling."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "277",
  "slug": "mfg-mrp-production-scheduling",
  "title": "Lập Kế hoạch nhu cầu vật tư (MRP) và điều độ lệnh sản xuất",
  "description": "Tính toán nhu cầu nguyên vật liệu thuần theo kế hoạch sản xuất tổng thể (MPS), cân đối tồn kho khả dụng, thời gian giao hàng (Lead Time) và xếp lịch điều độ chuyền sản xuất tối ưu.",
  "category": "Sản xuất, Chất lượng, ISO & An toàn",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Kế hoạch sản xuất tổng thể (MPS)",
      "detail": "Danh sách thành phẩm cần giao theo từng tuần/ngày, số lượng đơn hàng đã chốt và dự báo nhu cầu."
    },
    {
      "field": "BOM chuẩn và định mức hao hụt",
      "detail": "Cấu trúc vật tư cấu thành từng mã thành phẩm để phân rã nhu cầu (BOM Explosion)."
    },
    {
      "field": "Tồn kho và hàng đang về",
      "detail": "Tồn kho vật tư thực tế khả dụng (On-hand), lượng đã giữ chỗ cho lệnh khác (Allocated) và PO đang giao (Scheduled Receipts)."
    },
    {
      "field": "Thông số cung ứng vật tư",
      "detail": "Thời gian giao hàng của nhà cung cấp (Lead Time), số lượng đặt tối thiểu (MOQ) và tồn kho an toàn (Safety Stock)."
    },
    {
      "field": "Năng lực máy móc và chuyền",
      "detail": "Công suất định mức theo giờ/ca của từng máy, lịch bảo trì dự kiến và thời gian chuyển đổi khuôn/mã hàng."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Chốt kế hoạch sản xuất tổng thể (MPS) theo chu kỳ tuần",
      "actions": [
        "Tổng hợp đơn hàng bán (Sales Order) và dự báo (Forecast) đã được kinh doanh và ban giám đốc thống nhất.",
        "Kiểm tra sơ bộ năng lực tổng thể (Rough-Cut Capacity Planning) để đảm bảo MPS khả thi về giờ máy và nhân lực."
      ]
    },
    {
      "stepTitle": "Phân rã BOM và tính nhu cầu vật tư gộp (Gross Requirements)",
      "actions": [
        "Nhân sản lượng từng mã thành phẩm trong MPS với định mức Gross BOM để ra nhu cầu từng mã bán thành phẩm và nguyên vật liệu.",
        "Xác định ngày cần vật tư tại xưởng dựa trên ngày bắt đầu công đoạn sử dụng vật tư đó."
      ]
    },
    {
      "stepTitle": "Cân đối tồn kho và tính nhu cầu đặt hàng thuần (Net Requirements)",
      "actions": [
        "Tính lượng tồn kho khả dụng (Available = On-hand - Allocated + Scheduled Receipts - Safety Stock) theo từng mốc thời gian (Time Bucket).",
        "Xác định số lượng cần mua hoặc cần sản xuất bổ sung (Net Requirements), làm tròn theo MOQ hoặc bội số đóng gói."
      ]
    },
    {
      "stepTitle": "Lùi lịch theo Lead Time để phát hành PR và Lệnh sản xuất",
      "actions": [
        "Trừ ngược Lead Time mua hàng, thời gian kiểm tra IQC và vận chuyển từ ngày cần vật tư để xác định ngày phát hành đề nghị mua hàng (Planned Order Release).",
        "Phát hành Lệnh sản xuất (Work Order) cho các bán thành phẩm và thành phẩm theo thứ tự ưu tiên ngày giao hàng."
      ]
    },
    {
      "stepTitle": "Điều độ chi tiết (Production Scheduling) và theo dõi tiến độ",
      "actions": [
        "Sắp xếp thứ tự các lệnh sản xuất trên từng máy/chuyền để gom nhóm các mã cùng quy cách hoặc màu sắc, giảm thiểu thời gian đổi mã.",
        "Cập nhật tiến độ hoàn thành hằng ngày để điều chỉnh lịch kịp thời khi có sự cố hỏng máy, thiếu hàng hoặc đơn gấp."
      ]
    }
  ],
  "rules": [
    "Nhu cầu thuần (Net Requirement) = Nhu cầu gộp (Gross) - Tồn kho thực tế (On-hand) - Hàng đang về (Scheduled Receipts) + Lượng đã giữ chỗ (Allocated) + Tồn kho an toàn (Safety Stock).",
    "Điểm đặt hàng lại (ROP) = (Mức tiêu thụ trung bình ngày x Lead Time tính bằng ngày) + Safety Stock.",
    "Quy tắc đóng băng lịch (Frozen Zone): Không thay đổi lệnh sản xuất trong vòng 3-7 ngày tới trừ trường hợp khẩn cấp được phê duyệt, để tránh xáo trộn vật tư."
  ],
  "pitfalls": [
    "Số liệu tồn kho trên phần mềm sai lệch so với thực tế tại kho dẫn đến MRP tính thiếu hoặc đặt thừa hàng loạt.",
    "Bỏ qua thời gian kiểm tra chất lượng đầu vào (IQC Lead Time) và thời gian làm thủ tục hải quan khi tính ngày hàng sẵn sàng sản xuất.",
    "Thay đổi lịch sản xuất liên tục trong ngắn hạn làm công nhân mất thời gian đổi khuôn, giảm hiệu suất chuyền."
  ],
  "checklist": [
    "Bảng cân đối nhu cầu vật tư MRP theo tuần (Time-phased MRP Grid) cho toàn bộ mã nguyên vật liệu trọng yếu.",
    "Danh sách Đề nghị mua hàng (PR) kèm ngày cần hàng và ngày phải đặt hàng chậm nhất.",
    "Lịch điều độ sản xuất chi tiết theo từng chuyền/máy (Production Schedule) cho tuần/tháng tới.",
    "Báo cáo tỷ lệ hoàn thành kế hoạch sản xuất (Schedule Adherence %) và danh sách vật tư có nguy cơ thiếu hụt."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
