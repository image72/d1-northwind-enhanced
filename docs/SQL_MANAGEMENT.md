# SQL 查询统一管理系统

## 概述

为了提高代码的可维护性、复用性和一致性，我们将所有 SQL 查询集中管理在 `app/lib/queries.ts` 文件中。

## 🎯 优势

✅ **集中管理** - 所有 SQL 查询在一个地方维护  
✅ **类型安全** - TypeScript 支持和智能提示  
✅ **易于重构** - 修改查询只需在一个地方  
✅ **代码复用** - 避免重复的 SQL 语句  
✅ **一致性** - 统一的查询格式和命名规范  
✅ **调试友好** - 更容易定位和修复 SQL 问题  

## 📁 文件结构

```
app/lib/
├── queries.ts          # 集中的 SQL 查询定义
├── utils.ts            # 增强的查询准备工具
└── database-adapter.ts # 数据库适配器
```

## 🔧 使用方法

### 1. 基本查询使用

```typescript
import { SQL_QUERIES } from "~/lib/queries";

// 用户认证
const user = await db.prepare(SQL_QUERIES.USER.FIND_BY_EMAIL).bind(email).first();

// 创建用户
await db.prepare(SQL_QUERIES.USER.CREATE_USER).bind(name, email, hash).run();
```

### 2. 分页查询

```typescript
import { SQL_QUERIES, QueryBuilder } from "~/lib/queries";
import { prepareQueriesFromConfig } from "~/lib/utils";

// 自动处理分页参数
const paginationConfig = QueryBuilder.paginate(SQL_QUERIES.CUSTOMER.LIST, page, itemsPerPage);

const [stmts, sql] = prepareQueriesFromConfig(session, {
  queries: [paginationConfig.query],
  params: [paginationConfig.params],
  countTable: "Customer", // 自动添加 COUNT 查询
});
```

### 3. 搜索查询

```typescript
import { SQL_QUERIES, QueryBuilder } from "~/lib/queries";

// 单字段搜索
const searchConfig = QueryBuilder.search(SQL_QUERIES.SEARCH.PRODUCTS, searchTerm, 50);

// 多字段搜索
const multiSearchConfig = QueryBuilder.multiSearch(
  SQL_QUERIES.SEARCH.CUSTOMERS, 
  searchTerm, 
  2, // 搜索字段数量
  50 // 限制结果数量
);
```

## 📋 查询分类

### 用户认证 (USER)
- `FIND_BY_EMAIL` - 通过邮箱查找用户
- `FIND_BY_ID` - 通过 ID 查找用户  
- `CHECK_EMAIL_EXISTS` - 检查邮箱是否存在
- `CREATE_USER` - 创建新用户

### 客户管理 (CUSTOMER)
- `LIST` - 客户列表查询
- `FIND_BY_ID` - 查找特定客户
- `COUNT` - 客户总数统计

### 产品管理 (PRODUCT)
- `LIST` - 产品列表查询
- `FIND_BY_ID` - 查找特定产品（包含供应商信息）
- `COUNT` - 产品总数统计

### 供应商管理 (SUPPLIER)
- `LIST` - 供应商列表查询
- `FIND_BY_ID` - 查找特定供应商
- `COUNT` - 供应商总数统计

### 员工管理 (EMPLOYEE)
- `LIST` - 员工列表查询
- `FIND_BY_ID` - 查找特定员工（包含上级信息）
- `COUNT` - 员工总数统计

### 订单管理 (ORDER)
- `LIST` - 订单列表查询（包含汇总信息）
- `FIND_BY_ID` - 查找特定订单（包含详细信息）
- `PRODUCTS_BY_ORDER` - 订单中的产品列表
- `COUNT` - 订单总数统计

### 搜索功能 (SEARCH)
- `PRODUCTS` - 产品搜索
- `CUSTOMERS` - 客户搜索
- `SUPPLIERS` - 供应商搜索

## 🛠 工具函数

### QueryBuilder
提供常用的查询构建模式：

```typescript
// 分页
QueryBuilder.paginate(baseQuery, page, itemsPerPage)

// 搜索
QueryBuilder.search(baseQuery, searchTerm, limit)

// 多字段搜索
QueryBuilder.multiSearch(baseQuery, searchTerm, fieldCount, limit)
```

### prepareQueriesFromConfig
增强的查询准备函数：

```typescript
prepareQueriesFromConfig(session, {
  queries: ["SELECT * FROM User WHERE id = ?"],
  params: [[userId]],
  countTable: "User", // 可选：自动添加计数查询
})
```

## 🔄 迁移指南

### 旧方式 (不推荐)
```typescript
// 分散在各个文件中的 SQL
const user = await db.prepare(
  "SELECT id, email, password_hash, name FROM User WHERE email = ?"
).bind(email).first();

const [stmts, sql] = prepareStatements(
  session,
  "Customer",
  ["SELECT Id, CompanyName FROM Customer LIMIT ? OFFSET ?"],
  [[itemsPerPage, (page - 1) * itemsPerPage]]
);
```

### 新方式 (推荐)
```typescript
// 使用集中管理的查询
const user = await db.prepare(SQL_QUERIES.USER.FIND_BY_EMAIL).bind(email).first();

const paginationConfig = QueryBuilder.paginate(SQL_QUERIES.CUSTOMER.LIST, page, itemsPerPage);
const [stmts, sql] = prepareQueriesFromConfig(session, {
  queries: [paginationConfig.query],
  params: [paginationConfig.params],
  countTable: "Customer",
});
```

## 📈 性能优化

1. **查询复用** - 相同的查询只定义一次
2. **参数化查询** - 防止 SQL 注入，提高缓存效率
3. **批量查询** - 使用 `session.batch()` 减少网络往返
4. **智能计数** - 只在需要时添加 COUNT 查询

## 🔍 调试支持

```typescript
// 查询执行日志
const [stmts, sql] = prepareQueriesFromConfig(session, config);
console.log('Executing queries:', sql);

// 错误处理
try {
  const result = await session.batch(stmts);
} catch (error) {
  console.error('SQL execution failed:', error);
  console.error('Queries:', sql);
}
```

## 🚀 最佳实践

1. **命名规范** - 使用清晰的查询名称
2. **参数顺序** - 保持一致的参数顺序
3. **注释说明** - 为复杂查询添加注释
4. **性能考虑** - 避免 N+1 查询问题
5. **类型安全** - 使用 TypeScript 类型定义

## 📝 添加新查询

在 `app/lib/queries.ts` 中添加新查询：

```typescript
export const SQL_QUERIES = {
  // 现有查询...
  
  // 新的查询分类
  CATEGORY: {
    LIST: "SELECT Id, CategoryName, Description FROM Category ORDER BY CategoryName",
    FIND_BY_ID: "SELECT Id, CategoryName, Description FROM Category WHERE Id = ?",
    COUNT: "SELECT COUNT(1) as total FROM Category",
  },
} as const;
```

这个系统让 SQL 管理变得更加简单、安全和高效！ 🎉