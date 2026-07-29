# Database Schema Documentation

This document outlines the database structure and relational mapping for the Feature Flag system (`feature_flag_db`).

---

## Overview

The database utilizes PostgreSQL to manage feature flags, environment configurations, targeting rules, group access memberships, and audit history across 6 core tables.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    ENVIRONMENTS ||--o{ FEATURE_FLAGS : scoping
    FEATURE_FLAGS ||--o{ FLAG_ENVIRONMENTS : configured_in
    ENVIRONMENTS ||--o{ FLAG_ENVIRONMENTS : applies_to
    FEATURE_FLAGS ||--o{ TARGETING_RULES : defines
    ENVIRONMENTS ||--o{ TARGETING_RULES : targets
    USER_GROUP_MEMBERSHIPS ||--o{ AUDIT_LOGS : performs
```

---

## Tables Breakdown

### 1. `environments`
Represents deployment environments (e.g., Development, Staging, Production).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Unique environment ID |
| `name` | `VARCHAR(50)` | Not Null | Environment name (e.g., "Production") |
| `key` | `VARCHAR(50)` | Unique, Not Null | Environment identifier key |
| `api_key` | `VARCHAR(255)` | Unique, Not Null | API key used by client SDKs |
| `created_at` | `TIMESTAMP` | Default `CURRENT_TIMESTAMP` | Record creation timestamp |

---

### 2. `feature_flags`
Holds global feature flag definitions and default behaviors.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Unique feature flag ID |
| `environment_id` | `UUID` | Foreign Key (`environments.id`) | Primary scoping environment |
| `name` | `VARCHAR(100)` | Not Null | Name of the feature flag |
| `key` | `VARCHAR(100)` | Unique, Not Null | Flag key used in code |
| `description` | `TEXT` | Nullable | Detailed description of purpose |
| `flag_type` | `VARCHAR(20)` | Default `'boolean'` | Type: `boolean`, `multivariate`, `json` |
| `default_enabled` | `BOOLEAN` | Default `false` | Global fallback state |
| `created_at` | `TIMESTAMP` | Default `CURRENT_TIMESTAMP` | Creation date |
| `updated_at` | `TIMESTAMP` | Default `CURRENT_TIMESTAMP` | Last modified date |

---

### 3. `flag_environments`
Junction table tracking flag activation states per environment.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `flag_id` | `UUID` | Composite PK, FK (`feature_flags.id`) | Target feature flag |
| `environment_id` | `UUID` | Composite PK, FK (`environments.id`) | Target environment |
| `is_enabled` | `BOOLEAN` | Default `false` | Active status in environment |
| `value` | `JSONB` | Nullable | Environment-specific flag value payload |
| `updated_at` | `TIMESTAMP` | Default `CURRENT_TIMESTAMP` | Last updated timestamp |

---

### 4. `targeting_rules`
Defines audience rules and conditions for feature evaluation.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Unique rule ID |
| `flag_id` | `UUID` | Foreign Key (`feature_flags.id`) | Associated feature flag |
| `environment_id` | `UUID` | Foreign Key (`environments.id`) | Targeted environment |
| `attribute` | `VARCHAR(50)` | Not Null | Targeted user attribute |
| `operator` | `VARCHAR(20)` | Not Null | Comparison operator (`IN`, `EQUALS`) |
| `value` | `JSONB` | Not Null | Expected values for rule matching |
| `priority` | `INTEGER` | Default `0` | Execution order priority |

---

### 5. `user_group_memberships`
Maps individual users to administrative groups and access roles within the dashboard.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Unique membership record ID |
| `user_id` | `UUID` | Not Null | Identifier of the user |
| `group_id` | `UUID` | Not Null | Identifier of assigned group/team |
| `role` | `VARCHAR(30)` | Default `'member'` | Access role (`admin`, `editor`, `viewer`) |
| `joined_at` | `TIMESTAMP` | Default `CURRENT_TIMESTAMP` | Membership creation timestamp |

---

### 6. `audit_logs`
Tracks change events performed across feature flags and configurations.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Unique log entry ID |
| `member_id` | `UUID` | Foreign Key (`user_group_memberships.id`) | Group member who made the change |
| `action` | `VARCHAR(50)` | Not Null | Action performed (e.g., `FLAG_TOGGLED`) |
| `entity_type` | `VARCHAR(50)` | Not Null | Affected resource type |
| `entity_id` | `UUID` | Not Null | Target entity ID |
| `changes` | `JSONB` | Nullable | State diff payload before/after |
| `created_at` | `TIMESTAMP` | Default `CURRENT_TIMESTAMP` | Time of action |