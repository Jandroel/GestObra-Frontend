# Frontend API Integration

Development API base URL:

```text
http://localhost:8080/api/v1
```

Production API base URL:

```text
/api/v1
```

## Services

HTTP services live under `core/auth/services` and each feature `services` folder:

- `AuthService`
- `UserService`
- `RoleService`
- `PermissionService`
- `ClientService`
- `ProjectService`
- `WorkerService`
- `ProjectWorkerService`
- `MaterialService`
- `InventoryService`
- `SupplierService`
- `PurchaseService`
- `ProgressReportService`
- `ProgressEvidenceService`
- `TaskService`
- `DailyLogService`
- `DashboardService`
- `CostService`
- `ProjectExpenseService`
- `ReportService`

## Interceptors

- `authInterceptor` adds `Authorization: Bearer <token>`.
- `errorInterceptor` stores the latest API error and logs out on `401`.

## Error Handling

Feature pages use `ApiErrorService.message(error)` to surface backend validation and business-rule errors.

## Contract Notes

- Paginated backend responses map to `PageResponse<T>`.
- Standard backend responses map to `ApiResponse<T>`.
- Report export currently returns a prepared status; no file download is expected in this version.
