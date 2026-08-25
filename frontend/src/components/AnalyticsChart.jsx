import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import "./AnalyticsChart.css";

function AnalyticsChart({
  analytics,
  selectedFlag,
  selectedEnvironment
}) {

  /*
   * Filter analytics by environment.
   */
  const environmentAnalytics = analytics.filter(
    (item) =>
      !selectedEnvironment ||
      item.environment_id === selectedEnvironment
  );


  /*
   * Filter by selected flag.
   *
   * If no flag is selected, show analytics
   * for the entire environment.
   */
  const filteredAnalytics = environmentAnalytics.filter(
    (item) =>
      !selectedFlag ||
      item.flag_id === selectedFlag.id
  );


  /*
   * Convert backend analytics into chart data.
   */
  const chartData = filteredAnalytics
    .map((item) => ({

      time: `${item.evaluation_date} ${String(
        item.evaluation_hour
      ).padStart(2, "0")}:00`,

      evaluations: item.evaluation_count || 0

    }))
    .sort(
      (a, b) =>
        a.time.localeCompare(b.time)
    );


  /*
   * Calculate total evaluations.
   */
  const totalEvaluations =
    filteredAnalytics.reduce(
      (total, item) =>
        total + (item.evaluation_count || 0),
      0
    );


  return (

    <div className="dashboard-card">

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

        {chartData.length === 0 ? (

          <div className="empty-state">

            <strong>
              No evaluation analytics available yet.
            </strong>

            <span>
              Evaluate the selected flag to generate
              analytics data.
            </span>

          </div>

        ) : (

          <ResponsiveContainer
            width="100%"
            height={320}
          >

            <LineChart
              data={chartData}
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
                height={60}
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

    </div>

  );
}

export default AnalyticsChart;