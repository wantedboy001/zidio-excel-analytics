# TamilDo - Excel Analytics Platform Frontend

A modern React-based frontend for the TamilDo Excel Analytics Platform, built with Redux Toolkit, React Router, and Tailwind CSS.

## 🚀 Features

- **Modern React 19** with hooks and functional components
- **Redux Toolkit** for state management
- **React Router v7** for navigation
- **Tailwind CSS** for styling
- **Heroicons** for beautiful icons
- **Chart.js** for data visualization
- **Three.js** for 3D charts
- **File upload** with drag & drop
- **Responsive design** for all devices
- **Authentication** with JWT tokens
- **Protected routes** with role-based access

## 📁 Project Structure

```
src/
├── components/
│   ├── analysis/
│   │   └── DataMapper.js          # Data mapping component
│   ├── auth/
│   │   └── ProtectedRoute.js      # Route protection
│   ├── charts/
│   │   ├── ChartRenderer.js       # Chart rendering
│   │   └── ThreeDChart.js        # 3D chart component
│   ├── layout/
│   │   ├── Navbar.js             # Navigation bar
│   │   └── Sidebar.js            # Side navigation
│   ├── upload/
│   │   ├── DataPreview.js        # Data preview
│   │   └── FileUploader.js       # File upload component
│   └── ui/
│       └── Notification.js       # Toast notifications
├── pages/
│   ├── auth/
│   │   ├── Login.js             # Login page
│   │   └── Register.js          # Registration page
│   ├── Admin.js                 # Admin dashboard
│   ├── Analysis.js              # Data analysis page
│   ├── Dashboard.js             # Main dashboard
│   └── Upload.js                # File upload page
├── redux/
│   ├── slices/
│   │   ├── analysisSlice.js     # Analysis state
│   │   ├── authSlice.js         # Authentication state
│   │   ├── uploadSlice.js       # Upload state
│   │   └── uiSlice.js           # UI state
│   └── store.js                 # Redux store
├── App.js                       # Main app component
├── index.js                     # App entry point
└── index.css                    # Global styles
```

## 🛠️ Dependencies

### Core Dependencies
- `react@^19.1.0` - React library
- `react-dom@^19.1.0` - React DOM
- `react-router-dom@^7.6.3` - Routing
- `react-redux@^9.2.0` - Redux React bindings
- `@reduxjs/toolkit@^2.8.2` - Redux Toolkit

### UI & Styling
- `tailwindcss@^4.1.11` - Utility-first CSS framework
- `@heroicons/react@^2.2.0` - Beautiful icons
- `autoprefixer@^10.4.21` - CSS autoprefixer
- `postcss@^8.5.6` - CSS post-processor

### Data Visualization
- `chart.js@^4.5.0` - Chart library
- `react-chartjs-2@^5.3.0` - React Chart.js wrapper
- `@react-three/fiber@^9.2.0` - Three.js React renderer
- `@react-three/drei@^10.5.0` - Three.js helpers
- `three@^0.178.0` - 3D graphics library

### File Handling
- `react-dropzone@^14.3.8` - File drag & drop
- `xlsx@^0.18.5` - Excel file parsing
- `html2canvas@^1.4.1` - HTML to canvas
- `jspdf@^3.0.1` - PDF generation

### HTTP & Utilities
- `axios@^1.10.0` - HTTP client
- `bcryptjs@^3.0.2` - Password hashing
- `jsonwebtoken@^9.0.2` - JWT handling
- `dotenv@^17.2.0` - Environment variables

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tamildo/client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## 🎨 Styling

The project uses **Tailwind CSS** with custom components and utilities:

### Custom Components
- `.btn-primary` - Primary button style
- `.btn-secondary` - Secondary button style
- `.btn-danger` - Danger button style
- `.btn-success` - Success button style
- `.card` - Card container
- `.input-field` - Form input styling
- `.form-label` - Form label styling
- `.sidebar-link` - Sidebar navigation links
- `.table-header` - Table header styling
- `.table-cell` - Table cell styling
- `.badge` - Badge component

### Custom Utilities
- `.text-gradient` - Gradient text effect
- `.shadow-soft` - Soft shadow effect
- `.glass-effect` - Glass morphism effect
- `.animate-fade-in` - Fade in animation
- `.animate-pulse` - Pulse animation

## 🔧 Configuration

### Tailwind Config
Located at `tailwind.config.js` with custom:
- Color palette (primary, secondary)
- Font family (Inter)
- Animations and keyframes
- Custom shadows and effects

### Redux Store
Located at `src/redux/store.js` with:
- Auth slice for authentication
- Upload slice for file handling
- Analysis slice for data analysis
- UI slice for notifications and UI state

## 🧪 Testing

The project includes comprehensive tests:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Generate coverage report
npm test -- --coverage
```

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first approach
- Breakpoint system (sm, md, lg, xl)
- Flexible grid layouts
- Touch-friendly interactions

## 🔐 Authentication

Features JWT-based authentication with:
- Login/Register forms
- Protected routes
- Role-based access control
- Automatic token refresh
- Secure logout

## 📊 Data Visualization

Supports multiple chart types:
- Bar charts
- Line charts
- Pie charts
- 3D visualizations
- Interactive charts
- Export capabilities

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Environment Variables
Create a `.env` file in the client directory:
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**TamilDo - Advanced Excel Analytics Platform** 🚀
