import React, { useEffect, useMemo, useRef, useState } from "react";
import { db, storage } from "./firebase";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadString } from "firebase/storage";

function UiIcon({
  name,
  size = 18,
  stroke = "currentColor",
  fill = "none",
  strokeWidth = 2,
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill,
    stroke,
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (name) {
    case "orders":
      return (
        <svg {...common}>
          <circle cx="9" cy="20" r="1" />
          <circle cx="18" cy="20" r="1" />
          <path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H7" />
        </svg>
      );
    case "products":
      return (
        <svg {...common}>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );
    case "categories":
      return (
        <svg {...common}>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      );
    case "branches":
      return (
        <svg {...common}>
          <path d="M12 21s6-5.33 6-11a6 6 0 1 0-12 0c0 5.67 6 11 6 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "clients":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "reports":
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="M7 15v-4" />
          <path d="M12 15V7" />
          <path d="M17 15v-2" />
        </svg>
      );
    case "catalog":
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <path d="M20 21a8 8 0 1 0-16 0" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 .6 1.65 1.65 0 0 0-.33 1V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-.33-1 1.65 1.65 0 0 0-1-.6 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-.6-1 1.65 1.65 0 0 0-1-.33H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1-.33 1.65 1.65 0 0 0 .6-1 1.65 1.65 0 0 0-.33-1.82L4.3 6.46a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-.6 1.65 1.65 0 0 0 .33-1V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 .33 1 1.65 1.65 0 0 0 1 .6 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.28.3.47.66.6 1 .08.31.12.65.12 1s-.04.69-.12 1c-.13.34-.32.7-.6 1Z" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>
      );
    case "map":
      return (
        <svg {...common}>
          <path d="M12 21s6-5.33 6-11a6 6 0 1 0-12 0c0 5.67 6 11 6 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.72 19.72 0 0 1-8.63-3.07 19.4 19.4 0 0 1-6-6A19.72 19.72 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.63 2.61a2 2 0 0 1-.45 2.11L8 9.68a16 16 0 0 0 6.32 6.32l1.24-1.29a2 2 0 0 1 2.11-.45c.84.3 1.71.51 2.61.63A2 2 0 0 1 22 16.92Z" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <path d="M10 17h4V5H2v12h3" />
          <path d="M14 8h4l4 4v5h-2" />
          <circle cx="7.5" cy="17.5" r="2.5" />
          <circle cx="17.5" cy="17.5" r="2.5" />
        </svg>
      );
    case "flag":
      return (
        <svg {...common}>
          <path d="M4 22V4" />
          <path d="M4 4h10l-1.5 3L14 10H4" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "fire":
      return (
        <svg {...common}>
          <path d="M12 3s3 3.5 3 6.3c0 1.2-.4 2.1-1.1 3 .6-.2 1.2-.7 1.7-1.4 1.3 1.1 2.4 3 2.4 5.1A5 5 0 0 1 13 21H11a5 5 0 0 1-5-4.9c0-2.9 1.7-5 3.8-6.6.1 1.5.8 2.5 1.7 3.2-.3-.8-.5-1.6-.5-2.5C11 7.2 12 3 12 3Z" />
        </svg>
      );
    default:
      return null;
  }
}

const menuItems = [
  { key: "orders", label: "Buyurtmalar", icon: "orders" },
  { key: "products", label: "Maxsulotlar", icon: "products" },
  { key: "categories", label: "Kategoriyalar", icon: "categories" },
  { key: "branches", label: "Filiallar", icon: "branches" },
  { key: "clients", label: "Mijozlar", icon: "clients" },
  { key: "reports", label: "Hisobot", icon: "reports" },
];

const countryCodes = [
  { code: "+998", label: "🇺🇿 UZ" },
  { code: "+7", label: "🇷🇺 RU" },
  { code: "+90", label: "🇹🇷 TR" },
  { code: "+971", label: "🇦🇪 AE" },
  { code: "+966", label: "🇸🇦 SA" },
  { code: "+1", label: "🇺🇸 US" },
];

const seedProducts = [
  {
    name: "Lavash mini",
    category: "Lavash",
    price: 18000,
    extra: "Mol go'shti, pomidor, bodring, sous",
    imageUrl:
      "https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Lavash max",
    category: "Lavash",
    price: 28000,
    extra: "Katta lavash, ikki hissa go'sht",
    imageUrl:
      "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Burger mini",
    category: "Burger",
    price: 11000,
    extra: "Mini burger, kotlet, pishloq",
    imageUrl:
      "https://images.unsplash.com/photo-1550317138-10000687a72b?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Chizburger",
    category: "Burger",
    price: 23000,
    extra: "Pishloqli burger",
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Donar",
    category: "Donar",
    price: 26000,
    extra: "Tovuqli donar",
    imageUrl:
      "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Hot dog",
    category: "Hot dog",
    price: 12000,
    extra: "Sosiska, sous, bodring",
    imageUrl:
      "https://images.unsplash.com/photo-1612392062798-61f65b1c8a4c?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Kartoshka fri",
    category: "Snacks",
    price: 9000,
    extra: "Qarsildoq fri",
    imageUrl:
      "https://images.unsplash.com/photo-1576107232684-1279f390859f?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Nuggets",
    category: "Snacks",
    price: 17000,
    extra: "Tovuqli nuggets",
    imageUrl:
      "https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Coca-Cola",
    category: "Ichimlik",
    price: 7000,
    extra: "0.5L",
    imageUrl:
      "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Fanta",
    category: "Ichimlik",
    price: 8000,
    extra: "0.5L",
    imageUrl:
      "https://images.unsplash.com/photo-1624517452488-04869289c4ca?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Sprite",
    category: "Ichimlik",
    price: 8000,
    extra: "0.5L",
    imageUrl:
      "https://images.unsplash.com/photo-1581006852262-e4307cf6283a?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Moxito",
    category: "Ichimlik",
    price: 12000,
    extra: "Fresh",
    imageUrl:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Milkshake",
    category: "Ichimlik",
    price: 15000,
    extra: "Vanilli",
    imageUrl:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Limonad",
    category: "Ichimlik",
    price: 10000,
    extra: "Tabiiy",
    imageUrl:
      "https://images.unsplash.com/photo-1499638673689-79a0b5115d87?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Ayran",
    category: "Ichimlik",
    price: 6000,
    extra: "Sovuq ayran",
    imageUrl:
      "https://images.unsplash.com/photo-1551024709-8f23befc6cf7?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Qora choy",
    category: "Ichimlik",
    price: 5000,
    extra: "Issiq choy",
    imageUrl:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Ketchup",
    category: "Sous",
    price: 3000,
    extra: "Sous",
    imageUrl:
      "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Mayonez",
    category: "Sous",
    price: 3000,
    extra: "Sous",
    imageUrl:
      "https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Sarimsoq sous",
    category: "Sous",
    price: 4000,
    extra: "Sous",
    imageUrl:
      "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Non",
    category: "Non",
    price: 2000,
    extra: "Yangi non",
    imageUrl:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Kulcha",
    category: "Non",
    price: 3000,
    extra: "Kulcha non",
    imageUrl:
      "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?q=80&w=600&auto=format&fit=crop",
  },
];

const branchMapPoints = [
  {
    id: "yunusobod",
    name: "Yunusobod",
    target: "4-kvartal, metro yaqinida",
    time: "09:00 - 23:00",
    x: 78,
    y: 52,
  },
  {
    id: "chilonzor",
    name: "Chilonzor",
    target: "19-mavze, chorraha yonida",
    time: "09:00 - 23:00",
    x: 120,
    y: 170,
  },
  {
    id: "shayxontohur",
    name: "Shayxontohur",
    target: "Chorsu atrofi",
    time: "09:00 - 23:00",
    x: 165,
    y: 120,
  },
  {
    id: "mirzo-ulugbek",
    name: "Mirzo Ulug'bek",
    target: "Buyuk Ipak Yo'li",
    time: "09:00 - 23:00",
    x: 252,
    y: 85,
  },
];

const PREP_TIME_MAP = {
  Lavash: 15,
  Burger: 12,
  Donar: 18,
  "Hot dog": 7,
  Snacks: 6,
  Ichimlik: 2,
  Sous: 1,
  Non: 1,
};

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU").format(Number(value || 0));
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function nowTime() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function safeNumber(v) {
  return Number(v || 0);
}

function inferProductGrams(name = "", category = "") {
  const value = `${name} ${category}`.toLowerCase();
  if (value.includes("mini")) return "250 g";
  if (value.includes("max")) return "420 g";
  if (value.includes("lavash")) return "320 g";
  if (value.includes("burger")) return "280 g";
  if (value.includes("donar")) return "350 g";
  if (value.includes("hot dog")) return "190 g";
  if (value.includes("kartoshka")) return "150 g";
  if (value.includes("nuggets")) return "180 g";
  if (category === "Ichimlik") return "0.5 L";
  if (category === "Sous") return "50 g";
  if (category === "Non") return "120 g";
  return "-";
}

function buildAddressText(data = {}) {
  const parts = [
    data.street ? `Ko'cha: ${data.street}` : "",
    data.house ? `Uy: ${data.house}` : "",
    data.entrance ? `Padez: ${data.entrance}` : "",
    data.floor ? `Etaj: ${data.floor}` : "",
  ].filter(Boolean);

  return parts.join(", ");
}

function formatOrderAddress(order = {}) {
  if (order.address) return order.address;
  return buildAddressText(order);
}

function formatOrderRating(rating) {
  const value = Number(rating || 0);
  if (!value) return "Baholanmagan";
  return `${value}/5`;
}

function pad(v) {
  return String(v).padStart(2, "0");
}

function getRemainingMs(targetTime) {
  if (!targetTime) return 0;
  return Math.max(0, new Date(targetTime).getTime() - Date.now());
}

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${pad(min)}:${pad(sec)}`;
}

function hexToRgba(hex, alpha) {
  const value = hex.replace("#", "");
  const bigint = parseInt(value, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function estimatePreparationMinutes({
  foods = [],
  drinkName = "",
  sauceName = "",
  breadName = "",
  quantity = 1,
}) {
  let maxTime = 8;

  foods.forEach((food) => {
    const itemTime = PREP_TIME_MAP[food.category] || 8;
    if (itemTime > maxTime) maxTime = itemTime;
  });

  if (drinkName) maxTime = Math.max(maxTime, PREP_TIME_MAP.Ichimlik);
  if (sauceName) maxTime = Math.max(maxTime, PREP_TIME_MAP.Sous);
  if (breadName) maxTime = Math.max(maxTime, PREP_TIME_MAP.Non);

  const extraBatch = Math.max(0, Number(quantity || 1) - 1) * 2;
  return maxTime + extraBatch;
}

function estimateDeliveryMinutes(address = "") {
  const text = address.toLowerCase();

  if (text.includes("yunusobod")) return 14;
  if (text.includes("chilonzor")) return 12;
  if (text.includes("shayxontohur")) return 16;
  if (text.includes("mirzo ulug")) return 18;

  return 15;
}

function buildDeadlines({
  createdAt,
  foods = [],
  drinkName = "",
  sauceName = "",
  breadName = "",
  quantity = 1,
  address = "",
}) {
  const created = new Date(createdAt || new Date());

  const newStageMinutes = 1;
  const prepMinutes = estimatePreparationMinutes({
    foods,
    drinkName,
    sauceName,
    breadName,
    quantity,
  });
  const deliveryMinutes = estimateDeliveryMinutes(address);

  const newDeadline = new Date(
    created.getTime() + newStageMinutes * 60 * 1000
  ).toISOString();

  const acceptedDeadline = new Date(
    new Date(newDeadline).getTime() + prepMinutes * 60 * 1000
  ).toISOString();

  const sentDeadline = new Date(
    new Date(acceptedDeadline).getTime() + deliveryMinutes * 60 * 1000
  ).toISOString();

  return {
    newStageMinutes,
    prepMinutes,
    deliveryMinutes,
    newDeadline,
    acceptedDeadline,
    sentDeadline,
  };
}

function TimerRing({ order }) {
  const size = 88;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let totalMs = 1;
  let remainingMs = 0;
  let accent = "#64748b";
  let label = "Yopilgan";
  let icon = "check";

  if (order.status === "new") {
    totalMs = safeNumber(order.newStageMinutes || 1) * 60 * 1000;
    remainingMs = getRemainingMs(order.newDeadline);
    accent = "#22c55e";
    label = "Operator qabul qilmoqda";
    icon = "clock";
  } else if (order.status === "accepted") {
    totalMs = safeNumber(order.prepMinutes || 1) * 60 * 1000;
    remainingMs = getRemainingMs(order.acceptedDeadline);
    accent = "#ff8a00";
    label = "Tayyorlanmoqda";
    icon = "fire";
  } else if (order.status === "sent") {
    totalMs = safeNumber(order.deliveryMinutes || 1) * 60 * 1000;
    remainingMs = getRemainingMs(order.sentDeadline);
    accent = "#3b82f6";
    label = "Yo'lda";
    icon = "truck";
  }

  const progress = Math.max(
    0,
    Math.min(100, totalMs ? (remainingMs / totalMs) * 100 : 0)
  );

  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div style={styles.timerWrap}>
      <div
        style={{
          ...styles.ringShadow,
          boxShadow: `0 0 0 12px ${hexToRgba(
            accent,
            0.08
          )}, 0 16px 34px ${hexToRgba(accent, 0.18)}`,
        }}
      >
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth={stroke}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={accent}
            strokeWidth={stroke}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>

        <div style={styles.ringCenter}>
          <div
            style={{
              ...styles.ringIconBubble,
              background: hexToRgba(accent, 0.12),
              color: accent,
            }}
          >
            <UiIcon name={icon} size={22} stroke={accent} />
          </div>
        </div>
      </div>

      <div style={styles.timerInfo}>
        <div
          style={{
            ...styles.timerBadge,
            background: hexToRgba(accent, 0.12),
            color: accent,
          }}
        >
          {label}
        </div>
        <div style={styles.timerValue}>
          {order.status === "closed" ? "Tugadi" : formatCountdown(remainingMs)}
        </div>
        <div style={styles.timerSub}>
          {order.status === "new" && "1 minutdan keyin avtomatik qabul qilinadi"}
          {order.status === "accepted" && "Taom tayyor bo'lish vaqti kamaymoqda"}
          {order.status === "sent" && "Kuryer manzilga yetib bormoqda"}
          {order.status === "closed" && "Zakaz yopilgan"}
        </div>
      </div>
    </div>
  );
}

function LocationPicker({ position, onChange }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onChange({ latitude: lat, longitude: lng });
    },
  });

  return position ? <Marker position={position} /> : null;
}

function BranchesLiveMap({ points = [], selectedName = "", height = 360, onSelect }) {
  const normalized = (points || []).map((point, index) => ({
    ...point,
    latitude:
      typeof point.latitude === "number"
        ? point.latitude
        : 41.3111 + (index - 1.5) * 0.028,
    longitude:
      typeof point.longitude === "number"
        ? point.longitude
        : 69.2797 + (index - 1.5) * 0.035,
  }));

  return (
    <div style={{ width: "100%", height, borderRadius: 24, overflow: "hidden" }}>
      <MapContainer
        center={[41.3111, 69.2797]}
        zoom={11}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {normalized.map((point) => (
          <Marker
            key={point.id || point.uz || point.name}
            position={[point.latitude, point.longitude]}
            eventHandlers={
              onSelect
                ? {
                    click: () => onSelect(point),
                  }
                : undefined
            }
          >
            <Popup>
              <div style={{ minWidth: 170 }}>
                <div style={{ fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>
                  {point.uz || point.name}
                </div>
                <div style={{ color: "#475569", fontSize: 13 }}>{point.target || "Filial"}</div>
                <div style={{ color: "#ef4444", fontWeight: 700, marginTop: 6 }}>
                  {point.time || "09:00 - 23:00"}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("orders");
  const [isLogged, setIsLogged] = useState(false);

  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState("+998");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");

  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [orders, setOrders] = useState([]);

  const [toast, setToast] = useState("");
  const [nowTick, setNowTick] = useState(Date.now());
  const [currentUser, setCurrentUser] = useState(null);
  const [userModal, setUserModal] = useState(false);

  const [orderTab, setOrderTab] = useState("new");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderModal, setOrderModal] = useState(false);

  const [mapModal, setMapModal] = useState(false);
  const [tempLocation, setTempLocation] = useState({
    latitude: 41.3111,
    longitude: 69.2797,
  });

  const [orderForm, setOrderForm] = useState({
    orderNumber: "",
    clientName: "",
    phone: "",
    address: "",
    street: "",
    house: "",
    entrance: "",
    floor: "",
    branch: "",
    latitude: 41.3111,
    longitude: 69.2797,
    foodIds: [],
    drinkId: "",
    sauceId: "",
    breadId: "",
    quantity: 1,
    comment: "",
    orderTime: "",
    acceptedAt: "",
    sentAt: "",
    deliveredAt: "",
    total: 0,
    rating: 0,
    status: "new",
  });

  const [productSearch, setProductSearch] = useState("");
  const [productModal, setProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    price: "",
    grams: "",
    extra: "",
    preview: "",
    imageBase64: "",
  });

  const [branchSearch, setBranchSearch] = useState("");
  const [branchModal, setBranchModal] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState(null);
  const [branchForm, setBranchForm] = useState({
    uz: "",
    target: "",
    time: "",
    pointId: "",
    mapX: 0,
    mapY: 0,
  });

  const usersRef = collection(db, "users");
  const productsRef = collection(db, "products");
  const branchesRef = collection(db, "branches");
  const ordersRef = collection(db, "orders");

  const processingRef = useRef({});

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(""), 2200);
  };

  const seedInitialData = async () => {
    const productsSnap = await getDocs(productsRef);
    if (productsSnap.empty) {
      for (const item of seedProducts) {
        await addDoc(productsRef, item);
      }
    }

    const branchesSnap = await getDocs(branchesRef);
    if (branchesSnap.empty) {
      for (const item of branchMapPoints) {
        await addDoc(branchesRef, {
          uz: item.name,
          target: item.target,
          time: item.time,
          pointId: item.id,
          mapX: item.x,
          mapY: item.y,
          latitude: 41.3111 + (item.y - 110) / 1800,
          longitude: 69.2797 + (item.x - 160) / 1400,
        });
      }
    }

    const usersSnap = await getDocs(usersRef);
    const hasAdmin = usersSnap.docs.some((item) => item.data()?.role === "admin");
    if (!hasAdmin) {
      await addDoc(usersRef, {
        name: "Max Way Admin",
        phone: "+998 90 000 00 00",
        email: "admin@maxway.uz",
        login: "admin",
        password: "Admin12345",
        role: "admin",
        createdAt: Date.now(),
      });
    }
  };

  useEffect(() => {
    (async () => {
      await seedInitialData();
    })();
  }, []);

  useEffect(() => {
    const unsubUsers = onSnapshot(usersRef, (snap) => {
      const data = snap.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .sort((a, b) => safeNumber(b.createdAt) - safeNumber(a.createdAt));
      setClients(data);
    });

    const unsubProducts = onSnapshot(productsRef, (snap) => {
      const data = snap.docs.map((item) => ({ id: item.id, ...item.data() }));
      setProducts(data.reverse());
    });

    const unsubBranches = onSnapshot(branchesRef, (snap) => {
      const data = snap.docs.map((item) => ({ id: item.id, ...item.data() }));
      setBranches(data.reverse());
    });

    const unsubOrders = onSnapshot(ordersRef, (snap) => {
      const data = snap.docs.map((item) => ({ id: item.id, ...item.data() }));
      setOrders(
        data.sort(
          (a, b) =>
            new Date(b.createdAtIso || 0).getTime() -
            new Date(a.createdAtIso || 0).getTime()
        )
      );
    });

    return () => {
      unsubUsers();
      unsubProducts();
      unsubBranches();
      unsubOrders();
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);

    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    orders.forEach(async (order) => {
      const lockKey = `${order.id}-${order.status}`;
      if (processingRef.current[lockKey]) return;

      try {
        if (order.status === "new" && getRemainingMs(order.newDeadline) <= 0) {
          processingRef.current[lockKey] = true;
          await updateDoc(doc(db, "orders", order.id), {
            status: "accepted",
            acceptedAt: nowTime(),
          });
          processingRef.current[lockKey] = false;
        }

        if (
          order.status === "accepted" &&
          getRemainingMs(order.acceptedDeadline) <= 0
        ) {
          processingRef.current[lockKey] = true;
          await updateDoc(doc(db, "orders", order.id), {
            status: "sent",
            sentAt: nowTime(),
          });
          processingRef.current[lockKey] = false;
        }

        if (order.status === "sent" && getRemainingMs(order.sentDeadline) <= 0) {
          processingRef.current[lockKey] = true;
          await updateDoc(doc(db, "orders", order.id), {
            status: "closed",
            deliveredAt: nowTime(),
          });
          processingRef.current[lockKey] = false;
        }
      } catch (error) {
        processingRef.current[lockKey] = false;
        console.error(error);
      }
    });
  }, [orders, nowTick]);

  const categories = useMemo(() => {
    const map = {};
    products.forEach((item) => {
      map[item.category] = (map[item.category] || 0) + 1;
    });
    return Object.entries(map).map(([categoryName, count], idx) => ({
      id: idx + 1,
      name: categoryName,
      count,
    }));
  }, [products]);

  const foodProducts = useMemo(() => {
    return products.filter((item) =>
      ["Lavash", "Burger", "Donar", "Hot dog", "Snacks"].includes(item.category)
    );
  }, [products]);

  const drinkProducts = useMemo(() => {
    return products.filter((item) => item.category === "Ichimlik");
  }, [products]);

  const sauceProducts = useMemo(() => {
    return products.filter((item) => item.category === "Sous");
  }, [products]);

  const breadProducts = useMemo(() => {
    return products.filter((item) => item.category === "Non");
  }, [products]);

  const isAdmin = currentUser?.role === "admin";
  const visibleMenuItems = isAdmin
    ? menuItems
    : menuItems.filter((item) => item.key !== "reports");

  const orderBranchOptions = useMemo(() => {
    if (branches.length) return branches.slice(0, 4);
    return branchMapPoints.map((item) => ({
      id: item.id,
      uz: item.name,
      target: item.target,
      time: item.time,
      pointId: item.id,
      mapX: item.x,
      mapY: item.y,
    }));
  }, [branches]);

  useEffect(() => {
    if (!visibleMenuItems.some((item) => item.key === page)) {
      setPage(isAdmin ? "orders" : "products");
    }
  }, [page, isAdmin, visibleMenuItems]);

  const getNextOrderNumber = () => {
    if (!orders.length) return 1;
    const nums = orders.map((item) => Number(item.orderNumber || 0));
    return Math.max(...nums) + 1;
  };

  const selectedFoods = foodProducts.filter((item) =>
    orderForm.foodIds.includes(item.id)
  );
  const selectedDrink = drinkProducts.find(
    (item) => String(item.id) === String(orderForm.drinkId)
  );
  const selectedSauce = sauceProducts.find(
    (item) => String(item.id) === String(orderForm.sauceId)
  );
  const selectedBread = breadProducts.find(
    (item) => String(item.id) === String(orderForm.breadId)
  );

  useEffect(() => {
    const foodsTotal =
      selectedFoods.reduce((a, b) => a + safeNumber(b.price), 0) *
      safeNumber(orderForm.quantity || 1);

    const total =
      foodsTotal +
      safeNumber(selectedDrink?.price) +
      safeNumber(selectedSauce?.price) +
      safeNumber(selectedBread?.price);

    setOrderForm((prev) => ({
      ...prev,
      total,
    }));
  }, [
    orderForm.foodIds,
    orderForm.drinkId,
    orderForm.sauceId,
    orderForm.breadId,
    orderForm.quantity,
    products,
  ]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) =>
      `${item.name} ${item.category} ${item.extra || ""}`
        .toLowerCase()
        .includes(productSearch.toLowerCase())
    );
  }, [products, productSearch]);

  const filteredBranches = useMemo(() => {
    return branches.filter((item) =>
      `${item.uz} ${item.target}`.toLowerCase().includes(branchSearch.toLowerCase())
    );
  }, [branches, branchSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((item) => {
      const byTab = item.status === orderTab;
      const bySearch = `${item.clientName} ${item.phone} ${item.orderNumber} ${item.branch} ${item.address}`
        .toLowerCase()
        .includes(orderSearch.toLowerCase());

      return byTab && bySearch;
    });
  }, [orders, orderTab, orderSearch]);

  const reportStats = useMemo(() => {
    const byBranch = {};
    const byProduct = {};
    const byDate = {};

    orders.forEach((item) => {
      const branchName = item.branch || "Noma'lum";
      const dateKey = item.createdAtIso
        ? new Date(item.createdAtIso).toLocaleDateString("ru-RU")
        : "Sana yo'q";

      byBranch[branchName] = (byBranch[branchName] || 0) + 1;

      if (!byDate[dateKey]) {
        byDate[dateKey] = {
          date: dateKey,
          orders: 0,
          revenue: 0,
          products: {},
        };
      }

      byDate[dateKey].orders += 1;
      byDate[dateKey].revenue += safeNumber(item.total);

      const productNames = [];

      if (Array.isArray(item.foodNames)) {
        item.foodNames.forEach((food) => {
          byProduct[food] = (byProduct[food] || 0) + 1;
          productNames.push(food);
        });
      }

      [item.drinkName, item.sauceName, item.breadName]
        .filter(Boolean)
        .forEach((name) => {
          byProduct[name] = (byProduct[name] || 0) + 1;
          productNames.push(name);
        });

      productNames.forEach((name) => {
        byDate[dateKey].products[name] = (byDate[dateKey].products[name] || 0) + 1;
      });
    });

    return {
      orders: orders.length,
      products: products.length,
      branches: branches.length,
      clients: clients.length,
      totalSales: orders.reduce((a, b) => a + safeNumber(b.total), 0),
      byBranch,
      byProduct,
      daily: Object.values(byDate).sort((a, b) => {
        const [da, ma, ya] = a.date.split(".");
        const [db, mb, yb] = b.date.split(".");
        return new Date(`${yb}-${mb}-${db}`).getTime() - new Date(`${ya}-${ma}-${da}`).getTime();
      }),
    };
  }, [orders, products, branches, clients]);

  const handlePhoneInput = (value) => {
    const digitsOnly = value.replace(/\D/g, "");
    setPhone(digitsOnly);
  };

  const resetAuthFields = () => {
    setName("");
    setPhone("");
    setEmail("");
    setLogin("");
    setPassword("");
    setCountryCode("+998");
    setAuthError("");
  };

  const handleRegisterLogin = async () => {
    const normalizedLogin = login.trim().toLowerCase();
    const normalizedPassword = password.trim();

    if (authMode === "register") {
      if (!name || !phone || !email || !normalizedLogin || !normalizedPassword) {
        setAuthError("Iltimos, barcha maydonlarni to'ldiring.");
        return;
      }

      const exists = clients.some(
        (item) => String(item.login || "").toLowerCase() === normalizedLogin
      );

      if (exists) {
        setAuthError("Bu login band. Boshqa login kiriting.");
        return;
      }

      const userPayload = {
        name,
        phone: `${countryCode} ${phone}`,
        email,
        login: normalizedLogin,
        password: normalizedPassword,
        role: "client",
        createdAt: Date.now(),
      };

      await addDoc(usersRef, userPayload);
      setCurrentUser(userPayload);
      setIsLogged(true);
      setPage("products");
      resetAuthFields();
      showToast("Ro'yxatdan o'tdingiz");
      return;
    }

    if (!normalizedLogin || !normalizedPassword) {
      setAuthError("Login va parolni kiriting.");
      return;
    }

    const foundUser = clients.find(
      (item) =>
        String(item.login || "").toLowerCase() === normalizedLogin &&
        String(item.password || "") === normalizedPassword
    );

    if (!foundUser) {
      setAuthError("Login yoki parol xato. Qaytadan urinib ko'ring.");
      return;
    }

    setCurrentUser(foundUser);
    setIsLogged(true);
    setPage(foundUser.role === "admin" ? "orders" : "products");
    resetAuthFields();
    showToast(`Xush kelibsiz, ${foundUser.name || "foydalanuvchi"}`);
  };

  const openRegisterMode = () => {
    setAuthMode("register");
    setAuthError("");
  };

  const resetOrderForm = () => {
    setOrderForm({
      orderNumber: getNextOrderNumber(),
      clientName: "",
      phone: "",
      address: "",
      street: "",
      house: "",
      entrance: "",
      floor: "",
      branch: "",
      latitude: 41.3111,
      longitude: 69.2797,
      foodIds: [],
      drinkId: "",
      sauceId: "",
      breadId: "",
      quantity: 1,
      comment: "",
      orderTime: nowTime(),
      acceptedAt: "",
      sentAt: "",
      deliveredAt: "",
      total: 0,
      rating: 0,
      status: "new",
    });
  };

  const openOrderModal = () => {
    resetOrderForm();
    setTempLocation({
      latitude: 41.3111,
      longitude: 69.2797,
    });
    setOrderModal(true);
  };

  const openMapModal = () => {
    setTempLocation({
      latitude: orderForm.latitude || 41.3111,
      longitude: orderForm.longitude || 69.2797,
    });
    setMapModal(true);
  };

  const saveSelectedLocation = () => {
    setOrderForm((prev) => ({
      ...prev,
      latitude: tempLocation.latitude,
      longitude: tempLocation.longitude,
      address: `Lat: ${tempLocation.latitude.toFixed(6)}, Lng: ${tempLocation.longitude.toFixed(6)}`,
    }));
    setMapModal(false);
    showToast("Xaritadan manzil tanlandi");
  };

  const handleSelectOrderBranch = (branchItem) => {
    setOrderForm((prev) => ({
      ...prev,
      branch: branchItem.uz || branchItem.name || "",
    }));
  };

  const toggleFoodSelect = (id) => {
    setOrderForm((prev) => {
      const exists = prev.foodIds.includes(id);
      return {
        ...prev,
        foodIds: exists
          ? prev.foodIds.filter((x) => x !== id)
          : [...prev.foodIds, id],
      };
    });
  };

  const handleAddOrder = async (e) => {
    e.preventDefault();

    const foods = foodProducts.filter((item) => orderForm.foodIds.includes(item.id));
    const foodNames = foods.map((item) => item.name);
    const clientPhone = orderForm.phone ? `${countryCode} ${orderForm.phone}` : "";
    const createdAtIso = new Date().toISOString();
    const manualAddress = buildAddressText(orderForm);
    const coordinateAddress = `Lat: ${Number(orderForm.latitude || 0).toFixed(6)}, Lng: ${Number(orderForm.longitude || 0).toFixed(6)}`;
    const fullAddress = manualAddress || orderForm.address || coordinateAddress;

    const deadlines = buildDeadlines({
      createdAt: createdAtIso,
      foods,
      drinkName: selectedDrink?.name || "",
      sauceName: selectedSauce?.name || "",
      breadName: selectedBread?.name || "",
      quantity: orderForm.quantity,
      address: fullAddress,
    });

    await addDoc(ordersRef, {
      ...orderForm,
      address: fullAddress,
      phone: clientPhone,
      foodNames,
      foods,
      drinkName: selectedDrink?.name || "",
      sauceName: selectedSauce?.name || "",
      breadName: selectedBread?.name || "",
      quantity: safeNumber(orderForm.quantity),
      total: safeNumber(orderForm.total),
      latitude: Number(orderForm.latitude || 0),
      longitude: Number(orderForm.longitude || 0),
      createdAt: Date.now(),
      createdAtIso,
      ...deadlines,
    });

    if (orderForm.clientName && clientPhone) {
      const exists = clients.some((item) => item.phone === clientPhone);
      if (!exists) {
        await addDoc(usersRef, {
          name: orderForm.clientName,
          phone: clientPhone,
          email: "",
          login: "",
          password: "",
          role: "client",
          createdAt: Date.now(),
        });
      }
    }

    setOrderModal(false);
    showToast("Buyurtma saqlandi");
  };

  const updateOrderStatus = async (item, nextStatus) => {
    const payload = { status: nextStatus };
    if (nextStatus === "accepted") payload.acceptedAt = nowTime();
    if (nextStatus === "sent") payload.sentAt = nowTime();
    if (nextStatus === "closed") payload.deliveredAt = nowTime();

    await updateDoc(doc(db, "orders", item.id), payload);
    showToast("Buyurtma yangilandi");
  };

  const updateOrderRating = async (item, rating) => {
    await updateDoc(doc(db, "orders", item.id), { rating });
    showToast("Baholash saqlandi");
  };

  const deleteOrder = async (id) => {
    await deleteDoc(doc(db, "orders", id));
    showToast("Buyurtma o'chirildi");
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProductForm({
      name: "",
      category: "",
      price: "",
      grams: "",
      extra: "",
      preview: "",
      imageBase64: "",
    });
  };

  const handleProductFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setProductForm((prev) => ({
      ...prev,
      preview: base64,
      imageBase64: base64,
    }));
  };

  const handleAddOrEditProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.category || !productForm.price) return;

    let imageUrl = productForm.preview || "";

    if (productForm.imageBase64) {
      const imageRef = ref(storage, `products/${Date.now()}-${productForm.name}`);
      await uploadString(imageRef, productForm.imageBase64, "data_url");
      imageUrl = await getDownloadURL(imageRef);
    }

    const payload = {
      name: productForm.name,
      category: productForm.category,
      price: safeNumber(productForm.price),
      grams: productForm.grams || inferProductGrams(productForm.name, productForm.category),
      extra: productForm.extra,
      imageUrl,
    };

    if (editingProductId) {
      await updateDoc(doc(db, "products", editingProductId), payload);
      showToast("Maxsulot yangilandi");
    } else {
      await addDoc(productsRef, payload);
      showToast("Maxsulot qo'shildi");
    }

    setProductModal(false);
    resetProductForm();
  };

  const openEditProduct = (item) => {
    setEditingProductId(item.id);
    setProductForm({
      name: item.name || "",
      category: item.category || "",
      price: item.price || "",
      grams: item.grams || inferProductGrams(item.name, item.category),
      extra: item.extra || "",
      preview: item.imageUrl || "",
      imageBase64: "",
    });
    setProductModal(true);
  };

  const deleteProduct = async (id) => {
    await deleteDoc(doc(db, "products", id));
    showToast("Maxsulot o'chirildi");
  };

  const resetBranchForm = () => {
    setEditingBranchId(null);
    setBranchForm({
      uz: "",
      target: "",
      time: "",
      pointId: "",
      mapX: 0,
      mapY: 0,
    });
  };

  const handleSelectMapPoint = (point) => {
    setBranchForm((prev) => ({
      ...prev,
      pointId: point.id,
      uz: point.name,
      target: point.target,
      time: point.time,
      mapX: point.x,
      mapY: point.y,
    }));
  };

  const handleAddOrEditBranch = async (e) => {
    e.preventDefault();
    if (!branchForm.uz || !branchForm.target || !branchForm.time) return;

    const payload = {
      uz: branchForm.uz,
      target: branchForm.target,
      time: branchForm.time,
      pointId: branchForm.pointId,
      mapX: safeNumber(branchForm.mapX),
      mapY: safeNumber(branchForm.mapY),
    };

    if (editingBranchId) {
      await updateDoc(doc(db, "branches", editingBranchId), payload);
      showToast("Filial yangilandi");
    } else {
      await addDoc(branchesRef, payload);
      showToast("Filial qo'shildi");
    }

    setBranchModal(false);
    resetBranchForm();
  };

  const openEditBranch = (item) => {
    setEditingBranchId(item.id);
    setBranchForm({
      uz: item.uz || "",
      target: item.target || "",
      time: item.time || "",
      pointId: item.pointId || "",
      mapX: item.mapX || 0,
      mapY: item.mapY || 0,
    });
    setBranchModal(true);
  };

  const deleteBranch = async (id) => {
    await deleteDoc(doc(db, "branches", id));
    showToast("Filial o'chirildi");
  };

  const mobile = window.innerWidth < 992;

  if (!isLogged) {
    return (
      <div style={styles.authPagePremium}>
        <style>{`
          * { box-sizing: border-box; }
          body { margin:0; font-family: Inter, Arial, sans-serif; background:#f7f3eb; }
        `}</style>

        <div style={styles.authGlowOne} />
        <div style={styles.authGlowTwo} />

        <div
          style={{
            width: "min(1180px, 100%)",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: mobile ? "1fr" : "1.05fr 0.95fr",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          <div
            style={{
              background: "linear-gradient(180deg,#fff8ef 0%, #fff 100%)",
              borderRadius: 34,
              padding: mobile ? 24 : 34,
              boxShadow: "0 24px 60px rgba(15,23,42,0.08)",
              border: "1px solid rgba(244,114,22,0.10)",
              minHeight: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
              <div style={styles.authLogo}>MW</div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#24324a" }}>MAX WAY</div>
                <div style={{ color: "#7c8798", fontWeight: 700 }}>Sodda premium panel</div>
              </div>
            </div>

            <h1
              style={{
                margin: 0,
                fontSize: mobile ? 34 : 54,
                lineHeight: 1.05,
                color: "#1f2f49",
                fontWeight: 900,
                letterSpacing: -1.2,
                maxWidth: 620,
              }}
            >
              Sodda, ixcham va qulay boshqaruv
            </h1>
            <p
              style={{
                marginTop: 16,
                marginBottom: 22,
                fontSize: 18,
                lineHeight: 1.7,
                color: "#64748b",
                maxWidth: 640,
              }}
            >
              Ortiqcha yozuvlar, katta xaritalar va keraksiz bloklar olib tashlandi. Kirish qismi
              yengil, qulay va saytga mos ko'rinishda qilindi.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: mobile ? "1fr" : "repeat(3, minmax(0, 1fr))",
                gap: 14,
              }}
            >
              {[
                { title: "Premium ko'rinish", text: "Toza va ixcham dizayn" },
                { title: "Rasmli menyu", text: "Mahsulotlar cardcha chiqadi" },
                { title: "Tez buyurtma", text: "Faqat kerakli maydonlar qoldi" },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    background: "#fff",
                    borderRadius: 24,
                    padding: "18px 18px 16px",
                    border: "1px solid rgba(15,23,42,0.06)",
                    boxShadow: "0 12px 28px rgba(15,23,42,0.04)",
                  }}
                >
                  <div style={{ fontWeight: 900, color: "#1f2f49", marginBottom: 6 }}>{item.title}</div>
                  <div style={{ color: "#7c8798", lineHeight: 1.5, fontSize: 14 }}>{item.text}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...styles.authCardPremium, alignSelf: "center", maxWidth: "100%" }}>
            <div style={styles.authLogo}>MW</div>
            <div style={styles.authTabsRow}>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                }}
                style={{
                  ...styles.authTabBtn,
                  ...(authMode === "login" ? styles.authTabBtnActive : {}),
                }}
              >
                Kirish
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthError("");
                }}
                style={{
                  ...styles.authTabBtn,
                  ...(authMode === "register" ? styles.authTabBtnActive : {}),
                }}
              >
                Registratsiya
              </button>
            </div>

            <h2 style={styles.authTitlePremium}>
              {authMode === "login" ? "Tizimga kirish" : "Ro'yxatdan o'tish"}
            </h2>
            <p style={styles.authSubPremium}>
              {authMode === "login"
                ? "Login va parolni kiriting. Admin: admin / Admin12345"
                : "Faqat kerakli ma'lumotlarni kiriting."}
            </p>

            {authError ? <div style={styles.authErrorCard}>{authError}</div> : null}

            {authMode === "register" ? (
              <>
                <input
                  style={styles.authInputPremium}
                  placeholder="Ism familiya"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />

                <div style={styles.phoneRow}>
                  <select
                    style={{ ...styles.authInputPremium, width: 120 }}
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                  >
                    {countryCodes.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    ))}
                  </select>

                  <input
                    style={{ ...styles.authInputPremium, flex: 1 }}
                    placeholder="Telefon"
                    value={phone}
                    onChange={(e) => handlePhoneInput(e.target.value)}
                  />
                </div>

                <input
                  style={styles.authInputPremium}
                  placeholder="Gmail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </>
            ) : null}

            <input
              style={styles.authInputPremium}
              placeholder="Login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
            <input
              style={styles.authInputPremium}
              placeholder="Parol"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button style={styles.authBtnPremium} onClick={handleRegisterLogin}>
              {authMode === "login" ? "Kirish" : "Akkaunt yaratish"}
            </button>

            <div style={{ marginTop: 10, color: "#64748b", fontSize: 14 }}>
              Telefon maydoniga faqat raqam kiradi.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin:0; font-family: Inter, Arial, sans-serif; }
        @keyframes pulseGlow {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.06); opacity: 0.88; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <aside style={{ ...styles.sidebar, ...(mobile ? styles.sidebarMobile : {}) }}>
        <div style={styles.brand}>
          <div style={styles.logo}>MW</div>
          <div>
            <div style={styles.brandTitle}>MAX WAY</div>
            <div style={styles.brandSub}>Premium dashboard</div>
          </div>
        </div>

        <div style={styles.menu}>
          {visibleMenuItems.map((item) => {
            const active = page === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setPage(item.key)}
                style={{
                  ...styles.menuBtn,
                  ...(active ? styles.menuBtnActive : {}),
                }}
              >
                <UiIcon
                  name={item.icon}
                  size={20}
                  stroke={active ? "#1f2f49" : "#5b667a"}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          style={styles.logoutBtn}
          onClick={() => {
            setIsLogged(false);
            setCurrentUser(null);
            setAuthMode("login");
            showToast("Chiqildi");
          }}
        >
          Chiqish
        </button>
      </aside>

      <main style={styles.main}>
        <div style={styles.topbar}>
          <h1 style={styles.pageTitle}>
            {page === "orders" && "Buyurtmalar"}
            {page === "products" && (isAdmin ? "Maxsulotlar" : "Menyu")}
            {page === "categories" && "Kategoriyalar"}
            {page === "branches" && "Filiallar"}
            {page === "clients" && "Mijozlar"}
            {page === "reports" && "Hisobot"}
          </h1>

          <div style={styles.topActions}>
            <button style={styles.roundBtn} onClick={() => setUserModal(true)}>
              <UiIcon name="user" size={18} stroke="#445168" />
            </button>
            <button style={styles.roundBtn}>
              <UiIcon name="settings" size={18} stroke="#445168" />
            </button>
          </div>
        </div>

        <div style={styles.dashboardHeroGrid}>
          <div style={{ ...styles.dashboardHeroCard, gridColumn: "1 / -1" }}>
            <div style={styles.dashboardHeroBadge}>{isAdmin ? "ADMIN MODE" : "CLIENT MODE • HISOBOTSIZ"}</div>
            <div style={styles.dashboardHeroTitle}>
              {isAdmin
                ? "Sodda va akurat boshqaruv paneli"
                : `Xush kelibsiz, ${currentUser?.name || "mijoz"}`}
            </div>
            <div style={styles.dashboardHeroText}>
              {isAdmin
                ? "Ortiqcha bloklar olib tashlandi. Endi asosiy e'tibor buyurtma, menyu va filiallarga qaratildi."
                : "Siz uchun menyu, filiallar va buyurtmalar qulay ko'rinishda qoldirildi."}
            </div>
            <div style={styles.dashboardHeroStats}>
              <div style={styles.heroStatPill}><b>{products.length}</b><span> ta menyu</span></div>
              <div style={styles.heroStatPill}><b>{orderBranchOptions.length}</b><span> ta filial</span></div>
              {isAdmin ? <div style={styles.heroStatPill}><b>{orders.length}</b><span> ta zakaz</span></div> : null}
            </div>
          </div>
        </div>

        {page === "orders" && (
          <>
            <div style={styles.ordersToolbar}>
              <button style={styles.addCard} onClick={openOrderModal}>
                <div style={styles.addCardIcon}>
                  <UiIcon name="plus" size={20} stroke="#fff" />
                </div>
                <div>
                  <div style={styles.addCardTitle}>Yangi buyurtma qo'shish</div>
                  <div style={styles.addCardSub}>Timerlar avtomatik yuradi</div>
                </div>
              </button>

              <div style={styles.tabsWrap}>
                {[
                  { key: "new", label: "Yangi" },
                  { key: "accepted", label: "Qabul qilingan" },
                  { key: "sent", label: "Jo'natildi" },
                  { key: "closed", label: "Yopilgan" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setOrderTab(tab.key)}
                    style={{
                      ...styles.tabBtn,
                      ...(orderTab === tab.key ? styles.tabBtnActive : {}),
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div style={styles.searchBox}>
                <UiIcon name="search" size={18} stroke="#97a1b1" />
                <input
                  style={styles.searchInput}
                  placeholder="Buyurtma qidirish"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
            </div>

            <div style={styles.cardList}>
              {filteredOrders.length ? (
                filteredOrders.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      ...styles.orderCard,
                      ...(mobile ? styles.orderCardMobile : {}),
                    }}
                  >
                    <div style={styles.orderLeft}>
                      <div style={styles.numberBubble}>#{item.orderNumber}</div>
                      <div style={styles.smallLine}>
                        <UiIcon name="clock" size={15} stroke="#6b778c" />{" "}
                        {item.orderTime || "--:--"}
                      </div>
                      <div style={styles.statusBadge}>
                        {item.status === "new" && "Yangi"}
                        {item.status === "accepted" && "Qabul qilingan"}
                        {item.status === "sent" && "Jo'natildi"}
                        {item.status === "closed" && "Yopilgan"}
                      </div>
                    </div>

                    <div style={styles.orderMain}>
                      <div style={styles.clientName}>{item.clientName || "Mijoz"}</div>
                      <div style={styles.infoLine}>📞 {item.phone || "-"}</div>
                      <div style={styles.infoLine}>📍 {formatOrderAddress(item) || "-"}</div>
                      <div style={styles.infoLine}>🏬 {item.branch || "-"}</div>

                      <div style={styles.orderItemsTitle}>Mahsulotlar</div>
                      <div style={styles.orderItemsText}>
                        {Array.isArray(item.foodNames) && item.foodNames.length
                          ? item.foodNames.join(" / ")
                          : "-"}
                        {item.drinkName ? ` / ${item.drinkName}` : ""}
                        {item.sauceName ? ` / ${item.sauceName}` : ""}
                        {item.breadName ? ` / ${item.breadName}` : ""}
                      </div>

                      {item.comment ? (
                        <div style={styles.commentBox}>💬 {item.comment}</div>
                      ) : null}

                      {item.status === "closed" ? (
                        <div style={styles.ratingWrap}>
                          <div style={styles.orderItemsTitle}>Mijoz bahosi</div>
                          <div style={styles.starsRow}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => updateOrderRating(item, star)}
                                style={{
                                  ...styles.starBtn,
                                  ...(safeNumber(item.rating) >= star
                                    ? styles.starBtnActive
                                    : {}),
                                }}
                              >
                                ★
                              </button>
                            ))}
                          </div>
                          <div style={styles.ratingText}>{formatOrderRating(item.rating)}</div>
                        </div>
                      ) : null}
                    </div>

                    <div style={styles.priceBlock}>
                      <div style={styles.priceLabel}>Umumiy summa</div>
                      <div style={styles.priceValue}>{formatPrice(item.total)} UZS</div>
                      <div style={styles.priceSub}>Soni: {item.quantity || 1}</div>
                    </div>

                    <div style={styles.timerBlock}>
                      <TimerRing order={item} />
                    </div>

                    <div style={styles.actionCol}>
                      {item.status === "new" && (
                        <button
                          style={{ ...styles.iconActionBtn, ...styles.acceptBtn }}
                          onClick={() => updateOrderStatus(item, "accepted")}
                          title="Qabul qilish"
                        >
                          <UiIcon name="check" size={18} stroke="#17a34a" />
                        </button>
                      )}

                      {item.status === "accepted" && (
                        <button
                          style={{ ...styles.iconActionBtn, ...styles.sendBtn }}
                          onClick={() => updateOrderStatus(item, "sent")}
                          title="Jo'natildi"
                        >
                          <UiIcon name="truck" size={18} stroke="#2563eb" />
                        </button>
                      )}

                      {item.status === "sent" && (
                        <button
                          style={{ ...styles.iconActionBtn, ...styles.acceptBtn }}
                          onClick={() => updateOrderStatus(item, "closed")}
                          title="Mijoz oldi"
                        >
                          <UiIcon name="check" size={18} stroke="#17a34a" />
                        </button>
                      )}

                      <button
                        style={{ ...styles.iconActionBtn, ...styles.deleteBtn }}
                        onClick={() => deleteOrder(item.id)}
                        title="O'chirish"
                      >
                        <UiIcon name="trash" size={18} stroke="#dc2626" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div style={styles.emptyCard}>
                  <div style={styles.emptyTitle}>Bu bo'limda buyurtma yo'q</div>
                  <div style={styles.emptySub}>
                    Yangi zakaz qo'shing yoki boshqa statusni oching
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {page === "products" && (
          <>
            <div style={styles.sectionTop}>
              <div style={styles.searchBox}>
                <UiIcon name="search" size={18} stroke="#97a1b1" />
                <input
                  style={styles.searchInput}
                  placeholder="Maxsulot qidirish"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>

              {isAdmin ? (
                <button
                  style={styles.primaryBtn}
                  onClick={() => {
                    resetProductForm();
                    setProductModal(true);
                  }}
                >
                  + Maxsulot qo'shish
                </button>
              ) : null}
            </div>


            <div style={styles.gridCards}>
              {filteredProducts.map((item) => (
                <div key={item.id} style={styles.productCard}>
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    style={styles.productImage}
                  />
                  <div style={styles.productBody}>
                    <div style={styles.productTitle}>{item.name}</div>
                    <div style={styles.productMetaRow}>
                      <div style={styles.productMetaBadge}>{item.category}</div>
                      <div style={styles.productGramBadge}>
                        {item.grams || inferProductGrams(item.name, item.category)}
                      </div>
                    </div>
                    <div style={styles.productExtra}>{item.extra}</div>
                    <div style={styles.productBottomRow}>
                      <div style={styles.productPrice}>{formatPrice(item.price)} UZS</div>
                      <div style={styles.productSmallNote}>Menu ko'rinishi tartibli</div>
                    </div>

                    {isAdmin ? (
                      <div style={styles.inlineActions}>
                        <button
                          style={styles.softBtn}
                          onClick={() => openEditProduct(item)}
                        >
                          Tahrirlash
                        </button>
                        <button
                          style={styles.softDeleteBtn}
                          onClick={() => deleteProduct(item.id)}
                        >
                          O'chirish
                        </button>
                      </div>
                    ) : (
                      <div style={styles.menuReadyNote}>Premium menyu kartasi</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {page === "categories" && (
          <div style={styles.simpleGrid}>
            {categories.map((item) => (
              <div key={item.id} style={styles.statCard}>
                <div style={styles.statLabel}>{item.name}</div>
                <div style={styles.statValue}>{item.count}</div>
              </div>
            ))}
          </div>
        )}

        {page === "branches" && (
          <>
            <div style={styles.sectionTop}>
              <div style={styles.searchBox}>
                <UiIcon name="search" size={18} stroke="#97a1b1" />
                <input
                  style={styles.searchInput}
                  placeholder="Filial qidirish"
                  value={branchSearch}
                  onChange={(e) => setBranchSearch(e.target.value)}
                />
              </div>

              {isAdmin ? (
                <button
                  style={styles.primaryBtn}
                  onClick={() => {
                    resetBranchForm();
                    setBranchModal(true);
                  }}
                >
                  + Filial qo'shish
                </button>
              ) : null}
            </div>


            <div style={styles.gridCards}>
              {filteredBranches.map((item) => (
                <div key={item.id} style={styles.branchCard}>
                  <div style={styles.branchTitleRow}>
                    <div style={styles.branchName}>{item.uz}</div>
                    <div style={styles.branchTime}>{item.time}</div>
                  </div>
                  <div style={styles.branchTarget}>{item.target}</div>

                  <div style={styles.branchMapMini}>
                    <div
                      style={{
                        ...styles.branchMapPin,
                        left: safeNumber(item.mapX || 10),
                        top: safeNumber(item.mapY || 10),
                      }}
                    />
                  </div>

                  {isAdmin ? (
                    <div style={styles.inlineActions}>
                      <button
                        style={styles.softBtn}
                        onClick={() => openEditBranch(item)}
                      >
                        Tahrirlash
                      </button>
                      <button
                        style={styles.softDeleteBtn}
                        onClick={() => deleteBranch(item.id)}
                      >
                        O'chirish
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </>
        )}

        {page === "clients" && (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Ism</th>
                  <th style={styles.th}>Telefon</th>
                  <th style={styles.th}>Login</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((item) => (
                  <tr key={item.id}>
                    <td style={styles.td}>{item.name || "-"}</td>
                    <td style={styles.td}>{item.phone || "-"}</td>
                    <td style={styles.td}>{item.login || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {page === "reports" && (
          <>
            <div style={styles.simpleGrid}>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Buyurtmalar</div>
                <div style={styles.statValue}>{reportStats.orders}</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Maxsulotlar</div>
                <div style={styles.statValue}>{reportStats.products}</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Filiallar</div>
                <div style={styles.statValue}>{reportStats.branches}</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Mijozlar</div>
                <div style={styles.statValue}>{reportStats.clients}</div>
              </div>
            </div>

            <div style={{ ...styles.simpleGrid, marginTop: 20 }}>
              <div style={styles.bigStatCard}>
                <div style={styles.statLabel}>Jami savdo</div>
                <div style={styles.bigMoney}>{formatPrice(reportStats.totalSales)} UZS</div>
              </div>

              <div style={styles.bigStatCard}>
                <div style={styles.statLabel}>Filial bo'yicha</div>
                {Object.entries(reportStats.byBranch).map(([key, value]) => (
                  <div key={key} style={styles.reportRow}>
                    <span>{key}</span>
                    <b>{value}</b>
                  </div>
                ))}
              </div>

              <div style={styles.bigStatCard}>
                <div style={styles.statLabel}>Top taomlar</div>
                {Object.entries(reportStats.byProduct).map(([key, value]) => (
                  <div key={key} style={styles.reportRow}>
                    <span>{key}</span>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.reportTableCard}>
              <div style={styles.reportTableTitle}>Kunlik to'liq hisobot</div>
              <div style={styles.reportDateList}>
                {reportStats.daily.length ? (
                  reportStats.daily.map((day) => (
                    <div key={day.date} style={styles.reportDateCard}>
                      <div style={styles.reportDateHeader}>
                        <div>
                          <div style={styles.reportDateTitle}>{day.date}</div>
                          <div style={styles.reportDateSub}>Buyurtmalar: {day.orders}</div>
                        </div>
                        <div style={styles.reportDateMoney}>
                          {formatPrice(day.revenue)} UZS
                        </div>
                      </div>

                      <div style={styles.reportProductsGrid}>
                        {Object.keys(day.products).length ? (
                          Object.entries(day.products).map(([productName, count]) => (
                            <div key={productName} style={styles.reportProductChip}>
                              <span>{productName}</span>
                              <b>{count} ta</b>
                            </div>
                          ))
                        ) : (
                          <div style={styles.reportEmptyText}>Sotilgan mahsulot yo'q</div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={styles.reportEmptyText}>Hali hisobot uchun ma'lumot yo'q</div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {orderModal && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Yangi buyurtma</h3>

            <form onSubmit={handleAddOrder}>
              <div style={styles.grid2}>
                <input
                  style={styles.modalInput}
                  placeholder="Mijoz ismi"
                  value={orderForm.clientName}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, clientName: e.target.value })
                  }
                />
                <input
                  style={styles.modalInput}
                  placeholder="Telefon"
                  value={orderForm.phone}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, phone: e.target.value.replace(/\D/g, "") })
                  }
                />
              </div>

              <div style={{ marginTop: 6 }}>
                <div style={styles.choiceTitle}>Filial tanlang</div>
                <div style={styles.mapLegend}>
                  {orderBranchOptions.map((point) => (
                    <button
                      key={point.id}
                      type="button"
                      onClick={() => handleSelectOrderBranch(point)}
                      style={{
                        ...styles.mapLegendItem,
                        ...(orderForm.branch === point.uz
                          ? styles.mapLegendItemActive
                          : {}),
                      }}
                    >
                      {point.uz}
                    </button>
                  ))}
                </div>
              </div>

              <div style={styles.locationActionRow}>
                <button
                  type="button"
                  style={styles.locationSelectBtn}
                  onClick={openMapModal}
                >
                  <UiIcon name="map" size={18} stroke="#1f2f49" />
                  <span>Xaritadan manzil tanlash</span>
                </button>

                <div style={styles.locationCoordinates}>
                  {orderForm.latitude && orderForm.longitude
                    ? `${Number(orderForm.latitude).toFixed(6)}, ${Number(
                        orderForm.longitude
                      ).toFixed(6)}`
                    : "Manzil tanlanmagan"}
                </div>
              </div>

              <input
                style={{ ...styles.modalInput, marginTop: 12 }}
                placeholder="Manzil yoki mo'ljal"
                value={orderForm.address}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, address: e.target.value })
                }
              />

              <div style={{ marginTop: 12 }}>
                <div style={styles.choiceTitle}>Taomlar</div>
                <div style={styles.choiceWrap}>
                  {foodProducts.map((item) => {
                    const active = orderForm.foodIds.includes(item.id);
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => toggleFoodSelect(item.id)}
                        style={{
                          ...styles.choiceBtn,
                          ...(active ? styles.choiceBtnActive : {}),
                        }}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={styles.grid3}>
                <select
                  style={styles.modalInput}
                  value={orderForm.drinkId}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, drinkId: e.target.value })
                  }
                >
                  <option value="">Ichimlik</option>
                  {drinkProducts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <select
                  style={styles.modalInput}
                  value={orderForm.sauceId}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, sauceId: e.target.value })
                  }
                >
                  <option value="">Sous</option>
                  {sauceProducts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <select
                  style={styles.modalInput}
                  value={orderForm.breadId}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, breadId: e.target.value })
                  }
                >
                  <option value="">Non</option>
                  {breadProducts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.grid2}>
                <input
                  type="number"
                  min="1"
                  style={styles.modalInput}
                  placeholder="Soni"
                  value={orderForm.quantity}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, quantity: e.target.value })
                  }
                />
                <input
                  style={styles.modalInput}
                  placeholder="Izoh"
                  value={orderForm.comment}
                  onChange={(e) =>
                    setOrderForm({ ...orderForm, comment: e.target.value })
                  }
                />
              </div>

              <div style={styles.summaryCards}>
                <div style={styles.summaryCard}>
                  <div style={styles.summaryLabel}>Tayyorlanish</div>
                  <div style={styles.summaryValue}>
                    🔥{" "}
                    {estimatePreparationMinutes({
                      foods: selectedFoods,
                      drinkName: selectedDrink?.name || "",
                      sauceName: selectedSauce?.name || "",
                      breadName: selectedBread?.name || "",
                      quantity: orderForm.quantity,
                    })}{" "}
                    min
                  </div>
                </div>

                <div style={styles.summaryCard}>
                  <div style={styles.summaryLabel}>Yetkazish</div>
                  <div style={styles.summaryValue}>
                    🚚 {estimateDeliveryMinutes(orderForm.address)} min
                  </div>
                </div>

                <div style={styles.summaryCard}>
                  <div style={styles.summaryLabel}>Jami summa</div>
                  <div style={styles.summaryValue}>
                    {formatPrice(orderForm.total)} UZS
                  </div>
                </div>
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => setOrderModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" style={styles.saveBtn}>
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mapModal && (
        <div style={styles.modalBackdrop}>
          <div style={{ ...styles.modal, width: "min(900px, 95vw)" }}>
            <h3 style={styles.modalTitle}>Xaritadan manzil tanlash</h3>

            <div style={styles.leafletCard}>
              <MapContainer
                center={[tempLocation.latitude, tempLocation.longitude]}
                zoom={13}
                style={{ width: "100%", height: "100%" }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationPicker
                  position={[tempLocation.latitude, tempLocation.longitude]}
                  onChange={({ latitude, longitude }) =>
                    setTempLocation({ latitude, longitude })
                  }
                />
              </MapContainer>
            </div>

            <div style={styles.locationMetaCard}>
              <div style={styles.summaryLabel}>Tanlangan nuqta</div>
              <div style={styles.locationMetaValue}>
                {tempLocation.latitude.toFixed(6)}, {tempLocation.longitude.toFixed(6)}
              </div>
            </div>

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.cancelBtn}
                onClick={() => setMapModal(false)}
              >
                Bekor qilish
              </button>
              <button
                type="button"
                style={styles.saveBtn}
                onClick={saveSelectedLocation}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {productModal && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              {editingProductId ? "Maxsulotni tahrirlash" : "Maxsulot qo'shish"}
            </h3>

            <form onSubmit={handleAddOrEditProduct}>
              <div style={styles.grid2}>
                <input
                  style={styles.modalInput}
                  placeholder="Nomi"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                />

                <input
                  style={styles.modalInput}
                  placeholder="Kategoriya"
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
                />
              </div>

              <div style={styles.grid3}>
                <input
                  style={styles.modalInput}
                  placeholder="Narxi"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price: e.target.value })
                  }
                />

                <input
                  style={styles.modalInput}
                  placeholder="Grami"
                  value={productForm.grams}
                  onChange={(e) =>
                    setProductForm({ ...productForm, grams: e.target.value })
                  }
                />

                <input
                  style={styles.modalInput}
                  placeholder="Qo'shimcha"
                  value={productForm.extra}
                  onChange={(e) =>
                    setProductForm({ ...productForm, extra: e.target.value })
                  }
                />
              </div>

              <input
                type="file"
                accept="image/*"
                style={{ ...styles.modalInput, padding: 12, marginTop: 12 }}
                onChange={handleProductFile}
              />

              {productForm.preview ? (
                <img
                  src={productForm.preview}
                  alt="preview"
                  style={styles.previewImage}
                />
              ) : null}

              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => {
                    setProductModal(false);
                    resetProductForm();
                  }}
                >
                  Bekor qilish
                </button>
                <button type="submit" style={styles.saveBtn}>
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {branchModal && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              {editingBranchId ? "Manzilni tahrirlash" : "Filial qo'shish"}
            </h3>

            <form onSubmit={handleAddOrEditBranch}>
              <div style={styles.grid2}>
                <input
                  style={styles.modalInput}
                  placeholder="Filial nomi"
                  value={branchForm.uz}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, uz: e.target.value })
                  }
                />
                <input
                  style={styles.modalInput}
                  placeholder="Mo'ljal"
                  value={branchForm.target}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, target: e.target.value })
                  }
                />
              </div>

              <input
                style={{ ...styles.modalInput, marginTop: 12 }}
                placeholder="Ish vaqti"
                value={branchForm.time}
                onChange={(e) =>
                  setBranchForm({ ...branchForm, time: e.target.value })
                }
              />

              <div style={styles.mapSelectorCard}>
                <div style={styles.choiceTitle}>Xaritadan tanlang</div>
                <div style={styles.tashkentMap}>
                  {branchMapPoints.map((point) => (
                    <button
                      type="button"
                      key={point.id}
                      onClick={() => handleSelectMapPoint(point)}
                      style={{
                        ...styles.mapMarker,
                        left: point.x,
                        top: point.y,
                        ...(branchForm.pointId === point.id
                          ? styles.mapMarkerActive
                          : {}),
                      }}
                      title={point.name}
                    >
                      <UiIcon name="map" size={16} stroke="#fff" />
                    </button>
                  ))}
                </div>

                <div style={styles.mapLegend}>
                  {branchMapPoints.map((point) => (
                    <button
                      key={point.id}
                      type="button"
                      onClick={() => handleSelectMapPoint(point)}
                      style={{
                        ...styles.mapLegendItem,
                        ...(branchForm.pointId === point.id
                          ? styles.mapLegendItemActive
                          : {}),
                      }}
                    >
                      {point.name}
                    </button>
                  ))}
                </div>
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => {
                    setBranchModal(false);
                    resetBranchForm();
                  }}
                >
                  Bekor qilish
                </button>
                <button type="submit" style={styles.saveBtn}>
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {userModal && (
        <div style={styles.modalBackdrop}>
          <div style={{ ...styles.modal, width: "min(560px, 100%)" }}>
            <h3 style={styles.modalTitle}>Foydalanuvchi ma'lumotlari</h3>
            <div style={styles.userInfoCard}>
              <div style={styles.userInfoRow}><span>Ism</span><b>{currentUser?.name || "-"}</b></div>
              <div style={styles.userInfoRow}><span>Telefon</span><b>{currentUser?.phone || "-"}</b></div>
              <div style={styles.userInfoRow}><span>Email</span><b>{currentUser?.email || "-"}</b></div>
              <div style={styles.userInfoRow}><span>Login</span><b>{currentUser?.login || "-"}</b></div>
              <div style={styles.userInfoRow}><span>Rol</span><b>{currentUser?.role || "client"}</b></div>
              <div style={styles.userInfoRow}><span>Jami buyurtma</span><b>{orders.length}</b></div>
              <div style={styles.userInfoRow}><span>Jami mijoz</span><b>{clients.length}</b></div>
            </div>
            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.cancelBtn}
                onClick={() => setUserModal(false)}
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
}

const styles = {
  app: {
    display: "flex",
    minHeight: "100vh",
    background:
      "linear-gradient(180deg, #f8f7f3 0%, #f4f6f8 48%, #edf1f5 100%)",
    color: "#1F2937",
  },

  authPage: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    background:
      "radial-gradient(circle at top, rgba(255,194,39,0.18), transparent 32%), linear-gradient(180deg,#f8f7f3 0%,#eef2f7 100%)",
    padding: 20,
  },
  authCard: {
    width: "100%",
    maxWidth: 460,
    background: "rgba(255,255,255,0.92)",
    borderRadius: 32,
    padding: 28,
    boxShadow: "0 30px 70px rgba(15,23,42,0.12)",
    border: "1px solid rgba(15,23,42,0.06)",
  },
  authLogo: {
    width: 74,
    height: 74,
    borderRadius: 22,
    background: "linear-gradient(135deg,#ffd34d,#ffad14)",
    display: "grid",
    placeItems: "center",
    fontWeight: 900,
    fontSize: 28,
    color: "#1f2f49",
    marginBottom: 18,
  },
  authTitle: {
    margin: 0,
    fontSize: 34,
    color: "#22304a",
  },
  authSub: {
    marginTop: 8,
    color: "#7e8aa0",
    marginBottom: 20,
  },
  authInput: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    border: "1px solid rgba(15,23,42,0.08)",
    padding: "0 16px",
    fontSize: 16,
    outline: "none",
    background: "#fbfcfd",
    marginBottom: 14,
  },
  phoneRow: {
    display: "flex",
    gap: 10,
  },
  authBtn: {
    width: "100%",
    height: 56,
    border: "none",
    borderRadius: 18,
    background: "linear-gradient(135deg,#ffc928,#ffb300)",
    color: "#24324a",
    fontWeight: 900,
    fontSize: 16,
    cursor: "pointer",
  },

  sidebar: {
    width: 290,
    padding: 18,
    background: "rgba(255,255,255,0.7)",
    backdropFilter: "blur(18px)",
    borderRight: "1px solid rgba(15,23,42,0.06)",
    display: "flex",
    flexDirection: "column",
    gap: 20,
    position: "sticky",
    top: 0,
    height: "100vh",
    alignSelf: "flex-start",
  },
  sidebarMobile: {
    display: "none",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "8px 6px 10px",
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: "linear-gradient(135deg,#ffd34d,#ffad14)",
    color: "#1f2f49",
    fontWeight: 900,
    fontSize: 22,
    boxShadow: "0 12px 30px rgba(255,177,0,0.28)",
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: 900,
    color: "#24324a",
  },
  brandSub: {
    marginTop: 4,
    color: "#8a93a3",
    fontSize: 13,
  },
  menu: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    flex: 1,
  },
  menuBtn: {
    border: "none",
    borderRadius: 18,
    background: "transparent",
    padding: "14px 16px",
    display: "flex",
    alignItems: "center",
    gap: 12,
    cursor: "pointer",
    color: "#4e5a70",
    fontWeight: 800,
    fontSize: 15,
    textAlign: "left",
  },
  menuBtnActive: {
    background: "linear-gradient(135deg,#ffe38a,#ffb341)",
    color: "#1f2f49",
    boxShadow: "0 14px 32px rgba(249,115,22,0.14)",
  },
  logoutBtn: {
    border: "none",
    borderRadius: 16,
    padding: "14px 16px",
    background: "#fff0f0",
    color: "#dc2626",
    fontWeight: 800,
    cursor: "pointer",
  },

  main: {
    flex: 1,
    padding: 24,
    minWidth: 0,
    overflow: "hidden",
  },
  topbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 18,
  },
  pageTitle: {
    margin: 0,
    fontSize: 44,
    color: "#24324a",
    fontWeight: 900,
    letterSpacing: -1,
  },
  topActions: {
    display: "flex",
    gap: 10,
  },
  roundBtn: {
    width: 50,
    height: 50,
    borderRadius: "50%",
    border: "1px solid rgba(15,23,42,0.06)",
    background: "rgba(255,255,255,0.92)",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    boxShadow: "0 10px 24px rgba(15,23,42,0.06)",
  },

  ordersToolbar: {
    display: "grid",
    gridTemplateColumns: "320px 1fr 320px",
    gap: 16,
    marginBottom: 18,
  },
  addCard: {
    border: "none",
    borderRadius: 28,
    padding: "18px 20px",
    background: "rgba(255,255,255,0.92)",
    display: "flex",
    alignItems: "center",
    gap: 14,
    cursor: "pointer",
    boxShadow: "0 14px 34px rgba(15,23,42,0.06)",
  },
  addCardIcon: {
    width: 46,
    height: 46,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "#22c55e",
  },
  addCardTitle: {
    fontWeight: 900,
    color: "#22304a",
  },
  addCardSub: {
    color: "#8a93a3",
    fontSize: 13,
    marginTop: 4,
  },

  tabsWrap: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    padding: 10,
    display: "flex",
    gap: 8,
    alignItems: "center",
    boxShadow: "0 14px 34px rgba(15,23,42,0.06)",
  },
  tabBtn: {
    flex: 1,
    height: 56,
    border: "none",
    borderRadius: 999,
    background: "transparent",
    cursor: "pointer",
    color: "#8a93a3",
    fontWeight: 800,
  },
  tabBtnActive: {
    background: "#f4f6f8",
    color: "#22304a",
    boxShadow: "inset 0 0 0 1px rgba(15,23,42,0.06)",
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    padding: "0 18px",
    minHeight: 74,
    boxShadow: "0 14px 34px rgba(15,23,42,0.06)",
  },
  searchInput: {
    flex: 1,
    border: "none",
    background: "transparent",
    outline: "none",
    fontSize: 16,
    color: "#22304a",
  },

  cardList: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  orderCard: {
    background: "rgba(255,255,255,0.9)",
    borderRadius: 30,
    padding: 18,
    display: "grid",
    gridTemplateColumns: "150px 1.4fr 210px 320px 86px",
    gap: 18,
    boxShadow: "0 18px 44px rgba(15,23,42,0.07)",
    border: "1px solid rgba(15,23,42,0.05)",
    alignItems: "stretch",
  },
  orderCardMobile: {
    gridTemplateColumns: "1fr",
  },
  orderLeft: {
    borderRight: "1px solid rgba(15,23,42,0.06)",
    paddingRight: 14,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    justifyContent: "center",
  },
  numberBubble: {
    alignSelf: "flex-start",
    borderRadius: 999,
    background: "linear-gradient(135deg,#25cc68,#16a34a)",
    color: "#24324a",
    fontWeight: 900,
    fontSize: 26,
    padding: "12px 18px",
    minWidth: 98,
    textAlign: "center",
    boxShadow: "0 14px 28px rgba(22,163,74,0.22)",
  },
  smallLine: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#667489",
    fontWeight: 700,
  },
  statusBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    padding: "9px 14px",
    background: "#eefbf2",
    color: "#16a34a",
    fontWeight: 800,
    fontSize: 14,
  },
  orderMain: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  clientName: {
    fontSize: 24,
    fontWeight: 900,
    color: "#22304a",
  },
  infoLine: {
    color: "#617086",
    fontSize: 16,
  },
  orderItemsTitle: {
    marginTop: 4,
    color: "#8d98aa",
    fontSize: 14,
    fontWeight: 800,
  },
  orderItemsText: {
    color: "#22304a",
    lineHeight: 1.6,
    fontWeight: 800,
  },
  commentBox: {
    marginTop: 8,
    background: "#f8fafc",
    borderRadius: 16,
    padding: "10px 12px",
    color: "#667489",
  },

  priceBlock: {
    borderLeft: "1px solid rgba(15,23,42,0.06)",
    paddingLeft: 16,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  priceLabel: {
    color: "#8a93a3",
    fontSize: 14,
    marginBottom: 8,
  },
  priceValue: {
    fontSize: 30,
    fontWeight: 900,
    color: "#22304a",
    letterSpacing: -0.5,
  },
  priceSub: {
    marginTop: 8,
    color: "#617086",
  },

  timerBlock: {
    borderLeft: "1px solid rgba(15,23,42,0.06)",
    paddingLeft: 16,
    display: "flex",
    alignItems: "center",
  },
  timerWrap: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  ringShadow: {
    width: 88,
    height: 88,
    borderRadius: "50%",
    position: "relative",
    background: "#fff",
    animation: "pulseGlow 1.8s ease-in-out infinite",
    flexShrink: 0,
  },
  ringCenter: {
    position: "absolute",
    inset: 0,
    display: "grid",
    placeItems: "center",
  },
  ringIconBubble: {
    width: 42,
    height: 42,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
  },
  timerInfo: {
    minWidth: 0,
  },
  timerBadge: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "7px 12px",
    fontSize: 12,
    fontWeight: 900,
    marginBottom: 8,
  },
  timerValue: {
    fontSize: 30,
    fontWeight: 900,
    color: "#22304a",
    letterSpacing: -0.4,
  },
  timerSub: {
    marginTop: 4,
    fontSize: 13,
    color: "#8893a7",
  },

  actionCol: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: 12,
  },
  iconActionBtn: {
    width: 54,
    height: 54,
    borderRadius: "50%",
    border: "none",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    boxShadow: "0 12px 28px rgba(15,23,42,0.08)",
  },
  acceptBtn: {
    background: "#effcf3",
  },
  sendBtn: {
    background: "#eff6ff",
  },
  deleteBtn: {
    background: "#fff1f2",
  },

  emptyCard: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 30,
    padding: 42,
    textAlign: "center",
    boxShadow: "0 14px 34px rgba(15,23,42,0.06)",
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 900,
    color: "#22304a",
  },
  emptySub: {
    marginTop: 8,
    color: "#8893a7",
  },

  sectionTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 18,
  },
  primaryBtn: {
    height: 52,
    padding: "0 20px",
    border: "none",
    borderRadius: 16,
    background: "linear-gradient(135deg,#ffe38a,#ffb341)",
    color: "#1f2f49",
    fontWeight: 900,
    cursor: "pointer",
  },

  gridCards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 18,
  },
  productCard: {
    overflow: "hidden",
    borderRadius: 24,
    background: "rgba(255,255,255,0.92)",
    boxShadow: "0 16px 36px rgba(15,23,42,0.06)",
    border: "1px solid rgba(15,23,42,0.05)",
  },
  productImage: {
    width: "100%",
    height: 220,
    objectFit: "cover",
    display: "block",
  },
  productBody: {
    padding: 16,
  },
  productTitle: {
    fontSize: 20,
    fontWeight: 900,
    color: "#22304a",
  },
  productMeta: {
    marginTop: 6,
    color: "#8a93a3",
    fontWeight: 700,
  },
  productExtra: {
    marginTop: 8,
    color: "#667489",
    minHeight: 44,
  },
  productPrice: {
    marginTop: 12,
    color: "#22304a",
    fontSize: 24,
    fontWeight: 900,
  },

  inlineActions: {
    marginTop: 16,
    display: "flex",
    gap: 10,
  },
  softBtn: {
    flex: 1,
    border: "none",
    borderRadius: 14,
    height: 44,
    background: "#f4f6f8",
    color: "#22304a",
    fontWeight: 800,
    cursor: "pointer",
  },
  softDeleteBtn: {
    flex: 1,
    border: "none",
    borderRadius: 14,
    height: 44,
    background: "#fff1f2",
    color: "#dc2626",
    fontWeight: 800,
    cursor: "pointer",
  },

  simpleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 18,
  },
  statCard: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 16px 36px rgba(15,23,42,0.06)",
  },
  statLabel: {
    color: "#8a93a3",
    fontWeight: 800,
    marginBottom: 10,
  },
  statValue: {
    fontSize: 36,
    fontWeight: 900,
    color: "#22304a",
  },
  bigStatCard: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 16px 36px rgba(15,23,42,0.06)",
  },
  bigMoney: {
    fontSize: 34,
    fontWeight: 900,
    color: "#22304a",
  },
  reportRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 0",
    borderBottom: "1px solid rgba(15,23,42,0.06)",
    color: "#667489",
  },

  branchCard: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    padding: 18,
    boxShadow: "0 16px 36px rgba(15,23,42,0.06)",
  },
  branchTitleRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
  },
  branchName: {
    fontWeight: 900,
    fontSize: 20,
    color: "#22304a",
  },
  branchTime: {
    color: "#16a34a",
    fontWeight: 800,
  },
  branchTarget: {
    marginTop: 8,
    color: "#667489",
  },
  branchMapMini: {
    marginTop: 14,
    height: 150,
    borderRadius: 20,
    background:
      "radial-gradient(circle at 20% 30%, rgba(59,130,246,0.08), transparent 20%), radial-gradient(circle at 70% 40%, rgba(34,197,94,0.08), transparent 20%), linear-gradient(180deg,#eef3f8,#e8eef5)",
    position: "relative",
    overflow: "hidden",
  },
  branchMapPin: {
    position: "absolute",
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#f97316",
    boxShadow: "0 0 0 8px rgba(239,68,68,0.18)",
  },

  tableWrap: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    overflow: "hidden",
    boxShadow: "0 16px 36px rgba(15,23,42,0.06)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: 16,
    background: "#f8fafc",
    color: "#667489",
    fontSize: 14,
  },
  td: {
    padding: 16,
    borderTop: "1px solid rgba(15,23,42,0.06)",
    color: "#22304a",
  },


  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.38)",
    backdropFilter: "blur(5px)",
    display: "grid",
    placeItems: "center",
    zIndex: 50,
    padding: 16,
  },
  modal: {
    width: "min(980px, 100%)",
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#fff",
    borderRadius: 28,
    padding: 24,
    boxShadow: "0 30px 80px rgba(15,23,42,0.26)",
  },
  modalTitle: {
    margin: 0,
    marginBottom: 16,
    fontSize: 30,
    color: "#22304a",
    fontWeight: 900,
  },
  modalInput: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    border: "1px solid rgba(15,23,42,0.08)",
    padding: "0 16px",
    fontSize: 16,
    outline: "none",
    background: "#fbfcfd",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
    marginTop: 12,
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 14,
    marginTop: 12,
  },

  choiceTitle: {
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 900,
    color: "#22304a",
  },
  choiceWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  choiceBtn: {
    border: "1px solid rgba(15,23,42,0.08)",
    background: "#fff",
    color: "#22304a",
    borderRadius: 999,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 700,
  },
  choiceBtnActive: {
    background: "#fff7dd",
    border: "1px solid #ffd66b",
  },

  summaryCards: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 14,
  },
  summaryCard: {
    background: "#f8fafc",
    borderRadius: 20,
    padding: 16,
  },
  summaryLabel: {
    color: "#8a93a3",
    fontSize: 14,
  },
  summaryValue: {
    marginTop: 8,
    color: "#22304a",
    fontSize: 24,
    fontWeight: 900,
  },

  previewImage: {
    marginTop: 14,
    width: "100%",
    height: 240,
    objectFit: "cover",
    borderRadius: 18,
  },

  mapSelectorCard: {
    marginTop: 14,
    borderRadius: 20,
    background: "#f8fafc",
    padding: 14,
  },
  tashkentMap: {
    position: "relative",
    height: 230,
    borderRadius: 20,
    overflow: "hidden",
    background:
      "radial-gradient(circle at 20% 28%, rgba(59,130,246,0.08), transparent 20%), radial-gradient(circle at 72% 42%, rgba(34,197,94,0.08), transparent 20%), linear-gradient(180deg,#eef3f8,#e8eef5)",
    border: "1px solid rgba(15,23,42,0.06)",
  },
  mapMarker: {
    position: "absolute",
    width: 34,
    height: 34,
    borderRadius: "50%",
    border: "none",
    background: "#f97316",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    transform: "translate(-50%, -50%)",
    boxShadow: "0 0 0 10px rgba(239,68,68,0.16)",
  },
  mapMarkerActive: {
    background: "#16a34a",
    boxShadow: "0 0 0 10px rgba(22,163,74,0.18)",
  },
  mapLegend: {
    marginTop: 14,
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  mapLegendItem: {
    border: "none",
    background: "#fff",
    borderRadius: 999,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 700,
  },
  mapLegendItemActive: {
    background: "#eefbf2",
    color: "#16a34a",
  },

  leafletCard: {
    marginTop: 8,
    height: 420,
    borderRadius: 22,
    overflow: "hidden",
    border: "1px solid rgba(15,23,42,0.08)",
    background: "#eef2f7",
  },
  locationActionRow: {
    marginTop: 12,
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    gap: 12,
    alignItems: "stretch",
  },
  locationSelectBtn: {
    border: "none",
    background: "linear-gradient(135deg,#ffe38a,#ffb341)",
    color: "#1f2f49",
    borderRadius: 16,
    padding: "0 18px",
    minHeight: 54,
    fontWeight: 900,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  locationCoordinates: {
    minHeight: 54,
    borderRadius: 16,
    border: "1px solid rgba(15,23,42,0.08)",
    background: "#fbfcfd",
    padding: "0 16px",
    display: "flex",
    alignItems: "center",
    color: "#475569",
    fontWeight: 700,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  locationMetaCard: {
    marginTop: 16,
    borderRadius: 18,
    background: "#f8fafc",
    padding: 16,
    border: "1px solid rgba(15,23,42,0.06)",
  },
  locationMetaValue: {
    marginTop: 8,
    color: "#22304a",
    fontSize: 24,
    fontWeight: 900,
    letterSpacing: -0.4,
  },

  modalActions: {
    marginTop: 18,
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
  },
  cancelBtn: {
    border: "none",
    background: "#f3f5f7",
    color: "#22304a",
    borderRadius: 16,
    padding: "14px 20px",
    fontWeight: 800,
    cursor: "pointer",
  },
  saveBtn: {
    border: "none",
    background: "linear-gradient(135deg,#ffe38a,#ffb341)",
    color: "#1f2f49",
    borderRadius: 16,
    padding: "14px 22px",
    fontWeight: 900,
    cursor: "pointer",
  },

  productMetaRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 8,
  },
  productMetaBadge: {
    borderRadius: 999,
    padding: "7px 12px",
    background: "#f4f6f8",
    color: "#5f6f85",
    fontWeight: 800,
    fontSize: 13,
  },
  productGramBadge: {
    borderRadius: 999,
    padding: "7px 12px",
    background: "#fff7df",
    color: "#9a6a00",
    fontWeight: 800,
    fontSize: 13,
  },
  productBottomRow: {
    marginTop: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  productSmallNote: {
    color: "#90a0b5",
    fontSize: 12,
    fontWeight: 700,
  },
  addressPreview: {
    marginTop: 12,
    borderRadius: 18,
    background: "#f8fafc",
    padding: 16,
    border: "1px solid rgba(15,23,42,0.06)",
  },
  addressPreviewText: {
    color: "#5f6f85",
    lineHeight: 1.6,
    fontWeight: 700,
  },
  ratingWrap: {
    marginTop: 10,
    padding: 12,
    borderRadius: 18,
    background: "#fffaf0",
    border: "1px solid rgba(255,179,31,0.18)",
  },
  starsRow: {
    display: "flex",
    gap: 8,
    marginTop: 8,
  },
  starBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    border: "none",
    background: "#f3f4f6",
    color: "#b8c0cc",
    fontSize: 20,
    cursor: "pointer",
    fontWeight: 900,
  },
  starBtnActive: {
    background: "#fff1bf",
    color: "#f59e0b",
  },
  ratingText: {
    marginTop: 8,
    color: "#7b8798",
    fontWeight: 800,
    fontSize: 13,
  },
  reportTableCard: {
    marginTop: 20,
    background: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 16px 36px rgba(15,23,42,0.06)",
  },
  reportTableTitle: {
    fontSize: 24,
    fontWeight: 900,
    color: "#22304a",
    marginBottom: 16,
  },
  reportDateList: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  reportDateCard: {
    borderRadius: 20,
    border: "1px solid rgba(15,23,42,0.06)",
    padding: 18,
    background: "#fbfcfd",
  },
  reportDateHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
  },
  reportDateTitle: {
    fontSize: 20,
    fontWeight: 900,
    color: "#22304a",
  },
  reportDateSub: {
    marginTop: 4,
    color: "#7b8798",
    fontWeight: 700,
  },
  reportDateMoney: {
    fontWeight: 900,
    fontSize: 22,
    color: "#16a34a",
  },
  reportProductsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10,
  },
  reportProductChip: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    borderRadius: 14,
    padding: "12px 14px",
    background: "#fff",
    color: "#5f6f85",
    border: "1px solid rgba(15,23,42,0.06)",
  },
  reportEmptyText: {
    color: "#8a93a3",
    fontWeight: 700,
  },
  userInfoCard: {
    borderRadius: 22,
    background: "#fbfcfd",
    border: "1px solid rgba(15,23,42,0.06)",
    padding: 18,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  userInfoRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    color: "#5f6f85",
    fontWeight: 700,
  },

  toast: {
    position: "fixed",
    right: 18,
    bottom: 18,
    background: "#1f2f49",
    color: "#24324a",
    padding: "14px 16px",
    borderRadius: 14,
    fontWeight: 800,
    boxShadow: "0 18px 34px rgba(15,23,42,0.18)",
    zIndex: 90,
  },
};

Object.assign(styles, {
  authPagePremium: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #fffdf7 0%, #fff7ed 46%, #fffaf3 100%)",
    position: "relative",
    overflow: "hidden",
    padding: "32px 20px",
  },
  authGlowOne: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: "50%",
    background: "rgba(251,191,36,0.18)",
    filter: "blur(40px)",
    top: -100,
    right: -80,
  },
  authGlowTwo: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: "50%",
    background: "rgba(249,115,22,0.16)",
    filter: "blur(44px)",
    bottom: -80,
    left: -60,
  },
  authShell: {
    position: "relative",
    zIndex: 2,
    width: "min(1320px, 100%)",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1.25fr 0.85fr",
    gap: 24,
    alignItems: "stretch",
  },
  authWelcomePanel: {
    borderRadius: 32,
    background: "linear-gradient(180deg, rgba(255,255,255,0.94), rgba(255,250,240,0.96))",
    border: "1px solid rgba(251,191,36,0.18)",
    boxShadow: "0 30px 60px rgba(0,0,0,0.32)",
    padding: 28,
    color: "#24324a",
    backdropFilter: "blur(14px)",
  },
  authWelcomeBadge: {
    display: "inline-flex",
    padding: "8px 14px",
    borderRadius: 999,
    background: "rgba(251,191,36,0.22)",
    color: "#b45309",
    fontWeight: 800,
    fontSize: 12,
    letterSpacing: 0.8,
    marginBottom: 16,
  },
  authHeroTitle: {
    fontSize: 42,
    lineHeight: 1.08,
    fontWeight: 900,
    margin: 0,
    maxWidth: 700,
  },
  authHeroText: {
    marginTop: 14,
    color: "#64748b",
    fontSize: 16,
    lineHeight: 1.7,
    maxWidth: 760,
  },
  authFeatureGrid: {
    marginTop: 22,
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 14,
  },
  authFeatureCard: {
    borderRadius: 22,
    padding: 16,
    background: "rgba(255,255,255,0.82)",
    border: "1px solid rgba(255,255,255,0.07)",
  },
  authFeatureTitle: {
    fontWeight: 800,
    fontSize: 16,
    marginBottom: 6,
  },
  authFeatureText: {
    color: "#64748b",
    lineHeight: 1.55,
    fontSize: 13,
  },
  authMiniMapWrap: {
    marginTop: 22,
    borderRadius: 28,
    overflow: "hidden",
    border: "1px solid rgba(251,191,36,0.18)",
  },
  authBranchChips: {
    marginTop: 16,
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12,
  },
  authBranchChip: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    borderRadius: 18,
    padding: 14,
    background: "rgba(255,255,255,0.82)",
    border: "1px solid rgba(251,191,36,0.18)",
  },
  authBranchDot: {
    width: 12,
    height: 12,
    marginTop: 4,
    borderRadius: "50%",
    background: "#f97316",
    boxShadow: "0 0 0 5px rgba(239,68,68,0.16)",
    flexShrink: 0,
  },
  authBranchName: { fontWeight: 800, color: "#24324a" },
  authBranchAddr: { marginTop: 4, color: "#64748b", fontSize: 13 },
  authCardPremium: {
    borderRadius: 32,
    background: "rgba(255,255,255,0.98)",
    boxShadow: "0 30px 60px rgba(2,8,23,0.28)",
    padding: 28,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    minHeight: 760,
    position: "relative",
  },
  authTabsRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
    marginBottom: 18,
  },
  authTabBtn: {
    border: "none",
    borderRadius: 16,
    padding: "14px 16px",
    background: "#edf2f7",
    color: "#475569",
    fontWeight: 800,
    cursor: "pointer",
  },
  authTabBtnActive: {
    background: "linear-gradient(135deg, #ffcf5a, #ff9d23)",
    color: "#24324a",
    boxShadow: "0 14px 26px rgba(249,115,22,0.22)",
  },
  authTitlePremium: {
    fontSize: 32,
    fontWeight: 900,
    color: "#0f172a",
    margin: "6px 0 4px",
  },
  authSubPremium: {
    color: "#64748b",
    lineHeight: 1.6,
    marginBottom: 18,
  },
  authErrorCard: {
    borderRadius: 18,
    padding: "14px 16px",
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.25)",
    color: "#b91c1c",
    fontWeight: 700,
    marginBottom: 14,
  },
  authInputPremium: {
    width: "100%",
    borderRadius: 18,
    border: "1px solid rgba(148,163,184,0.3)",
    background: "#fff",
    padding: "15px 16px",
    outline: "none",
    fontSize: 15,
    color: "#0f172a",
    marginBottom: 14,
    boxShadow: "inset 0 1px 1px rgba(15,23,42,0.03)",
  },
  authBtnPremium: {
    width: "100%",
    border: "none",
    borderRadius: 18,
    padding: "16px 18px",
    fontWeight: 900,
    fontSize: 15,
    color: "#24324a",
    cursor: "pointer",
    background: "linear-gradient(135deg, #ffcf5a, #ff9d23)",
    boxShadow: "0 16px 28px rgba(249,115,22,0.24)",
    marginTop: 6,
  },
  linkLikeBtn: {
    marginTop: 14,
    border: "none",
    background: "transparent",
    color: "#2563eb",
    fontWeight: 800,
    textAlign: "left",
    cursor: "pointer",
    padding: 0,
  },
  dashboardHeroGrid: {
    display: "grid",
    gridTemplateColumns: "0.95fr 1.05fr",
    gap: 20,
    marginBottom: 22,
  },
  dashboardHeroCard: {
    borderRadius: 28,
    padding: 24,
    background: "linear-gradient(135deg, #fffdf8, #fff3da)",
    color: "#24324a",
    boxShadow: "0 24px 50px rgba(249,115,22,0.10)",
  },
  dashboardHeroBadge: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(251,191,36,0.24)",
    color: "#b45309",
    fontWeight: 800,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  dashboardHeroTitle: {
    marginTop: 16,
    fontSize: 32,
    lineHeight: 1.12,
    fontWeight: 900,
  },
  dashboardHeroText: {
    marginTop: 12,
    color: "#64748b",
    lineHeight: 1.65,
  },
  dashboardHeroStats: {
    marginTop: 18,
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  heroStatPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 14px",
    borderRadius: 999,
    background: "rgba(255,255,255,0.70)",
    border: "1px solid rgba(251,191,36,0.18)",
    color: "#24324a",
  },
  branchLegendPremium: {
    marginTop: 18,
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  branchLegendBtn: {
    border: "1px solid rgba(251,191,36,0.20)",
    background: "rgba(255,255,255,0.82)",
    color: "#24324a",
    borderRadius: 999,
    padding: "10px 14px",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
    fontWeight: 700,
  },
  branchLegendBtnActive: {
    background: "rgba(249,115,22,0.12)",
    border: "1px solid rgba(249,115,22,0.28)",
  },
  branchLegendDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#f97316",
    boxShadow: "0 0 0 4px rgba(249,115,22,0.12)",
  },
  dashboardMapCard: {
    borderRadius: 28,
    padding: 16,
    background: "#ffffff",
    border: "1px solid rgba(15,23,42,0.06)",
    boxShadow: "0 24px 50px rgba(15,23,42,0.08)",
  },
  liveMapHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  liveMapTitle: {
    fontSize: 22,
    fontWeight: 900,
    color: "#0f172a",
  },
  liveMapSub: {
    marginTop: 4,
    color: "#64748b",
    fontWeight: 700,
  },
  menuReadyNote: {
    marginTop: 12,
    borderRadius: 14,
    background: "#fff7ed",
    border: "1px solid #fed7aa",
    color: "#c2410c",
    padding: "12px 14px",
    fontWeight: 800,
    textAlign: "center",
  },
});
