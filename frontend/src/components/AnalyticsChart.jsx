import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

import "./AnalyticsChart.css";


function AnalyticsChart({
  analytics,
  flags = [],
  environments = [],
  selectedFlag,
  selectedEnvironment
}) {


  /*
   * =========================================
   * FILTER BY ENVIRONMENT
   * =========================================
   */

  const environmentAnalytics =
    analytics.filter(
      (item) =>
        !selectedEnvironment ||
        item.environment_id === selectedEnvironment
    );


  /*
   * =========================================
   * FILTER BY SELECTED FLAG
   * =========================================
   */

  const filteredAnalytics =
    environmentAnalytics.filter(
      (item) =>
        !selectedFlag ||
        item.flag_id === selectedFlag.id
    );


  /*
   * =========================================
   * TOTAL EVALUATIONS
   * =========================================
   */

  const totalEvaluations =
    filteredAnalytics.reduce(
      (total, item) =>
        total +
        Number(
          item.evaluation_count || 0
        ),
      0
    );


  /*
   * =========================================
   * LINE CHART DATA
   * =========================================
   *
   * Evaluation activity grouped by
   * date and hour.
   *
   * This chart intentionally uses only
   * actual evaluation records.
   * =========================================
   */

  const lineDataMap =
    filteredAnalytics.reduce(
      (result, item) => {

        const time =
          `${item.evaluation_date} ${String(
            item.evaluation_hour
          ).padStart(2, "0")}:00`;


        if (!result[time]) {

          result[time] = 0;

        }


        result[time] +=
          Number(
            item.evaluation_count || 0
          );


        return result;

      },
      {}
    );


  const lineChartData =
    Object.entries(lineDataMap)
      .map(
        ([time, evaluations]) => ({

          time,

          evaluations

        })
      )
      .sort(
        (a, b) =>
          a.time.localeCompare(b.time)
      );


  /*
   * =========================================
   * FLAG EVALUATION TOTALS
   * =========================================
   *
   * First collect actual evaluation counts.
   * =========================================
   */

  const flagDataMap =
    filteredAnalytics.reduce(
      (result, item) => {

        const flagId =
          item.flag_id;


        if (!flagId) {

          return result;

        }


        if (!result[flagId]) {

          result[flagId] = 0;

        }


        result[flagId] +=
          Number(
            item.evaluation_count || 0
          );


        return result;

      },
      {}
    );


  /*
   * =========================================
   * BAR CHART DATA
   * =========================================
   *
   * Build from ALL existing flags.
   *
   * This means newly created flags will
   * appear even when their evaluation count
   * is zero.
   * =========================================
   */

  const barChartData =
    flags
      .filter(
        (flag) =>
          !selectedFlag ||
          flag.id === selectedFlag.id
      )
      .map(
        (flag) => ({

          flag:
            flag.key ||
            flag.id ||
            "Unknown",

          evaluations:
            flagDataMap[flag.id] || 0

        })
      )
      .sort(
        (a, b) =>
          b.evaluations -
          a.evaluations
      );


  /*
   * =========================================
   * FALLBACK FLAG DATA
   * =========================================
   *
   * If analytics contains a flag which is
   * not currently returned by /flags,
   * keep that analytics data visible.
   * =========================================
   */

  const existingFlagIds =
    new Set(
      flags.map(
        (flag) => flag.id
      )
    );


  filteredAnalytics.forEach(
    (item) => {

      if (
        item.flag_id &&
        !existingFlagIds.has(item.flag_id)
      ) {

        const alreadyExists =
          barChartData.some(
            (entry) =>
              entry.flag === item.flag_id
          );


        if (!alreadyExists) {

          barChartData.push({

            flag: item.flag_id,

            evaluations:
              flagDataMap[item.flag_id] || 0

          });

        }

      }

    }
  );


  /*
   * =========================================
   * ENVIRONMENT EVALUATION TOTALS
   * =========================================
   */

  const environmentDataMap =
    filteredAnalytics.reduce(
      (result, item) => {

        const environment =
          item.environment_id;


        if (!environment) {

          return result;

        }


        if (!result[environment]) {

          result[environment] = 0;

        }


        result[environment] +=
          Number(
            item.evaluation_count || 0
          );


        return result;

      },
      {}
    );


  /*
   * =========================================
   * PIE CHART DATA
   * =========================================
   *
   * Build from ALL existing environments.
   *
   * New environments therefore appear
   * automatically, even with zero evaluations.
   * =========================================
   */

  const pieChartData =
    environments
      .filter(
        (environment) =>
          !selectedEnvironment ||
          environment.id === selectedEnvironment
      )
      .map(
        (environment) => ({

          name:
            environment.name ||
            environment.id ||
            "Unknown",

          value:
            environmentDataMap[
              environment.id
            ] || 0

        })
      )
      .sort(
        (a, b) =>
          b.value -
          a.value
      );


  /*
   * =========================================
   * FALLBACK ENVIRONMENT DATA
   * =========================================
   *
   * Preserve analytics records even if an
   * environment is no longer returned by
   * /environments.
   * =========================================
   */

  const existingEnvironmentIds =
    new Set(
      environments.map(
        (environment) =>
          environment.id
      )
    );


  filteredAnalytics.forEach(
    (item) => {

      if (
        item.environment_id &&
        !existingEnvironmentIds.has(
          item.environment_id
        )
      ) {

        const alreadyExists =
          pieChartData.some(
            (entry) =>
              entry.name ===
              item.environment_id
          );


        if (!alreadyExists) {

          pieChartData.push({

            name:
              item.environment_id,

            value:
              environmentDataMap[
                item.environment_id
              ] || 0

          });

        }

      }

    }
  );


  /*
   * =========================================
   * PIE CHART COLORS
   * =========================================
   */

  const pieColors = [

    "#6d5dfc",

    "#22c55e",

    "#f59e0b",

    "#3b82f6",

    "#ef4444",

    "#14b8a6",

    "#ec4899",

    "#8b5cf6",

    "#06b6d4",

    "#84cc16"

  ];


  /*
   * =========================================
   * CUSTOM PIE LABEL
   * =========================================
   */

  const renderPieLabel = ({
    name,
    percent
  }) => {

    return `${name} ${(percent * 100).toFixed(0)}%`;

  };


  /*
   * =========================================
   * EMPTY DATA CHECK
   * =========================================
   *
   * Charts are shown when either:
   *
   * 1. Analytics exist
   * 2. Flags exist
   * 3. Environments exist
   *
   * This allows newly created flags and
   * environments to appear with zero
   * evaluations.
   * =========================================
   */

  const hasAnalyticsData =
    filteredAnalytics.length > 0;


  const hasChartData =
    hasAnalyticsData ||
    barChartData.length > 0 ||
    pieChartData.length > 0;


  return (

    <div className="analytics-visualization">


      {/* =====================================
          LINE CHART
          ===================================== */}

      <section className="analytics-chart-card">


        <div className="card-header">


          <div>

            <h2>
              Evaluation Analytics
            </h2>


            <p>
              Flag evaluation activity over time.
            </p>

          </div>


          <div className="metric-box">

            <span>
              Total Evaluations
            </span>


            <strong>
              {totalEvaluations}
            </strong>

          </div>


        </div>


        <div className="analytics-chart">


          {!hasAnalyticsData ? (

            <div className="empty-state">

              <strong>
                No evaluation analytics available yet.
              </strong>


              <span>
                Evaluate a feature flag to generate
                analytics data.
              </span>

            </div>

          ) : (

            <ResponsiveContainer
              width="100%"
              height={340}
            >


              <LineChart
                data={lineChartData}
                margin={{
                  top: 20,
                  right: 20,
                  left: 10,
                  bottom: 20
                }}
              >


                <CartesianGrid
                  strokeDasharray="3 3"
                />


                <XAxis
                  dataKey="time"
                  angle={-20}
                  textAnchor="end"
                  height={65}
                />


                <YAxis
                  allowDecimals={false}
                />


                <Tooltip />


                <Line
                  type="monotone"
                  dataKey="evaluations"
                  name="Evaluations"
                  stroke="#6d5dfc"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />


              </LineChart>


            </ResponsiveContainer>

          )}


        </div>


      </section>


      {/* =====================================
          SECONDARY CHARTS
          ===================================== */}

      {hasChartData && (

        <div className="analytics-secondary-grid">


          {/* =================================
              BAR CHART
              ================================= */}

          <section className="analytics-chart-card">


            <div className="chart-card-header">


              <div>

                <h2>
                  Evaluations by Flag
                </h2>


                <p>
                  Total evaluation activity for
                  each feature flag.
                </p>

              </div>


            </div>


            <div className="secondary-chart">


              {barChartData.length === 0 ? (

                <div className="empty-state">

                  <strong>
                    No feature flags available.
                  </strong>

                </div>

              ) : (

                <ResponsiveContainer
                  width="100%"
                  height={320}
                >


                  <BarChart
                    data={barChartData}
                    margin={{
                      top: 20,
                      right: 20,
                      left: 0,
                      bottom: 20
                    }}
                  >


                    <CartesianGrid
                      strokeDasharray="3 3"
                    />


                    <XAxis
                      dataKey="flag"
                      angle={-20}
                      textAnchor="end"
                      height={65}
                    />


                    <YAxis
                      allowDecimals={false}
                    />


                    <Tooltip />


                    <Bar
                      dataKey="evaluations"
                      name="Evaluations"
                      fill="#6d5dfc"
                      radius={[
                        6,
                        6,
                        0,
                        0
                      ]}
                    />


                  </BarChart>


                </ResponsiveContainer>

              )}


            </div>


          </section>


          {/* =================================
              PIE CHART
              ================================= */}

          <section className="analytics-chart-card">


            <div className="chart-card-header">


              <div>

                <h2>
                  Evaluations by Environment
                </h2>


                <p>
                  Distribution of evaluations
                  across environments.
                </p>

              </div>


            </div>


            <div className="secondary-chart">


              {pieChartData.length === 0 ? (

                <div className="empty-state">

                  <strong>
                    No environments available.
                  </strong>

                </div>

              ) : (

                <ResponsiveContainer
                  width="100%"
                  height={320}
                >


                  <PieChart>


                    <Pie
                      data={pieChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      outerRadius={105}
                      innerRadius={45}
                      paddingAngle={3}
                      label={renderPieLabel}
                    >


                      {pieChartData.map(
                        (entry, index) => (

                          <Cell
                            key={`cell-${index}`}
                            fill={
                              pieColors[
                                index %
                                pieColors.length
                              ]
                            }
                          />

                        )
                      )}


                    </Pie>


                    <Tooltip />


                    <Legend />


                  </PieChart>


                </ResponsiveContainer>

              )}


            </div>


          </section>


        </div>

      )}


    </div>

  );

}


export default AnalyticsChart;