import { useNavigate } from "react-router";
import { prepareQueriesFromConfig, createSQLLog } from "~/lib/utils";
import { SQL_QUERIES, QueryBuilder } from "~/lib/queries";
import { Paginate } from "~/components";
import { Modal } from "~/components/Modal";
import { DetailView } from "~/components/DetailView";

import type { Route } from "./+types/orders";
import type { OrdersLoaderData } from "~/types/loader-data";
import { useStatsFromLoader } from "~/components/StatsContext";
import { requireAuth } from "~/lib/auth-guard";
import { useModal } from "~/hooks/useModal";

export interface Order {
  Id: string;
  TotalProducts: string;
  TotalProductsPrice: string;
  TotalProductsItems: string;
  OrderDate: string;
  ShipName: string;
  ShipCity: string;
  ShipCountry: string;
}

export async function loader({ context, request }: Route.LoaderArgs): Promise<OrdersLoaderData> {
  await requireAuth(request);
  
  const session = context.cloudflare.env.DB.withSession("first-unconstrained");
  const { searchParams } = new URL(request.url);
  const count = true;
  const page = parseInt(searchParams.get("page") as string) || 1;
  const itemsPerPage = 20;
  // Using centralized SQL queries
  const paginationConfig = QueryBuilder.paginate(SQL_QUERIES.ORDER.LIST, page, itemsPerPage);
  
  const [stmts, sql] = prepareQueriesFromConfig(session, {
    queries: [paginationConfig.query],
    params: [paginationConfig.params],
    countTable: count ? '"Order"' : undefined,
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
    const orders: any = count && response.length > 1
      ? response[1].results
      : response[0].results;

    return {
      page: page,
      pages: count ? Math.ceil(total / itemsPerPage) : 0,
      items: itemsPerPage,
      total: count ? total : 0,
      stats: {
        queries: stmts.length,
        results: orders.length + (count ? 1 : 0),
        select: stmts.length,
        overallTimeMs: overallTimeMs,
        log: createSQLLog(sql, response, overallTimeMs),
      },
      orders: orders,
    };
  } catch (e: any) {
    return { error: 404, msg: e.toString() };
  }
}

export default function Orders({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const { isOpen, selectedItem, openModal, closeModal } = useModal();
  console.log({ loaderData });
  const { orders, page, pages, stats } = loaderData;
  
  // Clean stats handling
  useStatsFromLoader(stats);

  const setPage = (page: number) => {
    navigate(`/orders?page=${page}`);
  };

  return (
    <>
      {orders && orders.length ? (
        <div className="card has-table">
          <header className="card-header">
            <p className="card-header-title">Orders</p>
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
                  <th>Id</th>
                  <th>Total Price</th>
                  <th>Products</th>
                  <th>Quantity</th>
                  <th>Shipped</th>
                  <th>Ship Name</th>
                  <th>City</th>
                  <th>Country</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order: Order, index: number) => {
                  return (
                    <tr key={index}>
                      <td data-label="Id">
                        <button 
                          className="link cursor-pointer text-blue-600 hover:text-blue-800"
                          onClick={() => openModal(order)}
                        >
                          {order.Id}
                        </button>
                      </td>
                      <td data-label="Price">{`$${parseFloat(
                        order.TotalProductsPrice
                      ).toFixed(2)}`}</td>
                      <td data-label="Products">{order.TotalProducts}</td>
                      <td data-label="Quantity">{order.TotalProductsItems}</td>
                      <td data-label="Date">{order.OrderDate}</td>
                      <td data-label="Name">{order.ShipName}</td>
                      <td data-label="City">{order.ShipCity}</td>
                      <td data-label="Country">{order.ShipCountry}</td>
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
          <h2>Loading orders...</h2>
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedItem ? `Order #${selectedItem.Id} Details` : "Order Details"}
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
