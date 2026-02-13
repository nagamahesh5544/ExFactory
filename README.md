# ExFactory Admin - React Application

A modern, production-grade admin panel for the ExFactory API built with React, featuring comprehensive CRUD operations for Categories, Brands, Products, and Product SKUs.

## Features

- 🎨 **Modern Dark Theme UI** - Distinctive design with custom color palette and smooth animations
- 📦 **Complete CRUD Operations** - Full Create, Read, Update, Delete functionality for all entities
- 🔍 **Advanced Filtering** - Search and filter by status, name, and other criteria
- 📄 **Pagination Support** - Efficient data loading with pagination controls
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- 🎯 **Type-Safe API Client** - Robust API service layer with error handling
- 🔄 **Real-time Updates** - Automatic data refresh after mutations
- 🎭 **Modal Forms** - Clean, intuitive forms for creating and editing records
- 📊 **Dashboard Stats** - Overview of all entities with visual statistics

## Tech Stack

- **React 18** - Modern React with Hooks
- **React Router 6** - Client-side routing
- **Vite** - Next-generation frontend tooling
- **Lucide React** - Beautiful icon library
- **Custom CSS** - No CSS framework dependencies, fully custom styled

## API Endpoints Covered

### Categories API
- GET `/categories` - List all categories with pagination and filters
- GET `/categories/:id` - Get category details
- POST `/categories` - Create new category
- PUT/PATCH `/categories/:id` - Update category
- DELETE `/categories/:id` - Delete category

### Brands API
- GET `/brands` - List all brands with pagination and filters
- GET `/brands/:id` - Get brand details
- POST `/brands` - Create new brand
- PUT/PATCH `/brands/:id` - Update brand
- DELETE `/brands/:id` - Delete brand

### Products API
- GET `/products` - List all products with pagination and filters
- GET `/products/:id` - Get product details with variants
- POST `/products` - Create new product
- PUT/PATCH `/products/:id` - Update product
- DELETE `/products/:id` - Delete product
- POST `/products/upload_media` - Upload product media
- GET `/products/get_property_names` - Get property names

### Product SKUs API
- GET `/product_skus` - List all SKUs with pagination
- GET `/product_skus/:id` - Get SKU details
- POST `/product_skus` - Create new SKU
- PUT/PATCH `/product_skus/:id` - Update SKU

## Project Structure

```
exfactory-admin/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Layout.jsx      # Main layout with sidebar
│   │   ├── Table.jsx       # Data table with pagination
│   │   ├── Modal.jsx       # Modal dialog component
│   │   ├── FormField.jsx   # Form input component
│   │   └── Badge.jsx       # Status badge component
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Categories.jsx
│   │   ├── CategoryDetail.jsx
│   │   ├── Brands.jsx
│   │   ├── BrandDetail.jsx
│   │   ├── Products.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── ProductSkus.jsx
│   │   └── ProductSkuDetail.jsx
│   ├── services/           # API services
│   │   └── api.js          # API client with all endpoints
│   ├── hooks/              # Custom React hooks
│   │   └── useApi.js       # API data fetching hook
│   ├── styles/             # CSS styles
│   │   └── App.css         # Main stylesheet
│   ├── App.jsx             # Root component with routing
│   └── main.jsx            # Application entry point
├── public/                 # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
└── README.md               # This file
```

## Installation

1. **Clone or extract the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint** (Optional)
   
   The API base URL is already set to `https://api.staging.exfactoryprice.com/admin/api/v1`
   
   To change it, edit `src/services/api.js`:
   ```javascript
   const BASE_URL = 'your-api-url-here';
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   The application will open at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Usage

### Authentication

The API client supports Bearer token authentication. To set an auth token:

```javascript
import { apiClient } from './services/api';

apiClient.setToken('your-auth-token-here');
```

### Creating Records

1. Navigate to the respective section (Categories, Brands, Products, or SKUs)
2. Click the "New [Entity]" button
3. Fill in the required fields in the modal form
4. Click "Create" to save

### Viewing Details

Click the eye icon (👁️) in any table row to view detailed information about that record.

### Editing Records

Click the edit icon (✏️) in any table row to open the edit modal with pre-filled data.

### Deleting Records

Click the delete icon (🗑️) in any table row. A confirmation dialog will appear before deletion.

### Filtering and Search

- Use the search box to filter by name/code
- Use the status dropdown to filter by status
- Results update automatically as you type

## Customization

### Color Scheme

Edit CSS variables in `src/styles/App.css`:

```css
:root {
  --color-primary: #6366f1;
  --color-success: #10b981;
  --color-danger: #ef4444;
  /* ... more colors */
}
```

### Fonts

Change fonts in the HTML head or CSS variables:

```css
:root {
  --font-body: 'Your Font', sans-serif;
  --font-mono: 'Your Mono Font', monospace;
}
```

## API Configuration

The application expects the API to follow the structure documented in the Admin API Documentation PDF. Key features:

- **Pagination**: `?page=1` query parameter
- **Filtering**: `?by_status=active`, `?starts_with=text`
- **Response Format**: `{ success: boolean, data: any, meta: object }`

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is created for demonstration purposes.

## Support

For issues or questions:
- Check the API documentation
- Review the code comments
- Contact the development team

---

Built with ❤️ using React and Vite
