// import { useEffect, useState } from "react";
// import {
//   LineChart, Line, XAxis, YAxis, CartesianGrid,
//   Tooltip, Legend, ResponsiveContainer, TooltipProps
// } from "recharts";

// const BACKEND_URL = "http://localhost:5000/api/predict";

// interface ApiResponse {
//   commodity: string;
//   state: string;
//   district: string;

//   today_price: number;
//   yesterday_price: number;
//   change: number;
//   min_price: number;
//   max_price: number;

//   trend: "increasing" | "decreasing" | "stable";
//   slope_per_day: number;
//   recommendation: string;

//   history: {
//     dates: string[];
//     prices: number[];
//     moving_avg: (number | null)[];
//   };

//   forecast: {
//     days: number;
//     dates: string[];
//     prices: number[];
//   };
// }

// interface PredictorProps {
//   stateName: string;
//   districtName: string;
//   commodityName: string;
// }

// export default function MandiPredictor({
//   stateName,
//   districtName,
//   commodityName
// }: PredictorProps) {

//   const [data, setData] = useState<ApiResponse | null>(null);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (!stateName || !districtName || !commodityName) {
//       setData(null);
//       return;
//     }

//     const url = `${BACKEND_URL}?state=${encodeURIComponent(stateName)}&district=${encodeURIComponent(districtName)}&commodity=${encodeURIComponent(commodityName)}`;

//     setLoading(true);
//     setError(null);

//     fetch(url)
//       .then((r) => {
//         if (!r.ok) throw new Error("Server error");
//         return r.json();
//       })
//       .then((d: ApiResponse) => {
//         setData(d);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error(err);
//         setError("Prediction load nahi hui");
//         setLoading(false);
//       });

//   }, [stateName, districtName, commodityName]);

//   if (!stateName || !districtName || !commodityName)
//     return (
//       <div style={styles.center}>
//         🌾 Please select state, district and commodity
//       </div>
//     );

//   if (loading)
//     return <div style={styles.center}>⏳ Data load ho raha hai...</div>;

//   if (error)
//     return <div style={styles.center}>❌ {error}</div>;

//   if (!data)
//     return null;

//   // 🔵 Last 15 historical points
//   const historyPoints = data.history.dates
//     .map((date, i) => ({
//       date,
//       actual: data.history.prices[i],
//       predicted: null as number | null
//     }))
//     .slice(-15);

//   // 🟣 Future prediction
//   const futurePoints = data.forecast.dates.map((date, i) => ({
//     date,
//     actual: null as number | null,
//     predicted: data.forecast.prices[i]
//   }));

//   const chartData = [...historyPoints, ...futurePoints];

//   const Tip = ({ active, payload, label }: TooltipProps<number, string>) => {
//     if (!active || !payload?.length) return null;
//     return (
//       <div style={styles.tooltip}>
//         <p style={{ color: "#9ca3af", fontSize: 12 }}>{label}</p>
//         {payload.map((p, i) =>
//           p.value != null ? (
//             <p key={i} style={{ color: p.color, fontWeight: 700 }}>
//               {p.name}: ₹{Number(p.value).toLocaleString("en-IN")}
//             </p>
//           ) : null
//         )}
//       </div>
//     );
//   };

//   return (
//     <div style={styles.container}>
//       <div style={styles.header}>
//         <span style={{ fontSize: 34 }}>🌾</span>
//         <div>
//           <h2 style={styles.title}>
//             {data.commodity} — ML Future Prediction
//           </h2>
//           <p style={styles.subtitle}>
//             {districtName}, {stateName}
//           </p>
//         </div>
//       </div>

//       {/* KPI Cards */}
//       <div style={styles.grid4}>
//         <div style={styles.card}>
//           <p style={styles.cardLabel}>Aaj ka Rate</p>
//           <p style={{ ...styles.cardVal, color: "#fbbf24" }}>
//             ₹{data.today_price.toLocaleString("en-IN")}
//           </p>
//         </div>

//         <div style={styles.card}>
//           <p style={styles.cardLabel}>Change (Kal)</p>
//           <p style={{
//             ...styles.cardVal,
//             color: data.change >= 0 ? "#22c55e" : "#ef4444"
//           }}>
//             ₹{data.change}
//           </p>
//         </div>

//         <div style={styles.card}>
//           <p style={styles.cardLabel}>Trend</p>
//           <p style={styles.cardVal}>{data.trend}</p>
//         </div>

//         <div style={styles.card}>
//           <p style={styles.cardLabel}>Slope/Day</p>
//           <p style={styles.cardVal}>₹{data.slope_per_day}</p>
//         </div>
//       </div>

//       {/* Recommendation */}
//       <div style={styles.insight}>
//         {data.recommendation}
//       </div>

//       {/* Chart */}
//       <div style={styles.chartBox}>
//         <ResponsiveContainer width="100%" height={320}>
//           <LineChart data={chartData}>
//             <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
//             <XAxis dataKey="date" />
//             <YAxis />
//             <Tooltip content={<Tip />} />
//             <Legend />

//             {/* Historical */}
//             <Line
//               type="monotone"
//               dataKey="actual"
//               stroke="#fbbf24"
//               strokeWidth={2}
//               dot={false}
//               name="Actual"
//             />

//             {/* Predicted */}
//             <Line
//               type="monotone"
//               dataKey="predicted"
//               stroke="#a855f7"
//               strokeWidth={2}
//               dot={false}
//               strokeDasharray="6 6"
//               name="Predicted"
//             />
//           </LineChart>
//         </ResponsiveContainer>
//       </div>

//       <p style={styles.disclaimer}>
//         ⚠️ Sirf informational use ke liye. Actual mandi prices differ ho sakte hain.
//       </p>
//     </div>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   container: { background: "#0a0f1a", color: "#e2e8f0", padding: "28px 20px", fontFamily: "sans-serif" },
//   center: { display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#0a0f1a", color: "#e2e8f0", fontSize: 18 },
//   header: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24 },
//   title: { margin: 0, fontSize: 22, fontWeight: 800, color: "#fbbf24" },
//   subtitle: { margin: 0, fontSize: 13, color: "#6b7280" },
//   grid4: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 22 },
//   card: { background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: "14px 16px" },
//   cardLabel: { margin: "0 0 4px", fontSize: 11, color: "#6b7280", textTransform: "uppercase" },
//   cardVal: { margin: "0 0 3px", fontSize: 20, fontWeight: 800 },
//   insight: { marginBottom: 20, padding: "12px 16px", background: "#111827", borderRadius: 10, borderLeft: "3px solid #22c55e" },
//   chartBox: { background: "#111827", border: "1px solid #1f2937", borderRadius: 16, padding: "20px" },
//   disclaimer: { textAlign: "center", marginTop: 20, fontSize: 11, color: "#374151" },
//   tooltip: { background: "#111827", border: "1px solid #374151", borderRadius: 8, padding: "8px 12px" }
// };



import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
  TooltipProps
} from "recharts";

const BACKEND_URL = "http://localhost:5000/api/predict";

interface ApiResponse {
  commodity: string;
  state: string;
  district: string;
  model_used: string;
  today_price: number;
  yesterday_price: number;
  change: number;
  min_price: number;
  max_price: number;
  trend: "increasing" | "decreasing" | "stable";
  slope_per_day: number;
  recommendation: string;
  history: {
    dates: string[];
    prices: number[];
    moving_avg: (number | null)[];
  };
  forecast: {
    days: number;
    dates: string[];
    prices: number[];
  };
}

interface PredictorProps {
  stateName: string;
  districtName: string;
  commodityName: string;
}

export default function MandiPredictor({ stateName, districtName, commodityName }: PredictorProps) {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!stateName || !districtName || !commodityName) {
      setData(null);
      setError(null);
      return;
    }

    const url = `${BACKEND_URL}?state=${encodeURIComponent(stateName)}&district=${encodeURIComponent(districtName)}&commodity=${encodeURIComponent(commodityName)}`;

    setLoading(true);
    setError(null);
    setData(null);

    fetch(url)
      .then(async (r) => {
        if (!r.ok) {
          try {
            const errJson = await r.json();
            throw new Error(errJson.error || `Server error (${r.status})`);
          } catch {
            throw new Error(`Server error (${r.status})`);
          }
        }
        return r.json();
      })
      .then((d: ApiResponse) => {
        setData(d);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message || "Prediction load nahi hui.");
        setLoading(false);
      });
  }, [stateName, districtName, commodityName]);

  // Empty state
  if (!stateName || !districtName || !commodityName)
    return (
      <div style={styles.center}>
        <span style={{ fontSize: 48 }}>🌾</span>
        <p style={{ color: "#9ca3af", marginTop: 12 }}>
          State, District aur Commodity select karo
        </p>
      </div>
    );

  // Loading
  if (loading)
    return (
      <div style={styles.center}>
        <div style={styles.spinner} />
        <p style={{ color: "#9ca3af", marginTop: 16 }}>Data fetch ho raha hai...</p>
      </div>
    );

  // Error — ab exact message dikhega
  if (error)
    return (
      <div style={styles.center}>
        <div style={styles.errorBox}>
          <span style={{ fontSize: 36 }}>⚠️</span>
          <p style={{ color: "#ef4444", fontWeight: 700, fontSize: 16, margin: "10px 0 6px" }}>
            Data Load Nahi Hua
          </p>
          <p style={{ color: "#9ca3af", fontSize: 13, textAlign: "center" as const }}>
            {error}
          </p>
          <p style={{ color: "#6b7280", fontSize: 12, marginTop: 10, textAlign: "center" as const }}>
            💡 Koi doosra district ya commodity try karo — is combination ka data Agmarknet pe available nahi hai.
          </p>
        </div>
      </div>
    );

  if (!data) return null;

  // Chart Data
  const historyPoints = data.history.dates
    .map((date, i) => ({
      date,
      actual: data.history.prices[i],
      movingAvg: data.history.moving_avg[i],
      predicted: null as number | null,
    }))
    .slice(-20);

  const lastHistoryPoint = historyPoints[historyPoints.length - 1];

  const futurePoints = data.forecast.dates.map((date, i) => ({
    date,
    actual: null as number | null,
    movingAvg: null as number | null,
    predicted: data.forecast.prices[i],
  }));

  const chartData = [...historyPoints, ...futurePoints];

  const forecastPrices = data.forecast.prices;
  const forecastMax = Math.max(...forecastPrices);
  const forecastMin = Math.min(...forecastPrices);
  const forecastChange = (
    ((forecastPrices[forecastPrices.length - 1] - data.today_price) / data.today_price) * 100
  ).toFixed(1);

  const trendColor =
    data.trend === "increasing" ? "#22c55e" :
    data.trend === "decreasing" ? "#ef4444" : "#f59e0b";

  const trendIcon =
    data.trend === "increasing" ? "📈" :
    data.trend === "decreasing" ? "📉" : "➡️";

  const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={styles.tooltip}>
        <p style={{ color: "#9ca3af", fontSize: 11, marginBottom: 4 }}>{label}</p>
        {payload.map((p, i) =>
          p.value != null ? (
            <p key={i} style={{ color: p.color, fontWeight: 700, margin: "2px 0" }}>
              {p.name}: ₹{Number(p.value).toLocaleString("en-IN")}
            </p>
          ) : null
        )}
      </div>
    );
  };

  return (
    <div style={styles.container}>

      {/* Header */}
      <div style={styles.header}>
        <span style={{ fontSize: 36 }}>🌾</span>
        <div>
          <h2 style={styles.title}>{data.commodity}</h2>
          <p style={styles.subtitle}>
            {data.district}, {data.state}
            <span style={styles.modelBadge}>
              {data.model_used === "prophet" ? "🔮 Prophet AI" : "📊 Linear"}
            </span>
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={styles.grid4}>
        <div style={styles.card}>
          <p style={styles.cardLabel}>Aaj ka Rate</p>
          <p style={{ ...styles.cardVal, color: "#fbbf24" }}>
            ₹{data.today_price.toLocaleString("en-IN")}
          </p>
        </div>
        <div style={styles.card}>
          <p style={styles.cardLabel}>Kal se Change</p>
          <p style={{ ...styles.cardVal, color: data.change >= 0 ? "#22c55e" : "#ef4444" }}>
            {data.change >= 0 ? "+" : ""}₹{data.change}
          </p>
        </div>
        <div style={styles.card}>
          <p style={styles.cardLabel}>14 Din Baad (Est.)</p>
          <p style={{ ...styles.cardVal, color: Number(forecastChange) >= 0 ? "#22c55e" : "#ef4444" }}>
            {Number(forecastChange) >= 0 ? "+" : ""}{forecastChange}%
          </p>
        </div>
        <div style={styles.card}>
          <p style={styles.cardLabel}>Trend</p>
          <p style={{ ...styles.cardVal, color: trendColor, fontSize: 16 }}>
            {trendIcon} {data.trend}
          </p>
        </div>
      </div>

      {/* Forecast Range */}
      <div style={styles.grid2}>
        <div style={{ ...styles.card, borderLeft: "3px solid #22c55e" }}>
          <p style={styles.cardLabel}>14 Din Mein Max Price</p>
          <p style={{ ...styles.cardVal, color: "#22c55e" }}>
            ₹{forecastMax.toLocaleString("en-IN")}
          </p>
        </div>
        <div style={{ ...styles.card, borderLeft: "3px solid #ef4444" }}>
          <p style={styles.cardLabel}>14 Din Mein Min Price</p>
          <p style={{ ...styles.cardVal, color: "#ef4444" }}>
            ₹{forecastMin.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Recommendation */}
      <div style={styles.insight}>{data.recommendation}</div>

      {/* Chart */}
      <div style={styles.chartBox}>
        <p style={styles.chartTitle}>📊 Price History + 14-Day Forecast</p>
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6b7280" }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} tickFormatter={(v) => `₹${v}`} domain={["auto", "auto"]} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />

            <ReferenceLine
              x={lastHistoryPoint?.date}
              stroke="#374151"
              strokeDasharray="4 4"
              label={{ value: "Today", fill: "#6b7280", fontSize: 10 }}
            />

            <Line type="monotone" dataKey="actual" stroke="#fbbf24" strokeWidth={2} dot={false} name="Actual Price" connectNulls={false} />
            <Line type="monotone" dataKey="movingAvg" stroke="#60a5fa" strokeWidth={1.5} dot={false} name="7-Day Avg" strokeDasharray="3 3" connectNulls={false} />
            <Line type="monotone" dataKey="predicted" stroke="#a855f7" strokeWidth={2.5} dot={false} strokeDasharray="6 4" name="Forecast" connectNulls={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast Table */}
      <div style={styles.tableBox}>
        <p style={styles.chartTitle}>📅 14-Day Forecast Detail</p>
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Din</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Predicted Price</th>
                <th style={styles.th}>vs Aaj</th>
              </tr>
            </thead>
            <tbody>
              {data.forecast.dates.map((date, i) => {
                const price = data.forecast.prices[i];
                const diff = price - data.today_price;
                const pct = ((diff / data.today_price) * 100).toFixed(1);
                return (
                  <tr key={i} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>Day {i + 1}</td>
                    <td style={styles.td}>{date}</td>
                    <td style={{ ...styles.td, fontWeight: 700, color: "#fbbf24" }}>
                      ₹{price.toLocaleString("en-IN")}
                    </td>
                    <td style={{ ...styles.td, color: diff >= 0 ? "#22c55e" : "#ef4444", fontWeight: 600 }}>
                      {diff >= 0 ? "+" : ""}{pct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p style={styles.disclaimer}>
        ⚠️ Sirf informational use ke liye. Actual mandi prices differ ho sakte hain.
        {data.model_used === "prophet" ? " Powered by Facebook Prophet." : ""}
      </p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { background: "#0a0f1a", color: "#e2e8f0", padding: "28px 20px", fontFamily: "sans-serif", minHeight: "100vh" },
  center: { display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#0a0f1a", color: "#e2e8f0", fontSize: 18, flexDirection: "column" as const },
  errorBox: { background: "#111827", border: "1px solid #374151", borderRadius: 16, padding: "32px 40px", display: "flex", flexDirection: "column" as const, alignItems: "center", maxWidth: 420 },
  spinner: { width: 40, height: 40, border: "4px solid #1f2937", borderTop: "4px solid #fbbf24", borderRadius: "50%", animation: "spin 1s linear infinite" },
  header: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24 },
  title: { margin: 0, fontSize: 24, fontWeight: 800, color: "#fbbf24" },
  subtitle: { margin: "4px 0 0", fontSize: 13, color: "#6b7280", display: "flex", alignItems: "center", gap: 8 },
  modelBadge: { background: "#1f2937", border: "1px solid #374151", borderRadius: 6, padding: "2px 8px", fontSize: 11, color: "#a855f7" },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 12 },
  grid2: { display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10, marginBottom: 18 },
  card: { background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: "14px 16px" },
  cardLabel: { margin: "0 0 4px", fontSize: 11, color: "#6b7280", textTransform: "uppercase" as const },
  cardVal: { margin: 0, fontSize: 22, fontWeight: 800, color: "#e2e8f0" },
  insight: { marginBottom: 20, padding: "12px 16px", background: "#111827", borderRadius: 10, borderLeft: "3px solid #22c55e", fontSize: 14 },
  chartBox: { background: "#111827", border: "1px solid #1f2937", borderRadius: 16, padding: "20px", marginBottom: 16 },
  chartTitle: { margin: "0 0 12px", fontSize: 13, color: "#9ca3af", fontWeight: 600 },
  tableBox: { background: "#111827", border: "1px solid #1f2937", borderRadius: 16, padding: "20px", marginBottom: 16 },
  table: { width: "100%", borderCollapse: "collapse" as const, fontSize: 13 },
  th: { textAlign: "left" as const, padding: "8px 12px", color: "#6b7280", borderBottom: "1px solid #1f2937", fontWeight: 600 },
  td: { padding: "8px 12px", color: "#e2e8f0" },
  trEven: { background: "transparent" },
  trOdd: { background: "#0d1421" },
  disclaimer: { textAlign: "center" as const, marginTop: 20, fontSize: 11, color: "#374151" },
  tooltip: { background: "#111827", border: "1px solid #374151", borderRadius: 8, padding: "8px 12px" },
};