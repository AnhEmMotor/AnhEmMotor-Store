# QUY CHUẨN CODING SOURCE UI NUXT 4 / VUE 3

> Handbook chuẩn hóa cho Developer và AI — JavaScript / Nuxt 4 / Vue 3 / SSR / Tailwind CSS 4 / Pinia / TanStack Vue Query / Axios / SignalR.
>
> Phiên bản đề xuất 1.0 — 01/12/2026. Chuyển đổi từ `QUY_CHUAN_CODING_SOURCE_UI_ASP(1).md` theo bộ công nghệ được cung cấp. Đây là quy chuẩn kiến trúc mục tiêu, không phải bản audit source Nuxt đang chạy. Các tên file, endpoint, quyền và response mẫu phải đối chiếu repository thực tế trước khi áp dụng.

## MỤC LỤC

| Phần | Nội dung |
|---|---|
| 0 | Cách đọc và thứ tự ưu tiên |
| I | UTF-8, tiếng Việt và chống mojibake |
| II | Kiến trúc source và trách nhiệm từng tầng |
| III | Vùng được sửa và vùng nhạy cảm |
| IV | Routing, plugin, auth và context |
| V | Quy tắc đặt tên |
| VI | Cấu trúc file JavaScript và Vue |
| VII | Null, ép kiểu và dữ liệu |
| VIII | Response envelope và API |
| IX | Composable, Query và Mutation |
| X | Utility và helper dùng chung |
| XI | CRUD end-to-end |
| XII | Render list, table và phân trang |
| XIII | Modal, panel và multi-row |
| XIV | Ngày giờ |
| XV | Event binding và DOM |
| XVI | Tailwind CSS 4 và UI |
| XVII | Layout, plugin và asset |
| XVIII | Report và dashboard |
| XIX | Thư viện và dependency |
| XX | Model, Service, Query, Composable và Nitro |
| XXI | Permission và bảo mật |
| XXII | SEO, Content, sitemap và PWA |
| XXIII | Config, Secret và Environment |
| XXIV | Comment và Format |
| XXV | Lỗi thường gặp và vùng core |
| XXVI | Quy trình tạo module mới |
| XXVII | Quy trình cho AI |
| XXVIII | Checklist trước commit |
| XXIX | Quick reference |
| XXX | Kết luận kiến trúc |

---
# PHẦN 0 — CÁCH ĐỌC VÀ THỨ TỰ ƯU TIÊN

## 0.1. Quy chuẩn thực thi

Ưu tiên: yêu cầu nghiệp vụ → contract API, bảo mật và pattern source đang chạy → handbook này → tài liệu đúng phiên bản thư viện → best practice chung. Nếu source khác handbook, ghi nhận khác biệt; không tự migration trong task feature. Pattern cũ không được dùng để biện minh cho lỗi bảo mật hoặc rò dữ liệu SSR.

## 0.2. Trước khi code

- Đọc `package.json`, lockfile, `nuxt.config.ts`, cấu hình lint/format, cây thư mục và 1–2 module cùng loại.
- Tìm plugin Axios, QueryClient, auth middleware, store, component form/table/modal, helper format hiện có.
- Xác định API thật, HTTP method, payload, envelope, quyền và môi trường thực thi.
- Không bịa tên helper, composable, API, quyền hay event Hub. Ví dụ trong handbook là quy ước đề xuất, không khẳng định các file đã tồn tại.

## 0.3. Triết lý

Functional, thực dụng, ít tầng trung gian. Vue render khai báo; JavaScript xử lý logic; Tailwind trước CSS custom; tái sử dụng hạ tầng. Không đưa MVC Controller, jQuery hoặc global state từ source cũ vào Nuxt một cách máy móc. Không tạo wrapper chỉ để bọc vài dòng; chỉ tách khi có trách nhiệm riêng, cần test hoặc tái sử dụng. Backend là nguồn sự thật của nghiệp vụ và quyền.

# PHẦN I — UTF-8, TIẾNG VIỆT VÀ CHỐNG MOJIBAKE

## 1. Encoding bắt buộc

Mọi file `.vue`, `.js`, `.ts`, `.css`, `.json`, `.md`, `.yml`, `.env` dùng UTF-8; ưu tiên không BOM cho file mới. Giữ BOM/newline file cũ khi patch nếu không có yêu cầu chuyển đổi. Không ghi lại cả file qua terminal sai encoding. Kiểm tra diff tiếng Việt sau sửa; tìm `Ã`, `Â`, `â€`, `áº`, `á»`, `Æ°`, `ðŸ` theo ngữ cảnh. Không chữa lỗi encoding bằng font CSS. Nuxt quản lý charset ở head gốc, không lặp trong từng component.

```python
from pathlib import Path
path = Path('app/pages/index.vue')
raw = path.read_bytes()
text = raw.decode('utf-8-sig')
# Khi sửa thực tế, bảo toàn BOM và newline nếu có.
```

# PHẦN II — KIẾN TRÚC SOURCE VÀ TRÁCH NHIỆM TỪNG TẦNG

## 2. Baseline công nghệ

Nuxt 4, Vue 3 Composition API, SSR bật; JavaScript ES modules là chính, TypeScript cho cấu hình; Tailwind CSS 4, Nuxt Icon, Nuxt Image; Pinia; TanStack Vue Query (ví dụ API v5); Axios; Microsoft SignalR; Nuxt SEO, Nuxt Content (ví dụ collection v3), sitemap động; Vite, ESLint, Prettier, Husky, lint-staged; Node.js, PM2, GitHub Actions. Không tự nâng version hoặc đổi package manager. Phiên bản minor/patch theo lockfile thực tế.

### 2.1. Hai luồng hợp lệ — phải xác định source dùng luồng nào

```text
Browser / SSR Vue
  → Page / Component
  → Composable (nếu cần điều phối UI)
  → Query / Mutation
  → Service
  → Axios plugin
  → Backend API
  → Database (thuộc Backend)
```

Nếu source chọn BFF, đích Axios là endpoint Nuxt cùng origin:

```text
Browser / SSR → Query → Service → HTTP client
  → Nitro server/api → server service / upstream client
  → Backend API → Database
```

BFF dùng cho secret, session phía server, proxy có kiểm soát hoặc tổng hợp response. Không bắt buộc tạo BFF cho mọi endpoint nếu source đã gọi trực tiếp an toàn. Không tự thay đổi mô hình xác thực. SSR request đến BFF phải chuyển cookie cần thiết theo request một cách có chủ đích; Axios Node không tự thừa kế cookie trình duyệt. Không forward toàn bộ headers hoặc token sang host tùy ý.

### 2.2. SSR và Hydration

Lần truy cập đầu: Node/Nitro dựng HTML, dữ liệu SSR được serialize có kiểm soát, browser hydrate rồi Vue tiếp quản. Điều hướng tiếp theo thường chạy client. `setup()` có thể chạy cả hai môi trường. `onMounted()` chỉ chạy client. Không dùng `window`, `document`, `localStorage`, geolocation, map SDK trong SSR; dùng `.client.js`, `<ClientOnly>` hoặc `onMounted` theo phạm vi. Không tắt SSR toàn site để chữa một widget. Không render `Math.random()`, `Date.now()` hoặc locale/timezone không nhất quán giữa server và client. Không dùng singleton mutable chứa user/cache ở server.

## 3. Cây thư mục mục tiêu

```text
project/
├── app/
│   ├── app.vue
│   ├── error.vue
│   ├── assets/css/main.css
│   ├── pages/companies/index.vue
│   ├── components/
│   │   ├── common/
│   │   └── company/CompanyForm.vue
│   ├── layouts/default.vue
│   ├── middleware/auth.js
│   ├── plugins/
│   │   ├── axios.js
│   │   ├── vue-query.js
│   │   └── signalr.client.js
│   ├── composables/useCompany.js
│   ├── queries/company.query.js
│   ├── services/company.service.js
│   ├── models/company.model.js
│   ├── stores/ui.store.js
│   ├── constants/company-status.js
│   └── utils/
├── server/
│   ├── api/
│   ├── middleware/
│   ├── services/                  # nếu cần BFF
│   └── utils/
├── shared/                       # code thuần dùng server/client
├── content/
├── public/
├── .github/workflows/
├── .husky/
├── nuxt.config.ts
├── content.config.ts
├── eslint.config.mjs
├── .prettierrc
├── .env.example
├── ecosystem.config.cjs
├── package.json
└── lockfile
```

`services`, `queries`, `models`, `constants` là thư mục quy ước team, không mặc nhiên auto-import. Dùng import tường minh. `components`, `composables`, `utils`, `plugins`, `pages`, `layouts`, `middleware` tuân theo quy tắc scan Nuxt; thư mục con phải kiểm tra cấu hình scan. `stores` dùng tích hợp `@pinia/nuxt`, kiểm tra cấu hình nếu lồng thư mục. Cho phép tổ chức theo domain nếu source đã chọn; không trộn hai kiến trúc trong một task.

## 4. Giải thích từng khu vực — trách nhiệm và giới hạn

### 4.1. `app/pages/` — tầng trang (View)

Nhận route params/query, chọn layout, middleware, SEO; ghép component và gọi composable/query. Sở hữu trạng thái chỉ thuộc trang. Không chứa URL Backend, Axios interceptor, parsing token, business rule backend hay cache thủ công. Trang CRUD nhỏ có thể gọi query trực tiếp, không ép tạo composable nếu không cần.

### 4.2. `app/components/` — tầng giao diện tái sử dụng

Nhận props, render template, phát emit, dùng slot. Component form có thể giữ draft và validate UI; component bảng không tự biết endpoint. Không mutate props; không tự lưu cùng dữ liệu lên store khi cha đã sở hữu. Component domain đặt trong domain; common chỉ chứa hành vi thực sự dùng chung. Nuxt có thể ghép prefix tên theo đường dẫn, kiểm tra tên auto-import hoặc import tường minh.

### 4.3. `app/composables/` — điều phối logic UI

Tương đồng một phần với JS controller/ViewModel cũ: quản lý filter, chọn row, mở modal, điều phối mutation, computed, lifecycle. Không gọi Axios trực tiếp nếu có service/query; không tự viết cache cạnh Vue Query; không nhận quyền từ filter để thay backend. Một composable trả API nhỏ, rõ ràng (`filters`, `openForm`, `submit`, `closeForm`). Không tạo composable chỉ để đổi tên một hàm.

### 4.4. `app/queries/` — server state

Quy định query key, queryFn, enabled, staleTime, pagination, mutation và invalidation. Trả trạng thái reactive của TanStack; không render HTML, không tự tạo Axios, không quyết định toast toàn cục. QueryFn đọc tham số từ key hoặc snapshot nhất quán. Mutation không retry tự động cho ghi không idempotent. Cache là bản sao dữ liệu server, không phải database.

### 4.5. `app/services/` — contract HTTP

Tương đồng `S_*` trong MVC. Mỗi method thể hiện endpoint, query/body, method, dữ liệu trả về; dùng Axios instance được inject. Không render, toast, quản lý modal, cache hoặc logic điều hướng. Không tạo class/interface giả kiểu C# cho mọi service. Có thể dùng factory nhận client hoặc `useXxxService()` lấy client trong Nuxt context. Không gọi `useNuxtApp()` lần đầu trong callback async ngoài context; lấy dependency từ đầu setup.

### 4.6. `app/models/` — contract dữ liệu/form (tùy nhu cầu)

JavaScript dùng object, factory draft, JSDoc hoặc mapper thuần khi shape cần đổi. Không bắt buộc class `M_`, `EM_`, `VM_`. API response giữ contract; draft form độc lập; payload whitelist field được phép gửi. Không mặc định spread toàn bộ row vào body update. TypeScript cấu hình không thay thế validation runtime.

### 4.7. `app/stores/` — Pinia application state

Lưu theme, sidebar, thông tin phiên đã lọc, lựa chọn dùng xuyên màn. Store có state/getters/actions, tạo state qua factory; không lưu raw token, socket, DOM, QueryClient vào state serialize. Không copy danh sách API từ Query vào Pinia. Nếu store dùng ngoài component, lấy Pinia instance đúng request; không tạo global store tại module scope.

### 4.8. `app/plugins/` — hạ tầng khởi tạo

Tạo Axios, QueryClient theo Nuxt app/request; inject bằng `provide`. SignalR chỉ client. Không thêm endpoint feature vào plugin; không tạo interceptor mỗi lần mở modal. Plugin dependency phải rõ thứ tự; dùng metadata hoặc tên file theo convention source. Không đổi plugin lõi để chữa một feature.

### 4.9. `app/middleware/` — route guard

Điều hướng dựa trên trạng thái phiên, quyền UI; có thể chạy server và client. Không thay authorization backend; tránh redirect loop và không đọc localStorage vô điều kiện. `server/middleware/` khác: xử lý HTTP request Nitro, không phải Vue navigation guard.

### 4.10. `server/api`, `server/services`, `server/utils` — BFF tùy kiến trúc

Handler đọc input, validate, xác thực, gọi server service, trả DTO/error HTTP. Service server biết upstream endpoint, dùng private runtime config và credential đúng request. Không cho browser điều khiển URL đích; không đưa secret xuống payload; không truy DB nghiệp vụ chỉ vì Nuxt có server. Middleware chung chỉ xử lý cross-cutting (auth/context/log); route handler giữ trách nhiệm feature. Nếu dự án không có BFF, không tự dựng tầng này.

### 4.11. `app/utils`, `app/constants`, `shared`

Utils là hàm thuần format, normalize, validate đơn giản. Constants chứa enum, label, key, không chứa mutable state. Shared chỉ code có thể dùng cả hai runtime; không import browser API, secret hoặc server-only package vào shared client bundle. Không gom logic domain vào `common.js` khổng lồ.

### 4.12. `layouts`, `app.vue`, `error.vue`

Layout sở hữu header/sidebar/footer, slot nội dung và hành vi dùng chung. `app.vue` là root, `error.vue` xử lý lỗi cấp ứng dụng. Không tải lại dữ liệu mọi feature trong layout; không biến global error page thành nơi xử lý validation form.

### 4.13. `assets`, `public`, build và vendor

Assets qua Vite, dùng CSS/font/image cần transform. Public phục vụ file tĩnh theo URL gốc; không chứa secret. `.nuxt`, `.output`, `node_modules` là generated/vendor, cấm sửa trực tiếp. Sửa source rồi build lại. Không commit artifact nếu pipeline không yêu cầu.

### 4.14. `content`, SEO, deploy

Content lưu nội dung biên tập theo collection; không thay API nghiệp vụ. Sitemap chỉ URL công khai canonical. PM2 quản lý process production, GitHub Actions kiểm tra/build/deploy; không nhét logic runtime vào workflow.

### 4.15. Đối chiếu MVC → Nuxt

| MVC cũ | Nuxt mục tiêu | Khác biệt |
|---|---|---|
| Index.cshtml / Partial | Page / Component | Render reactive, props/emit |
| JS controller | Script setup / Composable | Không thao tác DOM thủ công |
| Controller BFF | Nitro handler (nếu BFF) | Chỉ HTTP server, không đồng nhất với composable |
| S_* / ICallBaseApi | Service / Axios plugin | Endpoint và transport tách biệt |
| M_/EM_/VM_ | DTO / draft / mapper | Object JS, chỉ tạo shape khi cần |
| custom-hook.js | Query, mutation, composable | Lifecycle và cache do thư viện quản lý |
| utility_lib.js | utils / shared | Hàm thuần, import rõ |
| BaseController | auth context / server utils | Theo request, không singleton |
| Bootstrap | Tailwind CSS 4 | Token và utility class |

# PHẦN III — VÙNG ĐƯỢC SỬA VÀ VÙNG NHẠY CẢM

## 5. Phân cấp

| Vùng | Ví dụ | Quy tắc |
|---|---|---|
| Feature | pages, component domain, service/query/model domain | Sửa theo task, test luồng |
| Shared | common component, utils, layout, CSS token | Tìm references, test màn liên quan |
| Core | Axios, QueryClient, auth, SignalR, runtimeConfig, Nitro middleware | Chỉ sửa khi task thuộc hạ tầng; kiểm tra SSR và bảo mật |
| Build/vendor | node_modules, .nuxt, .output | Không sửa tay |
| Deployment | workflow, PM2, lockfile | Chỉ đổi có lý do, review và rollback |

Thêm API mới → thêm method service/query, không chỉnh Axios core. Không rename hàng loạt, đổi formatter toàn repo, nâng dependency hoặc xóa file ngoài task.

# PHẦN IV — ROUTING, PLUGIN, AUTH VÀ CONTEXT

## 6. Route theo file

`app/pages/companies/index.vue` → `/companies`; `[id].vue` → `/companies/:id`; `news/[slug].vue` → `/news/:slug`. URL lowercase kebab-case; tên route sinh tự động phải xác nhận nếu dùng named navigation. `useRoute()` của Nuxt; `navigateTo()` phải return trong middleware. Không tạo Vue Router thứ hai. Param route là input không tin cậy: validate số/UUID theo API, không nối URL tùy ý.

## 7. Layout và route meta

```vue
<script setup>
definePageMeta({ layout: 'default', middleware: ['auth'] });
useHead({ title: 'Quản lý công ty' });
</script>
```

Tên middleware/layout ví dụ phải tồn tại. Route query là nguồn sự thật nếu cần share URL/filter; không tạo vòng watch route ↔ store. Khi đổi filter reset page về 1; chỉ điều hướng khi giá trị thực sự đổi.

## 8. Dependency injection

Nuxt plugin inject `$api`; service lấy dependency đồng bộ trong setup. Không gọi `axios.create()` ở mỗi component. Không import module chứa instance SSR toàn cục. Pure function nhận dependency làm argument khi cần test. Không gọi composable Nuxt từ module scope hoặc callback tùy ý.

## 9. Auth và session

Chọn theo source: cookie HttpOnly + Secure + SameSite phù hợp (BFF ưu tiên nếu cần giữ token phía server) hoặc Bearer theo contract. Với SSR, phiên cần được xác minh phía server; localStorage không đủ. Cookie auth cross-origin cần CORS credentials đúng origin và CSRF protection. `401` hết phiên; `403` thiếu quyền; không đồng nhất. Refresh token nếu có phải single-flight theo phiên/request, giới hạn retry, tránh replay mutation tùy tiện. Logout dừng Hub, hủy request, clear query cache và store; kiểm tra đăng nhập người khác không thấy dữ liệu cũ.

## 10. Context và quyền

Auth composable/store chỉ expose user DTO an toàn, quyền UI, tenant đang chọn. Backend xác thực tenant và quyền thực tế. Không đưa accountId/companyId từ client làm bằng chứng phân quyền. Filter nullable giữ nghĩa contract; nếu scope bắt buộc thì backend áp scope riêng. SSR cache dữ liệu riêng tư không được dùng chung giữa người dùng; response cá nhân không cache public.

# PHẦN V — QUY TẮC ĐẶT TÊN

## 11. File và folder

| Thành phần | Convention file mới |
|---|---|
| Page / route folder | kebab-case, index.vue, [id].vue |
| Component | PascalCase: CompanyForm.vue |
| Composable | useCompany.js |
| Service | company.service.js |
| Query | company.query.js |
| Store | ui.store.js, useUiStore |
| Model | company.model.js |
| Constant | company-status.js |
| Plugin | axios.js, signalr.client.js |
| Server route | companies.get.js, [id].put.js theo cấu trúc Nitro |
| CSS | main.css hoặc domain scoped |

Không dùng `common2`, `new-final`, `temp-v2` để né file đúng trách nhiệm. File cũ giữ convention nếu không migration.

## 12. Hàm

Đề xuất camelCase theo hệ sinh thái JS/Vue: `loadData`, `openForm`, `submitForm`, `deleteCompany`, `useCompany`. MVC cũ dùng PascalCase cho business JS; không bê nguyên sang module mới. PascalCase dành cho component/class. Boolean `is`, `has`, `can`; event handler `handleSubmit`, `handleClose`; emit `submit`, `update:modelValue`. Không thêm `Async` bắt buộc nếu source không dùng.

## 13. Biến

`companies`, `selectedCompanyId`, `company`, `totalCount`, `isPending`, `canEdit`. Ưu tiên `const`, `let` khi gán lại, không `var` trong file mới. Ref dùng tên nghĩa nghiệp vụ, không prefix `_` bắt buộc. Template ref `formRef`, `chartRef`. Không shadow state của query bằng flag trùng. Destructure Pinia state bằng `storeToRefs` khi cần giữ reactivity; action có thể lấy trực tiếp.

## 14. Enum, constant, lookup

```js
export const EN_COMPANY_STATUS = Object.freeze({
    INACTIVE: 0,
    ACTIVE: 1,
});
```

Giữ tinh thần `EN_` của mẫu MVC cho enum nghiệp vụ; key/value theo contract. Không tự suy đoán giá trị. Class Tailwind phải xuất hiện đầy đủ dạng literal, không `bg-${color}-500`. Lookup hữu hạn bằng object tĩnh hoặc Map khi có nhu cầu thật, không tạo dictionary động phức tạp cho mọi danh sách.

## 15. HTML id và class

ID dùng khi label/ARIA/anchor/test cần; phải duy nhất, không dùng ID làm cơ chế binding. Class custom kebab-case mô tả vai trò. Dùng `data-testid` ổn định nếu team có test UI; không tạo selector dựa vào class màu. Label liên kết input bằng id duy nhất; component lặp dùng `useId()` nếu phù hợp.

## 16. TypeScript và JSDoc

File config `.ts` theo Nuxt; JS nghiệp vụ không ép chuyển TS. JSDoc cho contract khó hiểu, không mô phỏng toàn bộ C# model. Không dùng `any` để né lỗi ở file TS. Không đổi type chỉ để build qua; phân biệt kiểu compile và dữ liệu runtime.

# PHẦN VI — CẤU TRÚC FILE JAVASCRIPT VÀ VUE

## 17. Thứ tự file

SFC ưu tiên `<script setup>` → `<template>` → `<style scoped>` (nếu cần). Trong script: import → props/emits → dependency/context → constants/state → computed/query → actions → watch/lifecycle. Đặt dependency trước chỗ dùng, không ép thứ tự nếu ảnh hưởng execution. Service: import → factory/dependency → method theo nhóm read/write. Query: key factory → query → mutation. Không đặt side effect ở module scope.

## 18. File lớn

Chia theo trách nhiệm: bảng, form, chart, filter là component khi có boundary thật; logic reactive tách composable khi đáng kể. Không tách mỗi phép gán thành helper; không ép một file = một module nếu dashboard nhiều cụm. Comment nhóm `// ===== Bộ lọc =====` khi hữu ích. Tránh chain map/filter/reduce dài làm mất khả năng debug.

## 19. Cấu trúc hàm

Input → normalize → validate → early return → gọi query/mutation/service đúng tầng → xử lý kết quả → cập nhật UI. `try/catch` ở tầng thực sự có khả năng xử lý lỗi, không bắt rồi nuốt lỗi. `finally` cho resource cần giải phóng, không tự tạo loading nếu Query đã quản lý. `for...of` khi nhiều bước hoặc await tuần tự, `Promise.all` khi độc lập và giới hạn concurrency phù hợp. Không `forEach(async ...)` khi cần chờ.

# PHẦN VII — NULL, ÉP KIỂU VÀ DỮ LIỆU

## 20. Null check thực dụng

```js
const name = company?.name ?? '';
const count = result?.totalCount ?? 0;
const isActive = company?.status === EN_COMPANY_STATUS.ACTIVE;
```

`??` giữ `0`, `false`, `''`; `||` chỉ dùng nếu các giá trị falsy thực sự không hợp lệ. `Number('')` và `Number(null)` là 0; kiểm tra empty trước ép kiểu. ID lớn vượt safe integer giữ string. Không `Boolean('false')` vì kết quả true. Không fallback mảng rỗng để che response sai shape; validate ở boundary nếu contract quan trọng.

### 20.1. Sentinel và filter

`0` chỉ là tạo mới/chưa chọn nếu API quy định; `-1` chỉ là tất cả nếu contract quy định; null/undefined/empty string khác nhau. Axios có thể bỏ null/undefined trong query serialization mặc định; nếu API yêu cầu biểu diễn null khác, cấu hình serialization đúng endpoint. Không tự thay null bằng user ID. Required parameter không có default vô nghĩa. Page/record phải theo contract, không tự tải 1000 bản ghi.

### 20.2. Số và ngày

Dữ liệu tiền, khối lượng, tọa độ giữ đơn vị rõ. Không parse chuỗi đã format để tính nghiệp vụ; không dùng float JS làm nguồn sự thật tiền chính xác. API quyết định precision; format chỉ ở UI. Date-only giữ `yyyy-MM-dd`; timestamp có timezone rõ.

# PHẦN VIII — RESPONSE ENVELOPE VÀ API

## 21. Contract response

Mẫu MVC có `result`, `data`, `data2nd`, `error`; nếu backend Nuxt dùng chung thì giữ nghĩa `result === 1` thành công, các giá trị khác theo contract. Không mặc định mọi API mới đều có envelope hoặc mọi HTTP 200 là thành công. Ví dụ handbook CRUD dưới đây giả định envelope `{result:1,data:{items,totalCount}}` cho GET list, `{result:1,data:...}` cho write. Endpoint minh họa, không phải API đã xác minh.

```js
// app/utils/api-response.js — chỉ thêm nếu chưa có helper tương đương
export function unwrapResponse(body) {
    if (body?.result !== 1) {
        const error = new Error(body?.error?.message || 'Yêu cầu không thành công.');
        error.code = body?.error?.code;
        throw error;
    }
    return body.data;
}
```

Nếu API trả REST thuần hoặc 204, service xử lý theo contract riêng. Không giả success khi response null. Không leak stack trace, token, raw request vào toast. Chuẩn hóa lỗi HTTP/network một lần tại hạ tầng hoặc helper; lỗi nghiệp vụ throw để Query chuyển error, không return `[]` giả thành công.

## 22. Service và transport

Axios instance tạo theo Nuxt app; timeout có cấu hình; baseURL từ runtimeConfig; interceptor auth/error dùng chung nếu đã có. Service khai báo query/body tường minh, không wrapper generic che endpoint. JSON/multipart/urlencoded theo API thực tế, không bê `Dictionary<string,dynamic>` MVC sang JS.

```js
// Ví dụ upload trong service
const formData = new FormData();
formData.append('RefId', String(refId));
formData.append('ImageFile', file);
const response = await api.post('/images/upload', formData);
```

Browser tự tạo multipart boundary; không set Content-Type thủ công sai boundary. Server upload cần size limit, MIME/file validation và authorization. Query có `signal` thì chuyển cho Axios. Không log credential hoặc full payload nhạy cảm.

# PHẦN IX — COMPOSABLE, QUERY VÀ MUTATION

## 23. Hạ tầng thay thế custom-hook.js

Không sao chép sáu hook AJAX MVC (`UseGetData`, `UseGetModal`, `UseGetPanel`, `UseSubmit`, `UseDelete`, `UseChangeStatus`). Vue có lifecycle và state; Query có cache, pending, error, mutation. Trước khi tạo hook, tìm composable/query đang tồn tại. Không bọc toàn bộ Vue Query thành `useGetData` generic nếu làm mất query key, cancellation, pagination hoặc khả năng debug.

### 23.1. SSR QueryClient

Ví dụ tích hợp TanStack Vue Query v5 với Nuxt, chỉ áp dụng khi project chưa có cách tích hợp tương đương. Tạo instance trong plugin, không ở scope module. Dữ liệu được hydrate phải là dữ liệu user được phép nhìn, không chứa token/secret.

```js
// app/plugins/vue-query.js
import { VueQueryPlugin, QueryClient, dehydrate, hydrate } from '@tanstack/vue-query';

export default defineNuxtPlugin((nuxtApp) => {
    const vueQueryState = useState('vue-query-state', () => null);
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60_000,
                retry: false,
            },
            mutations: { retry: false },
        },
    });

    nuxtApp.vueApp.use(VueQueryPlugin, { queryClient });

    if (import.meta.server) {
        nuxtApp.hooks.hook('app:rendered', () => {
            vueQueryState.value = dehydrate(queryClient);
        });
    }

    if (import.meta.client) {
        hydrate(queryClient, vueQueryState.value);
    }
});
```

`staleTime` là thời gian dữ liệu được xem còn mới; không phải thời gian lưu cache (`gcTime`). 60 giây chỉ là default minh họa. Không thiết lập `Infinity` cho dữ liệu vận hành cần cập nhật. Khi cần SSR dữ liệu: gọi `useQuery` trong setup, `onServerPrefetch(() => query.suspense())`, xử lý lỗi theo UX; hook server phải được đăng ký đồng bộ. Nếu trang dùng query chỉ client, dùng `enabled` theo lifecycle client, giữ trạng thái render đầu giống server. Không gọi cả `useAsyncData` và Vue Query cho cùng một GET nếu không có thiết kế chuyển cache rõ ràng.

## 24. Truy vấn danh sách và chi tiết

Query key phải chứa mọi tham số ảnh hưởng response: domain, loại list/detail, filter, page, tenant nếu có nhiều tenant trong cùng session. Key serializable, không chứa token, function, DOM hoặc object có mutation khó dự đoán. Dùng key factory domain khi nhiều nơi cần invalidate. Filter reactive phải nằm trong computed/ref của key; không chụp giá trị `.value` một lần rồi mong query tự cập nhật.

```js
const companyKeys = {
    all: ['companies'],
    lists: () => ['companies', 'list'],
    list: (params) => ['companies', 'list', params],
    detail: (id) => ['companies', 'detail', id],
};
```

Detail query chỉ enabled khi ID hợp lệ; tránh gọi API với `undefined`. Search debounce theo nhu cầu (ví dụ 300 ms); cancel request cũ bằng AbortSignal do queryFn cung cấp. Khi filter thay đổi, cache key phải đổi cùng snapshot tham số gửi API. Phân trang server không lọc lại client rồi báo sai tổng.

## 25. Mở modal

Dùng component + props/emits hoặc `v-model:open`, không GET HTML partial để inject DOM. Cha giữ selected ID và trạng thái open. Form nhận draft độc lập; nếu cần detail query, chỉ enabled khi modal mở và có ID. Loading detail không hiện dữ liệu record trước. Không gọi API lấy detail khi list đã đủ dữ liệu và contract cho phép sử dụng row.

## 26. Panel / drawer

Page hoặc composable sở hữu chế độ list/detail/edit; dùng route riêng nếu cần deep link hoặc back button, dùng state cục bộ nếu panel chỉ là thao tác tạm. Không `document.querySelector(...).style.display`. Khi đóng, reset draft và giải phóng listener; không reset filter danh sách nếu không có yêu cầu.

## 27. Submit

`useMutation` cho create/update; form validate → emit payload → cha/composable gọi `mutateAsync` → mutation thành công invalidate cache → đóng form/notify. Disable nút khi `isPending`; guard handler nếu đang pending. Backend vẫn cần chống ghi trùng và validate quyền. Không close modal trong `finally` khi lưu lỗi. Không tự retry POST nếu không có idempotency contract.

## 28. Delete

Hiển thị xác nhận rõ tên đối tượng, kiểm tra quyền và điều kiện UI; mutation delete gọi service. Thành công invalidate list/detail liên quan; nếu trang detail bị xóa điều hướng phù hợp. Lỗi giữ danh sách, không xóa row giả. Nếu dùng optimistic update phải snapshot, rollback và xử lý đồng thời; mặc định ưu tiên invalidate đơn giản.

## 29. Update status

Không tính trạng thái kế tiếp từ màu badge. Dùng enum và transition backend xác nhận. UI gửi ID/status đúng contract, disable theo mutation pending; nếu conflict 409, thông báo và refetch. Không cho đổi trạng thái chỉ bằng sửa object trong template.

## 30. Callback và lifecycle

Query không phải nơi chạy toast mỗi lần refetch. Mutation `onSuccess` dùng cập nhật cache, handler UI quyết định thông báo/đóng form. Không dùng callback `onSuccess` của useQuery theo API cũ v4 trong v5. Watch chỉ khi có side effect thật; computed cho giá trị suy ra. Hủy timer/listener/subscription trong `onUnmounted`/`onScopeDispose`. Không dùng watch deep trên cả query response chỉ để render.

# PHẦN X — UTILITY VÀ HELPER DÙNG CHUNG

## 31. Response/error

Tìm helper unwrap/normalize error trước khi viết. Dùng một cơ chế thông báo chung nếu source đã có; không thêm toast package chỉ vì một màn. Lỗi hiển thị thân thiện, log kỹ thuật có correlation ID nếu có, không chứa PII/credential. Phân biệt validation 400/422, 401, 403, 404, 409, 429, 5xx, network, cancellation. Hủy request do đổi filter không hiện toast lỗi.

## 32. Panel/overlay/loading

Query `isPending` cho trạng thái chưa có dữ liệu; `isFetching` có thể là refetch nền; mutation `isPending` cho lưu. Không khóa toàn trang khi background fetch. Loading overlay chỉ khi thao tác thực sự cần chặn; skeleton giữ bố cục, nút có text rõ, `aria-busy` khi phù hợp.

## 33. Validation và output

Form HTML native + validation nghiệp vụ UI; thư viện form chỉ nếu source dùng. Validate required, range, format, length theo contract; không trim password hoặc nội dung người dùng cần giữ nguyên. Backend vẫn validate. Vue interpolation escape text; không đưa dữ liệu thô vào `v-html`.

## 34. Format ngày/số/khối lượng

```js
export function formatDecimal(value, maximumFractionDigits = 2) {
    if (value == null || value === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits }).format(number);
}
```

Dùng formatter hiện có; không đổi số thành string ở service để hiển thị. Khi format SSR, locale/timezone rõ ràng và môi trường ICU tương thích. Không ép ngày UTC vào date-only.

## 35. Row, paging và key

Key stable từ ID backend; row thêm tạm dùng ID client sinh ở thao tác client, không ở render SSR. Không dùng index cho danh sách reorder/edit. Paging state giữ page, pageSize và total theo API. Xóa dòng cuối trang thì lùi page hợp lệ sau khi nhận total mới.

## 36. Editor và widget

Editor/map/chart là component adapter nếu cần. Import SDK client-only nếu truy cập DOM khi import; khởi tạo sau mount, destroy khi unmount. Content HTML cần sanitize theo chính sách dự án; upload ảnh theo endpoint chuẩn. Không lưu editor instance vào Pinia SSR.

## 37. Khi nào thêm helper

Chỉ khi có trách nhiệm rõ hoặc tái sử dụng thực; hàm thuần đặt utils, logic reactive đặt composables, HTTP đặt service, state cache đặt query. Không tạo `utils/common2.js`; không tách thao tác một dòng chỉ để đạt số lượng helper. Test boundary null/0/empty và contract.

# PHẦN XI — CRUD END-TO-END CHUẨN

## 38. Ví dụ module Company

Ví dụ hoàn chỉnh về luồng List/Create/Update/Delete/Status với envelope mục 21, API REST giả định, chưa kiểm chứng source thật. Giả định Axios gọi Backend trực tiếp với endpoint công khai về mặt mạng (không có nghĩa public data); nếu dùng cookie SSR/BFF, phải tích hợp auth theo mục 9 trước khi chạy. Ví dụ này không triển khai login hoặc toast package. Chỉ tạo file model nếu cần draft/payload; không cần store cho danh sách.

```text
app/plugins/axios.js
app/plugins/vue-query.js       # mục 23.1
app/utils/api-response.js      # mục 21
app/constants/company-status.js # mục 14
app/models/company.model.js
app/services/company.service.js
app/queries/company.query.js
app/composables/useCompany.js
app/components/company/CompanyForm.vue
app/pages/companies/index.vue
```

## 39. Model và edit model

```js
// app/models/company.model.js
export function createCompanyDraft(company = {}) {
    return {
        id: company.id ?? null,
        code: company.code ?? '',
        name: company.name ?? '',
    };
}

export function toCompanyPayload(draft) {
    return {
        code: draft.code.trim(),
        name: draft.name.trim(),
    };
}
```

Draft không chứa field quyền, tenant hoặc audit do backend quản lý. ID update đi qua URL, không mặc định 0 nếu API REST không yêu cầu. Nếu API dùng PascalCase/multipart, map tường minh trong service theo contract, không tự đổi serializer toàn app.

## 40. Service CRUD

```js
// app/plugins/axios.js
import axios from 'axios';

export default defineNuxtPlugin(() => {
    const config = useRuntimeConfig();
    const api = axios.create({
        baseURL: config.public.apiBase,
        timeout: 15_000,
    });
    // Tích hợp xác thực hiện có tại đây nếu contract yêu cầu.
    return { provide: { api } };
});
```

```js
// app/services/company.service.js
import { unwrapResponse } from '~/utils/api-response';

export function useCompanyService() {
    const { $api } = useNuxtApp();

    async function getList(params, signal) {
        const response = await $api.get('/companies', { params, signal });
        return unwrapResponse(response.data);
    }

    async function getById(id, signal) {
        const response = await $api.get(`/companies/${encodeURIComponent(id)}`, { signal });
        return unwrapResponse(response.data);
    }

    async function create(payload) {
        const response = await $api.post('/companies', payload);
        return unwrapResponse(response.data);
    }

    async function update(id, payload) {
        const response = await $api.put(`/companies/${encodeURIComponent(id)}`, payload);
        return unwrapResponse(response.data);
    }

    async function remove(id) {
        const response = await $api.delete(`/companies/${encodeURIComponent(id)}`);
        return unwrapResponse(response.data);
    }

    async function updateStatus(id, status) {
        const payload = { status };
        const response = await $api.put(`/companies/${encodeURIComponent(id)}/status`, payload);
        return unwrapResponse(response.data);
    }

    return { getList, getById, create, update, remove, updateStatus };
}
```

Service không biết modal hay query key. Mỗi hàm nhìn được method, URL và body. Không wrap `new Promise` quanh Axios. Nếu DELETE trả 204, bỏ unwrap cho method đó theo contract thực tế.

## 41. Query và mutation — tầng server state

```js
// app/queries/company.query.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { useCompanyService } from '~/services/company.service';

export const companyKeys = {
    all: ['companies'],
    lists: () => ['companies', 'list'],
    list: (params) => ['companies', 'list', params],
    detail: (id) => ['companies', 'detail', id],
};

export function useCompanyListQuery(filters) {
    const service = useCompanyService();
    const queryKey = computed(() => companyKeys.list({ ...toValue(filters) }));

    return useQuery({
        queryKey,
        queryFn: ({ queryKey: [, , params], signal }) => service.getList(params, signal),
    });
}

export function useCompanyDetailQuery(id, isOpen) {
    const service = useCompanyService();
    return useQuery({
        queryKey: computed(() => companyKeys.detail(toValue(id))),
        enabled: computed(() => !!toValue(isOpen) && toValue(id) != null),
        queryFn: ({ queryKey: [, , companyId], signal }) => service.getById(companyId, signal),
    });
}

export function useCompanyMutations() {
    const service = useCompanyService();
    const queryClient = useQueryClient();
    const refreshLists = () => queryClient.invalidateQueries({ queryKey: companyKeys.lists() });

    const save = useMutation({
        mutationFn: ({ id, payload }) => id == null
            ? service.create(payload)
            : service.update(id, payload),
        onSuccess: async (_, { id }) => {
            if (id != null) {
                await queryClient.invalidateQueries({ queryKey: companyKeys.detail(id) });
            }
            await refreshLists();
        },
    });

    const remove = useMutation({
        mutationFn: (id) => service.remove(id),
        onSuccess: async (_, id) => {
            queryClient.removeQueries({ queryKey: companyKeys.detail(id), exact: true });
            await refreshLists();
        },
    });

    const changeStatus = useMutation({
        mutationFn: ({ id, status }) => service.updateStatus(id, status),
        onSuccess: async (_, { id }) => {
            await queryClient.invalidateQueries({ queryKey: companyKeys.detail(id) });
            await refreshLists();
        },
    });

    return { save, remove, changeStatus };
}
```

`computed`, `toValue` được Nuxt auto-import theo cấu hình mặc định. Query key mẫu chưa thêm tenant vì ví dụ giả định một tenant/session; dự án đa tenant phải scope key hoặc clear cache khi đổi tenant. Nếu dùng optimistic update, bổ sung xử lý rollback, không tự áp dụng.

## 42. Composable điều phối nghiệp vụ UI

```js
// app/composables/useCompany.js
import { useCompanyListQuery, useCompanyMutations } from '~/queries/company.query';
import { createCompanyDraft, toCompanyPayload } from '~/models/company.model';
import { EN_COMPANY_STATUS } from '~/constants/company-status';

export function useCompany() {
    const filters = reactive({ keyword: '', page: 1, pageSize: 20 });
    const keyword = ref('');
    const isFormOpen = ref(false);
    const draft = ref(createCompanyDraft());
    const actionError = ref('');
    const actionMessage = ref('');
    const listQuery = useCompanyListQuery(filters);
    const { save, remove, changeStatus } = useCompanyMutations();
    const companies = computed(() => listQuery.data.value?.items ?? []);
    const totalCount = computed(() => listQuery.data.value?.totalCount ?? 0);
    const isBusy = computed(() => save.isPending.value || remove.isPending.value || changeStatus.isPending.value);

    function search() {
        filters.keyword = keyword.value.trim();
        filters.page = 1;
    }

    function openForm(company) {
        actionError.value = '';
        actionMessage.value = '';
        draft.value = createCompanyDraft(company);
        isFormOpen.value = true;
    }

    function closeForm() {
        if (save.isPending.value) return;
        isFormOpen.value = false;
        draft.value = createCompanyDraft();
        actionError.value = '';
    }

    async function submitForm(form) {
        if (isBusy.value) return;
        actionError.value = '';
        actionMessage.value = '';
        const payload = toCompanyPayload(form);
        if (!payload.code || !payload.name) {
            actionError.value = 'Vui lòng nhập đầy đủ mã và tên công ty.';
            return;
        }
        try {
            await save.mutateAsync({ id: form.id, payload });
            closeForm();
            actionMessage.value = 'Lưu công ty thành công.';
        } catch {
            actionError.value = 'Không thể lưu công ty. Vui lòng kiểm tra lại.';
        }
    }

    async function deleteCompany(company) {
        if (isBusy.value) return;
        actionError.value = '';
        actionMessage.value = '';
        try {
            await remove.mutateAsync(company.id);
            const lastPage = Math.max(1, Math.ceil(totalCount.value / filters.pageSize));
            filters.page = Math.min(filters.page, lastPage);
            actionMessage.value = 'Đã xóa công ty.';
        } catch {
            actionError.value = 'Không thể xóa công ty.';
        }
    }

    async function toggleStatus(company) {
        if (isBusy.value) return;
        actionError.value = '';
        actionMessage.value = '';
        const status = company.status === EN_COMPANY_STATUS.ACTIVE
            ? EN_COMPANY_STATUS.INACTIVE
            : EN_COMPANY_STATUS.ACTIVE;
        try {
            await changeStatus.mutateAsync({ id: company.id, status });
            actionMessage.value = 'Đã cập nhật trạng thái.';
        } catch {
            actionError.value = 'Không thể cập nhật trạng thái.';
        }
    }

    return {
        filters, keyword, isFormOpen, draft, actionError, actionMessage, listQuery,
        companies, totalCount, isBusy, search, openForm, closeForm,
        submitForm, deleteCompany, toggleStatus,
    };
}
```

Ví dụ dùng list row để edit vì giả định row đủ field. Nếu thiếu field, thay bằng detail query đã khai báo, render loading và chỉ mở form khi dữ liệu đúng ID sẵn sàng. Không copy server state vào Pinia. Lỗi mẫu dùng thông báo chung; dự án có helper mapping validation/error nên tái sử dụng.

## 43. Component form

```vue
<!-- app/components/company/CompanyForm.vue -->
<script setup>
import { createCompanyDraft } from '~/models/company.model';

const props = defineProps({
    initialValue: { type: Object, required: true },
    isBusy: { type: Boolean, default: false },
});
const emit = defineEmits(['submit', 'cancel']);
const form = reactive(createCompanyDraft(props.initialValue));
const codeId = useId();
const nameId = useId();

function handleSubmit() {
    if (props.isBusy) return;
    emit('submit', { ...form });
}
</script>

<template>
    <form class="space-y-4 rounded-lg border border-slate-200 p-4" @submit.prevent="handleSubmit">
        <div>
            <label :for="codeId" class="block text-sm font-medium">Mã công ty</label>
            <input :id="codeId" v-model="form.code" required class="w-full rounded border p-2" />
        </div>
        <div>
            <label :for="nameId" class="block text-sm font-medium">Tên công ty</label>
            <input :id="nameId" v-model="form.name" required class="w-full rounded border p-2" />
        </div>
        <div class="flex justify-end gap-2">
            <button type="button" :disabled="isBusy" class="rounded border px-3 py-2" @click="emit('cancel')">
                Hủy
            </button>
            <button type="submit" :disabled="isBusy" class="rounded bg-green-700 px-3 py-2 text-white disabled:opacity-50">
                {{ isBusy ? 'Đang xử lý...' : 'Lưu' }}
            </button>
        </div>
    </form>
</template>
```

Form được mount bằng `v-if`, mỗi lần mở tạo draft mới; nếu giữ mounted khi đổi record, phải reset draft có chủ đích, không watch sâu làm mất dữ liệu đang nhập. Form không biết endpoint. Đây là panel inline đơn giản, không giả modal thiếu focus trap; modal thật dùng component dialog hiện có với accessibility đầy đủ.

## 44. Page hoàn chỉnh

```vue
<!-- app/pages/companies/index.vue -->
<script setup>
import CompanyForm from '~/components/company/CompanyForm.vue';
import { useCompany } from '~/composables/useCompany';
import { EN_COMPANY_STATUS } from '~/constants/company-status';

const {
    filters, keyword, isFormOpen, draft, actionError, actionMessage, listQuery,
    companies, totalCount, isBusy, search, openForm, closeForm,
    submitForm, deleteCompany, toggleStatus,
} = useCompany();
const { isPending, isError, isFetching, refetch, suspense } = listQuery;

// Áp dụng middleware/quyền theo source thực tế trước khi đưa vào production.
useHead({ title: 'Quản lý công ty' });
useSeoMeta({ robots: 'noindex, nofollow' });

onServerPrefetch(async () => {
    try {
        await suspense();
    } catch {
        // Query giữ trạng thái lỗi; UI bên dưới cung cấp retry.
    }
});

function confirmDelete(company) {
    // Minh họa tối thiểu; ưu tiên confirm dialog dùng chung của source.
    if (window.confirm(`Xóa công ty ${company.name}?`)) {
        return deleteCompany(company);
    }
}
</script>

<template>
    <section class="space-y-4 p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <h1 class="text-xl font-semibold">Quản lý công ty</h1>
            <button type="button" :disabled="isBusy || isFormOpen" class="rounded bg-green-700 px-3 py-2 text-white" @click="openForm()">
                Thêm công ty
            </button>
        </div>
        <form class="flex flex-wrap gap-2" @submit.prevent="search">
            <input v-model="keyword" aria-label="Tìm công ty" class="rounded border p-2" placeholder="Nhập mã hoặc tên" />
            <button type="submit" class="rounded border px-3 py-2">Tìm kiếm</button>
        </form>
        <p v-if="actionError" role="alert" class="text-red-700">{{ actionError }}</p>
        <p v-if="actionMessage" role="status" class="text-green-700">{{ actionMessage }}</p>
        <CompanyForm v-if="isFormOpen" :initial-value="draft" :is-busy="isBusy" @submit="submitForm" @cancel="closeForm" />
        <p v-if="isPending" role="status">Đang tải danh sách...</p>
        <div v-else-if="isError" role="alert">
            Không thể tải danh sách.
            <button type="button" class="underline" @click="refetch()">Thử lại</button>
        </div>
        <template v-else>
            <p v-if="isFetching" role="status" class="text-sm text-slate-500">Đang cập nhật...</p>
            <div class="overflow-x-auto">
                <table class="w-full min-w-[640px] text-left text-sm">
                    <caption class="sr-only">Danh sách công ty</caption>
                    <thead class="bg-slate-100">
                        <tr>
                            <th scope="col" class="p-3">Mã</th>
                            <th scope="col" class="p-3">Tên</th>
                            <th scope="col" class="p-3">Trạng thái</th>
                            <th scope="col" class="p-3">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="company in companies" :key="company.id" class="border-b">
                            <td class="p-3">{{ company.code }}</td>
                            <td class="p-3">{{ company.name }}</td>
                            <td class="p-3">{{ company.status === EN_COMPANY_STATUS.ACTIVE ? 'Hoạt động' : 'Ngừng hoạt động' }}</td>
                            <td class="space-x-2 p-3">
                                <button type="button" :disabled="isBusy || isFormOpen" @click="openForm(company)">Sửa</button>
                                <button type="button" :disabled="isBusy || isFormOpen" @click="toggleStatus(company)">Đổi trạng thái</button>
                                <button type="button" :disabled="isBusy || isFormOpen" class="text-red-700" @click="confirmDelete(company)">Xóa</button>
                            </td>
                        </tr>
                        <tr v-if="companies.length === 0">
                            <td colspan="4" class="p-6 text-center text-slate-500">Không có dữ liệu</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="flex items-center gap-3">
                <button type="button" :disabled="filters.page <= 1 || isFetching" @click="filters.page--">Trước</button>
                <span>Trang {{ filters.page }} · {{ totalCount }} bản ghi</span>
                <button type="button" :disabled="filters.page * filters.pageSize >= totalCount || isFetching" @click="filters.page++">Sau</button>
            </div>
        </template>
    </section>
</template>
```

### 44.1. Luồng thao tác và file cần sửa

| Nghiệp vụ | UI | Điều phối | Query | Service |
|---|---|---|---|---|
| List | Page/table | filters | useCompanyListQuery | getList |
| Search | Input/form | search/reset page | key thay đổi | getList |
| Create | CompanyForm | openForm/submitForm | save mutation | create |
| Update | CompanyForm | draft/submitForm | save mutation | update |
| Delete | Confirm | deleteCompany | remove mutation | remove |
| Status | Button | toggleStatus | changeStatus mutation | updateStatus |

Mở DevTools xác minh GET, POST, PUT, DELETE, query params, request body, cache và không gọi trùng. Test SSR reload trực tiếp, điều hướng client, lỗi API, empty, duplicate submit, quyền, đổi session, filter/page. Ví dụ này chưa chạy trong repo thực, cần xác nhận package, contract, auth và cấu hình SSR trước khi dùng.

# PHẦN XII — RENDER LIST, TABLE VÀ PHÂN TRANG

## 45. Không ép mọi bảng dùng thư viện

CRUD nhỏ: native table + Tailwind + Vue. Bảng lớn có sorting, virtual scroll, column resize: ưu tiên component/table library đang dùng. Không tự thêm jQuery DataTable vào Vue; nếu legacy widget đã có thì bọc lifecycle riêng, không để cả Vue và plugin cùng sở hữu DOM.

## 46. Render khai báo

`v-for` + `:key` stable; `v-if`/computed lọc; không dựng HTML bằng string rồi append. Không đặt `v-if` và `v-for` trên cùng element để lọc. Empty, pending, error, success là trạng thái khác nhau. Text dài dùng `truncate` với vùng width phù hợp và cơ chế xem đầy đủ accessible; không chỉ tooltip hover vì mobile/keyboard.

## 48. Paging, sorting, export

Server paging thì filter/sort gửi API, tổng số lấy server. Client paging chỉ khi tập dữ liệu đầy đủ và nhỏ. Export phải nói rõ xuất trang hiện tại hay tất cả; với dữ liệu lớn dùng API export có kiểm tra quyền. Không tải toàn bộ chỉ để export client nếu backend đã có chức năng. Không mutate mảng query bằng `.sort()` trực tiếp; dùng bản sao.

# PHẦN XIII — MODAL, PANEL VÀ MULTI-ROW

## 49. Modal chung

Tìm dialog chung; props open, title, busy; emit close/confirm. Focus trap, Escape, trả focus về trigger, label accessible; khóa đóng khi save nếu cần. Teleport phải kiểm tra SSR target tồn tại. Không tạo modal toàn cục mới cho từng module.

## 50. Select trong modal

Dùng select native cho danh sách nhỏ, component search/select đang có cho danh sách lớn. Option có value/label rõ. Server search dùng debounce, cancellation, paging; giữ giá trị đã chọn dù không ở trang option hiện tại. Không mount plugin DOM trước onMounted.

## 51. Maxlength

Đặt `maxlength` theo API, hiển thị số ký tự nếu hữu ích; không tự cắt chuỗi âm thầm. Validate cả paste và payload. Unicode length và backend constraint có thể khác, cần thống nhất.

## 52. Panel list/detail

State rõ (`list`, `detail`, `edit`) bằng enum nếu lặp nhiều; không dùng nhiều boolean mâu thuẫn. Giữ filter khi quay lại. Nếu có unsaved changes thì confirm theo nghiệp vụ. Route detail phù hợp khi cần bookmark.

## 53. Multi-row add/edit

Mỗi draft row có key ổn định; thêm/xóa/reorder theo ID tạm. Validate từng dòng và lỗi toàn form; payload map rõ field, không gửi key UI. Không dùng index làm ID. Nếu API batch hỗ trợ partial failure, hiển thị từng dòng lỗi và giữ dữ liệu nhập; không báo thành công toàn bộ nếu chỉ lưu một phần.

# PHẦN XIV — NGÀY GIỜ

## 54. Datepicker

Ưu tiên component đang dùng hoặc input date. Date-only `2026-12-01` gửi nguyên chuỗi nếu API nhận date-only. Không `new Date(dateOnly).toISOString()` khi nghiệp vụ không cần UTC. Range kiểm tra from <= to, làm rõ inclusive/exclusive, không tự cộng một ngày nếu contract không yêu cầu.

## 55. datetime-local và timezone

`datetime-local` không có timezone; chỉ chuyển timestamp UTC sau khi biết timezone nghiệp vụ. Ví dụ Việt Nam dùng Asia/Ho_Chi_Minh nếu được xác định, không suy ra từ server locale. Hiển thị thời gian theo timezone thống nhất; test biên ngày, tháng, năm. Không dùng `Date.now()` trong template SSR gây mismatch; timestamp ban đầu lấy từ payload hoặc cập nhật sau mount.

# PHẦN XV — EVENT BINDING VÀ DOM

## 56. Vue event

Dùng `@click`, `@submit.prevent`, `@change`, `v-model`, `defineEmits`. Không `.on()` jQuery hay `addEventListener` cho button Vue thông thường. Component dynamic tự mount/unmount; không bind lại event sau render. Event global cần giữ reference handler để remove đúng.

## 57. Event modifiers

`.prevent` khi form không submit browser, `.stop` khi thực sự cần chặn bubbling, không lạm dụng để chữa event trùng. `.once` không thay mutation pending guard. Dùng button type rõ ràng.

## 58. Template refs và imperative widget

`ref` + `onMounted` cho focus/chart/map; `nextTick` khi cần đợi Vue cập nhật DOM. Không dùng `setTimeout` tùy tiện để đợi render. Không `innerHTML` với dữ liệu API. Window/document trong event client hợp lệ, không ở module/setup SSR.

# PHẦN XVI — TAILWIND CSS 4 VÀ UI

## 59. Thứ tự ưu tiên

Component hiện có → design token/Tailwind → scoped CSS → global CSS khi thực sự dùng chung. Không đưa Bootstrap/jQuery vào Nuxt chỉ để copy giao diện MVC. Không thay đổi nội dung hoặc nghiệp vụ khi task chỉ chỉnh layout.

## 60. Cấu hình Tailwind 4

```ts
// nuxt.config.ts — ghép với cấu hình đang có, không ghi đè toàn file
import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
    ssr: true,
    css: ['~/assets/css/main.css'],
    vite: { plugins: [tailwindcss()] },
});
```

```css
/* app/assets/css/main.css */
@import "tailwindcss";

@theme {
    --color-primary: #15803d;
    --color-workflow-new: #64748b;
    --color-workflow-progress: #facc15;
    --color-workflow-done: #15803d;
    --color-workflow-error: #b91c1c;
}
```

Màu là ví dụ đề xuất, thay bằng design system thật. Không cài thêm pipeline Tailwind trùng. Không copy `@tailwind base/components/utilities` v3 hoặc mặc định cần `tailwind.config.js` nếu v4 đã dùng CSS-first. Class dynamic dùng literal map: `{ active: 'bg-green-700 text-white' }`. Nếu cần `@apply` trong scoped style, kiểm tra `@reference` theo cấu hình Tailwind 4; ưu tiên utility trực tiếp.

## 61. Responsive và accessibility

Mobile-first, `grid-cols-1 md:grid-cols-2`, table overflow ngang, không fix width khiến mobile bị cắt. Label/input, semantic heading, focus-visible, keyboard navigation, contrast; icon-only button có aria-label. Không chỉ dùng màu để truyền trạng thái. Giữ layout ổn định khi loading; không dùng animation gây cản trở thao tác.

## 62. Icon/Image/template

Nuxt Icon `<Icon name="lucide:plus" />` theo collection đã cài; không nhúng font icon thứ hai. Icon trang trí `aria-hidden`, nút có accessible name. Nuxt Image `<NuxtImg src="/images/banner.jpg" alt="..." width="1200" height="500" />`; cấu hình domain/provider cho ảnh remote theo source. Hero LCP không mặc định lazy; ảnh dưới fold có thể lazy. Không sửa compiled vendor CSS.

# PHẦN XVII — LAYOUT, PLUGIN VÀ ASSET

## 63. Root và layout

```vue
<!-- app/app.vue -->
<template>
    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>
```

Layout có một root element, slot nội dung. Auth layout và default layout nếu source yêu cầu. Shared header/sidebar giữ context vừa đủ; không chạy tất cả query module. Global notification/dialog đặt theo cơ chế hiện có.

## 64. Global CSS

Chỉ token, reset/base, typography, behavior dùng chung. Page-specific style scoped. Không global override `button`, `table`, `.flex` phá màn khác. Không dùng `!important` để chữa lỗi specificity mà chưa xác định nguyên nhân.

## 65. Plugin JS

Plugin đăng ký hạ tầng một lần mỗi Nuxt app. `.client.js`/`.server.js` theo runtime. File nested không mặc nhiên auto-register; kiểm tra scan/config. Không dùng plugin làm nơi tải dữ liệu feature.

## 66. Page-specific JS/CSS

Import component/service đúng module; lazy load widget nặng khi hợp lý. Không inject script CDN vào head tùy tiện. Nếu cần external script, rà CSP, nguồn, lifecycle, consent và SSR.

## 67. Validation dùng chung

Component input/form hiện có quản lý error, aria-invalid, aria-describedby. Không tạo global validation độc quyền khi HTML/native và helper hiện có đủ. Không để client validation thay backend.

## 68. SignalR — realtime client lifecycle

SignalR plugin tạo connection một lần trên client; start sau khi auth sẵn sàng, không start ở SSR. `withAutomaticReconnect()` không tự retry lỗi start ban đầu. Đăng ký event trước start để không bỏ lỡ; không đăng ký trùng sau reconnect. Nếu Hub yêu cầu token, dùng `accessTokenFactory` lấy token hợp lệ theo auth hiện có, không hardcode.

```js
// app/plugins/signalr.client.js
import { HubConnectionBuilder } from '@microsoft/signalr';

export default defineNuxtPlugin(() => {
    const config = useRuntimeConfig();
    const connection = new HubConnectionBuilder()
        .withUrl(config.public.signalrUrl)
        .withAutomaticReconnect()
        .build();
    return { provide: { signalr: connection } };
});
```

```js
// Trong composable chat được gọi từ setup (ví dụ event giả định)
import { useQueryClient } from '@tanstack/vue-query';

export function useChatEvents(conversationId) {
    const { $signalr } = useNuxtApp();
    const queryClient = useQueryClient();

    function onMessage(message) {
        if (message.conversationId !== toValue(conversationId)) return;
        // Ví dụ invalidate an toàn cho cả cache dạng list/paging.
        void queryClient.invalidateQueries({ queryKey: ['messages', message.conversationId] });
    }

    onMounted(() => $signalr.on('ReceiveMessage', onMessage));
    onUnmounted(() => $signalr?.off('ReceiveMessage', onMessage));
}
```

Connection manager ở auth/app scope phải quản lý start/stop, start single-flight, bounded retry, `onreconnecting`, `onreconnected`, `onclose`; không để mỗi component gọi start/stop độc lập. Sau reconnect rejoin group nếu Hub yêu cầu và refetch tin nhắn bị lỡ. Logout stop connection và xóa cache; không cho event session cũ cập nhật session mới. Với GPS/chat tần suất cao, cân nhắc `setQueryData` đúng cấu trúc cache, dedupe theo ID/sequence, batch/throttle; không invalidate mỗi event nếu gây quá tải. Backend xác minh membership và quyền gửi/nhận. HTTPS/WSS, CORS và reverse proxy theo contract.

# PHẦN XVIII — REPORT VÀ DASHBOARD

## 69. Ngoại lệ aggregate report

Chia theo cụm KPI/chart/table/map và nguồn dữ liệu, không ép một page một JS. Query cho từng tập độc lập khi hợp lý; nếu API trả tổng hợp thì không tách thành hàng chục GET. Filter chung một nguồn, key chứa tham số. Computed derive KPI từ dữ liệu đã có nếu đầy đủ; số chính thức/aggregate lớn do Backend tính.

## 70. Chart và map

Dùng package hiện có, không tự chọn provider mới. Client-only khi SDK cần DOM; SSR có skeleton/fallback. Không gọi map routing API mỗi lần reactive render. GPS point phải có timestamp/sequence và đơn vị; xử lý event cũ/trùng theo contract, không tự sắp xếp làm mất lịch sử gốc. Không log tọa độ nhạy cảm.

## 71. Lifecycle và performance

Khởi tạo chart/map sau mount, update dataset thay vì destroy/recreate mỗi lần nếu library hỗ trợ, resize theo container, destroy/unsubscribe khi unmount. Virtualize list lớn khi cần, không deep watch toàn bộ GPS track. Đo performance trước khi thêm cache/optimization. Export dùng dữ liệu đúng filter và timezone.

# PHẦN XIX — THƯ VIỆN VÀ DEPENDENCY

## 72. Trước khi cài package

Kiểm tra package.json, lockfile, component/helper có sẵn; đánh giá SSR support, Vue/Nuxt compatibility, size, license, maintenance, security. Không cài hai thư viện cùng chức năng. Không tự upgrade major. Dùng package manager và lockfile của source; không trộn npm/pnpm/yarn.

## 73. Page-specific library

Import local/dynamic phù hợp; browser-only SDK dùng client component/plugin. Không thêm toàn bundle vào app plugin nếu chỉ một màn cần. Kiểm tra import khi SSR và sau build. Không dùng CDN tùy tiện thay dependency quản lý version.

## 74. Build asset

Vite/Nuxt quản lý fingerprint cho asset build. Public file không mặc nhiên có hash; cache bust theo chiến lược deploy nếu cần. Không sửa `.output/public/_nuxt` hoặc `.nuxt` để chữa lỗi. Không xóa lockfile như bước mặc định khi install lỗi.

# PHẦN XX — MODEL, SERVICE, QUERY, COMPOSABLE VÀ NITRO CHI TIẾT

## 75. DTO / model

DTO là shape API; đọc Swagger/backend model hoặc network contract đã xác nhận. Không rename field ở mọi nơi nếu chỉ UI cần nhãn khác. JSDoc có thể ghi kiểu nullable. Với dữ liệu lồng, map rõ và giữ `null` theo contract. Không tạo class chỉ để chứa object đơn giản.

## 76. Draft và mapper

Draft phục vụ form; mapping create/update rõ field và kiểu. Không mutate query cache khi nhập. Mapping format hiển thị khác mapping payload. Validation runtime ở boundary; backend kiểm tra lại. Không dùng JSON stringify/parse để clone reactive object mù quáng; copy đúng field cần sửa.

## 77. Service

Một domain service chịu trách nhiệm endpoint; import Axios injection, không state UI. Method getList/getById/create/update/remove/updateStatus hoặc convention source. Params/body rõ ràng; không tạo wrapper nhận endpoint string từ component. Không giữ token theo module scope. Service server-only đặt `server/services`, không import từ app.

## 78. Dropdown / options

Query options riêng khi endpoint có shape nhỏ; không tải cả danh sách CRUD lớn. Query key gồm parent filter; dependent query enabled khi parent hợp lệ; reset child selection khi parent đổi nếu nghiệp vụ yêu cầu. Không tự thêm default user/tenant filter. Store chỉ giữ selection dùng chung, không nhân bản options cache.

## 79. Nitro BFF — tương ứng Controller MVC khi có BFF

Ví dụ minh họa handler GET chỉ với upstream đã được thiết kế xác thực. `requireSession`, `companyServerService` dưới đây là tên hợp đồng đề xuất, không phải Nuxt built-in; phải dùng implementation thật của source, không copy chạy khi chưa có. Nếu chưa có BFF, không tạo file này trong CRUD mẫu.

```js
// server/api/companies/index.get.js — pseudocode tích hợp hạ tầng thật
export default defineEventHandler(async (event) => {
    const session = await requireSession(event);
    const query = getQuery(event);
    const page = Number(query.page ?? 1);
    const pageSize = Number(query.pageSize ?? 20);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid paging' });
    }
    const params = {
        page,
        pageSize,
        keyword: typeof query.keyword === 'string' ? query.keyword.trim() : '',
    };
    return companyServerService.getList({ session, params });
});
```

Handler đọc input, validate, authorize, gọi server service; server service giữ URL upstream và chuyển credential server-side. Chặn SSRF: baseURL cố định/allowlist, không dùng URL từ query. Không forward arbitrary cookie/header. Xử lý timeout và status upstream đúng contract, không trả raw stack. Response private `Cache-Control: private, no-store` khi cần. Không đặt endpoint thay đổi dữ liệu dưới GET. Không tạo catch-all proxy không kiểm soát quyền.

## 80. Async

Await đúng nơi cần kết quả; không fire-and-forget mutation quan trọng. Không dùng `async` vô nghĩa. Với query, truyền AbortSignal. Với request song song độc lập, dùng Promise.all có chủ đích; lỗi một phần dùng allSettled khi nghiệp vụ cho phép. Hủy listener/timer/request khi scope kết thúc. Không chặn Node event loop bằng xử lý CPU lớn trong request SSR.

# PHẦN XXI — PERMISSION VÀ BẢO MẬT

## 81. Authorization

Route middleware chỉ chặn UI/navigation; backend và Nitro handler xác thực mọi request nhạy cảm. Ẩn button không đồng nghĩa bảo mật. Test truy cập URL trực tiếp, sửa ID, tenant khác, quyền hết hạn. Không tin role/accountId từ body.

## 82. Permission string

Dùng key quyền có sẵn; không tự chế `Company.Edit` nếu backend chưa có. `canCreate`, `canEdit`, `canDelete` derive từ auth context; không hardcode true trong production. Không dùng permission UI để suy ra filter mặc định. Nếu quyền thay đổi, refetch phiên và cache phù hợp.

## 83. CSRF, XSS, credential

Cookie auth: CSRF token hoặc cơ chế phòng vệ được backend thiết kế, SameSite không thay thế tất cả. HTTPS, Secure, HttpOnly, CORS origin cụ thể. Không lưu refresh token trong public runtime config, Pinia SSR hoặc localStorage theo thói quen. Không truyền token qua URL tự thiết kế. Nếu SignalR transport cần access token query, hạn chế logging theo hướng dẫn Microsoft. Không log Authorization, cookie, session, PII. CSP theo source; upload có kiểm tra kích thước/loại/quyền phía server.

## 84. Output safety

Vue interpolation an toàn cho text; `v-html` chỉ dùng nội dung đã sanitize theo allowlist, không dùng regex đơn giản để lọc HTML. URL href/src phải kiểm tra protocol/host nếu user-controlled. Không đưa secret vào SSR HTML, payload, `useState`, `public/` hay error. Cache SSR phải per request, không SWR/ISR cho route cá nhân. Kiểm tra source view và network để đảm bảo không leak.

# PHẦN XXII — SEO, CONTENT, SITEMAP VÀ PWA

## 85. Meta gốc

`nuxt.config.ts` app.head/site config cho title template, lang, favicon theo source. `useSeoMeta` ở page cho title, description, OG; không trùng meta. Canonical dùng URL chính thức, không bao gồm token/filter nhạy cảm. Không tạo metadata ngẫu nhiên gây mismatch.

## 86. Trang nội bộ

Auth thật + `noindex, nofollow`; loại khỏi sitemap và prerender/cache public. Robots/noindex không phải security. Public page SSR có nội dung thật khi crawler truy cập. Không render tên khách hàng hoặc dữ liệu nội bộ vào OG.

## 87. Title, Nuxt Content và sitemap động

```js
const route = useRoute();
const { data: article } = await useAsyncData(
    () => `article:${route.path}`,
    () => queryCollection('news').path(route.path).first(),
);
```

Ví dụ Nuxt Content v3 cần collection `news` và path đúng cấu hình. Không dùng API Content v2 nếu source v3. Xử lý 404 đúng status, không trả trang trắng 200 cho slug không tồn tại. Content markdown có frontmatter chuẩn title/description/date theo schema; không dùng content để lưu token hoặc dữ liệu riêng tư.

```ts
// content.config.ts — ví dụ collection công khai
import { defineContentConfig, defineCollection, z } from '@nuxt/content';

export default defineContentConfig({
    collections: {
        news: defineCollection({
            type: 'page',
            source: 'news/**/*.md',
            schema: z.object({ publishedAt: z.string().optional() }),
        }),
    },
});
```

Nuxt SEO bundle và modules độc lập có thể trùng, kiểm tra package trước đăng ký. Sitemap động có thể lấy từ `sources` endpoint Nitro theo phiên bản module; endpoint trả URL canonical công khai và lastmod thực nếu có. Không đưa private route, draft, query filter, URL duplicate hoặc ngày giả. Kiểm tra sitemap XML, robots, canonical và HTML SSR sau deploy.

## 88. PWA

Không có PWA trong baseline người dùng cung cấp, không tự cài. Nếu source đã có service worker, không cache auth/API cá nhân ngoài thiết kế; logout phải clear cache nhạy cảm, test update/version. Không đăng ký service worker trong SSR.

# PHẦN XXIII — CONFIG, SECRET VÀ ENVIRONMENT

## 89. Runtime config

```ts
// nuxt.config.ts — minh họa ghép với cấu hình thực tế
export default defineNuxtConfig({
    ssr: true,
    modules: ['@pinia/nuxt', '@nuxt/icon', '@nuxt/image', '@nuxt/content', '@nuxtjs/seo'],
    runtimeConfig: {
        upstreamApiBase: '',
        upstreamApiSecret: '',
        public: {
            apiBase: '',
            signalrUrl: '',
        },
    },
});
```

```dotenv
# .env.example — không chứa secret thật
NUXT_PUBLIC_API_BASE=https://api.example.com/api
NUXT_PUBLIC_SIGNALR_URL=https://api.example.com/hubs/chat
NUXT_UPSTREAM_API_BASE=
NUXT_UPSTREAM_API_SECRET=
```

Chỉ dùng private config ở server, `useRuntimeConfig(event)` tại Nitro. Public config xuất hiện client payload; không để private key ở đó. BFF nếu có thì public apiBase có thể `/api` cho browser; SSR Node cần absolute URL hoặc cơ chế gọi nội bộ đúng request, không tin host header tùy ý. `.env` development không mặc nhiên được đọc khi chạy production `.output`. Cấp env từ hệ thống deploy, không commit secret.

## 90. Build, PM2 và GitHub Actions

Dùng Node phiên bản tương thích package/lockfile thực, pin bằng CI/engines hoặc công cụ version team. Ví dụ npm (nếu source dùng npm):

```bash
npm ci
npm run lint
npm run build
node .output/server/index.mjs
```

SSR deploy `.output` đầy đủ theo Nitro Node preset; không dùng `nuxt generate` thay build nếu cần SSR runtime. PM2 ví dụ:

```js
// ecosystem.config.cjs
module.exports = {
    apps: [{
        name: 'nuxt-web',
        script: '.output/server/index.mjs',
        cwd: '/srv/nuxt-web/current',
        instances: 1,
        exec_mode: 'fork',
        env: { NODE_ENV: 'production', PORT: '3000' },
    }],
};
```

`cwd`, port và tên app là ví dụ. Secret cấp ngoài file version control. `pm2 start ecosystem.config.cjs`, `pm2 restart nuxt-web --update-env` theo quy trình deploy, health check và rollback. Nếu scale nhiều instance, kiểm tra session, cache và SignalR topology; không tự chuyển cluster.

CI mẫu chỉ kiểm tra/build (chưa deploy vì thiếu host/secret/approval):

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
jobs:
  verify:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: '.nvmrc'
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

Giả định có `.nvmrc`, `package-lock.json`, script lint; nếu không thì dùng cấu hình source. Production workflow nên pin action theo SHA được review, dùng secret manager, environment approval, không echo credential, deploy artifact đã kiểm tra, health check SSR và rollback. Không chạy deploy từ PR không tin cậy. Reverse proxy HTTPS/WSS, header và timeout theo hạ tầng thực tế.

# PHẦN XXIV — COMMENT VÀ FORMAT

## 91. Comment

Comment giải thích vì sao: contract, sentinel, SSR boundary, workaround đã xác minh, race condition. Không lặp lại code. TODO có lý do/ticket nếu team dùng. Tiếng Việt UTF-8; tên identifier tiếng Anh rõ nghĩa.

## 92. Không kể chuyện trong source

Không chèn đoạn hướng dẫn dài hoặc lịch sử task vào mỗi hàm. Handbook/ADR dành cho quyết định kiến trúc. Không comment code cũ hàng loạt thay vì xóa có chủ đích qua git.

## 93. Quy chuẩn trình bày

- Theo ESLint/Prettier/.editorconfig thật. Nếu chưa có: đề xuất 4 spaces, single quote, semicolon, trailing comma, printWidth 120 (cần team chốt). Không format cả repo trong feature patch.
- Function signature ngắn giữ một dòng, dài xuống dòng từng parameter; nếu nhiều tham số nghiệp vụ có liên quan dùng object rõ field, không gom chỉ để che contract.
- Early return cho guard; if nhiều bước có block. Không nested ternary dài. Arrow expression ngắn; callback nhiều bước có block và tên biến rõ.
- Object payload khai tường minh, không spread model không kiểm soát. Chia dòng theo ý nghĩa; queryFn nhỏ có thể inline.
- Template Vue attributes dài xuống dòng; không đặt logic nghiệp vụ phức tạp trong template. Computed cho điều kiện lặp. Không dùng inline style nếu token/class đủ.
- CSS scoped theo feature; global chỉ khi dùng chung. Không comment HTML bằng chuỗi không hợp lệ trong script.

### 93.1. ESLint, Prettier, Husky, lint-staged

Kiểm tra script và config hiện có; ESLint kiểm tra lỗi/quy tắc, Prettier format, Husky kích hoạt pre-commit, lint-staged chỉ chạy file staged. CI chạy lint toàn project và test/build theo script thật; hook local không thay CI.

```json
{
    "lint-staged": {
        "*.{js,mjs,cjs,ts,vue}": ["eslint --fix", "prettier --write"],
        "*.{css,json,md,yml,yaml}": ["prettier --write"]
    }
}
```

Ví dụ cấu hình không ghi đè package.json. Husky pre-commit gọi lint-staged theo package manager. Không dùng `--no-verify` để bỏ qua lỗi. Kiểm tra diff staged sau formatter. Không cài plugin lint/format trùng hoặc tắt rule toàn repo chỉ để qua một file.

# PHẦN XXV — LỖI THƯỜNG GẶP VÀ VÙNG CORE

## 94. Core mặc định không đụng

Axios interceptor, auth/session, QueryClient, SSR hydration, SignalR manager, global layout/CSS, runtimeConfig, Nitro middleware, pipeline build/deploy. Sửa có lý do, rà call sites và regression. Vendor/build cấm sửa trực tiếp.

## 95. Lỗi kiến trúc

| Sai | Sửa đúng |
|---|---|
| Page gọi axios.create và URL hardcode | Service + injected Axios |
| Mọi module bắt buộc composable dù chỉ một query | Dùng query trực tiếp nếu đủ |
| Composable truy DB hoặc tự quyết định quyền | Backend / BFF đúng contract |
| Pinia và Query giữ cùng list | Query sở hữu server state |
| Global singleton QueryClient trên server | Instance theo request |
| Tắt SSR toàn site vì map | Client-only widget |

## 96. Lỗi query/API

Key thiếu filter/tenant; đọc `.value` một lần; không truyền signal; catch rồi trả []; invalidation sai prefix; mutation retry ghi trùng; useQuery + useAsyncData GET trùng; background fetching khóa toàn màn. Sửa tại query/service đúng trách nhiệm, không thêm setTimeout/reload trang để chữa cache.

## 97. Lỗi dữ liệu

`null → 0` không đúng nghĩa; `0 || fallback`; sort mutate cache; v-model props; gửi toàn bộ row; date-only bị timezone shift; format tiền rồi parse lại; nhầm `result` business với HTTP status. Rà contract và test boundary.

## 98. Lỗi UI/SSR

Hydration mismatch do random/time/localStorage; DOM API khi server render; key index khi reorder; duplicate event; dialog không focus; dynamic Tailwind class không generate; hero lazy; table tràn mobile; state form mất khi refetch. Giữ initial render deterministic và ownership rõ.

## 99. Lỗi security/error

Guard UI thay backend; lộ secret SSR; forward cookie sang host tùy ý; cache chung user; xóa cache không đầy đủ khi logout; token trong log; 401 refresh loop; `v-html` không sanitize; sitemap private. Ưu tiên sửa boundary, không chỉ ẩn lỗi trên UI.

## 100. Lỗi source/file

Mojibake, đổi BOM/newline hàng loạt, sửa .nuxt/.output, thêm dependency không cần, rename file gây lỗi case-sensitive Linux, đổi lockfile vô cớ, commit .env. Rà git diff và build trên CI.

# PHẦN XXVI — QUY TRÌNH TẠO MODULE MỚI

## 115. Bước 1 — tìm sibling module

Chọn module cùng loại (CRUD, report, chat, public article). Đọc page/component/composable/query/service và config liên quan. Xác nhận đường dẫn route, auth, API contract, quyền và UI component hiện có. Không lấy tên Company minh họa làm endpoint thật.

## 116. Bước 2 — model

Xác định response shape, draft và payload. Chỉ tạo mapper/model nếu cần. Ghi rõ required, nullable, sentinel, date, precision, paging.

## 117. Bước 3 — service

Thêm method theo endpoint thật; dùng injected client, map params/body tường minh, unwrap đúng envelope, chuyển signal cho read. Không sửa transport core nếu không cần.

## 118. Bước 4 — query

Tạo key đúng domain/filter, queryFn, enabled, staleTime theo nghiệp vụ; mutation invalidation list/detail/options liên quan. Xác định SSR prefetch hay client-only và auth forwarding. Test cache không trộn user.

## 119. Bước 5 — composable / BFF

Composable điều phối form/filter/action; chỉ tạo nếu đủ logic. Nếu source dùng BFF, thêm handler/service server đúng contract, kiểm tra quyền/secret. Nếu gọi trực tiếp, không tự thêm Nitro proxy.

## 120. Bước 6 — component

Dùng common input/table/modal, props/emits rõ, draft độc lập, loading/error/empty. Không nhét endpoint vào component reusable. Validate UI và keyboard/accessibility.

## 121. Bước 7 — page

Tạo file route, ghép component, layout/middleware/SEO, dùng query/composable. Không copy auth logic hoặc global state. Kiểm tra SSR reload và navigation.

## 122. Bước 8 — CSS

Tailwind token/class hiện có, responsive, scoped CSS khi cần. Rà workflow badge mục 152. Không chỉnh global theme vì một màn.

## 123. Bước 9 — route và quyền

Kiểm tra URL/menu/breadcrumb, route guard, backend authorization, sitemap/noindex. Đừng tự cấp quyền mới khi chưa thống nhất contract. Test truy cập trực tiếp và tenant scope.

## 124. Bước 10 — test luồng

List, search, filter, page, add/edit/delete/status; null/0/empty; loading/error/401/403/409; double submit; cache invalidation; SSR hydration; logout/đổi user; responsive; keyboard; lint/build/test; encoding/diff. Với chat test reconnect, missed event, duplicate handler; với public page test HTML/SEO/sitemap. Ghi rõ phần chưa test.

# PHẦN XXVII — QUY TRÌNH CHO AI KHI NHẬN TASK

## 125. Đọc source trước khi code

Đọc đúng module, package, config và contract. Tìm symbol/reference thay vì quét lại toàn repo. Nếu thiếu contract, không đoán rồi sửa core; nêu giả định hoặc blocker. Ưu tiên sibling cùng loại. Không khẳng định file/helper tồn tại khi chưa mở.

## 126. Không tự nâng cấp kiến trúc

Không đổi Nuxt major, chuyển JS sang TS, đổi SSR, thay Axios/Vue Query/Pinia, thêm BFF, đổi auth, đổi package manager hoặc format toàn repo khi task không yêu cầu. Kiến trúc thay đổi phải có quyết định riêng và migration plan.

## 127. Patch nhỏ đúng tầng

Lỗi UI → component/page; lỗi filter → composable/query; endpoint/payload → service; cache → query; auth HTTP → core khi xác minh; upstream security → server handler/backend. Không sửa nhiều tầng để che nguyên nhân. Giữ contract, thứ tự, bản ghi trùng và semantics nếu refactor.

## 128. Xác minh helper và contract

Trước khi dùng `useXxx`, `showToast`, `confirmDialog`, `$api`, event Hub, permission, kiểm tra tồn tại/signature/version. Nếu thiếu helper, ưu tiên code tối giản đúng framework hoặc đề xuất bổ sung riêng. Không tự bịa kết quả test.

## 129. Kiểm tra thư viện và UI

Tìm component/design token trước khi tạo. Không cài package chỉ để giải quyết vài dòng. Khi chỉnh UI giữ thông tin/luồng nghiệp vụ. Đọc screenshot và source liên quan; kiểm tra responsive/SSR.

## 130. Encoding và bàn giao

Đọc/ghi UTF-8, giữ BOM/newline, review diff. Báo kết quả → file thay đổi → lý do → kiểm chứng → tồn đọng/rủi ro. Không tự commit/push/deploy ngoài yêu cầu. Không tuyên bố build/test pass nếu chưa chạy.

# PHẦN XXVIII — CHECKLIST TRƯỚC COMMIT

## 131. Checklist cốt lõi

- [ ] Đúng requirement, đúng sibling convention, patch không lan ngoài task.
- [ ] Đúng tầng; không URL/transport trong UI, không cache trùng Pinia/Query.
- [ ] Contract endpoint, method, params, body, nullable, envelope đã kiểm tra.
- [ ] Query key đúng filter/tenant; mutation invalidation đúng; không double submit.
- [ ] SSR reload và hydration không lỗi; không browser API ở server; không state dùng chung user.
- [ ] Auth/permission backend, 401/403, CSRF/secret được xử lý đúng mô hình.
- [ ] Loading/error/empty/success, form giữ draft khi lỗi, responsive/accessibility.
- [ ] Realtime cleanup/reconnect nếu liên quan; SEO/noindex/sitemap nếu liên quan.
- [ ] Lint/format/test/build theo script thực tế; kiểm tra git diff và UTF-8.
- [ ] Không sửa vendor/generated; không commit secret; nêu rõ test chưa thực hiện.

# PHẦN XXIX — QUICK REFERENCE

## 140–149. Chọn đúng tầng khi cần thao tác

| Nhu cầu | Làm ở đâu | Không làm |
|---|---|---|
| 140. GET JSON | Query → service → Axios | GET trùng trong onMounted |
| 141. Mở modal | UI state + component form | Inject HTML partial |
| 142. Panel | Page/composable + route nếu cần | Sửa DOM trực tiếp |
| 143. Submit | Draft → mutation → service | Reload trang để cập nhật |
| 144. Delete | Confirm → mutation → invalidate | Xóa cache giả thành công |
| 145. Status | Enum + mutation + backend transition | Suy trạng thái từ màu |
| 146. Format/error | Utils/error helper hiện có | Copy switch lỗi mỗi màn |
| 147. API mới | Service + query; BFF nếu đã có | Sửa Axios core tùy tiện |
| 148. UI mới | Common component + Tailwind | Global CSS tùy tiện |
| 149. Library | Kiểm tra dependency/SSR/version | Sửa node_modules |

## 150. Filter nullable

Giữ `null`/undefined/0/-1 theo contract. Không thêm currentAccountId hoặc isBod để giới hạn list theo suy đoán; backend enforce quyền và tenant riêng. Nếu query bỏ null theo serializer Axios, xác minh backend hiểu omission đúng. Query key biểu diễn cùng semantics với request.

## 151. Hiệu năng làm việc và token

Chỉ đọc file/section/diff liên quan; grep symbol, test mục tiêu; không lặp lại toàn bộ code khi chỉ cần patch. Task lớn nêu plan ngắn, báo blocker. Tối ưu token không làm giảm độ đúng: vẫn đọc contract, rà ảnh hưởng SSR/security, kiểm chứng.

## 152. Màu badge trạng thái workflow

Chuyển nguyên tắc màu MVC sang Tailwind: đầu luồng xám, giữa vàng, cuối thành công xanh lá, ngoại lệ hủy/lỗi đỏ hoặc tối. Không dùng primary/info cho workflow tuần tự nếu design system không quy định khác. Toggle nhị phân active/inactive dùng xanh/xám. Class dưới là ví dụ token đề xuất ở mục 60; label luôn có text.

```js
const WORKFLOW_BADGE_CLASS = Object.freeze({
    NEW: 'bg-workflow-new text-white',
    IN_PROGRESS: 'bg-workflow-progress text-slate-900',
    COMPLETED: 'bg-workflow-done text-white',
    CANCELLED: 'bg-workflow-error text-white',
});
```

Không tự gán status backend theo tên key ví dụ. Hành chính hậu hoàn thành có thể khác workflow chính theo nghiệp vụ. Component badge chung nếu nhiều màn dùng.

## 153. Không dùng màu trạng thái cho dữ liệu không phải trạng thái

Số lượng, nhắc việc, thiếu dữ liệu không style giống cột workflow làm người dùng hiểu sai. Dùng neutral count, icon/text, hoặc token cảnh báo riêng; không cấm màu cảnh báo an toàn khi có ý nghĩa rõ. Badge notification cạnh menu là nhóm riêng. Không chỉ dựa vào màu để phân biệt.

# PHẦN XXX — KẾT LUẬN KIẾN TRÚC

```text
Page / Component = giao diện và tương tác khai báo
Composable       = điều phối logic UI khi cần
Query / Mutation = server state, cache, refetch, invalidation
Service          = contract HTTP và endpoint
Axios plugin     = transport và hạ tầng HTTP
Pinia            = application state dùng chung
Model / utils    = draft, mapping, format, hàm thuần
Nitro (nếu BFF)  = boundary HTTP server, auth, private upstream
Backend          = nghiệp vụ, quyền, persistence
SignalR          = realtime event, reconnect, đồng bộ cache
Tailwind         = UI theo design token
Nuxt SEO/Content = nội dung công khai và khả năng khám phá
Node/PM2/CI      = build, vận hành, kiểm chứng và deploy
```

Developer hoặc AI phải lần theo luồng từ giao diện đến API mà không phải đoán kiến trúc. Giữ JavaScript là chính, TypeScript cho config, SSR đúng boundary, ít tầng nhất nhưng trách nhiệm rõ. Không biến handbook thành lý do refactor source đang chạy.

## Tài liệu đối chiếu và phạm vi

- Sườn và triết lý nội bộ: `QUY_CHUAN_CODING_SOURCE_UI_ASP(1).md` (30 phần I–XXX cùng phần 0; giữ nhóm mục và chuyển trách nhiệm sang Nuxt).
- Nuxt 4: https://nuxt.com/docs/4.x/getting-started/introduction ; https://nuxt.com/docs/4.x/guide/concepts/rendering ; https://nuxt.com/docs/4.x/guide/going-further/runtime-config
- Vue: https://vuejs.org/guide/ ; Pinia: https://pinia.vuejs.org/ssr/nuxt.html
- TanStack Vue Query SSR: https://tanstack.com/query/latest/docs/framework/vue/guides/ssr
- Tailwind 4 Nuxt: https://tailwindcss.com/docs/installation/framework-guides/nuxt
- Axios: https://axios-http.com/docs/intro
- Microsoft SignalR: https://learn.microsoft.com/en-us/aspnet/core/signalr/javascript-client
- Nuxt Icon: https://nuxt.com/modules/icon ; Nuxt Image: https://image.nuxt.com/ ; Nuxt Content: https://content.nuxt.com/ ; Nuxt SEO: https://nuxtseo.com/
- Vite: https://vite.dev/ ; ESLint: https://eslint.org/ ; Prettier: https://prettier.io/ ; Husky: https://typicode.github.io/husky/ ; lint-staged: https://github.com/lint-staged/lint-staged
- Node.js: https://nodejs.org/ ; PM2: https://pm2.keymetrics.io/docs/usage/quick-start/ ; GitHub Actions: https://docs.github.com/en/actions

Quy ước naming camelCase, cây thư mục, màu token, API Company, timeout, cache time, CI và PM2 là đề xuất chứ không phải dữ kiện source thật. Chưa có repository Nuxt, package.json, lockfile, API/auth contract, design system hoặc hạ tầng deploy để xác minh. Các snippet minh họa chưa được chạy build/integration test; không dùng nguyên xi làm bản production trước khi đối chiếu. Bản này cần review cùng team để trở thành quy chuẩn chính thức.
