# Tài Liệu Đối Chiếu API Sau Khi Gộp Controller (UI Mapping)

> [!NOTE]
> Toàn bộ **route cũ** vẫn được giữ song song (không gây lỗi `404` cho UI hiện tại). Frontend/UI có thể chuyển dần sang **route mới** theo bảng dưới đây.

---

## 1. Nhóm Client → `ClientController`

Gộp 8 controller nhỏ (`ClientAuth`, `Profile`, `ClientVoucher`, `ClientOutput`, `ClientRepair`, `ClientFinanceContract`, `Invoice`, `Catalog`) vào [ClientController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/ClientController.cs).

| Method | Route cũ (vẫn hoạt động)                       | Route mới                       | Action                  | Ghi chú / Auth                                    |
| ------ | ---------------------------------------------- | ------------------------------- | ----------------------- | ------------------------------------------------- |
| `POST` | `/ClientAuth/LoginPhone`                       | `/Client/LoginPhone`            | `LoginPhone`            | `[AllowAnonymous]`, Body: `LoginPhoneRequest`     |
| `POST` | `/ClientAuth/VerifyOtp`                        | `/Client/VerifyOtp`             | `VerifyOtp`             | `[AllowAnonymous]`, Body: `VerifyOtpRequest`      |
| `GET`  | `/Profile/GetProfile`                          | `/Client/GetProfile`            | `GetProfile`            | `[Authorize]`                                     |
| `PUT`  | `/Profile/UpdateProfile`                       | `/Client/UpdateProfile`         | `UpdateProfile`         | `[Authorize]`, Body: `UpdateProfileRequest`       |
| `GET`  | `/ClientVoucher/GetPersonalVouchers`           | `/Client/GetPersonalVouchers`   | `GetPersonalVouchers`   | `[Authorize]`                                     |
| `GET`  | `/ClientOutput/GetPersonalOutputs`             | `/Client/GetPersonalOutputs`    | `GetPersonalOutputs`    | `[Authorize]`, Query: `SieveModel`                |
| `GET`  | `/ClientRepair/GetPersonalRepairs`             | `/Client/GetPersonalRepairs`    | `GetPersonalRepairs`    | `[Authorize]`, Query: `SieveModel`                |
| `GET`  | `/ClientFinanceContract/GetMyFinanceContracts` | `/Client/GetMyFinanceContracts` | `GetMyFinanceContracts` | `[Authorize]`                                     |
| `GET`  | `/Invoice/GetMyInvoices`                       | `/Client/GetMyInvoices`         | `GetMyInvoices`         | `[Authorize]`                                     |
| `GET`  | `/Invoice/GetInvoiceDetail`                    | `/Client/GetInvoiceDetail`      | `GetInvoiceDetail`      | `[Authorize]`, Query: `int id`                    |
| `GET`  | `/Catalog/GetProducts`                         | `/Client/GetProducts`           | `GetProducts`           | `[AllowAnonymous]`, Query: `search`, `categoryId` |
| `GET`  | `/Catalog/GetProductDetail`                    | `/Client/GetProductDetail`      | `GetProductDetail`      | `[AllowAnonymous]`, Query: `int id`               |
| `POST` | `/Catalog/RequestConsultation`                 | `/Client/RequestConsultation`   | `RequestConsultation`   | `[AllowAnonymous]`, Body: `ConsultationRequest`   |

---

## 2. Nhóm Lương & Hoa Hồng → `CommissionController`

Gộp `PayrollController` vào [CommissionController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/CommissionController.cs).

| Method | Route cũ (vẫn hoạt động) | Route mới             | Action       | Quyền                                          |
| ------ | ------------------------ | --------------------- | ------------ | ---------------------------------------------- |
| `GET`  | `/Payroll/GetSummary`    | `/Payroll/GetSummary` | `GetSummary` | `Admin/Accountant.PayrollManagement.View`      |
| `POST` | `/Payroll/Approve`       | `/Payroll/Approve`    | `Approve`    | `Admin/Accountant.PayrollManagement.Configure` |

> [!TIP]
> `CommissionController` đã có sẵn `GET /Commission/GetRecords`, `GET /Commission/GetPayrollSummary`, `POST /Commission/ApprovePayroll`.

---

## 3. Nhóm Cấu Hình → `SettingController`

Gộp `DepositSettingController` vào [SettingController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/SettingController.cs).

| Method | Route cũ (vẫn hoạt động)         | Route mới                        | Action                  | Ghi chú                             |
| ------ | -------------------------------- | -------------------------------- | ----------------------- | ----------------------------------- |
| `GET`  | `/DepositSetting/GetSettings`    | `/DepositSetting/GetSettings`    | `GetDepositSettings`    | Trả cấu hình đặt cọc                |
| `GET`  | `/DepositSetting/GetHistory`     | `/DepositSetting/GetHistory`     | `GetDepositHistory`     | Trả lịch sử thay đổi                |
| `PUT`  | `/DepositSetting/UpdateSettings` | `/DepositSetting/UpdateSettings` | `UpdateDepositSettings` | Body: `UpdateDepositSettingRequest` |

---

## 4. Nhóm Kho & Sổ Kho → `InventoryReportController`

Gộp `InventoryLedgersController` vào [InventoryReportController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/InventoryReportController.cs).

| Method | Route cũ (vẫn hoạt động)                  | Route mới                                 | Action                  | Quyền                              |
| ------ | ----------------------------------------- | ----------------------------------------- | ----------------------- | ---------------------------------- |
| `GET`  | `/InventoryLedgers/GetInventoryLedger`    | `/InventoryLedgers/GetInventoryLedger`    | `GetInventoryLedger`    | `Warehouse.ReceiptManagement.View` |
| `GET`  | `/InventoryLedgers/ExportInventoryLedger` | `/InventoryLedgers/ExportInventoryLedger` | `ExportInventoryLedger` | `Warehouse.ReceiptManagement.View` |

---

## 5. Nhóm Thống Kê & Marketing → `AnalyticsController`

Gộp `SalesReportsController` và `MarketingController` vào [AnalyticsController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/AnalyticsController.cs).

| Method | Route cũ (vẫn hoạt động)           | Route mới                          | Action                  | Quyền / Auth                                        |
| ------ | ---------------------------------- | ---------------------------------- | ----------------------- | --------------------------------------------------- |
| `GET`  | `/SalesReports/GetSalesReport`     | `/SalesReports/GetSalesReport`     | `GetSalesReport`        | `Admin/Accountant/Factory.DashboardManagement.View` |
| `GET`  | `/Marketing/GetVisitorTracking`    | `/Marketing/GetVisitorTracking`    | `GetVisitorTracking`    | `[Authorize]`, Query: `int take = 100`              |
| `GET`  | `/Marketing/GetProductViewHistory` | `/Marketing/GetProductViewHistory` | `GetProductViewHistory` | `[Authorize]`, Query: `GetProductViewHistoryQuery`  |

---

## 6. Nhóm User, Loyalty & Notification → `UserController`

Gộp `LoyaltyController` và `NotificationController` vào [UserController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/UserController.cs).

| Method | Route cũ (vẫn hoạt động)              | Route mới                             | Action                  | Ghi chú                            |
| ------ | ------------------------------------- | ------------------------------------- | ----------------------- | ---------------------------------- |
| `GET`  | `/Loyalty/GetMembers`                 | `/Loyalty/GetMembers`                 | `GetLoyaltyMembers`     | `[Authorize]`, Query: `SieveModel` |
| `GET`  | `/Notification/GetNotificationStream` | `/Notification/GetNotificationStream` | `GetNotificationStream` | `[Authorize]`, SSE stream          |

---

## 7. Nhóm Chat Tools (AI Sidecar) → `PublicChatToolsController`

Gộp `StoreChatEscalationToolController` vào [PublicChatToolsController.cs](file:///d:/AEM/AnhEmMotor-Backend/AnhEmMotor.WebApi/Controllers/PublicChatToolsController.cs).

| Method | Route cũ (vẫn hoạt động)            | Route mới                           | Action     | Ghi chú                                                                      |
| ------ | ----------------------------------- | ----------------------------------- | ---------- | ---------------------------------------------------------------------------- |
| `POST` | `/StoreChatEscalationTool/Escalate` | `/StoreChatEscalationTool/Escalate` | `Escalate` | `[AllowAnonymous]`, `[LocalhostOnly]`, Body: `EscalateToStaffForChatRequest` |

---

## 8. Các Endpoint Đổi `[FromRoute]` → `[FromQuery]` (UI cần truyền Query String)

> [!IMPORTANT]
> Trước đây các endpoint này nhận tham số qua route (`/Action/{id}`), nay thống nhất nhận qua query string (`/Action?id=...`).

| Controller                    | Action                            | HTTP     | Cách gọi cũ                                                        | Cách gọi mới (Query String)                                                                   |
| ----------------------------- | --------------------------------- | -------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `ClientVehicleController`     | `GetVehicleDetail`                | `GET`    | `/ClientVehicle/GetVehicleDetail/{id}`                             | `/ClientVehicle/GetVehicleDetail?id={id}`                                                     |
| `ClientVehicleController`     | `GetVehicleHistory`               | `GET`    | `/ClientVehicle/GetVehicleHistory/{id}`                            | `/ClientVehicle/GetVehicleHistory?id={id}`                                                    |
| `DebtPaymentsController`      | `GetReceiptsWithDebtBySupplierId` | `GET`    | `/DebtPayments/GetReceiptsWithDebtBySupplierId/{supplierId}`       | `/DebtPayments/GetReceiptsWithDebtBySupplierId?supplierId={supplierId}`                       |
| `DebtPaymentsController`      | `PaySupplierDebt`                 | `POST`   | `/DebtPayments/PaySupplierDebt/{supplierId}`                       | `/DebtPayments/PaySupplierDebt?supplierId={supplierId}` (+ Body)                              |
| `DebtPaymentsController`      | `GetSupplierDebtLogs`             | `GET`    | `/DebtPayments/GetSupplierDebtLogs/{supplierId}`                   | `/DebtPayments/GetSupplierDebtLogs?supplierId={supplierId}`                                   |
| `DebtPaymentsController`      | `ViewDebtProofImage`              | `GET`    | `/DebtPayments/ViewDebtProofImage/{mediaFileId}`                   | `/DebtPayments/ViewDebtProofImage?mediaFileId={mediaFileId}`                                  |
| `FinanceContractsController`  | `GetFinanceContractDetail`        | `GET`    | `/FinanceContracts/GetFinanceContractDetail/{financeContractId}`   | `/FinanceContracts/GetFinanceContractDetail?financeContractId={financeContractId}`            |
| `FinanceContractsController`  | `UpdateFinanceContract`           | `PUT`    | `/FinanceContracts/UpdateFinanceContract/{financeContractId}`      | `/FinanceContracts/UpdateFinanceContract?financeContractId={financeContractId}` (+ Body)      |
| `FinanceContractsController`  | `DeleteFinanceContract`           | `DELETE` | `/FinanceContracts/DeleteFinanceContract/{financeContractId}`      | `/FinanceContracts/DeleteFinanceContract?financeContractId={financeContractId}`               |
| `FinanceContractsController`  | `UpdateDisbursementPayment`       | `POST`   | `/FinanceContracts/UpdateDisbursementPayment/{financeContractId}`  | `/FinanceContracts/UpdateDisbursementPayment?financeContractId={financeContractId}` (+ Body)  |
| `FinanceContractsController`  | `UpdateCavetState`                | `POST`   | `/FinanceContracts/UpdateCavetState/{financeContractId}`           | `/FinanceContracts/UpdateCavetState?financeContractId={financeContractId}` (+ Body)           |
| `FinanceContractsController`  | `UploadDisbursementEvidence`      | `POST`   | `/FinanceContracts/UploadDisbursementEvidence/{financeContractId}` | `/FinanceContracts/UploadDisbursementEvidence?financeContractId={financeContractId}` (+ Form) |
| `InventoryReceiptsController` | `GetInventoryReceiptAuditLogs`    | `GET`    | `/InventoryReceipts/GetInventoryReceiptAuditLogs/{id}`             | `/InventoryReceipts/GetInventoryReceiptAuditLogs?id={id}`                                     |

---

## 9. `ConversionToolController` (Refactor sang `IS_ConversionTool` / `ResponseData<T>`)

| HTTP     | Route cũ                         | Route mới                            | Thay đổi tham số / Response                                                                         |
| -------- | -------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `GET`    | `/ConversionTool/GetAll`         | `/ConversionTool/GetListByFullParam` | Query: `MReq_ConversionTool_FullParam`, trả `ResponseData<List<MRes_ConversionTool>>`               |
| `GET`    | — (mới)                          | `/ConversionTool/GetById?id={id}`    | Query: `int id`, trả `ResponseData<MRes_ConversionTool>`                                            |
| `POST`   | `/ConversionTool/Create`         | `/ConversionTool/Create`             | Đổi từ `[FromBody]` sang `[FromQuery] MReq_ConversionTool`, trả `ResponseData<MRes_ConversionTool>` |
| `PUT`    | `/ConversionTool/Update`         | `/ConversionTool/Update`             | Đổi từ `[FromBody]` sang `[FromQuery] MReq_ConversionTool`, trả `ResponseData<MRes_ConversionTool>` |
| `DELETE` | `/ConversionTool/Delete?id={id}` | `/ConversionTool/Delete?id={id}`     | Query: `int id`, trả `ResponseData<bool>`                                                           |

---

## 10. Lưu ý về hậu tố `Async` trên tên Action C#

- Các action đã được bỏ hậu tố `Async` trong code C# (ví dụ `LoginAsync` → `Login`, `GetSuppliersAsync` → `GetSuppliers`).
- **Route URL không thay đổi** (vì ASP.NET Core mặc định `SuppressAsyncSuffixInActionNames = true` khi dùng `[Route("[controller]/[action]")]`), nên UI không cần sửa URL cho các action chỉ bỏ `Async`.
