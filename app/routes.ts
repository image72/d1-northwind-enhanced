import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { databaseMiddleware } from "./lib/database-middleware";

export default [
  index("routes/home.tsx", { middleware: [databaseMiddleware] }),
  route("/dash", "routes/dash.tsx", { middleware: [databaseMiddleware] }),
  route("/customers", "routes/customers.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/customer/:id", "routes/customer.$id.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/employees", "routes/employees.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/employee/:id", "routes/employee.$id.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/suppliers", "routes/suppliers.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/supplier/:id", "routes/supplier.$id.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/products", "routes/products.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/product/:id", "routes/product.$id.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/orders", "routes/orders.tsx", { middleware: [databaseMiddleware] }),
  route("/order/:id", "routes/order.$id.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/search", "routes/search.tsx", { middleware: [databaseMiddleware] }),
  route("/login", "routes/login.tsx", { middleware: [databaseMiddleware] }),
  route("/register", "routes/register.tsx", {
    middleware: [databaseMiddleware],
  }),
  route("/logout", "routes/logout.tsx"),
] satisfies RouteConfig;
