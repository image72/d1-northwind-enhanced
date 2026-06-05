import { useNavigate, useSearchParams } from "react-router";
import { prepareQueriesFromConfig, createSQLLog } from "~/lib/utils";
import { SQL_QUERIES, QueryBuilder } from "~/lib/queries";
import { Paginate } from "~/components";

import type { Route } from "./+types/search";
import type { SearchLoaderData, Product, Customer } from "../../types/loader-data";
import { useStatsFromLoader } from "~/components/StatsContext";
import { useState } from "react";
import { requireAuth } from "~/lib/auth-guard";
import { Link } from "react-router";

interface Order {
  Id: string;
  TotalProducts: string;
  TotalProductsPrice: string;
  TotalProductsItems: string;
  OrderDate: string;
  ShipName: string;
  ShipCity: string;
  ShipCountry: string;
}

export async function loader({ context, request }: Route.LoaderArgs): Promise<SearchLoaderData> {
  await requireAuth(request);
  
  const session = context.cloudflare.env.DB.withSession("first-unconstrained");
  const { searchParams } = new URL(request.url);
  const count = true;
  const page = parseInt(searchParams.get("page") as string) || 1;
  const q = searchParams.get("q");
  const table = searchParams.get("table");
  const itemsPerPage = 20;
  // Using centralized search queries
  const searchQuery = table === "products" 
    ? SQL_QUERIES.SEARCH.PRODUCTS 
    : SQL_QUERIES.SEARCH.CUSTOMERS;
    
  // Check if q is not null before using it
  if (!q) {
    return {
      results: [],
      stats: {
        queries: 0,
        results: 0,
        overallTimeMs: 0,
        log: [],
      },
      query: q,
    } as SearchLoaderData;
  }
    
  const searchConfig = table === "products"
    ? QueryBuilder.search(searchQuery, q, itemsPerPage)
    : QueryBuilder.multiSearch(searchQuery, q, 2, itemsPerPage);
  
  const [stmts, sql] = prepareQueriesFromConfig(session, {
    queries: [searchConfig.query],
    params: [searchConfig.params],
  });

  try {
    const startTime = Date.now();
    const search = await (stmts[0] as D1PreparedStatement).all();
    const overallTimeMs = Date.now() - startTime;

    return {
      stats: {
        queries: 1,
        results: search.results ? search.results.length : 0,
        select_fts: 0,
        select_where: 1,
        overallTimeMs: overallTimeMs,
        log: [createSQLLog(sql, [search], overallTimeMs)],
      },
      results: (search.results as (Product | Customer)[]) || [],
      query: q,
    };
  } catch (e: any) {
    return { error: 404, msg: e.toString() } as unknown as SearchLoaderData;
  }
}

export default function Search({ loaderData }: Route.ComponentProps) {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q");
  const [keyword, setKeyword] = useState(q || "");
  const [table, setTable] = useState("products");
  const navigate = useNavigate();

  // Handle the case where loaderData might be undefined
  if (!loaderData) {
    return <div>Loading...</div>;
  }
  
  const { results, stats } = loaderData;
  
  // Clean stats handling
  useStatsFromLoader(stats);

  const handleKeyDown = (event: any) => {
    if (event.key === "Enter") {
      navigate(`/search?q=${keyword}&table=${table}`);
    }
  };

  const setPage = (page: number) => {
    navigate(`/orders?page=${page}`);
  };

  return (
    <>
      <div className="card">
        <div className="card-content">
          <div className="field">
            <label className="label">Search Database</label>
            <div className="field-body">
              <div className="field">
                <div className="control icons-left">
                  <input
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Enter keyword..."
                    value={keyword}
                    className="input w-1/2"
                  />
                  <span className="icon left material-icons ml-2 mt-2">
                    search
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="field">
            <label className="label">Tables</label>
            <div className="field-body">
              <div className="field grouped multiline">
                <div className="control">
                  <label className="radio">
                    <input
                      type="radio"
                      onClick={() => setTable("products")}
                      name="table-radio"
                      value="one"
                      checked={table == "products" ? true : false}
                    />
                    <span className="check"></span>
                    <span className="control-label">Products</span>
                  </label>
                </div>
                <div className="control">
                  <label className="radio">
                    <input
                      type="radio"
                      onClick={() => setTable("customers")}
                      name="fts-radio"
                      value="two"
                      checked={table == "customers" ? true : false}
                    />
                    <span className="check"></span>
                    <span className="control-label">Customers</span>
                  </label>
                </div>
              </div>
            </div>
            {/*
                        <p className="text-gray-400 text-base">
                            {!fts ? (
                                "Full table search using SELECT table WHERE field1 LIKE '%keyword%' or field2 LIKE '%keyword%'"
                            ) : (
                                <span>
                                    Native SQLite full-text search using{" "}
                                    <a className="link" href="https://www.sqlite.org/fts5.html" target="_new">
                                        FTS5
                                    </a>
                                </span>
                            )}
                        </p>
                            */}
          </div>
          <p className="text-black font-bold text-lg">Search results</p>
          {results && results.length ? (
            <>
              {/* <pre className="text-gray-400 text-sm">{log}</pre> */}
              {results.map((r: any, idx: number) => {
                return (
                  <>
                    {table == "products" ? (
                      <>
                        <p className="text-base mt-2 link">
                          <Link to={`/product/${r.Id}`}>{r.ProductName}</Link>
                        </p>
                        <p className="text-gray-400 text-sm">
                          #{idx + 1}, Quantity Per Unit: {r.QuantityPerUnit},
                          Price: {r.UnitPrice}, Stock: {r.UnitsInStock}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-base mt-2 link">
                          <Link to={`/customer/${r.Id}`}>{r.CompanyName}</Link>
                        </p>
                        <p className="text-gray-400 text-sm">
                          #{idx + 1}, Contact: {r.ContactName}, Title:{" "}
                          {r.ContactTitle}, Phone: {r.Phone}
                        </p>
                      </>
                    )}
                  </>
                );
              })}
            </>
          ) : (
            <p className="mt-6">No results</p>
          )}
        </div>
      </div>
    </>
  );
}
