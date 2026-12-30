import { GlobalStyles } from "@mui/material";
// MUI: GlobalStyles — готовые элементы вёрстки
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
// Иконка LocalShippingOutlined из набора MUI
import FlightOutlined from "@mui/icons-material/FlightOutlined";
// Иконка FlightOutlined из набора MUI
import FlightTakeoffOutlined from "@mui/icons-material/FlightTakeoffOutlined";
// Иконка FlightTakeoffOutlined из набора MUI
import DirectionsBoatOutlined from "@mui/icons-material/DirectionsBoatOutlined";
// Иконка DirectionsBoatOutlined из набора MUI
import WarehouseOutlined from "@mui/icons-material/WarehouseOutlined";
// Иконка WarehouseOutlined из набора MUI
import backgroundStyles from "./AnimatedAuthBackground.css?inline";
// backgroundStyles — из AnimatedAuthBackground.css?inline

const land = [
  "M 140 190 L 200 130 285 140 325 110 400 150 475 140 550 205 535 260 475 280 440 330 380 350 350 420 295 400 265 345 210 330 185 270 140 250 Z",
  "M 365 430 L 420 440 460 495 535 525 555 590 520 660 505 750 465 845 425 890 405 830 410 740 375 670 350 590 325 540 Z",
  "M 850 225 L 885 180 930 190 955 155 1005 175 1030 220 990 255 1020 285 970 325 930 300 900 335 865 295 825 290 Z",
  "M 875 350 L 945 335 1005 370 1040 440 1015 520 965 590 945 665 905 695 875 625 835 550 825 460 800 405 Z",
  "M 1020 190 L 1100 140 1195 155 1265 115 1360 155 1415 200 1500 205 1530 275 1480 335 1410 345 1400 405 1340 435 1310 510 1265 495 1240 420 1190 390 1150 445 1105 390 1090 320 1025 290 Z",
  "M 1255 715 L 1330 675 1410 705 1465 770 1435 835 1345 845 1285 810 1230 770 Z",
  "M 560 100 L 620 85 670 120 640 180 585 175 Z",
];

const routes = [
  {
    id: "west",
    kind: "road",
    path: "M 280 310 H 180 Q 160 310 160 330 V 470 Q 160 490 180 490 H 410 Q 430 490 430 510 V 600",
    duration: "58s",
    delay: "-16s",
  },
  {
    id: "east",
    kind: "road",
    path: "M 1280 260 H 1390 Q 1410 260 1410 280 V 510 Q 1410 530 1400 530",
    duration: "44s",
    delay: "-27s",
  },
  {
    id: "south",
    kind: "road",
    path: "M 1400 530 V 685 Q 1400 705 1380 705 H 1350 Q 1330 705 1330 725 V 790",
    duration: "52s",
    delay: "-12s",
  },
  {
    id: "air",
    kind: "air",
    path: "M 160 130 Q 730 -45 1100 120",
    duration: "62s",
    delay: "-42s",
  },
  {
    id: "air-east",
    kind: "air",
    path: "M 1100 120 Q 1490 210 1330 790",
    duration: "76s",
    delay: "-23s",
  },
  {
    id: "sea",
    kind: "sea",
    path: "M 430 600 C 510 1020 1140 1040 1400 530",
    duration: "88s",
    delay: "-49s",
  },
];

const hubs = [
  { x: 280, y: 310, type: "warehouse" },
  { x: 1280, y: 260, type: "warehouse" },
  { x: 1330, y: 790, type: "warehouse" },
  { x: 160, y: 130, type: "airport" },
  { x: 1100, y: 120, type: "airport" },
  { x: 430, y: 600, type: "port" },
  { x: 1400, y: 530, type: "port" },
];

const mobileAirRoutes = [
  {
    id: "mobile-air",
    kind: "air",
    path: "M 45 88 Q 200 -5 355 88",
    duration: "54s",
    delay: "-18s",
  },
];

const mobileGroundRoutes = [
  {
    id: "mobile-road",
    kind: "road",
    path: "M 40 80 H 160 Q 180 80 180 100 V 130 Q 180 150 200 150 H 340 Q 360 150 360 130 V 80",
    duration: "60s",
    delay: "-14s",
  },
  {
    id: "mobile-sea",
    kind: "sea",
    path: "M 40 80 C 100 10 310 10 360 80",
    duration: "72s",
    delay: "-48s",
  },
];

const mobileAirHubs = [
  { x: 45, y: 88, type: "airport" },
  { x: 355, y: 88, type: "airport" },
];

const mobileGroundHubs = [
  { x: 40, y: 80, type: "warehouse" },
  { x: 360, y: 80, type: "port" },
];

/**
 * Компонент LogisticsNetwork.
 *
 * @param {object} props
 * @param {object} [props.routes]
 * @param {object} [props.hubs]
 * @returns {JSX.Element}
 */
function LogisticsNetwork({ routes, hubs }) {
  return (
    <>
      {routes.map((route) => (
        <path
          key={route.id}
          className={`auth-logistics-route auth-logistics-route--${route.kind}`}
          d={route.path}
        />
      ))}
      {hubs.map((hub) => {
        const Icon =
          hub.type === "warehouse"
            ? WarehouseOutlined
            : hub.type === "airport"
              ? FlightTakeoffOutlined
              : DirectionsBoatOutlined;
        return (
          <g
            key={`${hub.x}-${hub.y}`}
            transform={`translate(${hub.x} ${hub.y})`}
            className="auth-logistics-hub"
          >
            <rect x="-22" y="-22" width="44" height="44" rx="10" />
            <Icon
              component="g"
              transform="translate(-13 -13) scale(1.0833)"
              className="auth-logistics-hub-icon"
            />
          </g>
        );
      })}
      {routes.map((route) => {
        const Icon =
          route.kind === "air"
            ? FlightOutlined
            : route.kind === "sea"
              ? DirectionsBoatOutlined
              : LocalShippingOutlined;
        return (
          <g
            key={route.id}
            className={`auth-logistics-vehicle auth-logistics-vehicle--${route.kind}`}
            style={{
              offsetPath: `path("${route.path}")`,
              animationDuration: route.duration,
              animationDelay: route.delay,
            }}
          >
            <g transform="translate(-14 -14) scale(1.1667)">
              <Icon component="g" className="auth-logistics-vehicle-icon" />
            </g>
          </g>
        );
      })}
    </>
  );
}

/**
 * Компонент авторизации.
 * @returns {JSX.Element}
 */
export default function AnimatedAuthBackground() {
  return (
    <>
      <GlobalStyles styles={backgroundStyles} />
      <div
        className="auth-floating-background"
        aria-hidden="true"
        style={{ direction: "ltr" }}
      >
        <svg
          className="auth-logistics-map"
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <defs>
            <pattern
              id="auth-map-dots"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="5" cy="5" r="1" fill="#8fa9c9" fillOpacity="0.35" />
            </pattern>
          </defs>
          <g className="auth-logistics-land">
            {land.map((path) => (
              <g key={path}>
                <path d={path} />
                <path d={path} fill="url(#auth-map-dots)" stroke="none" />
              </g>
            ))}
          </g>
          <g className="auth-logistics-coordinates">
            {[200, 400, 600, 800].map((y) => (
              <path key={y} d={`M 0 ${y} H 1600`} />
            ))}
            {[200, 400, 600, 800, 1000, 1200, 1400].map((x) => (
              <path key={x} d={`M ${x} 0 V 1000`} />
            ))}
          </g>
          <LogisticsNetwork routes={routes} hubs={hubs} />
        </svg>
        <div className="auth-logistics-mobile">
          <svg
            className="auth-logistics-mobile-panel auth-logistics-mobile-panel--top"
            viewBox="0 0 400 180"
            focusable="false"
          >
            <LogisticsNetwork routes={mobileAirRoutes} hubs={mobileAirHubs} />
          </svg>
          <svg
            className="auth-logistics-mobile-panel auth-logistics-mobile-panel--bottom"
            viewBox="0 0 400 180"
            focusable="false"
          >
            <LogisticsNetwork
              routes={mobileGroundRoutes}
              hubs={mobileGroundHubs}
            />
          </svg>
        </div>
      </div>
    </>
  );
}
