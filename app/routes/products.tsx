import { useNavigate } from "react-router";
import { prepareQueriesFromConfig, createSQLLog } from "~/lib/utils";
import { SQL_QUERIES, QueryBuilder } from "~/lib/queries";
import { Paginate } from "~/components";
import { Modal } from "~/components/Modal";
import { DetailView } from "~/components/DetailView";

import type { Route } from "./+types/products";
import type { Product, StatsData } from "../../types/loader-data";
import { useStatsFromLoader } from "~/components/StatsContext";
import { requireAuth } from "~/lib/auth-guard";
import { useModal } from "~/hooks/useModal";

// Define the loader data type directly in the component
interface ProductsLoaderData {
  products: Product[];
  page: number;
  pages: number;
  items: number;
  total: number;
  stats: StatsData;
  error?: number;
  msg?: string;
}

export async function loader({ context, request }: Route.LoaderArgs): Promise<ProductsLoaderData> {
  await requireAuth(request);
  const session = context.cloudflare.env.DB.withSession("first-unconstrained");
  const { searchParams } = new URL(request.url);
  const count = true;
  const page = parseInt(searchParams.get("page") as string) || 1;
  const itemsPerPage = 20;
  // Using centralized SQL queries
  const paginationConfig = QueryBuilder.paginate(SQL_QUERIES.PRODUCT.LIST, page, itemsPerPage);

  const [stmts, sql] = prepareQueriesFromConfig(session, {
    queries: [paginationConfig.query],
    params: [paginationConfig.params],
    countTable: count ? "Product" : undefined,
  });

  try {
    const startTime = Date.now();
    const response: D1Result<any>[] = await session.batch(
      stmts as D1PreparedStatement[]
    );
    const overallTimeMs = Date.now() - startTime;

    const first = response[0];
    const total = count && first.results ? (first.results[0] as any).total : 0;

    // Fix: Ensure we have the correct response structure
    const products: any = count && response.length > 1
      ? response[1].results
      : response[0].results;

    return {
      page: page,
      pages: count ? Math.ceil(total / itemsPerPage) : 0,
      items: itemsPerPage,
      total: count ? total : 0,
      stats: {
        queries: stmts.length,
        results: products.length + (count ? 1 : 0),
        select: stmts.length,
        overallTimeMs: overallTimeMs,
        log: [createSQLLog(sql, response, overallTimeMs)],
      },
      products: products,
    };
  } catch (e: any) {
    return { error: 404, msg: e.toString() } as unknown as ProductsLoaderData;
  }
}

export default function Products({ loaderData }: { loaderData?: ProductsLoaderData }) {
  const navigate = useNavigate();
  
  // Handle the case where loaderData might be undefined or have an error
  if (!loaderData || 'error' in loaderData) {
    return (
      <div className="card-content">
        <h2>Loading products...</h2>
      </div>
    );
  }

  const { products, page, pages, stats } = loaderData;
  const { isOpen, selectedItem, openModal, closeModal } = useModal();

  // Clean stats handling
  useStatsFromLoader(stats);

  const setPage = (page: number) => {
    navigate(`/products?page=${page}`);
  };

  return (
    <>
      {products && products.length ? (
        <div className="card has-table">
          <header className="card-header">
            <p className="card-header-title">Products</p>
            <button className="card-header-icon">
              <span
                className="material-icons"
                onClick={() => {
                  //eslint-disable-next-line
                  window.location.href = window.location.href;
                }}
              >
                redo
              </span>
            </button>
          </header>
          <div className="card-content">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Qt per unit</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Orders</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product: Product, index: number) => {
                  return (
                    <tr key={index}>
                      <td data-label="Product">
                        <button
                          className="link cursor-pointer text-blue-600 hover:text-blue-800"
                          onClick={() => openModal(product)}
                        >
                          {product.ProductName}
                        </button>
                      </td>
                      <td data-label="Qpu">{product.QuantityPerUnit}</td>
                      <td data-label="Price">${product.UnitPrice}</td>
                      <td data-label="Stock">{product.UnitsInStock}</td>
                      <td data-label="Orders">{product.UnitsOnOrder}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Paginate pages={pages!} page={page!} setPage={setPage} />
          </div>
        </div>
      ) : (
        <div className="card-content">
          <h2>Loading products...</h2>
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedItem ? `${selectedItem.ProductName} Details` : "Product Details"}
        size="lg"
      >
        {selectedItem && (
          <DetailView
            data={selectedItem}
            excludeFields={[]}
          />
        )}
      </Modal>
    </>
  );
}