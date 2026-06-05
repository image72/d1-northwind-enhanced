import { useNavigate } from "react-router";
import { prepareQueriesFromConfig, createSQLLog } from "~/lib/utils";
import { SQL_QUERIES, QueryBuilder } from "~/lib/queries";
import { Paginate } from "~/components";
import { Modal } from "~/components/Modal";
import { DetailView } from "~/components/DetailView";

import type { Route } from "./+types/customers";
import type { CustomersLoaderData } from "~/types/loader-data";
import { requireAuth } from "~/lib/auth-guard";
import { useModal } from "~/hooks/useModal";

interface Customer {
  Id: string;
  CompanyName: string;
  ContactName: string;
  ContactTitle: string;
  Address: string;
  City: string;
  Country: string;
  Phone: string;
}

export async function loader({ context, request }: Route.LoaderArgs): Promise<CustomersLoaderData> {
  await requireAuth(request);

  const session = context.cloudflare.env.DB.withSession("first-unconstrained");
  const { searchParams } = new URL(request.url);
  const count = true;
  const page = parseInt(searchParams.get("page") as string) || 1;
  const itemsPerPage = 20;
  // Using centralized SQL queries
  const paginationConfig = QueryBuilder.paginate(
    SQL_QUERIES.CUSTOMER.LIST,
    page,
    itemsPerPage
  );

  const [stmts, sql] = prepareQueriesFromConfig(session, {
    queries: [paginationConfig.query],
    params: [paginationConfig.params],
    countTable: count ? "Customer" : undefined,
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
    const customers: any = count && response.length > 1
      ? response[1].results
      : response[0].results;
    return {
      page: page,
      pages: count ? Math.ceil(total / itemsPerPage) : 0,
      items: itemsPerPage,
      total: count ? total : 0,
      stats: {
        queries: stmts.length,
        results: customers.length + (count ? 1 : 0),
        select: stmts.length,
        log: createSQLLog(sql, response, overallTimeMs),
      },
      customers: customers,
    };
  } catch (e: any) {
    return { error: 404, msg: e.toString() };
  }
}

export default function Customers({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();

  const { customers, page, pages } = loaderData;
  const { isOpen, selectedItem, openModal, closeModal } = useModal();
  const setPage = (page: number) => {
    navigate(`/customers?page=${page}`);
  };

  return (
    <>
      {customers && customers.length ? (
        <div className="card has-table">
          <header className="card-header">
            <p className="card-header-title">Customers</p>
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
                  <th></th>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Title</th>
                  <th>City</th>
                  <th>Country</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer: Customer, index: number) => {
                  return (
                    <tr key={index}>
                      <td className="image-cell">
                        <div className="image">
                          <img
                            alt="Customer avatar"
                            src={`https://api.dicebear.com/9.x/initials/svg?seed=${
                              customer.ContactName.split(" ")[0]
                            }-${customer.ContactName.split(" ").slice(-1)[0]}`}
                            className="rounded-full"
                          />
                        </div>
                      </td>
                      <td data-label="Company">
                        <button
                          className="link cursor-pointer text-blue-600 hover:text-blue-800"
                          onClick={() => openModal(customer)}
                        >
                          {customer.CompanyName}
                        </button>
                      </td>
                      <td data-label="Contact">{customer.ContactName}</td>
                      <td data-label="Title">{customer.ContactTitle}</td>
                      <td data-label="City">{customer.City}</td>
                      <td data-label="Country">{customer.Country}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {pages && page && setPage && (
              <Paginate pages={pages} page={page} setPage={setPage} />
            )}
          </div>
        </div>
      ) : (
        <div className="card-content">
          <h2>No results</h2>
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title={
          selectedItem
            ? `${selectedItem.CompanyName} Details`
            : "Customer Details"
        }
        size="lg"
      >
        {selectedItem && <DetailView data={selectedItem} excludeFields={[]} />}
      </Modal>
    </>
  );
}
