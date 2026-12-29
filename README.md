# LaundryFlow

### Laundry Shop Management & Customer Order Tracking System

<p align="center">
  <strong>A centralized platform for managing laundry operations and providing convenient customer order tracking.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Full--Stack%20Web%20Application-142D4E?style=flat-square" alt="Project Type" />
  <img src="https://img.shields.io/badge/Status-In%20Development-20B8A6?style=flat-square" alt="Status" />
  <img src="https://img.shields.io/badge/Version-1.0%20MVP-blue?style=flat-square" alt="Version" />
</p>

---

## About the Project

LaundryFlow is a web-based laundry shop management and customer order tracking system designed to streamline daily laundry business operations.

It provides a centralized platform where administrators and staff can manage customers, process laundry orders, monitor payments, and track order progress.

Customers can independently check the status of their laundry through a unique tracking number or QR code without creating an account.

## Purpose

Traditional laundry shop operations often rely on handwritten records, printed receipts, and manual communication. These practices can make it difficult to organize customer information, monitor order progress, track payments, and maintain accurate business records.

LaundryFlow aims to address these challenges by providing a centralized digital system that improves operational organization, simplifies order management, and gives customers convenient access to their order information.

## Objectives

- Digitize laundry order registration and recordkeeping.
- Centralize customer information and transaction records.
- Simplify laundry order processing and status monitoring.
- Provide customers with accessible order tracking.
- Improve payment and outstanding balance monitoring.
- Support business operations through organized reports and analytics.
- Reduce unnecessary customer inquiries regarding order status.

## Project Scope

LaundryFlow consists of three primary interfaces:

### 1. Administrator Dashboard

Provides business owners with tools to oversee and manage laundry shop operations.

- Dashboard overview and business statistics.
- Staff account management.
- Laundry services and pricing management.
- Customer record management.
- Complete order monitoring and management.
- Payment and transaction monitoring.
- Sales reports and analytics.
- Business information configuration.

### 2. Staff Order Management

Provides staff with the tools needed to handle daily laundry transactions and processing activities.

- Customer registration and management.
- Laundry order registration.
- Service selection and weight recording.
- Automatic service charge calculation.
- Payment recording.
- Tracking number and QR code generation.
- Laundry processing status updates.
- Order completion and release management.

### 3. Customer Order Tracking

Provides customers with a simple way to monitor their laundry orders without requiring an account.

- Order lookup using a tracking number.
- QR code-based order tracking.
- Current laundry processing status.
- Estimated completion date.
- Payment status and outstanding balance.
- Pickup instructions.

### Laundry Processing Stages

| Status                | Description                                   |
| --------------------- | --------------------------------------------- |
| Received              | Laundry order has been registered.            |
| Washing               | Laundry is being washed.                      |
| Drying                | Laundry is undergoing the drying process.     |
| Folding and Packaging | Laundry is being prepared for pickup.         |
| Ready for Pickup      | Laundry is completed and awaiting collection. |
| Released              | Laundry has been collected by the customer.   |
| On Hold               | Order processing has been temporarily paused. |
| Cancelled             | Order has been cancelled.                     |

### MVP Limitations

The initial release focuses on essential laundry shop operations. The following are outside the scope of Version 1.0:

- Multiple branch management.
- Customer account registration.
- Online payment gateway integration.
- Automated SMS notifications.
- Inventory management.
- Delivery rider management.
- Advanced business analytics.

These may be considered for future development.

## Technology Stack

### Frontend

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

### Backend

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white" alt="Express.js" />
</p>

### Database and Backend Services

<p>
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

## Running LaundryFlow

Use Node.js 22.12 or newer. For a new database, apply the [fresh installation schema](database/laundryflow_schema.sql) once. Apply [the security tables](database/security.sql) on both new and existing installations before starting the API. Follow the [API and authentication setup](server/README.md) for server configuration.

1. Start the API in one terminal with `npm ci --prefix server` followed by `npm --prefix server run dev`.
2. Start the frontend in another terminal with `npm ci` followed by `npm run dev`.
3. Open [Sign in](http://localhost:5173/login) for admin or staff access. Customers can use [Track order](http://localhost:5173/track) without an account.

Use separate fresh tabs to sign in as admin and staff. Each tab keeps its own session across refreshes. Duplicating an existing tab can copy its session.

Admins and staff sign in with email and password. Admins who already have a verified authenticator also enter a six-digit code. Inactive sessions sign out after 30 minutes.

## MVP release checks

Run `node --test`, `npm run lint`, and `npm run build` from the repository root. The automated tests simulate authentication and do not send email. Run [the SQL checks](database/mvp.test.sql) on a separate test database loaded with the fresh schema.

Before releasing, use a test shop and inbox to verify these workflows.

- Invite a staff member, set a password from the latest email, sign in, then test password recovery. Deactivate the staff member and confirm the next private request is denied. Reactivate and sign in again.
- Sign in as admin and staff in separate tabs. Verify that signing out of one leaves the other active and staff cannot access admin reports.
- Verify password-only admin login, password recovery and sign-out after inactivity. Confirm that an admin with an existing verified authenticator still needs a code.
- Register a customer, receive an order priced by weight, record a partial payment, then collect the balance. Follow the order through processing, pickup and release. Compare the order details, payment history and Manila-date report totals.
- Scan the QR code on a phone. Confirm that tracking shows progress, balance and pickup instructions without contact details. Check both mobile menus while scrolling and page through Recent Sales.

## Developer

**Prince Mclein Gonzales**

Full-Stack Web Developer

---

<p align="center">
  <strong>LaundryFlow</strong><br/>
  Simplifying laundry operations through technology.
</p>
