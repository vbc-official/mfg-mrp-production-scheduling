import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
