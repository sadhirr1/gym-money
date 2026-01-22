# Jogger Grocery Delivery

A TypeScript platform that connects early morning joggers with neighbors needing grocery deliveries. Joggers can earn money by picking up and delivering small grocery orders along their regular running routes.

## 🎯 What It Does

- **Customers** create delivery requests for grocery items with specific time windows
- **Joggers** create running routes and view matched delivery requests along their path
- **Smart matching** algorithm pairs requests with routes based on proximity and timing
- **Real-time tracking** of delivery status from request to completion

## 🛠️ Tech Stack

- **Language**: TypeScript
- **Runtime**: Node.js
- **Backend**: Firebase (Authentication + Firestore)
- **Interface**: Terminal/CLI
- **Testing**: Jest + fast-check (property-based testing)

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- Firebase account

### Installation

1. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd jogger
   npm install
   ```

2. **Set up Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication (Email/Password provider)
   - Create a Firestore database (test mode for development)

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Firebase credentials from Project Settings → Your apps

4. **Run the application**
   ```bash
   npm start
   ```

## 📱 How to Use

### As a Customer:
1. Register with email/password (select "customer")
2. Create delivery request:
   - List grocery items
   - Set store and delivery locations
   - Choose time window (5 AM - 9 AM)
   - Set compensation amount
3. Track request status and see when jogger accepts
4. Receive delivery and see completion confirmation

### As a Jogger:
1. Register with email/password (select "jogger")
2. Create running route:
   - Set start and end locations
   - Choose departure time (5 AM - 9 AM)
3. View matched delivery requests (sorted by proximity)
4. Accept requests that fit your route
5. Complete deliveries and earn compensation

## 🏗️ Architecture

```
┌─────────────────────┐
│   CLI Interface     │  ← Terminal-based UI
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│   Services Layer    │  ← Business Logic
│   - AuthService     │
│   - RequestService  │
│   - RouteService    │
│   - MatchingService │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│   Firebase          │  ← Backend
│   - Authentication  │
│   - Firestore DB    │
└─────────────────────┘
```

## 📂 Project Structure

```
src/
├── cli/              # Command-line interface
│   ├── app.ts        # Main application
│   ├── menus.ts      # Menu displays
│   ├── utils.ts      # CLI utilities
│   ├── customerFlows.ts  # Customer workflows
│   └── joggerFlows.ts    # Jogger workflows
├── config/           # Configuration
│   └── firebase.ts   # Firebase setup
├── models/           # Data models
│   ├── types.ts      # TypeScript interfaces
│   ├── validation.ts # Validation functions
│   └── guards.ts     # Type guards
├── services/         # Business logic
│   ├── AuthService.ts
│   ├── DeliveryRequestService.ts
│   ├── JoggerRouteService.ts
│   └── MatchingService.ts
└── utils/            # Utilities
    ├── distance.ts   # Distance calculations
    └── errors.ts     # Error handling
```

## 🔧 Available Scripts

- `npm start` - Run the CLI application
- `npm run dev` - Run in development mode
- `npm run build` - Build TypeScript to JavaScript
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage

## 🎯 Key Features

### Smart Matching Algorithm
- **Distance-based**: Only matches requests within 1km of route endpoints
- **Time-compatible**: Ensures jogger departure time fits request window
- **Proximity sorting**: Shows closest requests first
- **Conflict detection**: Prevents overlapping time commitments

### Data Validation
- **Location validation**: Ensures complete addresses with coordinates
- **Time window enforcement**: Restricts to early morning hours (5-9 AM)
- **Email format checking**: Validates proper email format
- **Input sanitization**: Prevents invalid data entry

### User Experience
- **Role-based menus**: Different interfaces for customers vs joggers
- **Clear status tracking**: Real-time updates on delivery progress
- **Error handling**: Helpful error messages and recovery options
- **Intuitive flows**: Step-by-step guidance through all processes

## 🧪 Testing

The project includes comprehensive testing:

- **Unit tests**: Test individual functions and components
- **Property-based tests**: Verify universal properties across all inputs
- **Integration tests**: Test complete user workflows
- **Type safety**: Full TypeScript coverage with strict checking

Run tests:
```bash
npm test                # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # With coverage report
```

## 🔒 Security & Privacy

- **Environment variables**: Sensitive credentials stored in `.env` (not committed)
- **Firebase Authentication**: Secure user management
- **Input validation**: All user inputs validated and sanitized
- **Type safety**: TypeScript prevents many runtime errors
- **Error handling**: Graceful error handling without exposing internals

## 🌟 Example Usage

### Sample Customer Flow:
```
1. Register: alice@example.com, "customer"
2. Create request: ["milk", "bread"] from "Store A" to "123 Main St"
3. Time window: 7:00 AM - 8:00 AM, Compensation: $15
4. Wait for jogger to accept
5. Receive delivery confirmation
```

### Sample Jogger Flow:
```
1. Register: bob@example.com, "jogger"
2. Create route: "Park St" to "River Rd", departure 7:30 AM
3. View matches: See Alice's request (0.5 km from route)
4. Accept request and complete delivery
5. Earn $15 compensation
```

## 🚧 Limitations (MVP)

- **CLI interface only** (web/mobile UI planned for future)
- **Simple distance calculation** (straight-line, not road routing)
- **No payment processing** (compensation displayed only)
- **Single active route** per jogger
- **No real-time GPS tracking**

## 🔮 Future Enhancements

- Web and mobile interfaces
- Payment integration (Stripe/PayPal)
- Real-time GPS tracking
- Advanced routing algorithms
- Push notifications
- Rating and review system
- Multiple simultaneous routes
- Analytics dashboard

## 🤝 Contributing

This is a learning project, but contributions are welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

If you encounter issues:

1. Check that Firebase is properly configured
2. Ensure all environment variables are set
3. Verify Node.js version compatibility
4. Check the console for detailed error messages

For questions or suggestions, please open an issue in the repository.

---

**Built with TypeScript, Firebase, and ❤️**