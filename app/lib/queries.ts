// Centralized SQL query management for Northwind application

export const SQL_QUERIES = {
  // User authentication queries
  USER: {
    FIND_BY_EMAIL: "SELECT id, email, password_hash, name FROM User WHERE email = ?",
    FIND_BY_ID: "SELECT id, name, email FROM User WHERE id = ?",
    CHECK_EMAIL_EXISTS: "SELECT id FROM User WHERE email = ?",
    CREATE_USER: "INSERT INTO User (name, email, password_hash) VALUES (?, ?, ?)",
  },

  // Customer queries
  CUSTOMER: {
    LIST: "SELECT Id, CompanyName, ContactName, ContactTitle, Address, City, Region, PostalCode, Country, Phone, Fax FROM Customer",
    FIND_BY_ID: "SELECT Id, CompanyName, ContactName, ContactTitle, Address, City, Region, PostalCode, Country, Phone, Fax FROM Customer WHERE Id = ?",
    COUNT: "SELECT COUNT(1) as total FROM Customer",
  },

  // Product queries
  PRODUCT: {
    LIST: "SELECT Id, ProductName, SupplierId, CategoryId, QuantityPerUnit, UnitPrice, UnitsInStock, UnitsOnOrder, ReorderLevel, Discontinued FROM Product",
    FIND_BY_ID: "SELECT Product.Id, ProductName, SupplierId, CategoryId, QuantityPerUnit, UnitPrice, UnitsInStock, UnitsOnOrder, ReorderLevel, Discontinued, Supplier.CompanyName AS SupplierName FROM Product, Supplier WHERE Product.Id = ? AND Supplier.Id=Product.SupplierId",
    COUNT: "SELECT COUNT(1) as total FROM Product",
  },

  // Supplier queries
  SUPPLIER: {
    LIST: "SELECT Id,CompanyName,ContactName,ContactTitle, Address, City, Region, PostalCode, Country, Phone, Fax, HomePage FROM Supplier",
    FIND_BY_ID: "SELECT Id,CompanyName,ContactName,ContactTitle, Address, City, Region, PostalCode, Country, Phone, Fax, HomePage FROM Supplier WHERE Id = ?",
    COUNT: "SELECT COUNT(1) as total FROM Supplier",
  },

  // Employee queries
  EMPLOYEE: {
    LIST: "SELECT Id, LastName, FirstName, Title, TitleOfCourtesy, BirthDate, HireDate, Address, City, Region, PostalCode, Country, HomePhone, Extension, Photo, Notes, ReportsTo, PhotoPath FROM Employee",
    FIND_BY_ID: "SELECT Report.Id AS ReportId, Report.FirstName AS ReportFirstName, Report.LastName AS ReportLastName, Employee.Id, Employee.LastName, Employee.FirstName, Employee.Title, Employee.TitleOfCourtesy, Employee.BirthDate, Employee.HireDate, Employee.Address, Employee.City, Employee.Region, Employee.PostalCode, Employee.Country, Employee.HomePhone, Employee.Extension, Employee.Photo, Employee.Notes, Employee.ReportsTo, Employee.PhotoPath FROM Employee LEFT JOIN Employee AS Report ON Employee.ReportsTo = Report.Id WHERE Employee.Id = ?",
    COUNT: "SELECT COUNT(1) as total FROM Employee",
  },

  // Order queries
  ORDER: {
    LIST: `SELECT 
      SUM(OrderDetail.UnitPrice * OrderDetail.Discount * OrderDetail.Quantity) AS TotalProductsDiscount, 
      SUM(OrderDetail.UnitPrice * OrderDetail.Quantity) AS TotalProductsPrice, 
      SUM(OrderDetail.Quantity) AS TotalProductsItems, 
      COUNT(OrderDetail.OrderId) AS TotalProducts, 
      "Order".Id, CustomerId, EmployeeId, OrderDate, RequiredDate, ShippedDate, ShipVia, Freight, 
      ShipName, ShipAddress, ShipCity, ShipRegion, ShipPostalCode, ShipCountry, 
      Customer.CompanyName AS CustomerCompanyName, 
      Employee.FirstName AS EmployeeFirstName, Employee.LastName AS EmployeeLastName 
      FROM "Order" 
      LEFT JOIN OrderDetail ON "Order".Id = OrderDetail.OrderId 
      LEFT JOIN Customer ON "Order".CustomerId = Customer.Id 
      LEFT JOIN Employee ON "Order".EmployeeId = Employee.Id 
      GROUP BY "Order".Id 
      ORDER BY "Order".Id DESC`,
    
    FIND_BY_ID: `SELECT 
      Shipper.CompanyName AS ShipViaCompanyName, 
      SUM(OrderDetail.UnitPrice * OrderDetail.Discount * OrderDetail.Quantity) AS TotalProductsDiscount, 
      SUM(OrderDetail.UnitPrice * OrderDetail.Quantity) AS TotalProductsPrice, 
      SUM(OrderDetail.Quantity) AS TotalProductsItems, 
      COUNT(OrderDetail.OrderId) AS TotalProducts, 
      "Order".Id, CustomerId, EmployeeId, OrderDate, RequiredDate, ShippedDate, ShipVia, Freight, 
      ShipName, ShipAddress, ShipCity, ShipRegion, ShipPostalCode, ShipCountry, 
      Customer.CompanyName AS CustomerCompanyName, 
      Employee.FirstName AS EmployeeFirstName, Employee.LastName AS EmployeeLastName 
      FROM "Order" 
      LEFT JOIN OrderDetail ON "Order".Id = OrderDetail.OrderId 
      LEFT JOIN Customer ON "Order".CustomerId = Customer.Id 
      LEFT JOIN Employee ON "Order".EmployeeId = Employee.Id 
      LEFT JOIN Shipper ON "Order".ShipVia = Shipper.Id 
      WHERE "Order".Id = ? 
      GROUP BY "Order".Id`,
    
    PRODUCTS_BY_ORDER: "SELECT OrderDetail.OrderId, OrderDetail.Quantity, OrderDetail.UnitPrice AS OrderUnitPrice, OrderDetail.Discount, Product.Id, ProductName, SupplierId, CategoryId, QuantityPerUnit, Product.UnitPrice AS ProductUnitPrice, UnitsInStock, UnitsOnOrder, ReorderLevel, Discontinued FROM Product, OrderDetail WHERE OrderDetail.OrderId = ? AND OrderDetail.ProductId = Product.Id",
    
    COUNT: 'SELECT COUNT(1) as total FROM "Order"',
  },

  // Search queries
  SEARCH: {
    PRODUCTS: `SELECT 
      Product.Id, ProductName, SupplierId, CategoryId, QuantityPerUnit, UnitPrice, 
      UnitsInStock, UnitsOnOrder, ReorderLevel, Discontinued, 
      Supplier.CompanyName AS SupplierName, Category.CategoryName 
      FROM Product 
      LEFT JOIN Supplier ON Product.SupplierId = Supplier.Id 
      LEFT JOIN Category ON Product.CategoryId = Category.Id 
      WHERE Product.ProductName LIKE ? 
      ORDER BY Product.ProductName 
      LIMIT ?`,
      
    CUSTOMERS: `SELECT 
      Id, CompanyName, ContactName, ContactTitle, Address, City, Region, PostalCode, Country, Phone, Fax 
      FROM Customer 
      WHERE CompanyName LIKE ? OR ContactName LIKE ? 
      ORDER BY CompanyName 
      LIMIT ?`,
      
    SUPPLIERS: `SELECT 
      Id, CompanyName, ContactName, ContactTitle, Address, City, Region, PostalCode, Country, Phone, Fax, HomePage 
      FROM Supplier 
      WHERE CompanyName LIKE ? OR ContactName LIKE ? 
      ORDER BY CompanyName 
      LIMIT ?`,
  },
} as const;

// Helper function to get count query for any table
export function getCountQuery(tableName: string): string {
  return `SELECT COUNT(1) as total FROM ${tableName}`;
}

// Helper function to prepare statements with consistent error handling
export function prepareQuery(session: any, query: string, params: any[] = []) {
  try {
    return session.prepare(query).bind(...params);
  } catch (error) {
    console.error(`SQL Error in query: ${query}`, error);
    throw error;
  }
}

// Batch query helper for common list + count pattern
export function preparePaginatedQuery(
  session: any,
  listQuery: string,
  countQuery: string,
  listParams: any[],
  countParams: any[] = []
) {
  return {
    listStmt: prepareQuery(session, listQuery, listParams),
    countStmt: prepareQuery(session, countQuery, countParams),
    queries: [listQuery, countQuery],
  };
}

// Type-safe query builder for common patterns
export const QueryBuilder = {
  // Pagination helper
  paginate: (baseQuery: string, page: number, itemsPerPage: number) => ({
    query: `${baseQuery} LIMIT ? OFFSET ?`,
    params: [itemsPerPage, (page - 1) * itemsPerPage],
  }),

  // Search helper
  search: (baseQuery: string, searchTerm: string, limit: number = 50) => ({
    query: baseQuery,
    params: [`%${searchTerm}%`, limit],
  }),

  // Multi-field search helper
  multiSearch: (baseQuery: string, searchTerm: string, fieldCount: number, limit: number = 50) => ({
    query: baseQuery,
    params: Array(fieldCount).fill(`%${searchTerm}%`).concat([limit]),
  }),
};