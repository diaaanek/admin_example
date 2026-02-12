import { useState, useMemo, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { Search, Bell, ChevronRight, Users, FileText, LayoutDashboard, Plus, ArrowUpRight, ArrowDownRight, ChevronLeft, Microscope, AlertTriangle, CheckCircle, Clock, Package, Truck, QrCode, FlaskConical, ClipboardCheck, MapPin, ExternalLink, Box, Mail, Eye, MessageSquare, Send, UserCircle, LogOut, ShieldCheck, Dog, Menu, X, CreditCard, RefreshCw, AlertCircle, DollarSign, Receipt } from "lucide-react";

// ─── Global Styles & Animations ─────────────────────────────────────────────

const GlobalStyles = () => (
  <style>{`
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes pulseGlow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.15); }
      50% { box-shadow: 0 0 0 8px rgba(99, 102, 241, 0); }
    }
    .animate-fadeInUp { animation: fadeInUp 0.4s ease-out both; }
    .animate-fadeIn { animation: fadeIn 0.3s ease-out both; }
    .animate-slideInLeft { animation: slideInLeft 0.3s ease-out both; }
    .animate-scaleIn { animation: scaleIn 0.3s ease-out both; }
    .stagger-1 { animation-delay: 0.05s; }
    .stagger-2 { animation-delay: 0.1s; }
    .stagger-3 { animation-delay: 0.15s; }
    .stagger-4 { animation-delay: 0.2s; }
    .stagger-5 { animation-delay: 0.25s; }
    .stagger-6 { animation-delay: 0.3s; }
    .stagger-7 { animation-delay: 0.35s; }
    .stagger-8 { animation-delay: 0.4s; }
    .card-hover {
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .card-hover:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px -5px rgba(0, 0, 0, 0.08), 0 4px 10px -5px rgba(0, 0, 0, 0.04);
    }
    .card-hover:active {
      transform: translateY(0px);
    }
    .row-hover {
      transition: all 0.2s ease;
    }
    .row-hover:hover {
      background: linear-gradient(90deg, rgba(99, 102, 241, 0.04) 0%, rgba(99, 102, 241, 0.08) 50%, rgba(99, 102, 241, 0.04) 100%);
    }
    .sidebar-item {
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .sidebar-item:hover {
      transform: translateX(2px);
    }
    .glass-card {
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .mobile-overlay {
      animation: fadeIn 0.2s ease-out;
    }
    .mobile-sidebar {
      animation: slideInLeft 0.25s ease-out;
    }
    .custom-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
    .custom-scroll::-webkit-scrollbar-track { background: transparent; }
    .custom-scroll::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
    .custom-scroll::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
  `}</style>
);

const AnimatedPage = ({ children }) => (
  <div className="animate-fadeInUp">{children}</div>
);

// ─── Mock Data ───────────────────────────────────────────────────────────────

const TEST_TYPES = [
  { id: "TT-001", name: "Fecal Health Panel", price: 175.00, turnaround: "24-48 hrs", sampleType: "Fecal", description: "Full fecal scan for digestive health, parasites, heartworm, and gut bacteria. Best for: diarrhea, foul stool, appetite changes" },
  { id: "TT-002", name: "Oral Health Panel", price: 175.00, turnaround: "24-48 hrs", sampleType: "Oral Swab", description: "Harmful oral bacteria, periodontal disease & oral cancers. Best for: bad breath, red gums, tartar buildup" },
  { id: "TT-003", name: "Respiratory Health Panel", price: 175.00, turnaround: "24-48 hrs", sampleType: "Nasal Swab", description: "Swab for bacterial infections, viruses, respiratory issues (kennel infections), immune system response markers. Best for: coughing, sneezing, kennel exposure" },
  { id: "TT-004", name: "The Collection Kit", price: 399.00, turnaround: "24-48 hrs", sampleType: "Fecal + Oral + Nasal", description: "Complete health with 3 core diagnostic panels. Covers 90% of everyday pet health issues. Save $125 with baseline bundle" },
];

const PIPELINE_STAGES = [
  { key: "ordered", label: "Ordered", icon: Package, color: "bg-gray-500" },
  { key: "kit_shipped", label: "Kit Shipped", icon: Truck, color: "bg-blue-500" },
  { key: "kit_delivered", label: "Kit Delivered", icon: MapPin, color: "bg-indigo-500" },
  { key: "qr_registered", label: "QR Registered", icon: QrCode, color: "bg-violet-500" },
  { key: "sample_mailed", label: "Sample Mailed", icon: Mail, color: "bg-purple-500" },
  { key: "sample_received", label: "Sample Received", icon: Box, color: "bg-fuchsia-500" },
  { key: "processing", label: "Processing", icon: FlaskConical, color: "bg-amber-500" },
  { key: "results_ready", label: "Results Ready", icon: ClipboardCheck, color: "bg-emerald-500" },
];

const customers = [
  { id: "CUS-001", name: "Sarah Mitchell", email: "sarah.m@gmail.com", phone: "(555) 234-5678", address: "142 Elm Street, Austin, TX 78701", joined: "2025-03-15", authMethod: "Google", dogs: ["DOG-001", "DOG-002"], totalSpent: 525.00, ordersCount: 3 },
  { id: "CUS-002", name: "James Rodriguez", email: "j.rodriguez@outlook.com", phone: "(555) 345-6789", address: "88 Oak Avenue, Denver, CO 80202", joined: "2025-06-22", authMethod: "Email", dogs: ["DOG-003"], totalSpent: 350.00, ordersCount: 2 },
  { id: "CUS-003", name: "Emily Chen", email: "emily.chen@yahoo.com", phone: "(555) 456-7890", address: "305 Pine Road, Seattle, WA 98101", joined: "2025-01-08", authMethod: "Google", dogs: ["DOG-004", "DOG-005"], totalSpent: 924.00, ordersCount: 4 },
  { id: "CUS-004", name: "Michael Thompson", email: "m.thompson@gmail.com", phone: "(555) 567-8901", address: "77 Birch Lane, Portland, OR 97201", joined: "2025-09-01", authMethod: "Email", dogs: ["DOG-006"], totalSpent: 175.00, ordersCount: 1 },
  { id: "CUS-005", name: "Lisa Park", email: "lisa.park@icloud.com", phone: "(555) 678-9012", address: "210 Cedar Blvd, San Francisco, CA 94102", joined: "2024-11-20", authMethod: "Google", dogs: ["DOG-007", "DOG-008"], totalSpent: 924.00, ordersCount: 4 },
  { id: "CUS-006", name: "David Kim", email: "d.kim@proton.me", phone: "(555) 789-0123", address: "450 Maple Dr, Los Angeles, CA 90001", joined: "2025-07-14", authMethod: "Email", dogs: ["DOG-009"], totalSpent: 175.00, ordersCount: 1 },
  { id: "CUS-007", name: "Rachel Green", email: "r.green@gmail.com", phone: "(555) 890-1234", address: "18 Walnut St, Chicago, IL 60601", joined: "2025-04-30", authMethod: "Google", dogs: ["DOG-010"], totalSpent: 749.00, ordersCount: 3 },
  { id: "CUS-008", name: "Carlos Mendez", email: "carlos.m@hotmail.com", phone: "(555) 901-2345", address: "92 Spruce Way, Miami, FL 33101", joined: "2025-08-11", authMethod: "Email", dogs: ["DOG-011"], totalSpent: 350.00, ordersCount: 2 },
];

const dogs = [
  { id: "DOG-001", name: "Bella", breed: "Golden Retriever", dob: "2022-04-10", age: "3 yrs", customerId: "CUS-001", registeredDate: "2025-03-18" },
  { id: "DOG-002", name: "Charlie", breed: "Labrador", dob: "2020-08-22", age: "5 yrs", customerId: "CUS-001", registeredDate: "2025-09-02" },
  { id: "DOG-003", name: "Max", breed: "German Shepherd", dob: "2023-01-15", age: "3 yrs", customerId: "CUS-002", registeredDate: "2025-06-25" },
  { id: "DOG-004", name: "Luna", breed: "French Bulldog", dob: "2021-11-03", age: "4 yrs", customerId: "CUS-003", registeredDate: "2025-01-12" },
  { id: "DOG-005", name: "Rocky", breed: "Bulldog", dob: "2019-06-18", age: "6 yrs", customerId: "CUS-003", registeredDate: "2025-05-20" },
  { id: "DOG-006", name: "Cooper", breed: "Beagle", dob: "2024-02-28", age: "1 yr", customerId: "CUS-004", registeredDate: "2025-09-05" },
  { id: "DOG-007", name: "Duke", breed: "Rottweiler", dob: "2020-03-14", age: "5 yrs", customerId: "CUS-005", registeredDate: "2024-12-01" },
  { id: "DOG-008", name: "Daisy", breed: "Poodle", dob: "2022-07-09", age: "3 yrs", customerId: "CUS-005", registeredDate: "2025-02-15" },
  { id: "DOG-009", name: "Shadow", breed: "Husky", dob: "2023-05-21", age: "2 yrs", customerId: "CUS-006", registeredDate: "2025-07-18" },
  { id: "DOG-010", name: "Buddy", breed: "Cocker Spaniel", dob: "2021-09-30", age: "4 yrs", customerId: "CUS-007", registeredDate: "2025-05-03" },
  { id: "DOG-011", name: "Zeus", breed: "Pit Bull", dob: "2022-12-05", age: "3 yrs", customerId: "CUS-008", registeredDate: "2025-08-14" },
];

const orders = [
  { id: "ORD-1001", customerId: "CUS-001", dogId: "DOG-001", testType: "TT-001", kitId: "KIT-8A3F21", status: "results_ready", orderDate: "2025-12-01", outboundTracking: "794644790132", outboundCarrier: "FedEx", returnTracking: "794644791847", returnCarrier: "FedEx", kitDeliveredDate: "2025-12-04", qrRegisteredDate: "2025-12-05", sampleMailedDate: "2025-12-06", sampleReceivedDate: "2025-12-09", processingStartDate: "2025-12-09", resultsReadyDate: "2025-12-20", price: 175.00 },
  { id: "ORD-1002", customerId: "CUS-001", dogId: "DOG-001", testType: "TT-002", kitId: "KIT-7B2E94", status: "results_ready", orderDate: "2026-01-05", outboundTracking: "794644790248", outboundCarrier: "FedEx", returnTracking: "794644791953", returnCarrier: "FedEx", kitDeliveredDate: "2026-01-08", qrRegisteredDate: "2026-01-08", sampleMailedDate: "2026-01-09", sampleReceivedDate: "2026-01-12", processingStartDate: "2026-01-12", resultsReadyDate: "2026-01-22", price: 175.00 },
  { id: "ORD-1003", customerId: "CUS-001", dogId: "DOG-002", testType: "TT-003", kitId: "KIT-4C9D67", status: "processing", orderDate: "2026-02-01", outboundTracking: "794644790355", outboundCarrier: "FedEx", returnTracking: "794644792064", returnCarrier: "FedEx", kitDeliveredDate: "2026-02-04", qrRegisteredDate: "2026-02-04", sampleMailedDate: "2026-02-05", sampleReceivedDate: "2026-02-08", processingStartDate: "2026-02-08", resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1004", customerId: "CUS-002", dogId: "DOG-003", testType: "TT-001", kitId: "KIT-1D5A38", status: "results_ready", orderDate: "2025-11-18", outboundTracking: "794644790461", outboundCarrier: "FedEx", returnTracking: "794644792170", returnCarrier: "FedEx", kitDeliveredDate: "2025-11-21", qrRegisteredDate: "2025-11-22", sampleMailedDate: "2025-11-23", sampleReceivedDate: "2025-11-26", processingStartDate: "2025-11-26", resultsReadyDate: "2025-12-08", price: 175.00 },
  { id: "ORD-1005", customerId: "CUS-002", dogId: "DOG-003", testType: "TT-003", kitId: "KIT-6E8B42", status: "sample_mailed", orderDate: "2026-02-03", outboundTracking: "794644790577", outboundCarrier: "FedEx", returnTracking: "794644792286", returnCarrier: "FedEx", kitDeliveredDate: "2026-02-06", qrRegisteredDate: "2026-02-07", sampleMailedDate: "2026-02-10", sampleReceivedDate: null, processingStartDate: null, resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1006", customerId: "CUS-003", dogId: "DOG-004", testType: "TT-004", kitId: "KIT-9F3C15", status: "results_ready", orderDate: "2025-10-22", outboundTracking: "794644790683", outboundCarrier: "FedEx", returnTracking: "794644792392", returnCarrier: "FedEx", kitDeliveredDate: "2025-10-25", qrRegisteredDate: "2025-10-26", sampleMailedDate: "2025-10-27", sampleReceivedDate: "2025-10-30", processingStartDate: "2025-10-30", resultsReadyDate: "2025-11-10", price: 399.00 },
  { id: "ORD-1007", customerId: "CUS-003", dogId: "DOG-004", testType: "TT-002", kitId: "KIT-2G7D89", status: "results_ready", orderDate: "2026-01-10", outboundTracking: "794644790799", outboundCarrier: "FedEx", returnTracking: "794644792508", returnCarrier: "FedEx", kitDeliveredDate: "2026-01-13", qrRegisteredDate: "2026-01-13", sampleMailedDate: "2026-01-14", sampleReceivedDate: "2026-01-17", processingStartDate: "2026-01-17", resultsReadyDate: "2026-01-28", price: 175.00 },
  { id: "ORD-1008", customerId: "CUS-003", dogId: "DOG-005", testType: "TT-001", kitId: "KIT-5H1E56", status: "sample_received", orderDate: "2026-02-01", outboundTracking: "794644790905", outboundCarrier: "FedEx", returnTracking: "794644792614", returnCarrier: "FedEx", kitDeliveredDate: "2026-02-04", qrRegisteredDate: "2026-02-05", sampleMailedDate: "2026-02-06", sampleReceivedDate: "2026-02-10", processingStartDate: null, resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1009", customerId: "CUS-003", dogId: "DOG-005", testType: "TT-003", kitId: "KIT-8I4F23", status: "qr_registered", orderDate: "2026-02-05", outboundTracking: "794644791011", outboundCarrier: "FedEx", returnTracking: null, returnCarrier: null, kitDeliveredDate: "2026-02-08", qrRegisteredDate: "2026-02-10", sampleMailedDate: null, sampleReceivedDate: null, processingStartDate: null, resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1010", customerId: "CUS-004", dogId: "DOG-006", testType: "TT-001", kitId: "KIT-3J6G78", status: "kit_delivered", orderDate: "2026-02-07", outboundTracking: "794644791127", outboundCarrier: "FedEx", returnTracking: null, returnCarrier: null, kitDeliveredDate: "2026-02-10", qrRegisteredDate: null, sampleMailedDate: null, sampleReceivedDate: null, processingStartDate: null, resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1011", customerId: "CUS-005", dogId: "DOG-007", testType: "TT-002", kitId: "KIT-7K9H45", status: "results_ready", orderDate: "2025-12-15", outboundTracking: "794644791233", outboundCarrier: "FedEx", returnTracking: "794644792720", returnCarrier: "FedEx", kitDeliveredDate: "2025-12-18", qrRegisteredDate: "2025-12-19", sampleMailedDate: "2025-12-20", sampleReceivedDate: "2025-12-23", processingStartDate: "2025-12-23", resultsReadyDate: "2026-01-04", price: 175.00 },
  { id: "ORD-1012", customerId: "CUS-005", dogId: "DOG-007", testType: "TT-001", kitId: "KIT-1L2I90", status: "results_ready", orderDate: "2025-09-10", outboundTracking: "794644791349", outboundCarrier: "FedEx", returnTracking: "794644792836", returnCarrier: "FedEx", kitDeliveredDate: "2025-09-13", qrRegisteredDate: "2025-09-14", sampleMailedDate: "2025-09-15", sampleReceivedDate: "2025-09-18", processingStartDate: "2025-09-18", resultsReadyDate: "2025-09-30", price: 175.00 },
  { id: "ORD-1013", customerId: "CUS-005", dogId: "DOG-008", testType: "TT-004", kitId: "KIT-4M5J12", status: "processing", orderDate: "2026-01-28", outboundTracking: "794644791455", outboundCarrier: "FedEx", returnTracking: "794644792942", returnCarrier: "FedEx", kitDeliveredDate: "2026-01-31", qrRegisteredDate: "2026-02-01", sampleMailedDate: "2026-02-02", sampleReceivedDate: "2026-02-05", processingStartDate: "2026-02-05", resultsReadyDate: null, price: 399.00 },
  { id: "ORD-1014", customerId: "CUS-005", dogId: "DOG-008", testType: "TT-003", kitId: "KIT-6N8K34", status: "results_ready", orderDate: "2025-11-05", outboundTracking: "794644791561", outboundCarrier: "FedEx", returnTracking: "794644793058", returnCarrier: "FedEx", kitDeliveredDate: "2025-11-08", qrRegisteredDate: "2025-11-09", sampleMailedDate: "2025-11-10", sampleReceivedDate: "2025-11-13", processingStartDate: "2025-11-13", resultsReadyDate: "2025-11-25", price: 175.00 },
  { id: "ORD-1015", customerId: "CUS-006", dogId: "DOG-009", testType: "TT-002", kitId: "KIT-9O1L56", status: "kit_shipped", orderDate: "2026-02-10", outboundTracking: "794644791677", outboundCarrier: "FedEx", returnTracking: null, returnCarrier: null, kitDeliveredDate: null, qrRegisteredDate: null, sampleMailedDate: null, sampleReceivedDate: null, processingStartDate: null, resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1016", customerId: "CUS-007", dogId: "DOG-010", testType: "TT-001", kitId: "KIT-2P4M78", status: "results_ready", orderDate: "2025-10-15", outboundTracking: "794644791783", outboundCarrier: "FedEx", returnTracking: "794644793164", returnCarrier: "FedEx", kitDeliveredDate: "2025-10-18", qrRegisteredDate: "2025-10-19", sampleMailedDate: "2025-10-20", sampleReceivedDate: "2025-10-23", processingStartDate: "2025-10-23", resultsReadyDate: "2025-11-04", price: 175.00 },
  { id: "ORD-1017", customerId: "CUS-007", dogId: "DOG-010", testType: "TT-004", kitId: "KIT-5Q7N90", status: "results_ready", orderDate: "2026-01-02", outboundTracking: "794644791899", outboundCarrier: "FedEx", returnTracking: "794644793270", returnCarrier: "FedEx", kitDeliveredDate: "2026-01-05", qrRegisteredDate: "2026-01-06", sampleMailedDate: "2026-01-07", sampleReceivedDate: "2026-01-10", processingStartDate: "2026-01-10", resultsReadyDate: "2026-01-21", price: 399.00 },
  { id: "ORD-1018", customerId: "CUS-007", dogId: "DOG-010", testType: "TT-003", kitId: "KIT-8R0O12", status: "ordered", orderDate: "2026-02-11", outboundTracking: null, outboundCarrier: null, returnTracking: null, returnCarrier: null, kitDeliveredDate: null, qrRegisteredDate: null, sampleMailedDate: null, sampleReceivedDate: null, processingStartDate: null, resultsReadyDate: null, price: 175.00 },
  { id: "ORD-1019", customerId: "CUS-008", dogId: "DOG-011", testType: "TT-001", kitId: "KIT-3S5P34", status: "results_ready", orderDate: "2025-11-28", outboundTracking: "794644792005", outboundCarrier: "FedEx", returnTracking: "794644793386", returnCarrier: "FedEx", kitDeliveredDate: "2025-12-01", qrRegisteredDate: "2025-12-02", sampleMailedDate: "2025-12-03", sampleReceivedDate: "2025-12-06", processingStartDate: "2025-12-06", resultsReadyDate: "2025-12-18", price: 175.00 },
  { id: "ORD-1020", customerId: "CUS-008", dogId: "DOG-011", testType: "TT-003", kitId: "KIT-6T8Q56", status: "sample_mailed", orderDate: "2026-02-04", outboundTracking: "794644792111", outboundCarrier: "FedEx", returnTracking: "794644793492", returnCarrier: "FedEx", kitDeliveredDate: "2026-02-07", qrRegisteredDate: "2026-02-08", sampleMailedDate: "2026-02-09", sampleReceivedDate: null, processingStartDate: null, resultsReadyDate: null, price: 175.00 },
];

// ─── Mock Payment Data ──────────────────────────────────────────────────────

const PAYMENT_DATA = {
  "ORD-1001": { transactionId: "TXN-20251201-8A3F", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "4242", paymentDate: "2025-12-01", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1002": { transactionId: "TXN-20260105-7B2E", paymentMethod: "credit_card", cardType: "Mastercard", cardLast4: "5555", paymentDate: "2026-01-05", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1003": { transactionId: "TXN-20260201-4C9D", paymentMethod: "credit_card", cardType: "Amex", cardLast4: "3456", paymentDate: "2026-02-01", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1004": { transactionId: "TXN-20251118-1D5A", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "4242", paymentDate: "2025-11-18", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1005": { transactionId: "TXN-20260203-6E8B", paymentMethod: "credit_card", cardType: "Mastercard", cardLast4: "8901", paymentDate: "2026-02-03", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1006": { transactionId: "TXN-20251022-9F3C", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "7777", paymentDate: "2025-10-22", paymentStatus: "completed", subtotal: 399.00, taxRate: 0.08, taxAmount: 31.92, total: 430.92, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1007": { transactionId: "TXN-20260110-2G7D", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "7777", paymentDate: "2026-01-10", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1008": { transactionId: "TXN-20260201-5H1E", paymentMethod: "credit_card", cardType: "Amex", cardLast4: "2020", paymentDate: "2026-02-01", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1009": { transactionId: "TXN-20260205-8I4F", paymentMethod: "credit_card", cardType: "Amex", cardLast4: "2020", paymentDate: "2026-02-05", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1010": { transactionId: "TXN-20260207-3J6G", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "1234", paymentDate: "2026-02-07", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1011": { transactionId: "TXN-20251215-7K9H", paymentMethod: "credit_card", cardType: "Mastercard", cardLast4: "6543", paymentDate: "2025-12-15", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1012": { transactionId: "TXN-20250910-1L2I", paymentMethod: "credit_card", cardType: "Mastercard", cardLast4: "6543", paymentDate: "2025-09-10", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1013": { transactionId: "TXN-20260128-4M5J", paymentMethod: "credit_card", cardType: "Mastercard", cardLast4: "6543", paymentDate: "2026-01-28", paymentStatus: "completed", subtotal: 399.00, taxRate: 0.08, taxAmount: 31.92, total: 430.92, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1014": { transactionId: "TXN-20251105-6N8K", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "9999", paymentDate: "2025-11-05", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1015": { transactionId: "TXN-20260210-9O1L", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "3210", paymentDate: "2026-02-10", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1016": { transactionId: "TXN-20251015-2P4M", paymentMethod: "credit_card", cardType: "Amex", cardLast4: "8080", paymentDate: "2025-10-15", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1017": { transactionId: "TXN-20260102-5Q7N", paymentMethod: "credit_card", cardType: "Amex", cardLast4: "8080", paymentDate: "2026-01-02", paymentStatus: "completed", subtotal: 399.00, taxRate: 0.08, taxAmount: 31.92, total: 430.92, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1018": { transactionId: "TXN-20260211-8R0O", paymentMethod: "credit_card", cardType: "Amex", cardLast4: "8080", paymentDate: "2026-02-11", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1019": { transactionId: "TXN-20251128-3S5P", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "5050", paymentDate: "2025-11-28", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
  "ORD-1020": { transactionId: "TXN-20260204-6T8Q", paymentMethod: "credit_card", cardType: "Visa", cardLast4: "5050", paymentDate: "2026-02-04", paymentStatus: "completed", subtotal: 175.00, taxRate: 0.08, taxAmount: 14.00, total: 189.00, refundStatus: null, refundDate: null, refundAmount: null },
};

const getPaymentData = (orderId) => PAYMENT_DATA[orderId] || {
  transactionId: "N/A", paymentMethod: "N/A", cardType: "N/A", cardLast4: "0000",
  paymentDate: "N/A", paymentStatus: "pending", subtotal: 0, taxRate: 0.08,
  taxAmount: 0, total: 0, refundStatus: null, refundDate: null, refundAmount: null
};

const labResults = [
  { id: "RES-001", orderId: "ORD-1001", dogId: "DOG-001", dogName: "Bella", testType: "Fecal Health Panel", date: "2025-12-20", status: "Normal", summary: "No parasites or pathogens detected, healthy gut flora", results: [
    { marker: "Giardia (PCR)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Roundworm (Toxocara)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Hookworm (Ancylostoma)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Clostridium perfringens", value: "Normal Range", category: "Gut Bacteria", status: "Normal" },
    { marker: "E. coli (Pathogenic)", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
    { marker: "Campylobacter", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
  ]},
  { id: "RES-002", orderId: "ORD-1002", dogId: "DOG-001", dogName: "Bella", testType: "Oral Health Panel", date: "2026-01-22", status: "Flags", summary: "Early periodontal bacteria detected, dental cleaning recommended", results: [
    { marker: "Porphyromonas gulae", value: "Elevated", category: "Periodontal Bacteria", status: "Flag" },
    { marker: "Tannerella forsythia", value: "Normal Range", category: "Periodontal Bacteria", status: "Normal" },
    { marker: "Treponema denticola", value: "Elevated", category: "Periodontal Bacteria", status: "Flag" },
    { marker: "Oral Squamous Cell Markers", value: "Not Detected", category: "Oral Cancer Screen", status: "Normal" },
    { marker: "Melanoma Biomarkers", value: "Not Detected", category: "Oral Cancer Screen", status: "Normal" },
    { marker: "Overall Periodontal Risk", value: "Moderate", category: "Risk Assessment", status: "Flag" },
  ]},
  { id: "RES-003", orderId: "ORD-1004", dogId: "DOG-003", dogName: "Max", testType: "Fecal Health Panel", date: "2025-12-08", status: "Critical", summary: "Giardia detected, treatment recommended", results: [
    { marker: "Giardia (PCR)", value: "Detected", category: "Parasites", status: "Critical" },
    { marker: "Roundworm (Toxocara)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Hookworm (Ancylostoma)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Clostridium perfringens", value: "Elevated", category: "Gut Bacteria", status: "Flag" },
    { marker: "E. coli (Pathogenic)", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
    { marker: "Salmonella", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
  ]},
  { id: "RES-004", orderId: "ORD-1006", dogId: "DOG-004", dogName: "Luna", testType: "The Collection Kit", date: "2025-11-10", status: "Flags", summary: "Baseline complete — mild respiratory flag, fecal and oral clear", results: [
    { marker: "Giardia (PCR)", value: "Not Detected", category: "Fecal Panel", status: "Normal" },
    { marker: "Hookworm (Ancylostoma)", value: "Not Detected", category: "Fecal Panel", status: "Normal" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Fecal Panel", status: "Normal" },
    { marker: "Porphyromonas gulae", value: "Normal Range", category: "Oral Panel", status: "Normal" },
    { marker: "Oral Squamous Cell Markers", value: "Not Detected", category: "Oral Panel", status: "Normal" },
    { marker: "Bordetella bronchiseptica", value: "Detected (Low)", category: "Respiratory Panel", status: "Flag" },
    { marker: "Canine Influenza (H3N2)", value: "Not Detected", category: "Respiratory Panel", status: "Normal" },
    { marker: "Mycoplasma cynos", value: "Not Detected", category: "Respiratory Panel", status: "Normal" },
  ]},
  { id: "RES-005", orderId: "ORD-1007", dogId: "DOG-004", dogName: "Luna", testType: "Oral Health Panel", date: "2026-01-28", status: "Normal", summary: "Healthy oral microbiome, no cancer markers detected", results: [
    { marker: "Porphyromonas gulae", value: "Normal Range", category: "Periodontal Bacteria", status: "Normal" },
    { marker: "Tannerella forsythia", value: "Normal Range", category: "Periodontal Bacteria", status: "Normal" },
    { marker: "Treponema denticola", value: "Normal Range", category: "Periodontal Bacteria", status: "Normal" },
    { marker: "Oral Squamous Cell Markers", value: "Not Detected", category: "Oral Cancer Screen", status: "Normal" },
    { marker: "Melanoma Biomarkers", value: "Not Detected", category: "Oral Cancer Screen", status: "Normal" },
    { marker: "Overall Periodontal Risk", value: "Low", category: "Risk Assessment", status: "Normal" },
  ]},
  { id: "RES-006", orderId: "ORD-1011", dogId: "DOG-007", dogName: "Duke", testType: "Oral Health Panel", date: "2026-01-04", status: "Critical", summary: "Severe periodontal bacteria, oral cancer screening clear", results: [
    { marker: "Porphyromonas gulae", value: "High", category: "Periodontal Bacteria", status: "Critical" },
    { marker: "Tannerella forsythia", value: "Elevated", category: "Periodontal Bacteria", status: "Flag" },
    { marker: "Treponema denticola", value: "High", category: "Periodontal Bacteria", status: "Critical" },
    { marker: "Fusobacterium nucleatum", value: "Elevated", category: "Periodontal Bacteria", status: "Flag" },
    { marker: "Oral Squamous Cell Markers", value: "Not Detected", category: "Oral Cancer Screen", status: "Normal" },
    { marker: "Overall Periodontal Risk", value: "High", category: "Risk Assessment", status: "Critical" },
  ]},
  { id: "RES-007", orderId: "ORD-1012", dogId: "DOG-007", dogName: "Duke", testType: "Fecal Health Panel", date: "2025-09-30", status: "Normal", summary: "No parasites detected, normal gut bacteria levels", results: [
    { marker: "Giardia (PCR)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Roundworm (Toxocara)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Whipworm (Trichuris)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Clostridium perfringens", value: "Normal Range", category: "Gut Bacteria", status: "Normal" },
    { marker: "Campylobacter", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
  ]},
  { id: "RES-008", orderId: "ORD-1014", dogId: "DOG-008", dogName: "Daisy", testType: "Respiratory Health Panel", date: "2025-11-25", status: "Flags", summary: "Bordetella detected, consistent with kennel cough exposure", results: [
    { marker: "Bordetella bronchiseptica", value: "Detected", category: "Bacterial Infections", status: "Flag" },
    { marker: "Streptococcus zooepidemicus", value: "Not Detected", category: "Bacterial Infections", status: "Normal" },
    { marker: "Canine Influenza (H3N2)", value: "Not Detected", category: "Viral Infections", status: "Normal" },
    { marker: "Canine Parainfluenza", value: "Not Detected", category: "Viral Infections", status: "Normal" },
    { marker: "Canine Distemper Virus", value: "Not Detected", category: "Viral Infections", status: "Normal" },
    { marker: "Mycoplasma cynos", value: "Detected (Low)", category: "Bacterial Infections", status: "Flag" },
    { marker: "Immune Response Markers", value: "Mildly Elevated", category: "Immune System", status: "Flag" },
  ]},
  { id: "RES-009", orderId: "ORD-1016", dogId: "DOG-010", dogName: "Buddy", testType: "Fecal Health Panel", date: "2025-11-04", status: "Flags", summary: "Hookworm detected at low levels, deworming advised", results: [
    { marker: "Giardia (PCR)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Roundworm (Toxocara)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Hookworm (Ancylostoma)", value: "Detected (Low)", category: "Parasites", status: "Flag" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Clostridium perfringens", value: "Normal Range", category: "Gut Bacteria", status: "Normal" },
    { marker: "E. coli (Pathogenic)", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
  ]},
  { id: "RES-010", orderId: "ORD-1017", dogId: "DOG-010", dogName: "Buddy", testType: "The Collection Kit", date: "2026-01-21", status: "Flags", summary: "Baseline complete — elevated oral bacteria, fecal and respiratory clear", results: [
    { marker: "Giardia (PCR)", value: "Not Detected", category: "Fecal Panel", status: "Normal" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Fecal Panel", status: "Normal" },
    { marker: "Clostridium perfringens", value: "Normal Range", category: "Fecal Panel", status: "Normal" },
    { marker: "Porphyromonas gulae", value: "Elevated", category: "Oral Panel", status: "Flag" },
    { marker: "Treponema denticola", value: "Elevated", category: "Oral Panel", status: "Flag" },
    { marker: "Oral Squamous Cell Markers", value: "Not Detected", category: "Oral Panel", status: "Normal" },
    { marker: "Bordetella bronchiseptica", value: "Not Detected", category: "Respiratory Panel", status: "Normal" },
    { marker: "Canine Influenza (H3N2)", value: "Not Detected", category: "Respiratory Panel", status: "Normal" },
  ]},
  { id: "RES-011", orderId: "ORD-1019", dogId: "DOG-011", dogName: "Zeus", testType: "Fecal Health Panel", date: "2025-12-18", status: "Normal", summary: "Clean fecal panel, no parasites or pathogenic bacteria", results: [
    { marker: "Giardia (PCR)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Roundworm (Toxocara)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Hookworm (Ancylostoma)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Whipworm (Trichuris)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Heartworm (Dirofilaria)", value: "Not Detected", category: "Parasites", status: "Normal" },
    { marker: "Clostridium perfringens", value: "Normal Range", category: "Gut Bacteria", status: "Normal" },
    { marker: "E. coli (Pathogenic)", value: "Not Detected", category: "Gut Bacteria", status: "Normal" },
  ]},
];

const employees = [
  { id: "EMP-001", name: "Angelo P.", role: "Admin", initials: "AP", color: "bg-indigo-600" },
  { id: "EMP-002", name: "Maria Santos", role: "Lab Tech", initials: "MS", color: "bg-emerald-600" },
  { id: "EMP-003", name: "Kevin Wu", role: "Customer Support", initials: "KW", color: "bg-amber-600" },
  { id: "EMP-004", name: "Jasmine Lee", role: "Lab Manager", initials: "JL", color: "bg-rose-600" },
  { id: "EMP-005", name: "Derek Hall", role: "Shipping Coord.", initials: "DH", color: "bg-sky-600" },
];

const initialActivityLogs = {
  "ORD-1001": [
    { id: "ACT-001", orderId: "ORD-1001", employeeId: "EMP-005", type: "view", timestamp: "2025-12-01T09:15:00", note: null },
    { id: "ACT-002", orderId: "ORD-1001", employeeId: "EMP-005", type: "note", timestamp: "2025-12-01T09:17:00", note: "Kit packed and ready for FedEx pickup this afternoon." },
    { id: "ACT-003", orderId: "ORD-1001", employeeId: "EMP-003", type: "view", timestamp: "2025-12-05T14:22:00", note: null },
    { id: "ACT-004", orderId: "ORD-1001", employeeId: "EMP-003", type: "note", timestamp: "2025-12-05T14:25:00", note: "Customer called to confirm QR registration went through. All good." },
    { id: "ACT-005", orderId: "ORD-1001", employeeId: "EMP-002", type: "view", timestamp: "2025-12-09T08:30:00", note: null },
    { id: "ACT-006", orderId: "ORD-1001", employeeId: "EMP-002", type: "note", timestamp: "2025-12-09T08:35:00", note: "Sample received in good condition. Starting PCR processing." },
    { id: "ACT-007", orderId: "ORD-1001", employeeId: "EMP-004", type: "view", timestamp: "2025-12-20T11:00:00", note: null },
    { id: "ACT-008", orderId: "ORD-1001", employeeId: "EMP-004", type: "note", timestamp: "2025-12-20T11:05:00", note: "Results QA reviewed and approved. All clear — no parasites detected." },
  ],
  "ORD-1002": [
    { id: "ACT-009", orderId: "ORD-1002", employeeId: "EMP-005", type: "view", timestamp: "2026-01-05T10:00:00", note: null },
    { id: "ACT-010", orderId: "ORD-1002", employeeId: "EMP-002", type: "note", timestamp: "2026-01-12T09:10:00", note: "Oral swab sample slightly dry but still viable for PCR. Proceeding." },
    { id: "ACT-011", orderId: "ORD-1002", employeeId: "EMP-004", type: "note", timestamp: "2026-01-22T16:30:00", note: "Flagged elevated periodontal bacteria. Recommend dental cleaning for Bella." },
  ],
  "ORD-1003": [
    { id: "ACT-012", orderId: "ORD-1003", employeeId: "EMP-005", type: "note", timestamp: "2026-02-01T11:20:00", note: "Shipped respiratory kit to Austin address." },
    { id: "ACT-013", orderId: "ORD-1003", employeeId: "EMP-002", type: "view", timestamp: "2026-02-08T08:45:00", note: null },
    { id: "ACT-014", orderId: "ORD-1003", employeeId: "EMP-002", type: "note", timestamp: "2026-02-08T08:50:00", note: "Nasal swab sample received. PCR batch #2026-02A queued." },
  ],
  "ORD-1004": [
    { id: "ACT-015", orderId: "ORD-1004", employeeId: "EMP-003", type: "note", timestamp: "2025-11-22T13:15:00", note: "Customer asked about turnaround time. Told them 24-48 hrs from sample receipt." },
    { id: "ACT-016", orderId: "ORD-1004", employeeId: "EMP-004", type: "note", timestamp: "2025-12-08T10:30:00", note: "CRITICAL: Giardia detected in Max's fecal sample. Flagged for vet follow-up recommendation." },
  ],
  "ORD-1005": [
    { id: "ACT-017", orderId: "ORD-1005", employeeId: "EMP-005", type: "view", timestamp: "2026-02-03T09:00:00", note: null },
    { id: "ACT-018", orderId: "ORD-1005", employeeId: "EMP-003", type: "note", timestamp: "2026-02-10T15:45:00", note: "Sample mailed, awaiting lab receipt. Customer tracking shows in transit." },
  ],
  "ORD-1006": [
    { id: "ACT-019", orderId: "ORD-1006", employeeId: "EMP-005", type: "note", timestamp: "2025-10-22T14:00:00", note: "Collection Kit (3-panel) shipped. Included all 3 swab types + fecal container." },
    { id: "ACT-020", orderId: "ORD-1006", employeeId: "EMP-002", type: "note", timestamp: "2025-10-30T09:20:00", note: "All 3 samples received. Running fecal, oral, and respiratory panels in parallel." },
    { id: "ACT-021", orderId: "ORD-1006", employeeId: "EMP-004", type: "note", timestamp: "2025-11-10T13:00:00", note: "Mild Bordetella flag on respiratory. Fecal and oral panels clean. Results approved." },
  ],
  "ORD-1010": [
    { id: "ACT-022", orderId: "ORD-1010", employeeId: "EMP-005", type: "note", timestamp: "2026-02-07T08:30:00", note: "Kit shipped to Portland." },
    { id: "ACT-023", orderId: "ORD-1010", employeeId: "EMP-005", type: "view", timestamp: "2026-02-10T16:00:00", note: null },
    { id: "ACT-024", orderId: "ORD-1010", employeeId: "EMP-005", type: "note", timestamp: "2026-02-10T16:02:00", note: "FedEx confirms delivered. Waiting for customer to scan QR." },
  ],
  "ORD-1011": [
    { id: "ACT-025", orderId: "ORD-1011", employeeId: "EMP-002", type: "note", timestamp: "2025-12-23T10:00:00", note: "Oral swab sample in excellent condition." },
    { id: "ACT-026", orderId: "ORD-1011", employeeId: "EMP-004", type: "note", timestamp: "2026-01-04T09:15:00", note: "CRITICAL findings: Severe periodontal bacteria levels (P. gulae + T. denticola both high). Recommending urgent dental eval for Duke." },
  ],
  "ORD-1015": [
    { id: "ACT-027", orderId: "ORD-1015", employeeId: "EMP-005", type: "note", timestamp: "2026-02-10T11:30:00", note: "Oral Health Panel kit shipped to LA. Est. delivery Feb 13." },
  ],
  "ORD-1018": [
    { id: "ACT-028", orderId: "ORD-1018", employeeId: "EMP-003", type: "view", timestamp: "2026-02-11T09:00:00", note: null },
    { id: "ACT-029", orderId: "ORD-1018", employeeId: "EMP-003", type: "note", timestamp: "2026-02-11T09:05:00", note: "New order placed by Rachel Green (repeat customer, 3rd order). Kit pending shipment." },
  ],
  "ORD-1020": [
    { id: "ACT-030", orderId: "ORD-1020", employeeId: "EMP-002", type: "view", timestamp: "2026-02-09T14:00:00", note: null },
    { id: "ACT-031", orderId: "ORD-1020", employeeId: "EMP-003", type: "note", timestamp: "2026-02-10T10:30:00", note: "Carlos confirmed sample was mailed. Return tracking active." },
  ],
};

const monthlyOrders = [
  { month: "Sep", orders: 18, revenue: 3547 },
  { month: "Oct", orders: 24, revenue: 4899 },
  { month: "Nov", orders: 31, revenue: 6272 },
  { month: "Dec", orders: 22, revenue: 4373 },
  { month: "Jan", orders: 35, revenue: 7224 },
  { month: "Feb", orders: 12, revenue: 2449 },
];

const testTypeBreakdown = [
  { name: "Fecal Health", value: 7, color: "#6366f1" },
  { name: "Respiratory", value: 6, color: "#a78bfa" },
  { name: "Oral Health", value: 4, color: "#c084fc" },
  { name: "Collection Kit", value: 3, color: "#e879f9" },
];

// ─── Utility Components ──────────────────────────────────────────────────────

const StatusBadge = ({ status, type = "result" }) => {
  const resultStyles = {
    Normal: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    Flags: "bg-amber-50 text-amber-700 border border-amber-200",
    Flag: "bg-amber-50 text-amber-700 border border-amber-200",
    Critical: "bg-red-50 text-red-700 border border-red-200",
  };
  const pipelineStyles = {
    ordered: "bg-gray-100 text-gray-700 border border-gray-200",
    kit_shipped: "bg-blue-50 text-blue-700 border border-blue-200",
    kit_delivered: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    qr_registered: "bg-violet-50 text-violet-700 border border-violet-200",
    sample_mailed: "bg-purple-50 text-purple-700 border border-purple-200",
    sample_received: "bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200",
    processing: "bg-amber-50 text-amber-700 border border-amber-200",
    results_ready: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  };
  const pipelineLabels = {
    ordered: "Ordered",
    kit_shipped: "Kit Shipped",
    kit_delivered: "Kit Delivered",
    qr_registered: "QR Registered",
    sample_mailed: "Sample Mailed",
    sample_received: "Sample Received",
    processing: "Processing",
    results_ready: "Results Ready",
  };
  const styles = type === "pipeline" ? pipelineStyles : resultStyles;
  const label = type === "pipeline" ? (pipelineLabels[status] || status) : status;
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${styles[status] || "bg-gray-100 text-gray-600 border border-gray-200"}`}>
      {label}
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value, change, changeType, accent, delay = 0 }) => (
  <div className="card-hover bg-white rounded-2xl p-5 border border-gray-100 shadow-sm animate-fadeInUp" style={{ animationDelay: `${delay}s` }}>
    <div className="flex items-start justify-between mb-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accent} shadow-lg`} style={{ boxShadow: `0 4px 14px -3px ${accent.includes('indigo') ? 'rgba(99,102,241,0.4)' : accent.includes('amber') ? 'rgba(245,158,11,0.4)' : accent.includes('violet') ? 'rgba(139,92,246,0.4)' : 'rgba(16,185,129,0.4)'}` }}>
        <Icon size={20} className="text-white" />
      </div>
      {change && (
        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${changeType === "up" ? "text-emerald-700 bg-emerald-50" : "text-red-600 bg-red-50"}`}>
          {changeType === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {change}
        </div>
      )}
    </div>
    <div className="text-2xl font-bold text-gray-900 tracking-tight">{value}</div>
    <div className="text-sm text-gray-500 mt-1">{label}</div>
  </div>
);

const SearchInput = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
    <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" />
  </div>
);

const getTestTypeName = (id) => TEST_TYPES.find(t => t.id === id)?.name || id;
const getDogName = (id) => dogs.find(d => d.id === id)?.name || id;
const getCustomerName = (id) => customers.find(c => c.id === id)?.name || id;

// ─── Pipeline Tracker ────────────────────────────────────────────────────────

const PipelineTracker = ({ currentStatus }) => {
  const stageIndex = PIPELINE_STAGES.findIndex(s => s.key === currentStatus);
  return (
    <div className="flex items-center gap-1 w-full overflow-x-auto py-2 custom-scroll">
      {PIPELINE_STAGES.map((stage, i) => {
        const isComplete = i <= stageIndex;
        const isCurrent = i === stageIndex;
        const StageIcon = stage.icon;
        return (
          <div key={stage.key} className="flex items-center flex-shrink-0 animate-fadeInUp" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className={`flex flex-col items-center transition-transform duration-300 ${isCurrent ? "scale-110" : ""}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-500 ${isComplete ? stage.color : "bg-gray-100"}`}
                style={isCurrent ? { animation: 'pulseGlow 2s ease-in-out infinite' } : {}}>
                <StageIcon size={14} className={`transition-colors duration-300 ${isComplete ? "text-white" : "text-gray-400"}`} />
              </div>
              <span className={`text-xs mt-1.5 whitespace-nowrap transition-colors duration-300 ${isCurrent ? "font-bold text-gray-900" : isComplete ? "text-gray-600 font-medium" : "text-gray-400"}`} style={{ fontSize: "10px" }}>
                {stage.label}
              </span>
            </div>
            {i < PIPELINE_STAGES.length - 1 && (
              <div className={`h-0.5 w-4 mx-0.5 mt-[-14px] rounded-full transition-colors duration-500 ${i < stageIndex ? "bg-emerald-400" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── Dashboard Page ──────────────────────────────────────────────────────────

const DashboardPage = ({ setPage, setSelectedOrder, setSelectedResult }) => {
  const pipelineCounts = useMemo(() => {
    const counts = {};
    PIPELINE_STAGES.forEach(s => { counts[s.key] = 0; });
    orders.forEach(o => { counts[o.status]++; });
    return counts;
  }, []);

  const activeOrders = orders.filter(o => o.status !== "results_ready");
  const recentResults = [...labResults].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const totalRevenue = orders.reduce((sum, o) => sum + o.price, 0);

  return (
    <AnimatedPage>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, Angelo. Here's your PetWell overview.</p>
        </div>
        <div className="text-sm text-gray-400 hidden sm:block">Feb 12, 2026</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Total Orders" value={orders.length} change="18%" changeType="up" accent="bg-indigo-500" delay={0.05} />
        <StatCard icon={FlaskConical} label="In Progress" value={activeOrders.length} accent="bg-amber-500" delay={0.1} />
        <StatCard icon={Users} label="Customers" value={customers.length} change="15%" changeType="up" accent="bg-violet-500" delay={0.15} />
        <StatCard icon={FileText} label="Revenue" value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`} change="22%" changeType="up" accent="bg-emerald-500" delay={0.2} />
      </div>

      {/* Pipeline Funnel */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Order Pipeline</h2>
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-3">
          {PIPELINE_STAGES.map((stage, idx) => {
            const StageIcon = stage.icon;
            const count = pipelineCounts[stage.key];
            return (
              <div key={stage.key} className="text-center animate-fadeInUp" style={{ animationDelay: `${0.1 + idx * 0.04}s` }}>
                <div className={`w-12 h-12 rounded-2xl ${stage.color} flex items-center justify-center mx-auto mb-2 transition-transform duration-200 hover:scale-110`}
                  style={{ boxShadow: `0 4px 12px -2px rgba(0,0,0,0.15)` }}>
                  <StageIcon size={20} className="text-white" />
                </div>
                <div className="text-xl font-bold text-gray-900">{count}</div>
                <div className="text-xs text-gray-500 mt-0.5 leading-tight">{stage.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Orders & Revenue</h2>
            <span className="text-xs text-gray-400 font-medium bg-gray-50 px-2.5 py-1 rounded-full">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyOrders}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(1)}k`} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }} formatter={(v, n) => [n === "revenue" ? `$${v.toLocaleString()}` : v, n === "revenue" ? "Revenue" : "Orders"]} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-fadeInUp" style={{ animationDelay: '0.25s' }}>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Tests by Type</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={testTypeBreakdown} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={68} strokeWidth={0}>
                {testTypeBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2">
            {testTypeBreakdown.map(s => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                <span className="text-gray-600">{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Active Orders</h2>
            <button onClick={() => setPage("orders")} className="text-indigo-600 text-sm font-semibold hover:text-indigo-700 transition-colors">View all</button>
          </div>
          <div className="space-y-2">
            {activeOrders.slice(0, 5).map((order, idx) => (
              <div key={order.id} onClick={() => { setSelectedOrder(order.id); setPage("orderDetail"); }}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 cursor-pointer transition-all duration-200 group hover:shadow-sm animate-fadeInUp"
                style={{ animationDelay: `${0.35 + idx * 0.04}s` }}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-200 transition-colors">
                    <Package size={18} className="text-indigo-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 text-sm truncate">{order.id} · {getDogName(order.dogId)}</div>
                    <div className="text-xs text-gray-500 truncate">{getTestTypeName(order.testType)} · Kit {order.kitId}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <span className="hidden sm:inline"><StatusBadge status={order.status} type="pipeline" /></span>
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-fadeInUp" style={{ animationDelay: '0.35s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Recent Results</h2>
            <button onClick={() => setPage("results")} className="text-indigo-600 text-sm font-semibold hover:text-indigo-700 transition-colors">View all</button>
          </div>
          <div className="space-y-2">
            {recentResults.map((result, idx) => (
              <div key={result.id} onClick={() => { setSelectedResult(result.id); setPage("resultDetail"); }}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 cursor-pointer transition-all duration-200 group hover:shadow-sm animate-fadeInUp"
                style={{ animationDelay: `${0.4 + idx * 0.04}s` }}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${result.status === "Critical" ? "bg-red-100 group-hover:bg-red-200" : result.status === "Flags" ? "bg-amber-100 group-hover:bg-amber-200" : "bg-emerald-100 group-hover:bg-emerald-200"}`}>
                    <Microscope size={18} className={result.status === "Critical" ? "text-red-600" : result.status === "Flags" ? "text-amber-600" : "text-emerald-600"} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 text-sm truncate">{result.testType}</div>
                    <div className="text-xs text-gray-500 truncate">{result.dogName} · {result.date}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <StatusBadge status={result.status} />
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </AnimatedPage>
  );
};

// ─── Orders Page ─────────────────────────────────────────────────────────────

const OrdersPage = ({ setPage, setSelectedOrder }) => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const sorted = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
  const filtered = sorted.filter(o => {
    const matchSearch = o.id.toLowerCase().includes(search.toLowerCase()) || o.kitId.toLowerCase().includes(search.toLowerCase()) || getDogName(o.dogId).toLowerCase().includes(search.toLowerCase()) || getCustomerName(o.customerId).toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <AnimatedPage>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Orders</h1>
          <p className="text-gray-500 text-sm mt-1">{orders.length} total orders</p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3">
        <div className="w-full sm:w-72"><SearchInput value={search} onChange={setSearch} placeholder="Search orders, kits, dogs..." /></div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow">
          <option value="All">All Stages</option>
          {PIPELINE_STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>

      {/* Mobile card view */}
      <div className="block md:hidden space-y-3">
        {filtered.map((order, idx) => (
          <div key={order.id} onClick={() => { setSelectedOrder(order.id); setPage("orderDetail"); }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 cursor-pointer card-hover animate-fadeInUp" style={{ animationDelay: `${idx * 0.03}s` }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-gray-900">{order.id}</span>
              <StatusBadge status={order.status} type="pipeline" />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <span className="font-mono text-indigo-600">{order.kitId}</span>
              <span>·</span>
              <span>{order.orderDate}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">{getCustomerName(order.customerId)} · {getDogName(order.dogId)}</span>
              <ChevronRight size={16} className="text-gray-300" />
            </div>
            <div className="text-xs text-gray-500 mt-1">{getTestTypeName(order.testType)}</div>
          </div>
        ))}
      </div>

      {/* Desktop table view */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hidden md:block">
        <div className="overflow-x-auto custom-scroll">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kit ID</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dog</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Test</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.id} onClick={() => { setSelectedOrder(order.id); setPage("orderDetail"); }} className="border-b border-gray-50 row-hover cursor-pointer">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">{order.id}</td>
                  <td className="px-5 py-4 text-sm font-mono text-indigo-600">{order.kitId}</td>
                  <td className="px-5 py-4 text-sm text-gray-700">{getCustomerName(order.customerId)}</td>
                  <td className="px-5 py-4 text-sm text-gray-700">{getDogName(order.dogId)}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{getTestTypeName(order.testType)}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{order.orderDate}</td>
                  <td className="px-5 py-4"><StatusBadge status={order.status} type="pipeline" /></td>
                  <td className="px-5 py-4 text-right"><ChevronRight size={16} className="text-gray-300" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    </AnimatedPage>
  );
};

// ─── Refund Modal ────────────────────────────────────────────────────────────

const RefundModal = ({ isOpen, order, paymentData, onConfirm, onCancel }) => {
  const [refundNote, setRefundNote] = useState("");
  if (!isOpen || !order || !paymentData) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 mobile-overlay p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-scaleIn border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <RefreshCw size={18} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Refund Order</h2>
              <p className="text-xs text-gray-500 mt-0.5">This action cannot be easily undone</p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-xl p-4 space-y-2.5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Order</span>
              <span className="font-mono font-bold text-gray-900">{order.id}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-medium text-gray-900">{paymentData.cardType} ···· {paymentData.cardLast4}</span>
            </div>
            <div className="h-px bg-gray-200" />
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-700">Refund Amount</span>
              <span className="text-lg font-bold text-red-600">${paymentData.total.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">The customer will receive a full refund to their original payment method. This typically takes 5–7 business days to process.</p>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Reason for refund (optional)</label>
            <input type="text" value={refundNote} onChange={(e) => setRefundNote(e.target.value)}
              placeholder="e.g., Customer request, duplicate order..."
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white transition" />
          </div>
        </div>
        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
          <button onClick={onCancel}
            className="px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
            Cancel
          </button>
          <button onClick={() => { onConfirm(refundNote); setRefundNote(""); }}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm">
            Confirm Refund
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Receipt & Payment Section ───────────────────────────────────────────────

const ReceiptAndPaymentSection = ({ order, paymentData, onRefundClick }) => {
  const testType = TEST_TYPES.find(t => t.id === order.testType);
  const receiptNumber = `REC-${order.id.split('-')[1]}`;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center gap-2 mb-5">
        <Receipt size={18} className="text-indigo-600" />
        <h2 className="text-base font-bold text-gray-900">Order Receipt & Payment</h2>
      </div>

      {/* Receipt Header */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5 pb-5 border-b border-gray-100">
        <div>
          <div className="text-xs text-gray-400">Receipt No.</div>
          <div className="text-sm font-mono font-bold text-indigo-600">{receiptNumber}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400">Order Date</div>
          <div className="text-sm font-medium text-gray-900">{order.orderDate}</div>
        </div>
        <div>
          <div className="text-xs text-gray-400">Payment Date</div>
          <div className="text-sm font-medium text-gray-900">{paymentData.paymentDate}</div>
        </div>
      </div>

      {/* Line Items */}
      <div className="mb-5 pb-5 border-b border-gray-100">
        <div className="hidden sm:grid grid-cols-12 gap-2 mb-3 pb-2 border-b border-gray-50">
          <div className="col-span-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Item</div>
          <div className="col-span-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Sample Type</div>
          <div className="col-span-3 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Price</div>
        </div>
        <div className="sm:grid grid-cols-12 gap-2 items-center">
          <div className="col-span-5 text-sm font-medium text-gray-900 mb-1 sm:mb-0">{testType?.name || "Unknown Test"}</div>
          <div className="col-span-4 text-sm text-gray-500 mb-1 sm:mb-0">{testType?.sampleType || "—"}</div>
          <div className="col-span-3 text-sm font-semibold text-gray-900 text-right">${paymentData.subtotal.toFixed(2)}</div>
        </div>
      </div>

      {/* Totals */}
      <div className="mb-5 pb-5 border-b border-gray-100">
        <div className="flex flex-col items-end space-y-2">
          <div className="flex items-center justify-between w-full sm:w-64">
            <span className="text-sm text-gray-500">Subtotal</span>
            <span className="text-sm font-medium text-gray-800">${paymentData.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between w-full sm:w-64">
            <span className="text-sm text-gray-500">Tax ({(paymentData.taxRate * 100).toFixed(0)}%)</span>
            <span className="text-sm font-medium text-gray-800">${paymentData.taxAmount.toFixed(2)}</span>
          </div>
          <div className="h-px bg-gray-200 w-full sm:w-64" />
          <div className="flex items-center justify-between w-full sm:w-64">
            <span className="text-base font-bold text-gray-900">Total</span>
            <span className="text-xl font-bold text-indigo-600">${paymentData.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Payment Method & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
          <div className="flex items-center gap-2 mb-2.5">
            <CreditCard size={16} className="text-blue-600" />
            <span className="text-sm font-bold text-blue-800">Payment Method</span>
          </div>
          <div className="text-sm font-medium text-blue-900">{paymentData.cardType} ending in {paymentData.cardLast4}</div>
          <div className="text-xs text-blue-500 mt-1 font-mono">TXN: {paymentData.transactionId}</div>
        </div>
        <div className={`p-4 rounded-xl border ${paymentData.refundStatus === "refunded" ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"}`}>
          <div className="flex items-center gap-2 mb-2.5">
            {paymentData.refundStatus === "refunded" ? (
              <><RefreshCw size={16} className="text-red-600" /><span className="text-sm font-bold text-red-800">Refunded</span></>
            ) : (
              <><CheckCircle size={16} className="text-emerald-600" /><span className="text-sm font-bold text-emerald-800">Payment Complete</span></>
            )}
          </div>
          {paymentData.refundStatus === "refunded" ? (
            <div>
              <div className="text-sm font-medium text-red-800">${paymentData.refundAmount?.toFixed(2)} refunded</div>
              <div className="text-xs text-red-600 mt-1">Processed {paymentData.refundDate}</div>
            </div>
          ) : (
            <div>
              <div className="text-sm font-medium text-emerald-800">Charged ${paymentData.total.toFixed(2)}</div>
              <div className="text-xs text-emerald-600 mt-1">{paymentData.paymentDate}</div>
            </div>
          )}
        </div>
      </div>

      {/* Refund Button */}
      {paymentData.refundStatus !== "refunded" && paymentData.paymentStatus === "completed" && (
        <div className="flex justify-end">
          <button onClick={onRefundClick}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors">
            <RefreshCw size={14} />
            Issue Refund
          </button>
        </div>
      )}
    </div>
  );
};

// ─── Order Detail Page ───────────────────────────────────────────────────────

const OrderDetailPage = ({ orderId, setPage, setSelectedDog, setSelectedCustomer, setSelectedResult, activityLogs, setActivityLogs, currentUser, paymentStates, setPaymentStates }) => {
  const order = orders.find(o => o.id === orderId);
  if (!order) return null;
  const customer = customers.find(c => c.id === order.customerId);
  const dog = dogs.find(d => d.id === order.dogId);
  const result = labResults.find(r => r.orderId === orderId);
  const [newNote, setNewNote] = useState("");
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const paymentData = paymentStates?.[orderId] || getPaymentData(orderId);

  const orderActivity = (activityLogs[orderId] || []).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const displayedActivity = showAllActivity ? orderActivity : orderActivity.slice(0, 5);

  const handleRefundConfirm = (refundNote) => {
    const now = new Date().toISOString().split('T')[0];
    setPaymentStates(prev => ({
      ...prev,
      [orderId]: {
        ...(prev[orderId] || getPaymentData(orderId)),
        refundStatus: "refunded",
        refundDate: now,
        refundAmount: (prev[orderId] || getPaymentData(orderId)).total,
      }
    }));
    setShowRefundModal(false);
    const entry = {
      id: `ACT-${Date.now()}`,
      orderId,
      employeeId: currentUser?.empId || "EMP-001",
      type: "note",
      timestamp: new Date().toISOString(),
      note: `REFUND PROCESSED — $${paymentData.total.toFixed(2)} refunded to ${paymentData.cardType} ····${paymentData.cardLast4}${refundNote ? '. Reason: ' + refundNote : ''}`,
    };
    setActivityLogs(prev => ({
      ...prev,
      [orderId]: [...(prev[orderId] || []), entry],
    }));
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const entry = {
      id: `ACT-${Date.now()}`,
      orderId,
      employeeId: currentUser?.empId || "EMP-001",
      type: "note",
      timestamp: new Date().toISOString(),
      note: newNote.trim(),
    };
    setActivityLogs(prev => ({
      ...prev,
      [orderId]: [...(prev[orderId] || []), entry],
    }));
    setNewNote("");
  };

  return (
    <AnimatedPage>
    <div className="space-y-6">
      <button onClick={() => setPage("orders")} className="flex items-center gap-1 text-sm text-indigo-600 font-semibold hover:text-indigo-700 transition-colors group">
        <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back to Orders
      </button>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 animate-fadeInUp">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">{order.id}</h1>
              <StatusBadge status={order.status} type="pipeline" />
            </div>
            <p className="text-sm text-gray-500 mt-1">Ordered {order.orderDate} · ${order.price}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-gray-400">Kit ID (QR)</div>
            <div className="text-sm font-mono font-bold text-indigo-600">{order.kitId}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400">Test Type</div>
            <div className="text-sm font-medium">{getTestTypeName(order.testType)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400">Customer</div>
            <button onClick={() => { setSelectedCustomer(order.customerId); setPage("customerDetail"); }} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">{customer?.name}</button>
          </div>
          <div>
            <div className="text-xs text-gray-400">Dog</div>
            <button onClick={() => { setSelectedDog(order.dogId); setPage("dogDetail"); }} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">{dog?.name} ({dog?.breed})</button>
          </div>
        </div>
      </div>

      {/* Pipeline Tracker */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-900 mb-3">Order Progress</h2>
        <PipelineTracker currentStatus={order.status} />
      </div>

      {/* Shipping */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-900 mb-4">Shipping & Tracking</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <Truck size={16} className="text-blue-600" />
              <span className="text-sm font-bold text-blue-800">Outbound (Kit to Customer)</span>
            </div>
            {order.outboundTracking ? (
              <div>
                <div className="text-xs text-blue-600 mb-1">FedEx Tracking</div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-blue-900">{order.outboundTracking}</span>
                  <ExternalLink size={12} className="text-blue-400" />
                </div>
                {order.kitDeliveredDate && <div className="text-xs text-blue-600 mt-2">Delivered: {order.kitDeliveredDate}</div>}
              </div>
            ) : (
              <div className="text-sm text-blue-600">Awaiting shipment</div>
            )}
          </div>
          <div className="p-4 rounded-xl bg-purple-50 border border-purple-100">
            <div className="flex items-center gap-2 mb-2">
              <Mail size={16} className="text-purple-600" />
              <span className="text-sm font-bold text-purple-800">Return (Sample to Lab)</span>
            </div>
            {order.returnTracking ? (
              <div>
                <div className="text-xs text-purple-600 mb-1">FedEx Tracking</div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-purple-900">{order.returnTracking}</span>
                  <ExternalLink size={12} className="text-purple-400" />
                </div>
                {order.sampleReceivedDate && <div className="text-xs text-purple-600 mt-2">Received at lab: {order.sampleReceivedDate}</div>}
              </div>
            ) : (
              <div className="text-sm text-purple-600">Not yet mailed</div>
            )}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-900 mb-4">Timeline</h2>
        <div className="space-y-3">
          {[
            { label: "Order Placed", date: order.orderDate, done: true },
            { label: "Kit Shipped", date: order.outboundTracking ? order.orderDate : null, done: !!order.outboundTracking },
            { label: "Kit Delivered", date: order.kitDeliveredDate, done: !!order.kitDeliveredDate },
            { label: "QR Scanned & Pet Registered", date: order.qrRegisteredDate, done: !!order.qrRegisteredDate },
            { label: "Sample Mailed Back", date: order.sampleMailedDate, done: !!order.sampleMailedDate },
            { label: "Sample Received at Lab", date: order.sampleReceivedDate, done: !!order.sampleReceivedDate },
            { label: "Lab Processing Started", date: order.processingStartDate, done: !!order.processingStartDate },
            { label: "Results Ready", date: order.resultsReadyDate, done: !!order.resultsReadyDate },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? "bg-emerald-500" : "bg-gray-200"}`}>
                {step.done ? <CheckCircle size={14} className="text-white" /> : <Clock size={12} className="text-gray-400" />}
              </div>
              <div className="flex-1">
                <span className={`text-sm ${step.done ? "text-gray-900 font-medium" : "text-gray-400"}`}>{step.label}</span>
              </div>
              <span className="text-xs text-gray-400">{step.date || "—"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Order Receipt & Payment */}
      <ReceiptAndPaymentSection
        order={order}
        paymentData={paymentData}
        onRefundClick={() => setShowRefundModal(true)}
      />

      {/* Refund Modal */}
      <RefundModal
        isOpen={showRefundModal}
        order={order}
        paymentData={paymentData}
        onConfirm={handleRefundConfirm}
        onCancel={() => setShowRefundModal(false)}
      />

      {/* Link to Results */}
      {result && (
        <div onClick={() => { setSelectedResult(result.id); setPage("resultDetail"); }} className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5 cursor-pointer hover:bg-emerald-100 transition group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-200 flex items-center justify-center">
                <Microscope size={18} className="text-emerald-700" />
              </div>
              <div>
                <div className="font-bold text-emerald-800 text-sm">Results Available</div>
                <div className="text-xs text-emerald-600">{result.summary}</div>
              </div>
            </div>
            <ChevronRight size={16} className="text-emerald-400 group-hover:text-emerald-600" />
          </div>
        </div>
      )}

      {/* Activity Log & Notes */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-indigo-600" />
            <h2 className="text-base font-bold text-gray-900">Activity Log & Notes</h2>
          </div>
          <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">{orderActivity.length} {orderActivity.length === 1 ? "entry" : "entries"}</span>
        </div>

        {/* Add Note Input */}
        <div className="mb-5 p-4 rounded-xl bg-gray-50 border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${currentUser?.avatar || "bg-indigo-600"}`}>{currentUser?.initials || "?"}</div>
            <span className="text-xs font-medium text-gray-600">{currentUser?.name || "Unknown"} · {currentUser?.role || "Staff"}</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAddNote()}
              placeholder="Leave a note about this order..."
              className="flex-1 text-sm px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            />
            <button onClick={handleAddNote} disabled={!newNote.trim()} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${newNote.trim() ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
              <Send size={14} />
              Post
            </button>
          </div>
        </div>

        {/* Activity Timeline */}
        {orderActivity.length === 0 ? (
          <div className="text-center py-8">
            <Eye size={24} className="text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No activity recorded yet for this order.</p>
          </div>
        ) : (
          <div className="space-y-0">
            {displayedActivity.map((entry, i) => {
              const emp = employees.find(e => e.id === entry.employeeId);
              const isNote = entry.type === "note";
              const ts = new Date(entry.timestamp);
              const timeStr = ts.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " at " + ts.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
              return (
                <div key={entry.id} className="relative flex gap-3 pb-4">
                  {/* Vertical connector line */}
                  {i < displayedActivity.length - 1 && <div className="absolute left-3 top-8 bottom-0 w-px bg-gray-200" />}
                  {/* Avatar */}
                  <div className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold ${emp?.color || "bg-gray-500"}`}>{emp?.initials || "?"}</div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-900">{emp?.name || "Unknown"}</span>
                      <span className="text-[11px] text-gray-400">{emp?.role}</span>
                      <span className="text-[11px] text-gray-300">·</span>
                      <span className="text-[11px] text-gray-400">{timeStr}</span>
                    </div>
                    {isNote ? (
                      <div className={`mt-1 text-sm px-3 py-2 rounded-lg border ${entry.note?.startsWith("CRITICAL") ? "bg-red-50 border-red-200 text-red-800" : "bg-blue-50 border-blue-100 text-gray-700"}`}>
                        {entry.note}
                      </div>
                    ) : (
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-400">
                        <Eye size={11} />
                        <span>Viewed this order</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {orderActivity.length > 5 && (
              <button onClick={() => setShowAllActivity(!showAllActivity)} className="w-full text-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 py-2 mt-1">
                {showAllActivity ? "Show less" : `View all ${orderActivity.length} entries`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
    </AnimatedPage>
  );
};

// ─── Customers Page ──────────────────────────────────────────────────────────

const CustomersPage = ({ setPage, setSelectedCustomer }) => {
  const [search, setSearch] = useState("");
  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase()));

  return (
    <AnimatedPage>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Customers</h1>
          <p className="text-gray-500 text-sm mt-1">{customers.length} registered accounts</p>
        </div>
      </div>
      <div className="w-full sm:max-w-sm"><SearchInput value={search} onChange={setSearch} placeholder="Search customers..." /></div>

      {/* Mobile card view */}
      <div className="block md:hidden space-y-3">
        {filtered.map((c, idx) => (
          <div key={c.id} onClick={() => { setSelectedCustomer(c.id); setPage("customerDetail"); }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 cursor-pointer card-hover animate-fadeInUp" style={{ animationDelay: `${idx * 0.03}s` }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                {c.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 text-sm">{c.name}</div>
                <div className="text-xs text-gray-400">{c.email}</div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span>{c.dogs.length} dogs</span>
              <span>{c.ordersCount} orders</span>
              <span className="font-semibold text-gray-900">${c.totalSpent.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hidden md:block">
        <div className="overflow-x-auto custom-scroll">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Auth</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dogs</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Orders</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Spent</th>
              <th className="text-right px-5 py-3.5"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} onClick={() => { setSelectedCustomer(c.id); setPage("customerDetail"); }} className="border-b border-gray-50 row-hover cursor-pointer">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                      {c.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{c.name}</div>
                      <div className="text-xs text-gray-400">{c.id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="text-sm text-gray-700">{c.email}</div>
                  <div className="text-xs text-gray-400">{c.phone}</div>
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.authMethod === "Google" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-gray-100 text-gray-600 border border-gray-200"}`}>
                    {c.authMethod}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm font-semibold text-gray-900">{c.dogs.length}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{c.ordersCount}</td>
                <td className="px-5 py-4 text-sm font-semibold text-gray-900">${c.totalSpent.toLocaleString()}</td>
                <td className="px-5 py-4 text-right"><ChevronRight size={16} className="text-gray-300" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
    </AnimatedPage>
  );
};

const CustomerDetailPage = ({ customerId, setPage, setSelectedDog, setSelectedOrder }) => {
  const customer = customers.find(c => c.id === customerId);
  if (!customer) return null;
  const custDogs = dogs.filter(d => customer.dogs.includes(d.id));
  const custOrders = orders.filter(o => o.customerId === customerId).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

  return (
    <AnimatedPage>
      <div className="space-y-6">
        <button onClick={() => setPage("customers")} className="flex items-center gap-1 text-sm text-indigo-600 font-semibold hover:text-indigo-700 transition-colors group">
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back to Customers
        </button>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center text-xl font-bold text-indigo-600">
            {customer.name.split(" ").map(n => n[0]).join("")}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900">{customer.name}</h1>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${customer.authMethod === "Google" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-gray-100 text-gray-600 border border-gray-200"}`}>
                {customer.authMethod} Login
              </span>
            </div>
            <p className="text-sm text-gray-500">{customer.id} · Joined {customer.joined}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div><div className="text-xs text-gray-400">Email</div><div className="text-sm font-medium">{customer.email}</div></div>
              <div><div className="text-xs text-gray-400">Phone</div><div className="text-sm font-medium">{customer.phone}</div></div>
              <div><div className="text-xs text-gray-400">Address</div><div className="text-sm font-medium">{customer.address}</div></div>
              <div><div className="text-xs text-gray-400">Total Spent</div><div className="text-sm font-bold text-indigo-600">${customer.totalSpent.toLocaleString()}</div></div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-3">Dogs ({custDogs.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {custDogs.map(dog => (
            <div key={dog.id} onClick={() => { setSelectedDog(dog.id); setPage("dogDetail"); }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md cursor-pointer transition group">
              <div className="flex items-center gap-3">
                <div className="text-2xl">🐕</div>
                <div className="flex-1">
                  <div className="font-bold text-gray-900">{dog.name}</div>
                  <div className="text-xs text-gray-500">{dog.breed} · {dog.age} · DOB: {dog.dob}</div>
                </div>
                <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-3">Orders ({custOrders.length})</h2>
        <div className="space-y-3">
          {custOrders.map(order => (
            <div key={order.id} onClick={() => { setSelectedOrder(order.id); setPage("orderDetail"); }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md cursor-pointer transition group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                    <Package size={18} className="text-indigo-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{order.id} · {getDogName(order.dogId)}</div>
                    <div className="text-xs text-gray-500">{getTestTypeName(order.testType)} · Kit {order.kitId} · {order.orderDate}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.status} type="pipeline" />
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </AnimatedPage>
  );
};

// ─── Dogs Page ───────────────────────────────────────────────────────────────

const DogsPage = ({ setPage, setSelectedDog }) => {
  const [search, setSearch] = useState("");
  const filtered = dogs.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.breed.toLowerCase().includes(search.toLowerCase()) || d.id.toLowerCase().includes(search.toLowerCase()));

  return (
    <AnimatedPage>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dogs</h1>
            <p className="text-gray-500 text-sm mt-1">{dogs.length} registered dogs</p>
          </div>
        </div>
        <div className="max-w-sm"><SearchInput value={search} onChange={setSearch} placeholder="Search dogs..." /></div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-3">
          {filtered.map(dog => {
            const cust = customers.find(c => c.id === dog.customerId);
            const testCount = orders.filter(o => o.dogId === dog.id).length;
            return (
              <div key={dog.id} onClick={() => { setSelectedDog(dog.id); setPage("dogDetail"); }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md cursor-pointer transition group">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-2xl">🐕</span>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-sm">{dog.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{dog.breed} · {dog.age}</div>
                      <div className="text-xs text-gray-400 mt-1">{dog.id}</div>
                      <div className="text-xs text-gray-500 mt-2">Owner: {cust?.name}</div>
                      <div className="text-xs text-gray-500">Tests: {testCount}</div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400 mt-1" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dog</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Breed</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">DOB / Age</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Owner</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Registered</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tests</th>
                <th className="text-right px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(dog => {
                const cust = customers.find(c => c.id === dog.customerId);
                const testCount = orders.filter(o => o.dogId === dog.id).length;
                return (
                  <tr key={dog.id} onClick={() => { setSelectedDog(dog.id); setPage("dogDetail"); }} className="border-b border-gray-50 row-hover cursor-pointer transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">🐕</span>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm">{dog.name}</div>
                          <div className="text-xs text-gray-400">{dog.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700">{dog.breed}</td>
                    <td className="px-5 py-4">
                      <div className="text-sm text-gray-700">{dog.dob}</div>
                      <div className="text-xs text-gray-400">{dog.age}</div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700">{cust?.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{dog.registeredDate}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">{testCount}</td>
                    <td className="px-5 py-4 text-right"><ChevronRight size={16} className="text-gray-300" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AnimatedPage>
  );
};

const DogDetailPage = ({ dogId, setPage, setSelectedCustomer, setSelectedOrder, setSelectedResult }) => {
  const dog = dogs.find(d => d.id === dogId);
  if (!dog) return null;
  const customer = customers.find(c => c.id === dog.customerId);
  const dogOrders = orders.filter(o => o.dogId === dogId).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
  const dogResults = labResults.filter(r => r.dogId === dogId).sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <AnimatedPage>
      <div className="space-y-6">
        <button onClick={() => setPage("dogs")} className="flex items-center gap-1 text-sm text-indigo-600 font-semibold hover:text-indigo-700 transition-colors group">
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back to Dogs
        </button>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-3xl">🐕</div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{dog.name}</h1>
            <p className="text-sm text-gray-500 mt-1">{dog.id}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div><div className="text-xs text-gray-400">Breed</div><div className="text-sm font-medium">{dog.breed}</div></div>
              <div><div className="text-xs text-gray-400">Date of Birth</div><div className="text-sm font-medium">{dog.dob}</div></div>
              <div><div className="text-xs text-gray-400">Age</div><div className="text-sm font-medium">{dog.age}</div></div>
              <div><div className="text-xs text-gray-400">QR Registered</div><div className="text-sm font-medium">{dog.registeredDate}</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-base font-bold text-gray-900 mb-3">Owner</h2>
        <div onClick={() => { setSelectedCustomer(dog.customerId); setPage("customerDetail"); }} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 cursor-pointer transition group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
              {customer?.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div>
              <div className="font-semibold text-gray-900 text-sm">{customer?.name}</div>
              <div className="text-xs text-gray-500">{customer?.email}</div>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400" />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-3">Test Orders ({dogOrders.length})</h2>
        <div className="space-y-3">
          {dogOrders.map(order => (
            <div key={order.id} onClick={() => { setSelectedOrder(order.id); setPage("orderDetail"); }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md cursor-pointer transition group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                    <Package size={18} className="text-indigo-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{getTestTypeName(order.testType)}</div>
                    <div className="text-xs text-gray-500">{order.id} · Kit {order.kitId} · {order.orderDate}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.status} type="pipeline" />
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {dogResults.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Lab Results ({dogResults.length})</h2>
          <div className="space-y-3">
            {dogResults.map(result => (
              <div key={result.id} onClick={() => { setSelectedResult(result.id); setPage("resultDetail"); }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md cursor-pointer transition group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${result.status === "Critical" ? "bg-red-100" : result.status === "Flags" ? "bg-amber-100" : "bg-emerald-100"}`}>
                      <Microscope size={18} className={result.status === "Critical" ? "text-red-600" : result.status === "Flags" ? "text-amber-600" : "text-emerald-600"} />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{result.testType}</div>
                      <div className="text-xs text-gray-500">{result.date} · {result.summary}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={result.status} />
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-indigo-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </AnimatedPage>
  );
};

// ─── Results Page ────────────────────────────────────────────────────────────

const ResultsPage = ({ setPage, setSelectedResult }) => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const sorted = [...labResults].sort((a, b) => new Date(b.date) - new Date(a.date));
  const filtered = sorted.filter(r => {
    const matchSearch = r.dogName.toLowerCase().includes(search.toLowerCase()) || r.testType.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const counts = { Normal: 0, Flags: 0, Critical: 0 };
  labResults.forEach(r => { if (counts[r.status] !== undefined) counts[r.status]++; });

  return (
    <AnimatedPage>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lab Results</h1>
            <p className="text-gray-500 text-sm mt-1">{labResults.length} completed reports</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
            <div className="flex items-center gap-2 mb-1"><CheckCircle size={16} className="text-emerald-600" /><span className="text-xs font-semibold text-emerald-700">Normal</span></div>
            <div className="text-2xl font-bold text-emerald-800">{counts.Normal}</div>
          </div>
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
            <div className="flex items-center gap-2 mb-1"><AlertTriangle size={16} className="text-amber-600" /><span className="text-xs font-semibold text-amber-700">Flags</span></div>
            <div className="text-2xl font-bold text-amber-800">{counts.Flags}</div>
          </div>
          <div className="bg-red-50 rounded-2xl p-4 border border-red-100">
            <div className="flex items-center gap-2 mb-1"><AlertTriangle size={16} className="text-red-600" /><span className="text-xs font-semibold text-red-700">Critical</span></div>
            <div className="text-2xl font-bold text-red-800">{counts.Critical}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-72"><SearchInput value={search} onChange={setSearch} placeholder="Search results..." /></div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="All">All Results</option>
            <option value="Normal">Normal</option>
            <option value="Flags">Flags</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-3">
          {filtered.map(r => (
            <div key={r.id} onClick={() => { setSelectedResult(r.id); setPage("resultDetail"); }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md cursor-pointer transition group">
              <div className="flex items-start justify-between mb-2">
                <div className="font-mono text-xs text-gray-600">{r.id}</div>
                <StatusBadge status={r.status} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 text-sm">{r.testType}</div>
                <div className="text-xs text-gray-500 mt-1">{r.dogName}</div>
                <div className="text-xs text-gray-500 mt-1">{r.date}</div>
                <div className="text-xs text-gray-600 mt-2 line-clamp-2">{r.summary}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Report</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Test Type</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Dog</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Summary</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Result</th>
                <th className="text-right px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} onClick={() => { setSelectedResult(r.id); setPage("resultDetail"); }} className="border-b border-gray-50 row-hover cursor-pointer transition">
                  <td className="px-5 py-4 text-sm font-mono text-gray-600">{r.id}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">{r.testType}</td>
                  <td className="px-5 py-4 text-sm text-gray-700">{r.dogName}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{r.date}</td>
                  <td className="px-5 py-4 text-sm text-gray-600 max-w-xs truncate">{r.summary}</td>
                  <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-4 text-right"><ChevronRight size={16} className="text-gray-300" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AnimatedPage>
  );
};

const ResultDetailPage = ({ resultId, setPage, setSelectedDog, setSelectedOrder }) => {
  const result = labResults.find(r => r.id === resultId);
  if (!result) return null;
  const order = orders.find(o => o.id === result.orderId);

  return (
    <AnimatedPage>
      <div className="space-y-6">
        <button onClick={() => setPage("results")} className="flex items-center gap-1 text-sm text-indigo-600 font-semibold hover:text-indigo-700 transition-colors group">
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back to Results
        </button>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-xl font-bold text-gray-900">{result.testType}</h1>
          <StatusBadge status={result.status} />
        </div>
        <p className="text-sm text-gray-500">{result.id} · {result.date}</p>
        <p className="text-sm text-gray-700 mt-2 p-3 rounded-xl bg-gray-50">{result.summary}</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          <div>
            <div className="text-xs text-gray-400">Dog</div>
            <button onClick={() => { setSelectedDog(result.dogId); setPage("dogDetail"); }} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">{result.dogName}</button>
          </div>
          <div>
            <div className="text-xs text-gray-400">Order</div>
            <button onClick={() => { setSelectedOrder(result.orderId); setPage("orderDetail"); }} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">{result.orderId}</button>
          </div>
          <div>
            <div className="text-xs text-gray-400">Kit ID</div>
            <div className="text-sm font-mono font-medium">{order?.kitId}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Detailed Results</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Marker</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Value</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {result.results.map((r, i) => (
              <tr key={i} className={`border-b border-gray-50 ${r.status !== "Normal" ? (r.status === "Critical" ? "bg-red-50/40" : "bg-amber-50/30") : ""}`}>
                <td className="px-5 py-3.5 text-sm font-semibold text-gray-900">{r.marker}</td>
                <td className="px-5 py-3.5 text-sm font-mono text-gray-800">{r.value}</td>
                <td className="px-5 py-3.5 text-sm text-gray-500">{r.category}</td>
                <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.status !== "Normal" && (
        <div className={`rounded-2xl p-5 border ${result.status === "Critical" ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}>
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className={result.status === "Critical" ? "text-red-600 mt-0.5" : "text-amber-600 mt-0.5"} />
            <div>
              <div className={`font-bold text-sm ${result.status === "Critical" ? "text-red-800" : "text-amber-800"}`}>
                {result.status === "Critical" ? "Critical Findings" : "Flagged Findings"}
              </div>
              <p className={`text-sm mt-1 ${result.status === "Critical" ? "text-red-700" : "text-amber-700"}`}>
                {result.results.filter(r => r.status !== "Normal").length} marker(s) flagged.
                {result.status === "Critical" ? " Customer should consult their veterinarian immediately." : " Customer may want to discuss findings with their vet."}
              </p>
            </div>
          </div>
        </div>
      )}
      </div>
    </AnimatedPage>
  );
};

// ─── Login Page ─────────────────────────────────────────────────────────────

const adminUsers = [
  { email: "angelo@petwell.com", name: "Angelo P.", role: "Admin", empId: "EMP-001", initials: "AP", avatar: "bg-indigo-600" },
  { email: "maria@petwell.com", name: "Maria Santos", role: "Lab Tech", empId: "EMP-002", initials: "MS", avatar: "bg-emerald-600" },
  { email: "kevin@petwell.com", name: "Kevin Wu", role: "Customer Support", empId: "EMP-003", initials: "KW", avatar: "bg-amber-600" },
  { email: "jasmine@petwell.com", name: "Jasmine Lee", role: "Lab Manager", empId: "EMP-004", initials: "JL", avatar: "bg-rose-600" },
  { email: "derek@petwell.com", name: "Derek Hall", role: "Shipping Coord.", empId: "EMP-005", initials: "DH", avatar: "bg-sky-600" },
];

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
);

const LoginPage = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [showAccountPicker, setShowAccountPicker] = useState(false);

  const handleGoogleSignIn = () => {
    setError(null);
    setShowAccountPicker(true);
  };

  const handleSelectAccount = (user) => {
    setSelectedAccount(user);
    setShowAccountPicker(false);
    setIsLoading(true);
    setError(null);
    // Simulate Google OAuth flow
    setTimeout(() => {
      setIsLoading(false);
      onLogin(user);
    }, 1500);
  };

  const handleDemoLogin = (email) => {
    const user = adminUsers.find(u => u.email === email);
    if (user) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onLogin(user);
      }, 800);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100 rounded-full opacity-30 -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-100 rounded-full opacity-30 translate-y-1/3 -translate-x-1/4" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-200">
            <span className="text-white text-xl font-bold">PW</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">PetWell Admin</h1>
          <p className="text-sm text-gray-500 mt-1">Diagnostic Lab Management Portal</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-10 h-10 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" style={{ borderWidth: "3px" }} />
              <p className="text-sm font-medium text-gray-700">Signing in{selectedAccount ? ` as ${selectedAccount.name}` : ""}...</p>
              <p className="text-xs text-gray-400 mt-1">Verifying @petwell.com credentials</p>
            </div>
          ) : showAccountPicker ? (
            <div>
              <h2 className="text-base font-bold text-gray-900 mb-1">Choose an account</h2>
              <p className="text-xs text-gray-500 mb-4">to continue to PetWell Admin</p>
              <div className="space-y-1.5">
                {adminUsers.map(user => (
                  <button key={user.email} onClick={() => handleSelectAccount(user)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition text-left border border-transparent hover:border-gray-200">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold ${user.avatar}`}>{user.initials}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">{user.name}</div>
                      <div className="text-xs text-gray-500 truncate">{user.email}</div>
                    </div>
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full flex-shrink-0">{user.role}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setShowAccountPicker(false)} className="w-full text-center text-sm text-gray-400 hover:text-gray-600 mt-4 py-2 transition">
                Cancel
              </button>
            </div>
          ) : (
            <div>
              <h2 className="text-base font-bold text-gray-900 mb-1">Sign in to your account</h2>
              <p className="text-xs text-gray-500 mb-6">Use your PetWell company Google account to access the admin dashboard.</p>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
                  <AlertTriangle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-700">{error}</p>
                </div>
              )}

              {/* Google Sign In Button */}
              <button onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition font-medium text-sm text-gray-700 mb-4">
                <GoogleLogo />
                Sign in with Google
              </button>

              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400">or quick access</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* Quick login for demo */}
              <div className="space-y-2">
                {adminUsers.slice(0, 3).map(user => (
                  <button key={user.email} onClick={() => handleDemoLogin(user.email)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-indigo-50 transition text-left group">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${user.avatar}`}>{user.initials}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-gray-700 group-hover:text-indigo-700">{user.name}</div>
                      <div className="text-[11px] text-gray-400">{user.role}</div>
                    </div>
                    <ChevronRight size={14} className="text-gray-300 group-hover:text-indigo-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
            <ShieldCheck size={12} />
            <span>Restricted to @petwell.com accounts</span>
          </div>
          <p className="text-[11px] text-gray-300 mt-2">PetWell Diagnostics · PCR-Based Pet Health Testing</p>
        </div>
      </div>
    </div>
  );
};

// ─── Main App ────────────────────────────────────────────────────────────────

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: Package },
  { id: "customers", label: "Customers", icon: Users },
  { id: "dogs", label: "Dogs", icon: () => <span className="text-sm">🐕</span> },
  { id: "results", label: "Lab Results", icon: Microscope },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedDog, setSelectedDog] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activityLogs, setActivityLogs] = useState(initialActivityLogs);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paymentStates, setPaymentStates] = useState(PAYMENT_DATA);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowUserMenu(false);
    setPage("dashboard");
  };

  // Close mobile menu on page navigation
  const navigateTo = (p) => {
    setPage(p);
    setMobileMenuOpen(false);
  };

  if (!currentUser) {
    return <><GlobalStyles /><LoginPage onLogin={handleLogin} /></>;
  }

  const getActiveNav = () => {
    if (["orderDetail"].includes(page)) return "orders";
    if (["customerDetail"].includes(page)) return "customers";
    if (["dogDetail"].includes(page)) return "dogs";
    if (["resultDetail"].includes(page)) return "results";
    return page;
  };

  const getBreadcrumb = () => {
    if (page === "orderDetail" && selectedOrder) return `Orders / ${selectedOrder}`;
    if (page === "customerDetail" && selectedCustomer) return `Customers / ${getCustomerName(selectedCustomer)}`;
    if (page === "dogDetail" && selectedDog) return `Dogs / ${getDogName(selectedDog)}`;
    if (page === "resultDetail" && selectedResult) { const r = labResults.find(x => x.id === selectedResult); return `Lab Results / ${r?.testType}`; }
    return navItems.find(n => n.id === page)?.label || "Dashboard";
  };

  const renderPage = () => {
    const shared = { setPage, setSelectedOrder, setSelectedCustomer, setSelectedDog, setSelectedResult };
    switch (page) {
      case "dashboard": return <DashboardPage {...shared} />;
      case "orders": return <OrdersPage {...shared} />;
      case "orderDetail": return <OrderDetailPage orderId={selectedOrder} activityLogs={activityLogs} setActivityLogs={setActivityLogs} currentUser={currentUser} paymentStates={paymentStates} setPaymentStates={setPaymentStates} {...shared} />;
      case "customers": return <CustomersPage {...shared} />;
      case "customerDetail": return <CustomerDetailPage customerId={selectedCustomer} {...shared} />;
      case "dogs": return <DogsPage {...shared} />;
      case "dogDetail": return <DogDetailPage dogId={selectedDog} {...shared} />;
      case "results": return <ResultsPage {...shared} />;
      case "resultDetail": return <ResultDetailPage resultId={selectedResult} {...shared} />;
      default: return <DashboardPage {...shared} />;
    }
  };

  return (
    <>
    <GlobalStyles />
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="fixed inset-0 bg-gray-900/50 mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white shadow-2xl flex flex-col mobile-sidebar z-50">
            <div className="h-16 flex items-center justify-between px-5 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-200">PW</div>
                <div>
                  <div className="text-sm font-bold text-gray-900">PetWell</div>
                  <div className="text-xs text-gray-400">Admin Portal</div>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition">
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 py-4 px-3">
              {navItems.map((item, idx) => {
                const isActive = item.id === getActiveNav();
                return (
                  <button key={item.id} onClick={() => navigateTo(item.id)}
                    className={`sidebar-item w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-1 text-sm font-medium animate-slideInLeft ${isActive ? "sidebar-item active text-indigo-700 font-semibold" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}>
                    {typeof item.icon === "function" && item.id === "dogs" ? <item.icon /> : <item.icon size={18} className={isActive ? "text-indigo-600" : ""} />}
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-gray-100">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${currentUser.avatar}`}>{currentUser.initials}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-700 truncate">{currentUser.name}</div>
                  <div className="text-[11px] text-gray-400">{currentUser.role}</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className={`${sidebarCollapsed ? "w-16" : "w-56"} bg-white border-r border-gray-100 flex-col transition-all duration-300 ease-in-out hidden md:flex`}>
        <div className={`h-16 flex items-center ${sidebarCollapsed ? "justify-center" : "px-5"} border-b border-gray-100`}>
          {sidebarCollapsed ? (
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-200">PW</div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-200">PW</div>
              <div>
                <div className="text-sm font-bold text-gray-900">PetWell</div>
                <div className="text-xs text-gray-400">Admin Portal</div>
              </div>
            </div>
          )}
        </div>
        <nav className="flex-1 py-4 px-2">
          {navItems.map(item => {
            const isActive = item.id === getActiveNav();
            return (
              <button key={item.id} onClick={() => setPage(item.id)}
                className={`sidebar-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium ${isActive ? "sidebar-item active text-indigo-700 font-semibold" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} ${sidebarCollapsed ? "justify-center" : ""}`}
                title={item.label}>
                {typeof item.icon === "function" && item.id === "dogs" ? <item.icon /> : <item.icon size={18} className={isActive ? "text-indigo-600" : ""} />}
                {!sidebarCollapsed && <span className="transition-opacity duration-200">{item.label}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-2 border-t border-gray-100">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="w-full flex items-center justify-center py-2 text-gray-400 hover:text-gray-600 transition-colors">
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto custom-scroll">
        <header className="h-14 md:h-16 bg-white/90 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition md:hidden">
              <Menu size={20} />
            </button>
            <div className="text-sm text-gray-500 truncate">{getBreadcrumb()}</div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
            </button>
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${currentUser.avatar} ring-2 ring-white shadow-sm`}>{currentUser.initials}</div>
                <div className="text-left hidden sm:block">
                  <div className="text-sm font-medium text-gray-700 leading-tight">{currentUser.name}</div>
                  <div className="text-[11px] text-gray-400 leading-tight">{currentUser.role}</div>
                </div>
              </button>
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-64 bg-white rounded-xl shadow-xl border border-gray-200 z-30 py-2 animate-scaleIn" style={{ transformOrigin: 'top right' }}>
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${currentUser.avatar}`}>{currentUser.initials}</div>
                        <div>
                          <div className="text-sm font-bold text-gray-900">{currentUser.name}</div>
                          <div className="text-xs text-gray-500">{currentUser.email}</div>
                          <div className="text-[10px] text-gray-400 mt-0.5">{currentUser.role}</div>
                        </div>
                      </div>
                    </div>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left">
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          {renderPage()}
        </div>
      </main>
    </div>
    </>
  );
}
