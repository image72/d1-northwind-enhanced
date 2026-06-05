// Centralized TypeScript types for loader return values

import type { SQLRequestEvent } from "~/lib/utils";

// Base pagination interface
export interface PaginationData {
  page: number;
  pages: number;
  items: number;
  total: number;
}

// Base stats interface
export interface StatsData {
  queries: number;
  results: number;
  select?: number;
  select_where?: number;
  select_leftjoin?: number;
  select_fts?: number;
  update?: number;
  delete?: number;
  insert?: number;
  overallTimeMs: number;
  log: SQLRequestEvent[];
}

// Base loader response interface
export interface BaseLoaderData {
  stats: StatsData;
  error?: number;
  msg?: string;
}

// Entity interfaces
export interface Customer {
  Id: string;
  CompanyName: string;
  ContactName: string;
  ContactTitle: string;
  Address: string;
  City: string;
  Region: string;
  PostalCode: string;
  Country: string;
  Phone: string;
  Fax: string;
}

export interface Product {
  Id: string;
  ProductName: string;
  SupplierId: string;
  CategoryId: string;
  QuantityPerUnit: string;
  UnitPrice: number;
  UnitsInStock: number;
  UnitsOnOrder: number;
  ReorderLevel: number;
  Discontinued: boolean;
  SupplierName?: string; // For detail view with JOIN
}

export interface Supplier {
  Id: string;
  CompanyName: string;
  ContactName: string;
  ContactTitle: string;
  Address: string;
  City: string;
  Region: string;
  PostalCode: string;
  Country: string;
  Phone: string;
  Fax: string;
  HomePage: string;
}

export interface Employee {
  Id: string;
  LastName: string;
  FirstName: string;
  Title: string;
  TitleOfCourtesy: string;
  BirthDate: string;
  HireDate: string;
  Address: string;
  City: string;
  Region: string;
  PostalCode: string;
  Country: string;
  HomePhone: string;
  Extension: string;
  Photo: string;
  Notes: string;
  ReportsTo: string;
  PhotoPath: string;
  // For detail view with manager info
  ReportId?: string;
  ReportFirstName?: string;
  ReportLastName?: string;
}

export interface Order {
  Id: string;
  CustomerId: string;
  EmployeeId: string;
  OrderDate: string;
  RequiredDate: string;
  ShippedDate: string;
  ShipVia: string;
  Freight: number;
  ShipName: string;
  ShipAddress: string;
  ShipCity: string;
  ShipRegion: string;
  ShipPostalCode: string;
  ShipCountry: string;
  // Aggregated fields
  TotalProducts: number;
  TotalProductsPrice: number;
  TotalProductsItems: number;
  TotalProductsDiscount: number;
  // JOIN fields
  CustomerCompanyName?: string;
  EmployeeFirstName?: string;
  EmployeeLastName?: string;
  ShipViaCompanyName?: string;
}

export interface OrderProduct {
  OrderId: string;
  Quantity: number;
  OrderUnitPrice: number;
  Discount: number;
  Id: string;
  ProductName: string;
  SupplierId: string;
  CategoryId: string;
  QuantityPerUnit: string;
  ProductUnitPrice: number;
  UnitsInStock: number;
  UnitsOnOrder: number;
  ReorderLevel: number;
  Discontinued: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash?: string; // Only in auth contexts
}

// List page loader data interfaces
export interface CustomersLoaderData extends BaseLoaderData, PaginationData {
  customers: Customer[];
}

export interface ProductsLoaderData extends BaseLoaderData, PaginationData {
  products: Product[];
}

export interface SuppliersLoaderData extends BaseLoaderData, PaginationData {
  suppliers: Supplier[];
}

export interface EmployeesLoaderData extends BaseLoaderData, PaginationData {
  employees: Employee[];
}

export interface OrdersLoaderData extends BaseLoaderData, PaginationData {
  orders: Order[];
}

// Detail page loader data interfaces
export interface CustomerDetailLoaderData extends BaseLoaderData {
  customer: Customer | null;
}

export interface ProductDetailLoaderData extends BaseLoaderData {
  product: Product | null;
}

export interface SupplierDetailLoaderData extends BaseLoaderData {
  supplier: Supplier | null;
}

export interface EmployeeDetailLoaderData extends BaseLoaderData {
  employee: Employee | null;
}

export interface OrderDetailLoaderData extends BaseLoaderData {
  order: Order | null;
  products: OrderProduct[];
}

// Search loader data interface
export interface SearchLoaderData extends BaseLoaderData {
  results: (Product | Customer)[];
  query?: string;
  table?: string;
}

// Auth loader data interfaces
export interface LoginActionData {
  error?: string;
}

export interface RegisterActionData {
  error?: string;
  success?: string;
}

// Root loader data interface
export interface RootLoaderData {
  currentUser: User | null;
}