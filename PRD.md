📄 Product Requirements Document (PRD) – Memorea

Project Name: Memorea (Canva Template Marketplace)
Project Lead: Frontend Development Team
Version: 1.0.0
Status: Final Draft
Date: March 26, 2026

1. 🎯 Executive Summary

Memorea is a web-based e-commerce platform dedicated to the distribution and sale of Canva templates.

This document outlines the requirements for building a Frontend-Only MVP (Minimum Viable Product) aimed at validating user interface design, user flow, and market potential.

All product data is managed locally, but the system is architected to support future API integration seamlessly.

2. ⚙️ Technical Specifications

The application is built using modern technologies to ensure high performance and scalability:

Framework: Next.js 16 (App Router)
State Management: Zustand (with Persist Middleware for LocalStorage)
Internationalization: next-intl (supports /id and /en locales)
UI Library: Shadcn UI & Tailwind CSS
Icons: Lucide React
Animation: Framer Motion (for transitions & micro-interactions)
3. 🧩 Functional Requirements
3.1 Product Catalog & Navigation
Data Fetching: Load product data from src/constants/products.json
Search Logic: Client-side search based on title and description
Category Filtering: Filter products by category (e.g., Social Media, Resume, Presentation)
Multi-language Support: All UI text and product content adapt based on the active locale
3.2 Cart & Wishlist System (Zustand)
Cart Operations: Add items, remove items, and update quantities
Wishlist Toggle: Save products to favorites with browser persistence
Persistence: Shopping state remains intact after page refresh or tab closure
3.3 Transaction Simulation (Checkout)
Checkout Flow: User fills in personal details (simulated) before proceeding
Success State: Confirmation page displaying dummy order details
Direct Access: Provide a direct button to access the Canva template link after successful simulation
4. 📂 Data Schema (Simplified JSON)

The data structure is optimized for efficient multi-language handling at the object level.

[
  {
    "id": "mem-001",
    "slug": "professional-resume-pack",
    "lang": "id",
    "title": "Paket Resume Profesional",
    "description": "Template resume modern dan bersih untuk karir Anda.",
    "price": 75000,
    "rating": 4.9,
    "category": "document",
    "image": "/assets/products/resume-01.jpg",
    "canva_link": "https://canva.com/template/example"
  },
  {
    "id": "mem-001",
    "slug": "professional-resume-pack",
    "lang": "en",
    "title": "Professional Resume Pack",
    "description": "Modern and clean resume template for your career.",
    "price": 5.00,
    "rating": 4.9,
    "category": "document",
    "image": "/assets/products/resume-01.jpg",
    "canva_link": "https://canva.com/template/example"
  }
]
5. 🚀 Non-Functional Requirements
Mobile-First Design: The interface must be fully responsive with priority on mobile users
Performance: Optimize Largest Contentful Paint (LCP) to be under 2.5 seconds
Future-Ready Architecture: Implement a Service Layer (@/services) to separate data logic from UI
Zero Flicker: Use next-themes and proper hydration handling to prevent UI mismatch during initial load
6. ⚠️ Edge Cases & Error Handling
Empty State: Provide clear illustrations and messaging when cart or wishlist is empty
Invalid Product Slug: Redirect users to the catalog or a 404 page if the product is not found
Language Load Failure: Provide a fallback language (default: Indonesian) if localization fails
