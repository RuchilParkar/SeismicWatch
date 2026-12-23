# 🌍 SEISMIC WATCH

### Real-Time Global Earthquake Monitoring & Analytics Platform

SEISMIC WATCH is a web-based earthquake monitoring platform that provides real-time access to global seismic activity through the USGS Earthquake API.

Explore earthquake locations, monitor seismic events, analyze magnitude distributions and visualize earthquake activity through an interactive dashboard.

---

## ✨ Features

- **Live Earthquake Monitoring** – Fetch earthquake information from the USGS API.
- **Interactive World Map** – Explore earthquake locations using Leaflet and OpenStreetMap.
- **Magnitude Visualization** – Identify earthquake intensity through colour-coded markers.
- **Earthquake Statistics** – View total events, strongest magnitude and other seismic metrics.
- **Advanced Filtering** – Filter earthquakes by magnitude and time range.
- **Earthquake History** – Explore recent and historical earthquake records.
- **Analytics Dashboard** – Visualize seismic activity through charts and graphs.
- **Detailed Event Information** – View location, depth, coordinates and timestamps.
- **CSV Export** – Export earthquake records for further analysis.
- **Responsive Interface** – Access the platform across desktop, tablet and mobile devices.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend framework |
| Vite | Development and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| React Leaflet | Interactive mapping |
| OpenStreetMap | Map data and tiles |
| Recharts | Data visualization |
| Lucide React | Icons |
| USGS API | Earthquake data source |

---

## 🌐 API & Data Source

This project uses the official United States Geological Survey (USGS) Earthquake API.

**Official API Documentation:**
https://earthquake.usgs.gov/fdsnws/event/1/

**Earthquake Feeds:**

- Past Hour: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson
- Past 24 Hours: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
- Past 7 Days: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson
- Past 30 Days: https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson

The USGS earthquake feeds are publicly accessible and do not require an API key.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/seismic-watch.git
```

Navigate to the project directory:

```bash
cd seismic-watch
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

---

## 📁 Project Structure

```text
seismic-watch/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── README.md
```

---

## 📊 Data Visualization

SEISMIC WATCH transforms raw earthquake information into understandable visual insights, including:

- Earthquake magnitude distribution.
- Seismic activity over time.
- Strongest recorded earthquake events.
- Earthquake depth analysis.
- Geographic distribution of seismic events.

All displayed earthquake information is sourced from the USGS API.

---

## 🔮 Future Improvements

- Regional earthquake monitoring.
- Advanced seismic heatmaps.
- Custom geographic filters.
- Earthquake alert notifications.
- Historical seismic trend analysis.
- Improved data export and reporting.
- More detailed geospatial visualizations.

---

## 📜 Disclaimer

SEISMIC WATCH is an educational and data-visualization project. It is not an official earthquake warning or emergency alert system.

Earthquake information is provided by the United States Geological Survey (USGS). Data availability and update frequency depend on the source.

Always refer to official authorities for earthquake safety information.

---

## 👨‍💻 Author

**Ruchil Parkar**

GitHub: https://github.com/RuchilParkar

LinkedIn: https://linkedin.com/in/ruchilparkar

Portfolio: https://ruchil-parkar.vercel.app

---

## ⭐ Support

If you find SEISMIC WATCH interesting, consider giving the repository a star!

Built with curiosity, code and real-world data. 🌍
