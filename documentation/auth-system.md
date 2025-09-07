# Authentication System Documentation

## Overview
The EduVenture application implements a complete authentication system using JWT (JSON Web Tokens) for securing API endpoints, with client-side cookie storage for persistent authentication.

## Client-Side Components

### Authentication Composable (`useAuth.ts`)
The application uses a Vue 3 composable for managing authentication state:

- Provides `login()`, `register()`, `logout()`, and `checkAuth()` functions
- Manages authentication state with reactive references
- Stores JWT tokens and user details in cookies for persistence
- Synchronizes user language preferences
- Integrates with the notification system to display auth errors and success messages

### Authentication Middleware (`middleware/auth.ts`)
Protects routes that require authentication:

- Public routes (`/`, `/about`, `/contact`, `/courses`) are accessible to all users
- Authenticated routes (like `/dashboard` and `/profile`) require a valid session
- Redirects authenticated users away from the login page
- Redirects unauthenticated users to the login page when accessing protected routes

### API Service (`services/api.ts`)
Handles API communication with authentication:

- Automatically includes JWT tokens in request headers
- Uses runtime configuration for API URL (currently `http://localhost:8111/api`)
- Provides functions for login, registration, and data retrieval
- Implements error handling with automatic notification display

### Notification System (`useNotification.ts`)
Provides a centralized way to handle and display notifications:

- Shows success, error, and info messages in a consistent UI
- Automatically handles API error responses
- Displays feedback for authentication actions
- Improves user experience by clearly communicating system state

### Form Validation
The authentication system includes robust form validation:

- Client-side email format validation
- Password strength requirements (minimum length, uppercase, numbers)
- Required field validation with clear error messaging
- Real-time feedback through the notification system
- Visual indicators of required fields

## User Interface Components

### Header Component
The application header dynamically adapts based on authentication state:

- Shows "Sign In" button for unauthenticated users
- Displays user dropdown menu for authenticated users with:
  - User's name
  - Profile link
  - Dashboard link
  - Sign Out option

### Authentication Page (`auth.vue`)
Provides a unified authentication interface:

- Toggle between login and registration forms
- Field validation with helpful error messages
- Password complexity requirements display
- Language selection dropdown
- Role selection (student/professor)

### Profile Page (`profile.vue`)
Displays authenticated user information:

- Basic profile details (name, email, role)
- Account information
- Language preferences
- Placeholder for future profile edit functionality

## Route Protection
The following routes have different access levels:

### Public Routes (no authentication required)
- Home page (`/`)
- Courses page (`/courses/*`)
- About page (`/about`)
- Contact page (`/contact`)

### Protected Routes (authentication required)
- Dashboard (`/dashboard`)
- Profile (`/profile`)

## Authentication Flow

1. User registers or logs in through the `/auth` page
2. Upon successful authentication, JWT token and user details are stored in cookies
3. The authentication state is checked on application load and route changes
4. Protected routes verify authentication status before allowing access
5. The header component dynamically shows login/logout options based on auth state
6. All API errors are displayed via snackbar notifications for better user experience

## Error Handling

The application implements a robust error handling system:

- Backend error messages are extracted from the API response and displayed in snackbars
- When the backend sends a `sendFailure` response, the errors array is shown to the user
- Network and connection errors are handled gracefully with informative messages
- User-friendly validation errors provide immediate feedback for form submissions
- Form validation prevents submitting invalid data to the server

## Cookie Usage
The system uses these cookies for authentication:

- `auth_token`: Stores the JWT access token
- `auth_user`: Stores the user profile information
- `cookieConsent`: Stores user preferences for cookie usage
- `userLocation`: Stores user location data if consented

## Implementation Notes

- Authentication tokens expire after 7 days by default
- The system supports both student and professor roles
- User preferences like language are synchronized with the authentication state
- All API requests to protected endpoints automatically include the authentication token 