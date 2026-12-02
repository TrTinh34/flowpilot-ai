# Frontend Visual Gap Analysis

Phạm vi là 25 task thuộc Sprint 06–08. Sprint Index ghi cả ba Sprint đã nghiệm thu. Đối chiếu [task specs](../sprint-06-frontend-redesign/tasks), [re-audit](../../reports/frontend-redesign/frontend-reaudit-report.md), [refinement QA](../../reports/frontend-redesign/REFINE-07-regression-visual-qa.md) và [baseline hiện tại](../../reports/frontend-redesign/visual-redesign-planning-report.md). Disposition ghi phạm vi initiative đề xuất. `IMPROVE` chuyển phần delta sang VDR task; các task lịch sử giữ trạng thái đã nghiệm thu.

| Task | Disposition | Evidence và gap | Mapping |
|---|---|---|---|
| REDESIGN-01 | KEEP | Audit gốc là baseline lịch sử. | VDR-10 |
| REDESIGN-02 | IMPROVE | V2 đang chạy; proposal bổ sung semantic role cho layout, dark contrast và elevation. | VDR-01 |
| REDESIGN-03 | IMPROVE | Shared primitives hiện hữu; cần hợp nhất variants/states và cách compose. | VDR-02 |
| REDESIGN-04 | IMPROVE | Shell đang hoạt động; làm rõ workspace context/active nav. | VDR-03 |
| REDESIGN-05 | IMPROVE | Giữ auth plumbing; đồng bộ form hierarchy và visual identity. | VDR-08 |
| REDESIGN-06 | IMPROVE | Giữ real API; KPI/overview/audit cần thứ tự đọc từ một header và grid. | VDR-04 |
| REDESIGN-07 | IMPROVE | Giữ CRUD và role/invite; tinh chỉnh members và action groups. | VDR-08 |
| REDESIGN-08 | IMPROVE | Giữ quyền và project flow; ưu tiên title/status/owner trên row. | VDR-05 |
| REDESIGN-09 | IMPROVE | Giữ query/filter; thống nhất toolbar và row density. | VDR-06 |
| REDESIGN-10 | IMPROVE | Giữ DnD, scroll và conflict recovery; làm rõ lane/card và detail hierarchy. | VDR-05/06 |
| REDESIGN-11 | IMPROVE | Giữ mention/upload; chia lại content hierarchy của tab. | VDR-06 |
| REDESIGN-12 | IMPROVE | Giữ realtime API; đồng bộ feed/bell row và unread state. | VDR-08 |
| REDESIGN-13 | IMPROVE | Giữ generate/edit/confirm; làm rõ context, staging và commit action. | VDR-07 |
| REDESIGN-14 | IMPROVE | Giữ profile read-only; làm rõ danh tính, metadata và đích settings. | VDR-08 |
| REDESIGN-15 | KEEP | Viewport/accessibility contract còn phù hợp; xác minh version mới qua gate. | VDR-09 |
| REDESIGN-16 | KEEP | Kết quả visual QA lịch sử còn là baseline; tạo evidence mới cho scope mới. | VDR-10 |
| ENV-01 | KEEP | Schema recovery ngoài scope, E2E My Tasks hoạt động trên test DB. | VDR-06 |
| REFINE-01 | KEEP | Tái sử dụng UI/UX Pro Max; bổ sung Taste trong quy trình review. | VDR-10 |
| REFINE-02 | KEEP | Giữ re-audit lịch sử; audit này ghi evidence riêng. | VDR-10 |
| REFINE-03 | IMPROVE | V2 là approved baseline; token delta trình duyệt riêng. | VDR-01 |
| REFINE-04 | IMPROVE | Giữ component contracts; đồng bộ variants, states và layout. | VDR-02/03 |
| REFINE-05A | IMPROVE | Giữ live data; cập nhật Dashboard/Workspace/Projects composition. | VDR-04/05/08 |
| REFINE-05B | IMPROVE | Giữ task semantics; tổ chức data rows và metadata/density. | VDR-05/06 |
| REFINE-06 | IMPROVE | Giữ API comments/attachments; dùng cùng inline feedback/form patterns. | VDR-06 |
| REFINE-07 | KEEP | Giữ historical evidence và baseline regression workflow. | VDR-09/10 |

Không có đề xuất `REOPEN` hay `SUPERSEDE` ở cấp task lịch sử. Các thay đổi refactor trình bày nằm trong VDR task cùng feature. `NEW TASK` áp dụng cho 10 VDR tasks, gồm foundation, core-workspace composition, AI/remainder và acceptance cross-route, theo [Roadmap](README.md). Các task tích hợp Sprint 09–11 giữ làm regression inputs cho dashboard/audit/socket, AI và release. QE Framework vẫn là proposal. Taste bổ sung tiêu chí alignment/copy/motion phù hợp, với browser gate riêng của ứng dụng.
