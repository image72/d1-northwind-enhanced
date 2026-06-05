import { useNavigate } from "react-router";

import { createSQLLog, prepareQueriesFromConfig } from "~/lib/utils";
import { SQL_QUERIES } from "~/lib/queries";
import { useStatsFromLoader } from "~/components/StatsContext";
import { AddTableField } from "~/components";
import { requireAuth } from "~/lib/auth-guard";

import type { Route } from "./+types/employee.$id";

export async function loader({ context, params, request }: Route.LoaderArgs) {
  await requireAuth(request);
  const session = context.cloudflare.env.DB.withSession("first-unconstrained");
  const { id } = params;
  // Using centralized SQL queries
  const [stmts, sql] = prepareQueriesFromConfig(session, {
    queries: [SQL_QUERIES.EMPLOYEE.FIND_BY_ID],
    params: [[id]],
  });
  try {
    const startTime = Date.now();
    const employee: any = await (stmts[0] as D1PreparedStatement).all();
    const overallTimeMs = Date.now() - startTime;

    return {
      stats: {
        queries: 1,
        results: 1,
        select_leftjoin: 1,
        overallTimeMs: overallTimeMs,
        log: createSQLLog(sql, [employee], overallTimeMs),
      },
      employee: employee.results[0],
    };
  } catch (e: any) {
    return { error: 404, msg: e.toString() };
  }
}

export default function Employee({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();

  const { employee, stats } = loaderData;
  
  // Clean stats handling
  useStatsFromLoader(stats);

  return (
    <>
      {employee ? (
        <div className="card mb-6">
          <header className="card-header">
            <p className="card-header-title">
              <span className="icon material-icons">ballot</span>
              <span className="ml-2">Employee information</span>
            </p>
          </header>
          <div className="card-content">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <AddTableField
                  name="Name"
                  value={`${employee.FirstName} ${employee.LastName}`}
                />
                <AddTableField name="Title" value={employee.Title} />
                <AddTableField
                  name="Title Of Courtesy"
                  value={employee.TitleOfCourtesy}
                />
                <AddTableField name="Birth Date" value={employee.BirthDate} />
                <AddTableField name="Hire Date" value={employee.HireDate} />
                <AddTableField name="Address" value={employee.Address} />
                <AddTableField name="City" value={employee.City} />
              </div>
              <div>
                <AddTableField name="Postal Code" value={employee.PostalCode} />
                <AddTableField name="Country" value={employee.Country} />
                <AddTableField name="Home Phone" value={employee.HomePhone} />
                <AddTableField name="Extension" value={employee.Extension} />
                <AddTableField name="Notes" value={employee.Notes} />
                {employee.ReportsTo ? (
                  <AddTableField
                    name="Reports To"
                    link={`/employee/${employee.ReportsTo}`}
                    value={`${employee.ReportFirstName} ${employee.ReportLastName}`}
                  />
                ) : (
                  false
                )}
              </div>
            </div>

            <hr />

            <div className="field grouped">
              <div className="control">
                <button
                  type="reset"
                  onClick={() => {
                    navigate(`/employees`, { replace: false });
                  }}
                  className="button red"
                >
                  Go back
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card-content">
          <h2>No such employee</h2>
        </div>
      )}
    </>
  );
}
